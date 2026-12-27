const config = require('../config')

function getUserIP(socket) {
	const { headers, address } = socket.handshake
	if (config.trustProxy && headers['x-forwarded-for']) {
		return headers['x-forwarded-for'].split(',')[0].trim()
	}
	// IPv4 clients show up as "::ffff:1.2.3.4" on a dual-stack server
	return (address || 'unknown').replace(/^::ffff:/, '')
}

module.exports = { getUserIP }
