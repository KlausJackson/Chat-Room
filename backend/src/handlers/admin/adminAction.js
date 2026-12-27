const AppError = require('../../utils/AppError')
const onEvent = require('../../utils/onEvent')
const withRoomLock = require('../../utils/roomLock')
const { postSystemMessage } = require('../../services/messageService')
const { emitRoomDetails, getOpenRoom, getRole } = require('../../services/roomService')

/**
 * Registers an event that only admins may use. Takes care of permissions, saving
 * the room and updating everyone in it, so handlers only have to change the room.
 *
 * @param {object} access
 * @param {string} [access.right] - right an admin needs (the owner has them all)
 * @param {string} [access.ownerOnly] - what only the owner can do, e.g. "rename the room"
 * @param {function} handler - gets ({ room, role, payload }) and returns the reply.
 *   A returned `announcement` is posted in the room as a system message.
 */
function adminAction(io, socket, event, { right, ownerOnly }, handler) {
	onEvent(socket, event, async (payload) => {
		const { currentRoomId, currentUserIP } = socket
		if (!currentRoomId) throw new AppError('You must be in a room to do that.')

		return withRoomLock(currentRoomId, async () => {
			const room = await getOpenRoom(currentRoomId)
			const role = getRole(room, currentUserIP)
			if (!role.isAdmin) throw new AppError('You are not an admin of this room.')
			if (ownerOnly && !role.isOwner) throw new AppError(`Only the room owner can ${ownerOnly}.`)
			if (right && !role.rights[right]) throw new AppError(`You do not have the "${right}" right.`)

			const { announcement, ...reply } = await handler({ room, role, payload })
			await room.save()
			if (announcement) await postSystemMessage(io, room._id, announcement)
			await emitRoomDetails(io, room._id)
			return reply
		})
	})
}

/** Finds an active user by socket ID. */
function findTarget(room, socketId) {
	const user = room.activeUsers.find((u) => u.socketId === socketId)
	if (!user) throw new AppError('User not found in this room.')
	return user
}

module.exports = { adminAction, findTarget }
