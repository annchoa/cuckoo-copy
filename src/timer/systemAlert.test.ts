import { afterEach, describe, expect, it, vi } from 'vitest'
import { askAlertPermission, showSystemAlert } from './systemAlert'

function stubNotification(permission: NotificationPermission) {
	const shown: { title: string; options?: NotificationOptions }[] = []
	class FakeNotification {
		static permission = permission
		static requestPermission = vi.fn(async () => permission)
		constructor(title: string, options?: NotificationOptions) {
			shown.push({ title, options })
		}
	}
	vi.stubGlobal('Notification', FakeNotification)
	return { shown, FakeNotification }
}

afterEach(() => {
	vi.unstubAllGlobals()
})

describe('showSystemAlert', () => {
	it('shows a system notification when the user allowed it', () => {
		const { shown } = stubNotification('granted')
		const fallback = vi.fn()
		vi.stubGlobal('alert', fallback)

		showSystemAlert('Work time is up')

		expect(shown).toHaveLength(1)
		expect(shown[0].title).toBe('Work time is up')
		expect(shown[0].options?.requireInteraction).toBe(true)
		expect(fallback).not.toHaveBeenCalled()
	})

	it('falls back to the page alert when the user denied it', () => {
		const { shown } = stubNotification('denied')
		const fallback = vi.fn()
		vi.stubGlobal('alert', fallback)

		showSystemAlert('Break time is up')

		expect(shown).toHaveLength(0)
		expect(fallback).toHaveBeenCalledWith('Break time is up')
	})

	it('falls back to the page alert when the browser has no notifications', () => {
		const fallback = vi.fn()
		vi.stubGlobal('alert', fallback)

		showSystemAlert('Break time is up')

		expect(fallback).toHaveBeenCalledWith('Break time is up')
	})
})

describe('askAlertPermission', () => {
	it('asks once while the permission is undecided', () => {
		const { FakeNotification } = stubNotification('default')

		askAlertPermission()

		expect(FakeNotification.requestPermission).toHaveBeenCalledOnce()
	})

	it('does not ask again after the user decided', () => {
		const { FakeNotification } = stubNotification('denied')

		askAlertPermission()

		expect(FakeNotification.requestPermission).not.toHaveBeenCalled()
	})

	it('does nothing when the browser has no notifications', () => {
		expect(() => askAlertPermission()).not.toThrow()
	})
})
