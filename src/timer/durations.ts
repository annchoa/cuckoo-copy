import type { Phase } from '../../shared/timerModel'

// Minutes offered as bubbles. The original site loaded these from its server,
// so these values are a guess based on the pomodoro technique.
export const DURATIONS: Record<Phase, number[]> = {
	work: [15, 25, 30, 45, 60],
	break: [5, 10, 15, 20],
}
