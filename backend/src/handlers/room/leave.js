const { disconnectGraceMs } = require('../../config')
const onEvent = require('../../utils/onEvent')
const { leaveCurrentRoom, removeUsers } = require('../../services/roomService')

function leaveHandler(io, socket) {
	onEvent(socket, 'leaveRoom', () => leaveCurrentRoom(io, socket))

	socket.on('disconnect', () => {
		const { currentRoomId } = socket
		if (!currentRoomId) return

		// A page refresh also disconnects, so wait before removing the user. If they come
		// back their entry gets a new socket ID and nothing matches here any more.
		setTimeout(() => {
			removeUsers(io, currentRoomId, (u) => u.socketId === socket.id)
				.catch((error) => console.error('Error removing disconnected user:', error))
		}, disconnectGraceMs)
	})
}

module.exports = leaveHandler
