import type { TimerState } from '../../shared/timerModel'

// Returns a function to call on each tick. It returns true once per running time,
// when the time ends. A time that already ended before the first call does not count:
// this stops an alert when the page opens on an old timer.
export function createTimeUpWatcher() {
	let watchedEndsAt: number | null = null

	return function check(state: TimerState, now: number): boolean {
		if (state.status !== 'running') {
			watchedEndsAt = null
			return false
		}
		if (now < state.endsAt) {
			watchedEndsAt = state.endsAt
			return false
		}
		const isWatched = watchedEndsAt === state.endsAt
		watchedEndsAt = null
		return isWatched
	}
}
