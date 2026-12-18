import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js'
import { z } from 'zod'
import type { TimerStore } from './timerStore'

const minutes = z.number().positive().describe('Length in minutes')

function buildServer(timer: TimerStore): McpServer {
	const server = new McpServer({ name: 'cuckoo-copy', version: '0.0.0' })

	// Each tool answers with the timer view, so Claude sees the result of its action.
	const answer = () => ({ content: [{ type: 'text' as const, text: JSON.stringify(timer.view()) }] })

	server.registerTool(
		'start_work_time',
		{ description: 'Start a work time.', inputSchema: { minutes } },
		({ minutes }) => {
			timer.start('work', minutes)
			return answer()
		},
	)
	server.registerTool(
		'start_break_time',
		{ description: 'Start a break time.', inputSchema: { minutes } },
		({ minutes }) => {
			timer.start('break', minutes)
			return answer()
		},
	)
	server.registerTool('pause', { description: 'Pause the running timer.' }, () => {
		timer.pause()
		return answer()
	})
	server.registerTool('resume', { description: 'Resume the paused timer.' }, () => {
		timer.resume()
		return answer()
	})
	server.registerTool(
		'reset',
		{ description: 'Stop the timer and go back to choosing a time.' },
		() => {
			timer.reset()
			return answer()
		},
	)
	server.registerTool(
		'get_status',
		{ description: 'Get the phase, the status and the seconds left.' },
		answer,
	)

	return server
}

// The server keeps no session: each request gets its own server and transport.
// All the state is in the timer store.
export async function handleMcp(request: Request, timer: TimerStore): Promise<Response> {
	const transport = new WebStandardStreamableHTTPServerTransport({
		sessionIdGenerator: undefined,
		enableJsonResponse: true,
	})
	await buildServer(timer).connect(transport)
	return transport.handleRequest(request)
}
