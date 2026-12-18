import { afterEach, beforeEach, describe, expect, it } from 'bun:test'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { TimerState } from '../../shared/timerModel'
import { createFileStorage, parseState } from './timerStorage'

const running: TimerState = { phase: 'work', status: 'running', durationSeconds: 1500, endsAt: 5_000_000 }
const paused: TimerState = { phase: 'break', status: 'paused', durationSeconds: 300, remainingSeconds: 120 }
const picking: TimerState = { phase: 'break', status: 'picking' }

describe('parseState', () => {
	it('accepts each of the three stored states', () => {
		expect(parseState(running)).toEqual(running)
		expect(parseState(paused)).toEqual(paused)
		expect(parseState(picking)).toEqual(picking)
	})

	it('rejects values that are not a timer state', () => {
		expect(parseState(null)).toBeNull()
		expect(parseState('running')).toBeNull()
		expect(parseState({ phase: 'nap', status: 'picking' })).toBeNull()
		expect(parseState({ phase: 'work', status: 'finished' })).toBeNull()
		expect(parseState({ phase: 'work', status: 'running', durationSeconds: 60 })).toBeNull()
		expect(parseState({ phase: 'work', status: 'paused', durationSeconds: 60 })).toBeNull()
	})
})

describe('createFileStorage', () => {
	let dir: string
	let file: string

	beforeEach(() => {
		dir = mkdtempSync(join(tmpdir(), 'cuckoo-'))
		file = join(dir, 'data', 'timer.json')
	})
	afterEach(() => rmSync(dir, { recursive: true, force: true }))

	it('load returns null when the file does not exist', () => {
		expect(createFileStorage(file).load()).toBeNull()
	})

	it('save creates the folder and load reads the state back', () => {
		const storage = createFileStorage(file)

		storage.save(running)

		expect(JSON.parse(readFileSync(file, 'utf8'))).toEqual(running)
		expect(createFileStorage(file).load()).toEqual(running)
	})

	it('save replaces the previous state', () => {
		const storage = createFileStorage(file)
		storage.save(running)

		storage.save(paused)

		expect(storage.load()).toEqual(paused)
	})

	it('load returns null when the file is not valid', () => {
		const storage = createFileStorage(file)
		storage.save(running)

		writeFileSync(file, '{ not json')
		expect(storage.load()).toBeNull()

		writeFileSync(file, JSON.stringify({ phase: 'work', status: 'running' }))
		expect(storage.load()).toBeNull()
	})
})
