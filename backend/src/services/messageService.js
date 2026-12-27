const Message = require('../models/Message')

/** What clients may see of a message. Leaves out the sender's IP. */
function toPublicMessage(message) {
	const { _id, username, type, content, fileInfo, timestamp } = message
	return { _id, username, type, content, timestamp, ...(type === 'file' && { fileInfo }) }
}

/** Saves a message and sends it to everyone in the room. */
async function postMessage(io, data) {
	const message = toPublicMessage((await Message.create(data)).toObject())
	io.to(String(data.roomId)).emit('newMessage', message)
	return message
}

function postSystemMessage(io, roomId, content) {
	return postMessage(io, { roomId, content, type: 'system', senderIP: 'SYSTEM', username: 'System' })
}

/** The newest messages matching the query, oldest first. */
async function findMessages(roomId, query, limit) {
	const messages = await Message.find({ ...query, roomId, deletedAt: null })
		.sort({ timestamp: -1 })
		.limit(limit)
		.lean()
	return messages.reverse().map(toPublicMessage)
}

function softDeleteMessages(roomId) {
	return Message.updateMany({ roomId, deletedAt: null }, { deletedAt: new Date() })
}

module.exports = { postMessage, postSystemMessage, findMessages, softDeleteMessages }
