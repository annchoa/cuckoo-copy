import { describe, expect, it } from 'bun:test'
import type { TimerState } from '../../shared/timerModel'
import { createTimerStore } from './timerStore'
import type { TimerStorage } from './timerStorage'

const T0 = 1_000_000

function fakeStorage(initial: TimerState | null = null) {
	const saved: TimerState[] = []
	const storage: TimerStorage = {
		load: () => initial,
		save: (state) => {
			saved.push(state)
		},
	}
	return { storage, saved }
}

describe('timerStore storage', () => {
	it('starts from the stored state', () => {
		const stored: TimerState = { phase: 'work', status: 'running', durationSeconds: 60, endsAt: T0 + 30_000 }
		const { storage } = fakeStorage(stored)

		const store = createTimerStore(() => T0, storage)

		expect(store.state()).toEqual(stored)
		expect(store.view().remainingSeconds).toBe(30)
	})

	it('starts from the initial state when nothing is stored', () => {
		const { storage } = fakeStorage(null)

		expect(createTimerStore(() => T0, storage).state()).toEqual({ phase: 'work', status: 'picking' })
	})

	it('saves the state after each change', () => {
		const { storage, saved } = fakeStorage()
		const store = createTimerStore(() => T0, storage)

		store.start('work', 1)
		store.pause()
		store.reset()

		expect(saved.map((state) => state.status)).toEqual(['running', 'paused', 'picking'])
	})

	it('does not save when the state is only read', () => {
		const { storage, saved } = fakeStorage()
		const store = createTimerStore(() => T0, storage)

		store.state()
		store.view()

		expect(saved).toEqual([])
	})
})
