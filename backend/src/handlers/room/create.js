const { randomUUID } = require('crypto')
const bcrypt = require('bcrypt')
const { limits } = require('../../config')
const Room = require('../../models/Room')
const onEvent = require('../../utils/onEvent')
const { requireText, optionalText } = require('../../utils/validate')
const { assertNotBanned } = require('../../services/banService')
const { attachSocket, emitRoomDetails, leaveCurrentRoom } = require('../../services/roomService')

function createHandler(io, socket) {
	onEvent(socket, 'createRoom', async (payload) => {
		const name = requireText(payload.roomName, 'Room name', limits.roomName)
		const username = requireText(payload.username, 'Username', limits.username)
		const password = optionalText(payload.roomPassword, 'Password', limits.password)

		await assertNotBanned(socket.currentUserIP)
		await leaveCurrentRoom(io, socket)

		const user = { socketId: socket.id, sessionToken: randomUUID(), username, ipAddress: socket.currentUserIP }
		const room = new Room({
			name,
			password: password ? await bcrypt.hash(password, 10) : null,
			ownerIP: socket.currentUserIP,
			activeUsers: [user]
		})
		room.socketRoomId = room._id.toString()
		await room.save()

		attachSocket(socket, room, user)
		await emitRoomDetails(io, room._id)
		return { room: { id: room._id.toString(), name: room.name }, sessionToken: user.sessionToken }
	})
}

module.exports = createHandler
