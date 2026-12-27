const bcrypt = require('bcrypt')
const { limits } = require('../../config')
const { optionalText } = require('../../utils/validate')
const { adminAction } = require('./adminAction')

function changePasswordHandler(io, socket) {
	// An empty password removes it
	adminAction(io, socket, 'adminChangePassword', { right: 'changePassword' }, async ({ room, payload }) => {
		const password = optionalText(payload.newPassword, 'Password', limits.password)
		room.password = password ? await bcrypt.hash(password, 10) : null
		return { message: password ? 'Password updated.' : 'Password removed.' }
	})
}

module.exports = changePasswordHandler
