const { adminAction } = require('./adminAction')

function toggleVisibilityHandler(io, socket) {
	adminAction(io, socket, 'toggleStatusVisibility', {}, ({ room, role }) => {
		const ip = socket.currentUserIP
		const hidden = !role.isHidden
		room.hiddenStatusIPs = hidden
			? [...room.hiddenStatusIPs, ip]
			: room.hiddenStatusIPs.filter((hiddenIP) => hiddenIP !== ip)
		return { hidden, message: `Status is now ${hidden ? 'hidden' : 'visible'}.` }
	})
}

module.exports = toggleVisibilityHandler
