import {
	initialState,
	type Phase,
	pause,
	reset,
	resume,
	skipPhase,
	start,
	type TimerState,
} from '../../shared/timerModel'

type Handler = (request: Request) => Promise<Response>

function json(body: unknown, status = 200): Response {
	return Response.json(body, { status })
}

function isPhase(value: unknown): value is Phase {
	return value === 'work' || value === 'break'
}

export function createHandler(clock: () => number): Handler {
	let state: TimerState = initialState()

	return async (request) => {
		const { pathname } = new URL(request.url)
		const method = request.method

		if (method === 'GET' && pathname === '/timer') {
			return json({ state })
		}
		if (method !== 'POST') return json({ error: 'Not found' }, 404)

		const now = clock()
		switch (pathname) {
			case '/timer/start': {
				const body = await request.json().catch(() => null)
				const phase = body?.phase
				const minutes = body?.minutes
				if (!isPhase(phase) || typeof minutes !== 'number' || !(minutes > 0)) {
					return json({ error: 'Body must be { phase: "work" | "break", minutes: number > 0 }' }, 400)
				}
				state = start(state, phase, minutes, now)
				break
			}
			case '/timer/pause':
				state = pause(state, now)
				break
			case '/timer/resume':
				state = resume(state, now)
				break
			case '/timer/reset':
				state = reset(state, now)
				break
			case '/timer/skip':
				state = skipPhase(state, now)
				break
			default:
				return json({ error: 'Not found' }, 404)
		}
		return json({ state })
	}
}
