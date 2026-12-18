import { describe, expect, it } from 'bun:test'
import { createHandler } from './handler'

const T0 = 1_000_000

function setup() {
	let now = T0
	const handle = createHandler(() => now)
	const call = async (method: string, path: string, body?: unknown) => {
		const response = await handle(
			new Request(`http://api${path}`, {
				method,
				body: body === undefined ? undefined : JSON.stringify(body),
			}),
		)
		return { status: response.status, json: await response.json() }
	}
	return { call, setNow: (value: number) => (now = value) }
}

describe('timer api', () => {
	it('GET /timer returns the initial state', async () => {
		const { call } = setup()

		expect(await call('GET', '/timer')).toEqual({
			status: 200,
			json: { state: { phase: 'work', status: 'picking' } },
		})
	})

	it('POST /timer/start runs the timer from the current time', async () => {
		const { call } = setup()

		const response = await call('POST', '/timer/start', { phase: 'work', minutes: 25 })

		expect(response.status).toBe(200)
		expect(response.json.state).toEqual({
			phase: 'work',
			status: 'running',
			durationSeconds: 1500,
			endsAt: T0 + 1500_000,
		})
		expect((await call('GET', '/timer')).json).toEqual(response.json)
	})

	it('POST /timer/start rejects a wrong body with 400', async () => {
		const { call } = setup()

		expect((await call('POST', '/timer/start', { phase: 'nap', minutes: 5 })).status).toBe(400)
		expect((await call('POST', '/timer/start', { phase: 'work', minutes: 0 })).status).toBe(400)
		expect((await call('POST', '/timer/start', { phase: 'work' })).status).toBe(400)
		expect((await call('GET', '/timer')).json.state.status).toBe('picking')
	})

	it('pause and resume keep the remaining time', async () => {
		const { call, setNow } = setup()
		await call('POST', '/timer/start', { phase: 'work', minutes: 1 })

		setNow(T0 + 10_000)
		const paused = await call('POST', '/timer/pause')
		expect(paused.json.state).toMatchObject({ status: 'paused', remainingSeconds: 50 })

		setNow(T0 + 100_000)
		const resumed = await call('POST', '/timer/resume')
		expect(resumed.json.state).toMatchObject({ status: 'running', endsAt: T0 + 150_000 })
	})

	it('reset goes back to picking in the same phase', async () => {
		const { call } = setup()
		await call('POST', '/timer/start', { phase: 'work', minutes: 1 })

		expect((await call('POST', '/timer/reset')).json.state).toEqual({ phase: 'work', status: 'picking' })
	})

	it('skip switches to picking the other phase', async () => {
		const { call } = setup()

		expect((await call('POST', '/timer/skip')).json.state).toEqual({ phase: 'break', status: 'picking' })
	})

	it('answers 404 for an unknown route', async () => {
		const { call } = setup()

		expect((await call('GET', '/nothing')).status).toBe(404)
		expect((await call('GET', '/timer/start')).status).toBe(404)
	})
})
