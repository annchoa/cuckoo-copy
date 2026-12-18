import { describe, expect, it } from 'bun:test'
import { createHandler } from './handler'

const T0 = 1_000_000

function setup() {
	let now = T0
	const handle = createHandler(() => now)
	let nextId = 1

	// One JSON-RPC call to /mcp, the way an MCP client sends it.
	const rpc = async (method: string, params?: unknown) => {
		const response = await handle(
			new Request('http://api/mcp', {
				method: 'POST',
				headers: {
					'content-type': 'application/json',
					accept: 'application/json, text/event-stream',
				},
				body: JSON.stringify({ jsonrpc: '2.0', id: nextId++, method, params }),
			}),
		)
		return { status: response.status, body: await response.json() }
	}
	const callTool = async (name: string, args: Record<string, unknown> = {}) => {
		const { body } = await rpc('tools/call', { name, arguments: args })
		return body
	}
	const timer = async () => {
		const response = await handle(new Request('http://api/timer'))
		return (await response.json()).state
	}
	const statusOf = (body: { result: { content: { text: string }[] } }) => JSON.parse(body.result.content[0].text)

	return { rpc, callTool, timer, statusOf, setNow: (value: number) => (now = value) }
}

describe('mcp route', () => {
	it('initialize answers with the server name', async () => {
		const { rpc } = setup()

		const { status, body } = await rpc('initialize', {
			protocolVersion: '2025-03-26',
			capabilities: {},
			clientInfo: { name: 'test', version: '0.0.0' },
		})

		expect(status).toBe(200)
		expect(body.result.serverInfo.name).toBe('cuckoo-copy')
	})

	it('tools/list offers the six tools', async () => {
		const { rpc } = setup()

		const { body } = await rpc('tools/list')

		const names = body.result.tools.map((tool: { name: string }) => tool.name).sort()
		expect(names).toEqual(['get_status', 'pause', 'reset', 'resume', 'start_break_time', 'start_work_time'])
	})

	it('start_work_time runs a work time that the REST route also shows', async () => {
		const { callTool, timer, statusOf } = setup()

		const body = await callTool('start_work_time', { minutes: 25 })

		expect(statusOf(body)).toEqual({
			phase: 'work',
			status: 'running',
			durationSeconds: 1500,
			remainingSeconds: 1500,
		})
		expect(await timer()).toMatchObject({ phase: 'work', status: 'running', endsAt: T0 + 1500_000 })
	})

	it('start_break_time runs a break time', async () => {
		const { callTool, statusOf } = setup()

		const body = await callTool('start_break_time', { minutes: 5 })

		expect(statusOf(body)).toMatchObject({ phase: 'break', status: 'running', remainingSeconds: 300 })
	})

	it('get_status counts down with the clock', async () => {
		const { callTool, statusOf, setNow } = setup()
		await callTool('start_work_time', { minutes: 1 })

		setNow(T0 + 20_000)

		expect(statusOf(await callTool('get_status'))).toMatchObject({ status: 'running', remainingSeconds: 40 })
	})

	it('pause, resume and reset change the timer', async () => {
		const { callTool, statusOf, setNow } = setup()
		await callTool('start_work_time', { minutes: 1 })

		setNow(T0 + 10_000)
		expect(statusOf(await callTool('pause'))).toMatchObject({ status: 'paused', remainingSeconds: 50 })

		setNow(T0 + 100_000)
		expect(statusOf(await callTool('resume'))).toMatchObject({ status: 'running', remainingSeconds: 50 })

		expect(statusOf(await callTool('reset'))).toMatchObject({ phase: 'work', status: 'picking' })
	})

	it('start_work_time rejects minutes that are not above zero', async () => {
		const { callTool, timer } = setup()

		const body = await callTool('start_work_time', { minutes: 0 })

		expect(body.error ?? body.result.isError).toBeTruthy()
		expect((await timer()).status).toBe('picking')
	})
})
