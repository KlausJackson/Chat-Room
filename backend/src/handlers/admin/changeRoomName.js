const { limits } = require('../../config')
const { requireText } = require('../../utils/validate')
const { adminAction } = require('./adminAction')

function changeRoomNameHandler(io, socket) {
	adminAction(io, socket, 'changeRoomName', { ownerOnly: 'rename the room' }, ({ room, payload }) => {
		const oldName = room.name
		room.name = requireText(payload.newName, 'Room name', limits.roomName)
		return {
			message: 'Room name updated.',
			announcement: `Room name changed from "${oldName}" to "${room.name}".`
		}
	})
}

module.exports = changeRoomNameHandler
