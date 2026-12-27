const { adminAction } = require('./adminAction')

function toggleLockHandler(io, socket) {
	adminAction(io, socket, 'toggleLockRoom', { right: 'lock' }, ({ room }) => {
		room.locked = !room.locked
		const message = `Room is now ${room.locked ? 'locked' : 'unlocked'}.`
		return { locked: room.locked, message, announcement: message }
	})
}

module.exports = toggleLockHandler
