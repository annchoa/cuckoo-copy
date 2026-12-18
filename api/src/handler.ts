import type { Phase } from '../../shared/timerModel'
import { handleMcp } from './mcp'
import type { TimerStorage } from './timerStorage'
import { createTimerStore } from './timerStore'

type Handler = (request: Request) => Promise<Response>

function json(body: unknown, status = 200): Response {
	return Response.json(body, { status })
}

function isPhase(value: unknown): value is Phase {
	return value === 'work' || value === 'break'
}

export function createHandler(clock: () => number, storage?: TimerStorage): Handler {
	const timer = createTimerStore(clock, storage)

	return async (request) => {
		const { pathname } = new URL(request.url)
		const method = request.method

		if (pathname === '/mcp') return handleMcp(request, timer)

		if (method === 'GET' && pathname === '/timer') {
			return json({ state: timer.state() })
		}
		if (method !== 'POST') return json({ error: 'Not found' }, 404)

		switch (pathname) {
			case '/timer/start': {
				const body = await request.json().catch(() => null)
				const phase = body?.phase
				const minutes = body?.minutes
				if (!isPhase(phase) || typeof minutes !== 'number' || !(minutes > 0)) {
					return json({ error: 'Body must be { phase: "work" | "break", minutes: number > 0 }' }, 400)
				}
				timer.start(phase, minutes)
				break
			}
			case '/timer/pause':
				timer.pause()
				break
			case '/timer/resume':
				timer.resume()
				break
			case '/timer/reset':
				timer.reset()
				break
			case '/timer/skip':
				timer.skip()
				break
			default:
				return json({ error: 'Not found' }, 404)
		}
		return json({ state: timer.state() })
	}
}
