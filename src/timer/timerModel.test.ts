import { describe, expect, it } from 'vitest'
import {
	advance,
	formatRemaining,
	initialState,
	pause,
	progressPercent,
	resume,
	skipPhase,
	start,
	stop,
	tick,
} from './timerModel'

describe('timerModel', () => {
	it('starts by picking a work time', () => {
		expect(initialState()).toEqual({
			phase: 'work',
			status: 'picking',
			durationSeconds: 0,
			remainingSeconds: 0,
		})
	})

	it('start runs the timer for the chosen minutes', () => {
		const state = start(initialState(), 25)

		expect(state.status).toBe('running')
		expect(state.phase).toBe('work')
		expect(state.durationSeconds).toBe(1500)
		expect(state.remainingSeconds).toBe(1500)
	})

	it('tick removes seconds while running', () => {
		const state = tick(start(initialState(), 1), 1)

		expect(state.remainingSeconds).toBe(59)
	})

	it('tick finishes the timer at zero and never goes below zero', () => {
		const state = tick(start(initialState(), 1), 120)

		expect(state.remainingSeconds).toBe(0)
		expect(state.status).toBe('finished')
	})

	it('tick does nothing while paused, picking or finished', () => {
		const running = start(initialState(), 1)
		const paused = pause(running)
		const finished = tick(running, 60)

		expect(tick(paused, 10)).toEqual(paused)
		expect(tick(initialState(), 10)).toEqual(initialState())
		expect(tick(finished, 10)).toEqual(finished)
	})

	it('pause and resume toggle between running and paused', () => {
		const running = start(initialState(), 5)
		const paused = pause(running)

		expect(paused.status).toBe('paused')
		expect(resume(paused)).toEqual(running)
	})

	it('stop goes back to picking in the same phase', () => {
		const state = stop(tick(start(initialState(), 25), 30))

		expect(state).toEqual(initialState())
	})

	it('advance moves a finished work time to picking a break time', () => {
		const finished = tick(start(initialState(), 1), 60)
		const state = advance(finished)

		expect(state.phase).toBe('break')
		expect(state.status).toBe('picking')
	})

	it('advance moves a finished break time back to picking a work time', () => {
		const breakStarted = start(skipPhase(initialState()), 5)
		const state = advance(tick(breakStarted, 300))

		expect(state.phase).toBe('work')
		expect(state.status).toBe('picking')
	})

	it('advance does nothing unless the timer is finished', () => {
		const running = start(initialState(), 5)

		expect(advance(running)).toEqual(running)
	})

	it('skipPhase switches between work time and break time picking', () => {
		const toBreak = skipPhase(initialState())
		const toWork = skipPhase(toBreak)

		expect(toBreak.phase).toBe('break')
		expect(toBreak.status).toBe('picking')
		expect(toWork.phase).toBe('work')
	})

	it('formatRemaining shows minutes and seconds with two digits', () => {
		expect(formatRemaining(1500)).toBe('25:00')
		expect(formatRemaining(65)).toBe('01:05')
		expect(formatRemaining(0)).toBe('00:00')
	})

	it('progressPercent grows from 0 to 100 as the time passes', () => {
		const started = start(initialState(), 1)

		expect(progressPercent(started)).toBe(0)
		expect(progressPercent(tick(started, 30))).toBe(50)
		expect(progressPercent(tick(started, 60))).toBe(100)
		expect(progressPercent(initialState())).toBe(0)
	})
})
