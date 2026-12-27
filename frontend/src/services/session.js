const KEY = 'chatSession'

/**
 * The current room, kept per browser tab so that a page refresh can resume it:
 * { roomId, roomName, username, token }
 */
export function loadSession() {
	try {
		return JSON.parse(sessionStorage.getItem(KEY))
	} catch {
		return null
	}
}

export function saveSession(session) {
	sessionStorage.setItem(KEY, JSON.stringify(session))
}

export function clearSession() {
	sessionStorage.removeItem(KEY)
}
