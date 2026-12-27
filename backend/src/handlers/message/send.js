const { limits } = require('../../config')
const AppError = require('../../utils/AppError')
const onEvent = require('../../utils/onEvent')
const { requireText } = require('../../utils/validate')
const { containsDefaultBadWord, containsWord } = require('../../utils/wordFilter')
const { getOpenRoom } = require('../../services/roomService')
const { postMessage } = require('../../services/messageService')

function sendHandler(io, socket) {
	onEvent(socket, 'sendMessage', async ({ messageText }) => {
		const { currentRoomId, currentUsername, currentUserIP } = socket
		if (!currentRoomId) throw new AppError('You must be in a room to send messages.')

		const content = requireText(messageText, 'Message', limits.messageLength)
		const room = await getOpenRoom(currentRoomId)

		if (room.defaultFilter && containsDefaultBadWord(content)) {
			throw new AppError('Your message contains inappropriate language.')
		}
		if (containsWord(content, room.filteredWords)) {
			throw new AppError('Your message contains a word that is blocked in this room.')
		}

		await postMessage(io, {
			roomId: currentRoomId,
			senderIP: currentUserIP,
			username: currentUsername,
			type: 'text',
			content
		})
	})
}

module.exports = sendHandler
