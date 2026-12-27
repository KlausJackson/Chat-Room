const { randomUUID } = require('crypto')
const bcrypt = require('bcrypt')
const { limits } = require('../../config')
const AppError = require('../../utils/AppError')
const onEvent = require('../../utils/onEvent')
const withRoomLock = require('../../utils/roomLock')
const { requireText, optionalText } = require('../../utils/validate')
const { assertNotBanned } = require('../../services/banService')
const { findMessages, postSystemMessage } = require('../../services/messageService')
const {
	attachSocket,
	emitRoomDetails,
	evictSocket,
	getOpenRoom,
	getRole,
	leaveCurrentRoom
} = require('../../services/roomService')

async function assertCanEnter(room, ip, password) {
	if (room.locked && !getRole(room, ip).isAdmin) throw new AppError('This room is locked.')
	if (room.password && !(await bcrypt.compare(password, room.password))) {
		throw new AppError('Incorrect room password.')
	}
}

/** Adds a new user to the room. Returns whether the others should be told about it. */
async function enterRoom(io, room, { socket, username, password }) {
	const ip = socket.currentUserIP
	await assertCanEnter(room, ip, password)

	const user = { socketId: socket.id, sessionToken: randomUUID(), username, ipAddress: ip }
	const index = room.activeUsers.findIndex((u) => u.username.toLowerCase() === username.toLowerCase())
	if (index === -1) {
		if (room.activeUsers.length >= room.maxUsers) throw new AppError('Room is full.')
		room.activeUsers.push(user)
		return { user, isNew: true }
	}

	// The name is only free if it is the same person coming back after losing their connection.
	const existing = room.activeUsers[index]
	const isSamePerson = existing.ipAddress === ip && !io.sockets.sockets.has(existing.socketId)
	if (!isSamePerson) throw new AppError('Username already taken in this room.')
	room.activeUsers.splice(index, 1, user)
	return { user, isNew: false }
}

/** Reconnect/reload: moves an existing user to the new socket. */
function resumeSession(io, room, user, socket) {
	if (user.socketId !== socket.id) {
		evictSocket(io, user.socketId, room, 'This session was opened somewhere else.')
	}
	user.socketId = socket.id
	return { user, isNew: false }
}

function joinHandler(io, socket) {
	onEvent(socket, 'joinRoom', async (payload) => {
		const roomId = requireText(payload.roomId, 'Room ID')
		const username = requireText(payload.username, 'Username', limits.username)
		const password = optionalText(payload.roomPassword, 'Password', limits.password)
		const sessionToken = optionalText(payload.sessionToken, 'Session')

		if (socket.currentRoomId === roomId) throw new AppError('You are already in this room.')
		await leaveCurrentRoom(io, socket)

		return withRoomLock(roomId, async () => {
			const room = await getOpenRoom(roomId)
			await assertNotBanned(socket.currentUserIP, room)

			const session = sessionToken && room.activeUsers.find((u) => u.sessionToken === sessionToken)
			const { user, isNew } = session
				? resumeSession(io, room, session, socket)
				: await enterRoom(io, room, { socket, username, password })
			await room.save()

			attachSocket(socket, room, user)
			socket.emit('loadMessages', await findMessages(room._id, {}, limits.history))
			if (isNew) await postSystemMessage(io, room._id, `${user.username} has joined.`)
			await emitRoomDetails(io, room._id)

			return { room: { id: room._id.toString(), name: room.name }, sessionToken: user.sessionToken }
		})
	})
}

module.exports = joinHandler
