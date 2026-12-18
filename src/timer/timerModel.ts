export type Phase = 'work' | 'break'
export type Status = 'picking' | 'running' | 'paused' | 'finished'

export interface TimerState {
	phase: Phase
	status: Status
	durationSeconds: number
	remainingSeconds: number
}

export function initialState(): TimerState {
	return pickingState('work')
}

function pickingState(phase: Phase): TimerState {
	return { phase, status: 'picking', durationSeconds: 0, remainingSeconds: 0 }
}

function otherPhase(phase: Phase): Phase {
	return phase === 'work' ? 'break' : 'work'
}

export function start(state: TimerState, minutes: number): TimerState {
	const seconds = minutes * 60
	return {
		...state,
		status: 'running',
		durationSeconds: seconds,
		remainingSeconds: seconds,
	}
}

export function tick(state: TimerState, seconds: number): TimerState {
	if (state.status !== 'running') return state

	const remainingSeconds = Math.max(0, state.remainingSeconds - seconds)
	return {
		...state,
		remainingSeconds,
		status: remainingSeconds === 0 ? 'finished' : 'running',
	}
}

export function pause(state: TimerState): TimerState {
	if (state.status !== 'running') return state
	return { ...state, status: 'paused' }
}

export function resume(state: TimerState): TimerState {
	if (state.status !== 'paused') return state
	return { ...state, status: 'running' }
}

export function stop(state: TimerState): TimerState {
	return pickingState(state.phase)
}

export function advance(state: TimerState): TimerState {
	if (state.status !== 'finished') return state
	return pickingState(otherPhase(state.phase))
}

export function skipPhase(state: TimerState): TimerState {
	return pickingState(otherPhase(state.phase))
}

export function formatRemaining(totalSeconds: number): string {
	const minutes = Math.floor(totalSeconds / 60)
	const seconds = totalSeconds % 60
	return `${pad(minutes)}:${pad(seconds)}`
}

function pad(value: number): string {
	return String(value).padStart(2, '0')
}

export function progressPercent(state: TimerState): number {
	if (state.durationSeconds === 0) return 0
	const elapsed = state.durationSeconds - state.remainingSeconds
	return (elapsed / state.durationSeconds) * 100
}
