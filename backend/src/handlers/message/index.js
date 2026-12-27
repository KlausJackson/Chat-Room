const sendHandler = require('./send')
const searchHandler = require('./search')

function registerMessageHandlers(io, socket) {
	sendHandler(io, socket)
	searchHandler(io, socket)
}

module.exports = registerMessageHandlers
