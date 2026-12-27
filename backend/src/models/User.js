const mongoose = require('mongoose')
const { limits } = require('../config')

/** A user currently in a room. Only ever stored inside Room.activeUsers. */
const UserSchema = new mongoose.Schema(
	{
		socketId: { type: String, required: true },
		sessionToken: { type: String, required: true }, // Secret: lets this user reconnect. Never send it to others.
		username: { type: String, required: true, maxlength: limits.username },
		ipAddress: { type: String, required: true }
	},
	{ _id: false }
) // No separate _id for subdocuments unless needed

module.exports = UserSchema
