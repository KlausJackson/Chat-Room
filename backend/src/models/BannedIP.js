const mongoose = require('mongoose')

const BannedIPSchema = new mongoose.Schema(
	{
		ipAddress: { type: String, required: true },
		reason: { type: String },
		bannedByAdminIP: { type: String } // IP of admin who banned
	},
	{ timestamps: { createdAt: 'bannedAt' } }
)

// The model holds server-wide bans, the schema is also used for each room's own bans.
module.exports = mongoose.model('BannedIP', BannedIPSchema)
