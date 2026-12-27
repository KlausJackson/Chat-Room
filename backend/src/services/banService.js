const BannedIP = require('../models/BannedIP')
const AppError = require('../utils/AppError')

/** Throws when the IP is banned from the whole server or from the given room. */
async function assertNotBanned(ip, room) {
	const serverBan = await BannedIP.findOne({ ipAddress: ip }).lean()
	if (serverBan) throw new AppError(`You are banned from this server. Reason: ${serverBan.reason || 'No reason provided.'}`)

	const roomBan = room?.bannedIPs.find((b) => b.ipAddress === ip)
	if (roomBan) throw new AppError(`You are banned from this room. Reason: ${roomBan.reason}`)
}

module.exports = { assertNotBanned }
