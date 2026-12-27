import io from 'socket.io-client'

export const BACKEND_URL =
	process.env.REACT_APP_BACKEND_URL || `${window.location.protocol}//${window.location.hostname}:3000`

const REPLY_TIMEOUT_MS = 10000

export const socket = io(BACKEND_URL)

/** Sends an event and resolves with the server's reply. Rejects with a readable Error. */
export async function request(event, payload = {}) {
	if (!socket.connected) throw new Error('You are offline. Trying to reconnect…')

	let reply
	try {
		reply = await socket.timeout(REPLY_TIMEOUT_MS).emitWithAck(event, payload)
	} catch {
		throw new Error('The server did not answer. Please try again.')
	}
	if (reply.error) throw new Error(reply.error)
	return reply
}
