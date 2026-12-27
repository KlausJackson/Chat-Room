const AppError = require('../../utils/AppError')
const { adminAction, findTarget } = require('./adminAction')

function transferOwnershipHandler(io, socket) {
	adminAction(io, socket, 'transferOwnership', { ownerOnly: 'transfer ownership' }, ({ room, payload }) => {
		const target = findTarget(room, payload.targetUserSocketId)

		// Roles belong to an IP address, so someone on the owner's own network already is the owner
		if (target.ipAddress === room.ownerIP) throw new AppError('They are already the owner.')

		room.ownerIP = target.ipAddress
		room.admins = room.admins.filter((a) => a.ip !== target.ipAddress)
		return { message: `Ownership transferred to ${target.username}.` }
	})
}

module.exports = transferOwnershipHandler
