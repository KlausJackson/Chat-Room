const AppError = require('../../utils/AppError')
const { optionalText } = require('../../utils/validate')
const { evictSocket, getRole } = require('../../services/roomService')
const { adminAction, findTarget } = require('./adminAction')

function kickHandler(io, socket) {
	adminAction(io, socket, 'kickUser', { right: 'kick' }, ({ room, role, payload }) => {
		const target = findTarget(room, payload.socketIdToKick)
		const reason = optionalText(payload.reason, 'Reason', 200) || 'No reason provided.'

		if (target.socketId === socket.id) throw new AppError('You cannot kick yourself.')
		if (!role.isOwner) {
			const targetRole = getRole(room, target.ipAddress)
			if (targetRole.isOwner) throw new AppError('Cannot kick the room owner.')
			if (targetRole.isAdmin) throw new AppError('Only the room owner can kick admins.')
		}

		evictSocket(io, target.socketId, room, reason)
		room.activeUsers = room.activeUsers.filter((u) => u.socketId !== target.socketId)
		return { message: `${target.username} kicked.`, announcement: `${target.username} has been kicked.` }
	})
}

module.exports = kickHandler
