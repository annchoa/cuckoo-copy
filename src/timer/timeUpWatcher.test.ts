import { describe, expect, it } from 'vitest'
import type { TimerState } from '../../shared/timerModel'
import { createTimeUpWatcher } from './timeUpWatcher'

const running = (endsAt: number): TimerState => ({
	phase: 'work',
	status: 'running',
	durationSeconds: 60,
	endsAt,
})

describe('createTimeUpWatcher', () => {
	it('stays quiet while the time runs', () => {
		const check = createTimeUpWatcher()
		expect(check(running(10_000), 1_000)).toBe(false)
	})

	it('reports once when the end time passes', () => {
		const check = createTimeUpWatcher()
		check(running(10_000), 1_000)
		expect(check(running(10_000), 10_500)).toBe(true)
		expect(check(running(10_000), 10_750)).toBe(false)
	})

	it('reports even when the first check after the end is late', () => {
		const check = createTimeUpWatcher()
		check(running(10_000), 1_000)
		expect(check(running(10_000), 70_000)).toBe(true)
	})

	it('stays quiet for a time that ended before the watcher saw it run', () => {
		const check = createTimeUpWatcher()
		expect(check(running(10_000), 50_000)).toBe(false)
	})

	it('stays quiet when the user resets before the end', () => {
		const check = createTimeUpWatcher()
		check(running(10_000), 1_000)
		check({ phase: 'work', status: 'picking' }, 2_000)
		expect(check({ phase: 'work', status: 'picking' }, 11_000)).toBe(false)
	})

	it('reports the new end time after a resume', () => {
		const check = createTimeUpWatcher()
		check(running(10_000), 1_000)
		check(running(20_000), 5_000)
		expect(check(running(20_000), 20_100)).toBe(true)
	})
})
