import { useEffect, useRef, useState } from 'react'
import {
	advance,
	initialState,
	pause,
	resume,
	skipPhase,
	start,
	stop,
	tick,
} from './timerModel'

const CHECK_INTERVAL_MS = 250
const FINISHED_MESSAGE_MS = 2500

export function useTimer() {
	const [state, setState] = useState(initialState)
	const lastTickAt = useRef(0)

	// Count whole seconds from the real clock. A background tab slows down
	// setInterval, so counting calls to it would make the timer run late.
	useEffect(() => {
		if (state.status !== 'running') return
		lastTickAt.current = Date.now()
		const id = setInterval(() => {
			const elapsedSeconds = Math.floor((Date.now() - lastTickAt.current) / 1000)
			if (elapsedSeconds === 0) return
			lastTickAt.current += elapsedSeconds * 1000
			setState((current) => tick(current, elapsedSeconds))
		}, CHECK_INTERVAL_MS)
		return () => clearInterval(id)
	}, [state.status])

	useEffect(() => {
		if (state.status !== 'finished') return
		const id = setTimeout(() => setState(advance), FINISHED_MESSAGE_MS)
		return () => clearTimeout(id)
	}, [state.status])

	return {
		state,
		start: (minutes: number) => setState((current) => start(current, minutes)),
		pause: () => setState(pause),
		resume: () => setState(resume),
		stop: () => setState(stop),
		skipPhase: () => setState(skipPhase),
	}
}
