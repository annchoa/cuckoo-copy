import magpie from './assets/urraca.png'
import { Bubbles } from './components/Bubbles'
import { DURATIONS } from './timer/durations'
import { formatRemaining, progressPercent } from '../shared/timerModel'
import { useTimer } from './timer/useTimer'

const PHASE_LABEL = { work: 'Work Time', break: 'Break Time' } as const
const SKIP_LABEL = { work: 'Have a-break', break: 'Skip-break' } as const

export function App() {
	const timer = useTimer()
	const state = timer.view
	const isPicking = state.status === 'picking'
	const isFinished = state.status === 'finished'

	const className = ['app', `app--${state.phase}`, `app--${state.status}`].join(' ')

	return (
		<div className={className}>
			<div className="progress-bar" style={{ height: `${progressPercent(state)}%` }} />
			<img className="logo" src={magpie} alt="Cuckoo" />
			<div className="session-type">{PHASE_LABEL[state.phase]}</div>

			{isPicking && (
				<Bubbles
					minutes={DURATIONS[state.phase]}
					skipLabel={SKIP_LABEL[state.phase]}
					onPick={(minutes) => timer.start(state.phase, minutes)}
					onSkip={timer.skipPhase}
				/>
			)}

			{!isPicking && (
				<button type="button" className="btn--reset" onClick={timer.reset}>
					Reset
				</button>
			)}

			{!isPicking && (
				<div className="timer">
					{isFinished ? (
						<div className="timer__finished">Time is up</div>
					) : (
						<button
							type="button"
							className="timer__display"
							title={state.status === 'running' ? 'Pause' : undefined}
							onClick={state.status === 'running' ? timer.pause : undefined}
						>
							{formatRemaining(state.remainingSeconds)}
						</button>
					)}

					{state.status === 'paused' && (
						<div className="link-events">
							<button type="button" className="link-event" onClick={timer.resume}>
								Play
							</button>
						</div>
					)}
				</div>
			)}
		</div>
	)
}
