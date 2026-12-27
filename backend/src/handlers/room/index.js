const createHandler = require('./create')
const joinHandler = require('./join')
const leaveHandler = require('./leave')

function registerRoomHandlers(io, socket) {
	createHandler(io, socket)
	joinHandler(io, socket)
	leaveHandler(io, socket)
}

module.exports = registerRoomHandlers
