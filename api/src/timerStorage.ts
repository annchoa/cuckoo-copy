import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import type { TimerState } from '../../shared/timerModel'

export interface TimerStorage {
	load(): TimerState | null
	save(state: TimerState): void
}

export const noStorage: TimerStorage = { load: () => null, save: () => {} }

function isPhase(value: unknown) {
	return value === 'work' || value === 'break'
}

function isNumber(value: unknown) {
	return typeof value === 'number' && Number.isFinite(value)
}

// A file can hold anything, so check the shape before the timer trusts it.
export function parseState(value: unknown): TimerState | null {
	if (typeof value !== 'object' || value === null) return null
	const state = value as Record<string, unknown>
	if (!isPhase(state.phase)) return null

	if (state.status === 'picking') {
		return { phase: state.phase as TimerState['phase'], status: 'picking' }
	}
	if (state.status === 'running' && isNumber(state.durationSeconds) && isNumber(state.endsAt)) {
		return state as TimerState
	}
	if (state.status === 'paused' && isNumber(state.durationSeconds) && isNumber(state.remainingSeconds)) {
		return state as TimerState
	}
	return null
}

export function createFileStorage(path: string): TimerStorage {
	return {
		load() {
			try {
				return parseState(JSON.parse(readFileSync(path, 'utf8')))
			} catch {
				return null
			}
		},
		save(state) {
			// Write to a temporary file and rename it, so a crash never leaves half a file.
			mkdirSync(dirname(path), { recursive: true })
			const temporary = `${path}.tmp`
			writeFileSync(temporary, JSON.stringify(state))
			renameSync(temporary, path)
		},
	}
}
