const { requireText } = require('../../utils/validate')
const AppError = require('../../utils/AppError')
const { pickRights } = require('../../utils/rights')
const { adminAction, findTarget } = require('./adminAction')

function setRightsHandler(io, socket) {
	adminAction(io, socket, 'setAdminRights', { ownerOnly: 'set admin rights' }, ({ room, payload }) => {
		const target = findTarget(room, payload.targetSocketId)
		const admin = room.admins.find((a) => a.ip === target.ipAddress)
		if (!admin) throw new AppError('Target user is not an admin.')

		admin.rights = pickRights(payload.newRights)
		return { message: 'Admin rights updated.' }
	})

	adminAction(io, socket, 'createRightPreset', { ownerOnly: 'create presets' }, ({ room, payload }) => {
		const name = requireText(payload.presetName, 'Preset name', 50)
		const rights = pickRights(payload.presetRights)

		const existing = room.rightPresets.find((p) => p.name === name)
		if (existing) existing.rights = rights
		else room.rightPresets.push({ name, rights })
		return { message: 'Preset saved.' }
	})
}

module.exports = setRightsHandler
