// A system notification shows above other windows, even when the tab is hidden.
// The page `alert` shows only inside the tab, so it is the fallback.

const hasNotifications = () => typeof Notification !== 'undefined'

// Call this from a click handler: browsers refuse to ask without a user action.
export function askAlertPermission() {
	if (hasNotifications() && Notification.permission === 'default') {
		Notification.requestPermission()
	}
}

export function showSystemAlert(message: string) {
	if (hasNotifications() && Notification.permission === 'granted') {
		// requireInteraction keeps the notification on screen until the user closes it.
		new Notification(message, { requireInteraction: true })
		return
	}
	alert(message)
}
