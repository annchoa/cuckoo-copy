import { useEffect, useRef, useState } from 'react'
import {
	initialState,
	type Phase,
	pause,
	reset,
	resume,
	skipPhase,
	start,
	type TimerState,
	view,
} from '../../shared/timerModel'
import { askAlertPermission, showSystemAlert } from './systemAlert'
import { createTimeUpWatcher } from './timeUpWatcher'

const CLOCK_INTERVAL_MS = 250
const POLL_INTERVAL_MS = 1000

// BASE_URL is "/" in development and "/cuckoo-copy/" on GitHub Pages.
// On Pages there is no api, so the request fails and the timer stays local.
const TIMER_URL = `${import.meta.env.BASE_URL}api/timer`

type Source = 'checking' | 'api' | 'local'

export function useTimer() {
	const [state, setState] = useState<TimerState>(initialState)
	const [source, setSource] = useState<Source>('checking')
	const [now, setNow] = useState(Date.now)

	// A new `now` makes the view count down. The state holds only the end time.
	useEffect(() => {
		const id = setInterval(() => setNow(Date.now()), CLOCK_INTERVAL_MS)
		return () => clearInterval(id)
	}, [])

	// The alert comes from `state`, not from the finished view: the view shows
	// "Time is up" for a few seconds only, and a hidden tab can miss that window.
	const watcher = useRef(createTimeUpWatcher())
	useEffect(() => {
		if (watcher.current(state, now)) {
			const phase = view(state, now).phase
			showSystemAlert(phase === 'work' ? 'Work time is up' : 'Break time is up')
		}
	}, [state, now])

	// Ask the api for the timer. The first failure means there is no api: stop asking.
	// On Pages this avoids a request to a missing route each second.
	const noApi = source === 'local'
	useEffect(() => {
		if (noApi) return
		let stopped = false
		async function poll() {
			try {
				const response = await fetch(TIMER_URL)
				if (!response.ok) throw new Error(`api answered ${response.status}`)
				const body = await response.json()
				if (stopped) return
				setState(body.state)
				setSource('api')
			} catch {
				if (stopped) return
				setSource((current) => (current === 'api' ? current : 'local'))
			}
		}
		poll()
		const id = setInterval(() => {
			if (!stopped) poll()
		}, POLL_INTERVAL_MS)
		return () => {
			stopped = true
			clearInterval(id)
		}
	}, [noApi])

	async function send(path: string, body: unknown, local: (current: TimerState) => TimerState) {
		if (source !== 'api') {
			setState(local)
			return
		}
		const response = await fetch(`${import.meta.env.BASE_URL}api/timer/${path}`, {
			method: 'POST',
			body: body === undefined ? undefined : JSON.stringify(body),
		})
		if (response.ok) setState((await response.json()).state)
	}

	return {
		view: view(state, now),
		start: (phase: Phase, minutes: number) => {
			askAlertPermission()
			return send('start', { phase, minutes }, (current) => start(current, phase, minutes, Date.now()))
		},
		pause: () => send('pause', undefined, (current) => pause(current, Date.now())),
		resume: () => send('resume', undefined, (current) => resume(current, Date.now())),
		reset: () => send('reset', undefined, (current) => reset(current, Date.now())),
		skipPhase: () => send('skip', undefined, (current) => skipPhase(current, Date.now())),
	}
}
