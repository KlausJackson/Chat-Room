const mongoose = require('mongoose')
const { limits } = require('../config')
const { RIGHTS } = require('../utils/rights')
const UserSchema = require('./User')
const BannedIP = require('./BannedIP')

const rightsDefinition = Object.fromEntries(RIGHTS.map((right) => [right, { type: Boolean, default: false }]))

const RoomSchema = new mongoose.Schema(
	{
		name: { type: String, required: true, trim: true, maxlength: limits.roomName },
		socketRoomId: { type: String, required: true, unique: true }, // Usually this.id.toString()
		password: { type: String }, // bcrypt hash, null when the room is open
		ownerIP: { type: String, required: true },
		admins: [{
			ip: { type: String, required: true },
			rights: rightsDefinition
		}],
		rightPresets: [{
			name: { type: String, required: true },
			rights: rightsDefinition
		}],
		locked: { type: Boolean, default: false },
		maxUsers: { type: Number, default: 50, min: 1, max: 200 },
		filteredWords: [{ type: String, trim: true, lowercase: true }],
		defaultFilter: { type: Boolean, default: true },
		activeUsers: { type: [UserSchema], required: true },
		bannedIPs: { type: [BannedIP.schema], default: [] },
		hiddenStatusIPs: [{ type: String }],
		deletedAt: { type: Date, default: null }
	},
	{ timestamps: true }
)

module.exports = mongoose.model('Room', RoomSchema)
