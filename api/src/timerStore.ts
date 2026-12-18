import {
	initialState,
	type Phase,
	pause,
	reset,
	resume,
	skipPhase,
	start,
	type TimerState,
	type TimerView,
	view,
} from '../../shared/timerModel'

// The one timer of the api. The REST routes and the MCP tools both use it.
export interface TimerStore {
	state(): TimerState
	view(): TimerView
	start(phase: Phase, minutes: number): TimerState
	pause(): TimerState
	resume(): TimerState
	reset(): TimerState
	skip(): TimerState
}

export function createTimerStore(clock: () => number): TimerStore {
	let state = initialState()

	function change(next: (current: TimerState, now: number) => TimerState): TimerState {
		state = next(state, clock())
		return state
	}

	return {
		state: () => state,
		view: () => view(state, clock()),
		start: (phase, minutes) => change((current, now) => start(current, phase, minutes, now)),
		pause: () => change(pause),
		resume: () => change(resume),
		reset: () => change(reset),
		skip: () => change(skipPhase),
	}
}
