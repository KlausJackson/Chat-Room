const registerRoomHandlers = require('./room')
const registerAdminHandlers = require('./admin')
const registerMessageHandlers = require('./message')

/**
 * Registers all socket event handlers for a connected socket.
 */
function registerHandlers(io, socket) {
	registerRoomHandlers(io, socket)
	registerAdminHandlers(io, socket)
	registerMessageHandlers(io, socket)
}

module.exports = registerHandlers
