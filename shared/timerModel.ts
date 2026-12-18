// The timer model is shared by the web (local mode) and the api.
// It is pure: every function that depends on the time receives `now` in milliseconds.

export type Phase = 'work' | 'break'

// What is stored. `endsAt` is a time stamp, so no one has to count seconds.
export type TimerState =
	| { phase: Phase; status: 'picking' }
	| { phase: Phase; status: 'running'; durationSeconds: number; endsAt: number }
	| { phase: Phase; status: 'paused'; durationSeconds: number; remainingSeconds: number }

// What a screen shows. It is computed from the stored state and `now`.
export interface TimerView {
	phase: Phase
	status: 'picking' | 'running' | 'paused' | 'finished'
	durationSeconds: number
	remainingSeconds: number
}

export const FINISHED_MESSAGE_MS = 2500

export function initialState(): TimerState {
	return { phase: 'work', status: 'picking' }
}

function otherPhase(phase: Phase): Phase {
	return phase === 'work' ? 'break' : 'work'
}

export function view(state: TimerState, now: number): TimerView {
	if (state.status === 'picking') {
		return { phase: state.phase, status: 'picking', durationSeconds: 0, remainingSeconds: 0 }
	}
	if (state.status === 'paused') {
		return { ...state }
	}

	const { phase, durationSeconds, endsAt } = state
	if (now < endsAt) {
		const remainingSeconds = Math.ceil((endsAt - now) / 1000)
		return { phase, status: 'running', durationSeconds, remainingSeconds }
	}
	if (now < endsAt + FINISHED_MESSAGE_MS) {
		return { phase, status: 'finished', durationSeconds, remainingSeconds: 0 }
	}
	return { phase: otherPhase(phase), status: 'picking', durationSeconds: 0, remainingSeconds: 0 }
}

export function start(_state: TimerState, phase: Phase, minutes: number, now: number): TimerState {
	const durationSeconds = minutes * 60
	return { phase, status: 'running', durationSeconds, endsAt: now + durationSeconds * 1000 }
}

export function pause(state: TimerState, now: number): TimerState {
	const current = view(state, now)
	if (current.status !== 'running') return state
	return {
		phase: current.phase,
		status: 'paused',
		durationSeconds: current.durationSeconds,
		remainingSeconds: current.remainingSeconds,
	}
}

export function resume(state: TimerState, now: number): TimerState {
	if (state.status !== 'paused') return state
	return {
		phase: state.phase,
		status: 'running',
		durationSeconds: state.durationSeconds,
		endsAt: now + state.remainingSeconds * 1000,
	}
}

export function reset(state: TimerState, now: number): TimerState {
	return { phase: view(state, now).phase, status: 'picking' }
}

export function skipPhase(state: TimerState, now: number): TimerState {
	return { phase: otherPhase(view(state, now).phase), status: 'picking' }
}

export function formatRemaining(totalSeconds: number): string {
	const minutes = Math.floor(totalSeconds / 60)
	const seconds = totalSeconds % 60
	return `${pad(minutes)}:${pad(seconds)}`
}

function pad(value: number): string {
	return String(value).padStart(2, '0')
}

export function progressPercent(timer: TimerView): number {
	if (timer.durationSeconds === 0) return 0
	const elapsed = timer.durationSeconds - timer.remainingSeconds
	return (elapsed / timer.durationSeconds) * 100
}
