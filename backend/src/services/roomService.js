const { isValidObjectId } = require('mongoose')
const Room = require('../models/Room')
const AppError = require('../utils/AppError')
const withRoomLock = require('../utils/roomLock')
const { ALL_RIGHTS, pickRights } = require('../utils/rights')
const { postSystemMessage, softDeleteMessages } = require('./messageService')

async function getOpenRoom(roomId) {
	const room = isValidObjectId(roomId) && (await Room.findOne({ _id: roomId, deletedAt: null }))
	if (!room) throw new AppError('Room not found.')
	return room
}

/** The true role of an IP in a room, regardless of hidden status. */
function getRole(room, ip) {
	const isOwner = room.ownerIP === ip
	const adminEntry = room.admins.find((a) => a.ip === ip)
	return {
		isOwner,
		isAdmin: isOwner || Boolean(adminEntry),
		isHidden: room.hiddenStatusIPs.includes(ip),
		rights: isOwner ? ALL_RIGHTS : pickRights(adminEntry?.rights)
	}
}

/** What regular users see: hidden admins look like everybody else. */
function toPublicUser(room, user) {
	const role = getRole(room, user.ipAddress)
	const showRole = !role.isHidden
	return {
		socketId: user.socketId,
		username: user.username,
		isOwner: showRole && role.isOwner,
		isAdmin: showRole && role.isAdmin
	}
}

/** Admins see IPs and true roles, they need both to manage the room. */
function toAdminUser(room, user) {
	return {
		socketId: user.socketId,
		username: user.username,
		ipAddress: user.ipAddress,
		...getRole(room, user.ipAddress)
	}
}

/** Sends every user in the room the room details they are allowed to see. */
async function emitRoomDetails(io, roomId) {
	const room = await Room.findOne({ _id: roomId, deletedAt: null }).lean()
	if (!room) return

	const details = {
		id: room._id.toString(),
		name: room.name,
		locked: room.locked,
		hasPassword: Boolean(room.password),
		maxUsers: room.maxUsers,
		useDefaultFilter: room.defaultFilter
	}
	const publicDetails = { ...details, users: room.activeUsers.map((u) => toPublicUser(room, u)) }
	const adminDetails = {
		...details,
		users: room.activeUsers.map((u) => toAdminUser(room, u)),
		rightPresets: room.rightPresets,
		customFilteredWords: room.filteredWords,
		bannedIPs: room.bannedIPs
	}

	for (const user of room.activeUsers) {
		const socket = io.sockets.sockets.get(user.socketId)
		if (!socket) continue

		const { isOwner, isAdmin, isHidden, rights } = getRole(room, user.ipAddress)
		socket.emit('personalStatus', { isOwner, isAdmin, isHidden, myRights: rights })
		if (isAdmin) socket.emit('adminRoomDetailsUpdated', adminDetails)
		else socket.emit('roomDetailsUpdated', publicDetails)
	}
}

/** Marks a socket as being in a room. */
function attachSocket(socket, room, user) {
	socket.join(room.socketRoomId)
	socket.currentRoomId = room._id.toString()
	socket.currentUsername = user.username
	socket.sessionToken = user.sessionToken
}

function detachSocket(socket) {
	if (socket.currentRoomId) socket.leave(socket.currentRoomId)
	delete socket.currentRoomId
	delete socket.currentUsername
	delete socket.sessionToken
}

/** Tells a user they were removed and takes them out of the room. */
function evictSocket(io, socketId, room, reason) {
	const socket = io.sockets.sockets.get(socketId)
	if (!socket) return
	socket.emit('kicked', { roomName: room.name, reason })
	detachSocket(socket)
}

/**
 * Removes the users matching `shouldRemove`. The room and its messages are
 * soft-deleted when nobody is left.
 */
async function removeUsers(io, roomId, shouldRemove) {
	await withRoomLock(roomId, async () => {
		const room = await Room.findOne({ _id: roomId, deletedAt: null })
		if (!room) return

		const removed = room.activeUsers.filter(shouldRemove)
		if (removed.length === 0) return // e.g. they reconnected in the meantime

		room.activeUsers = room.activeUsers.filter((u) => !shouldRemove(u))
		if (room.activeUsers.length === 0) {
			room.deletedAt = new Date()
			await room.save()
			await softDeleteMessages(room._id)
			return
		}

		await room.save()
		for (const user of removed) await postSystemMessage(io, room._id, `${user.username} has left.`)
		await emitRoomDetails(io, room._id)
	})
}

/** Takes a socket out of its current room, if it is in one. */
async function leaveCurrentRoom(io, socket) {
	const { currentRoomId } = socket
	if (!currentRoomId) return
	detachSocket(socket)
	await removeUsers(io, currentRoomId, (u) => u.socketId === socket.id)
}

/** Cleans up users that were still stored when the server last stopped. */
async function removeStaleUsers(io) {
	const rooms = await Room.find({ deletedAt: null }).select('_id').lean()
	for (const { _id } of rooms) {
		await removeUsers(io, _id, (u) => !io.sockets.sockets.has(u.socketId))
	}
}

module.exports = {
	getOpenRoom,
	getRole,
	emitRoomDetails,
	attachSocket,
	evictSocket,
	removeUsers,
	leaveCurrentRoom,
	removeStaleUsers
}
