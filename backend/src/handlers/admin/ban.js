const AppError = require('../../utils/AppError')
const { requireText, optionalText } = require('../../utils/validate')
const { evictSocket, getRole } = require('../../services/roomService')
const { adminAction } = require('./adminAction')

function banHandler(io, socket) {
	adminAction(io, socket, 'adminBanIP', { right: 'ban' }, ({ room, role, payload }) => {
		const ip = requireText(payload.ipToBan, 'IP address', 45)
		const reason = optionalText(payload.reason, 'Reason', 200) || 'No reason provided.'

		const targetRole = getRole(room, ip)
		if (targetRole.isOwner) throw new AppError('Cannot ban the room owner.')
		if (targetRole.isAdmin && !role.isOwner) throw new AppError('Only the room owner can ban other admins.')
		if (room.bannedIPs.some((b) => b.ipAddress === ip)) return { message: `IP ${ip} is already banned.` }

		room.bannedIPs.push({ ipAddress: ip, reason, bannedByAdminIP: socket.currentUserIP })
		room.admins = room.admins.filter((a) => a.ip !== ip)

		// Several people can share one IP, the ban removes all of them
		const targets = room.activeUsers.filter((u) => u.ipAddress === ip)
		targets.forEach((u) => evictSocket(io, u.socketId, room, `Banned: ${reason}`))
		room.activeUsers = room.activeUsers.filter((u) => u.ipAddress !== ip)

		// Everyone can read the announcement, so it must not contain the IP
		const names = targets.map((u) => u.username).join(', ')
		return {
			message: `IP ${ip} has been banned.`,
			announcement: names && `${names} ${targets.length > 1 ? 'have' : 'has'} been banned.`
		}
	})

	adminAction(io, socket, 'adminUnbanIP', { right: 'ban' }, ({ room, payload }) => {
		const ip = requireText(payload.ipToUnban, 'IP address', 45)
		if (!room.bannedIPs.some((b) => b.ipAddress === ip)) throw new AppError('IP is not banned.')

		room.bannedIPs = room.bannedIPs.filter((b) => b.ipAddress !== ip)
		return { message: `IP ${ip} has been unbanned.` }
	})
}

module.exports = banHandler
