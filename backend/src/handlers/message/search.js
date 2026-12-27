const { limits } = require('../../config')
const AppError = require('../../utils/AppError')
const onEvent = require('../../utils/onEvent')
const { requireText } = require('../../utils/validate')
const { findMessages } = require('../../services/messageService')

function searchHandler(io, socket) {
	onEvent(socket, 'searchMessages', async ({ query }) => {
		if (!socket.currentRoomId) throw new AppError('You must be in a room to search.')

		const text = requireText(query, 'Search query', 200)
		const regex = new RegExp(text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
		const matches = {
			type: { $ne: 'system' },
			$or: [{ content: regex }, { username: regex }, { 'fileInfo.name': regex }]
		}
		return { results: await findMessages(socket.currentRoomId, matches, limits.searchResults) }
	})
}

module.exports = searchHandler
