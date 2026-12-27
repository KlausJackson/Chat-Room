const { adminAction, findTarget } = require('./adminAction')

function removeAdminHandler(io, socket) {
	adminAction(io, socket, 'removeAdmin', { ownerOnly: 'remove admins' }, ({ room, payload }) => {
		const target = findTarget(room, payload.targetSocketId)
		if (!room.admins.some((a) => a.ip === target.ipAddress)) return { message: `${target.username} is not an admin.` }

		room.admins = room.admins.filter((a) => a.ip !== target.ipAddress)
		return { message: `${target.username} is no longer an admin.` }
	})
}

module.exports = removeAdminHandler
