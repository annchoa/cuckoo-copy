import { describe, expect, it } from 'vitest'
import {
	FINISHED_MESSAGE_MS,
	formatRemaining,
	initialState,
	pause,
	progressPercent,
	reset,
	resume,
	skipPhase,
	start,
	view,
} from './timerModel'

const T0 = 1_000_000

describe('timerModel', () => {
	it('starts by picking a work time', () => {
		expect(initialState()).toEqual({ phase: 'work', status: 'picking' })
		expect(view(initialState(), T0)).toEqual({
			phase: 'work',
			status: 'picking',
			durationSeconds: 0,
			remainingSeconds: 0,
		})
	})

	it('start runs the timer for the chosen minutes and phase', () => {
		const state = start(initialState(), 'work', 25, T0)

		expect(state).toEqual({
			phase: 'work',
			status: 'running',
			durationSeconds: 1500,
			endsAt: T0 + 1500_000,
		})
		expect(view(start(initialState(), 'break', 5, T0), T0).phase).toBe('break')
	})

	it('view counts the remaining seconds from the end time', () => {
		const state = start(initialState(), 'work', 1, T0)

		expect(view(state, T0).remainingSeconds).toBe(60)
		expect(view(state, T0 + 1000).remainingSeconds).toBe(59)
		expect(view(state, T0 + 1500).remainingSeconds).toBe(59)
	})

	it('view is finished at the end time, with zero seconds left', () => {
		const state = start(initialState(), 'work', 1, T0)
		const result = view(state, T0 + 60_000)

		expect(result.status).toBe('finished')
		expect(result.remainingSeconds).toBe(0)
		expect(result.phase).toBe('work')
	})

	it('view shows the other phase picking after the finished message', () => {
		const state = start(initialState(), 'work', 1, T0)
		const afterMessage = T0 + 60_000 + FINISHED_MESSAGE_MS

		expect(view(state, afterMessage - 1).status).toBe('finished')
		expect(view(state, afterMessage)).toMatchObject({ phase: 'break', status: 'picking' })
	})

	it('view goes from a finished break back to picking a work time', () => {
		const state = start(initialState(), 'break', 5, T0)

		expect(view(state, T0 + 300_000 + FINISHED_MESSAGE_MS)).toMatchObject({
			phase: 'work',
			status: 'picking',
		})
	})

	it('pause keeps the remaining seconds while time passes', () => {
		const running = start(initialState(), 'work', 1, T0)
		const paused = pause(running, T0 + 10_000)

		expect(paused).toEqual({ phase: 'work', status: 'paused', durationSeconds: 60, remainingSeconds: 50 })
		expect(view(paused, T0 + 999_000).remainingSeconds).toBe(50)
		expect(view(paused, T0 + 999_000).status).toBe('paused')
	})

	it('pause does nothing unless the timer is running', () => {
		const picking = initialState()
		const finished = start(picking, 'work', 1, T0)

		expect(pause(picking, T0)).toEqual(picking)
		expect(pause(finished, T0 + 60_000)).toEqual(finished)
	})

	it('resume runs the timer again for the remaining seconds', () => {
		const paused = pause(start(initialState(), 'work', 1, T0), T0 + 10_000)
		const running = resume(paused, T0 + 500_000)

		expect(running).toEqual({
			phase: 'work',
			status: 'running',
			durationSeconds: 60,
			endsAt: T0 + 500_000 + 50_000,
		})
	})

	it('resume does nothing unless the timer is paused', () => {
		const running = start(initialState(), 'work', 1, T0)

		expect(resume(running, T0 + 1000)).toEqual(running)
	})

	it('reset goes back to picking in the same phase', () => {
		const running = start(initialState(), 'work', 25, T0)
		const paused = pause(running, T0 + 5000)

		expect(reset(running, T0 + 5000)).toEqual(initialState())
		expect(reset(paused, T0 + 5000)).toEqual(initialState())
		expect(reset(running, T0 + 1500_000)).toEqual(initialState())
	})

	it('reset after the finished message keeps the phase the user sees', () => {
		const running = start(initialState(), 'work', 1, T0)

		expect(reset(running, T0 + 60_000 + FINISHED_MESSAGE_MS)).toEqual({ phase: 'break', status: 'picking' })
	})

	it('skipPhase switches between work time and break time picking', () => {
		const toBreak = skipPhase(initialState(), T0)

		expect(toBreak).toEqual({ phase: 'break', status: 'picking' })
		expect(skipPhase(toBreak, T0).phase).toBe('work')
	})

	it('formatRemaining shows minutes and seconds with two digits', () => {
		expect(formatRemaining(1500)).toBe('25:00')
		expect(formatRemaining(65)).toBe('01:05')
		expect(formatRemaining(0)).toBe('00:00')
	})

	it('progressPercent grows from 0 to 100 as the time passes', () => {
		const state = start(initialState(), 'work', 1, T0)

		expect(progressPercent(view(state, T0))).toBe(0)
		expect(progressPercent(view(state, T0 + 30_000))).toBe(50)
		expect(progressPercent(view(state, T0 + 60_000))).toBe(100)
		expect(progressPercent(view(initialState(), T0))).toBe(0)
	})
})
