const { limits } = require('../../config')
const AppError = require('../../utils/AppError')
const { ALL_RIGHTS } = require('../../utils/rights')
const { getRole } = require('../../services/roomService')
const { adminAction, findTarget } = require('./adminAction')

function makeAdminHandler(io, socket) {
	adminAction(io, socket, 'adminMakeAdmin', { ownerOnly: 'promote others to admin' }, ({ room, payload }) => {
		const target = findTarget(room, payload.targetUserSocketId)
		if (getRole(room, target.ipAddress).isAdmin) return { message: `${target.username} is already an admin.` }
		if (room.admins.length >= limits.admins) throw new AppError(`Maximum of ${limits.admins} admins reached.`)

		room.admins.push({ ip: target.ipAddress, rights: { ...ALL_RIGHTS } })
		return { message: `${target.username} is now an admin.` }
	})
}

module.exports = makeAdminHandler
