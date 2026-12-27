const AppError = require('../../utils/AppError')
const { adminAction } = require('./adminAction')

const MAX_WORDS = 200
const MAX_WORD_LENGTH = 50

function setFilterHandler(io, socket) {
	adminAction(io, socket, 'adminSetFilteredWords', { right: 'setBadWords' }, ({ room, payload }) => {
		if (!Array.isArray(payload.filteredWords)) throw new AppError('Filtered words must be a list.')

		const words = payload.filteredWords
			.filter((w) => typeof w === 'string')
			.map((w) => w.trim().toLowerCase().slice(0, MAX_WORD_LENGTH))
			.filter(Boolean)
		room.filteredWords = [...new Set(words)].slice(0, MAX_WORDS)
		return { message: 'Filtered words updated.', filteredWords: [...room.filteredWords] }
	})

	adminAction(io, socket, 'adminToggleDefaultFilter', { right: 'setBadWords' }, ({ room }) => {
		room.defaultFilter = !room.defaultFilter
		return {
			defaultFilter: room.defaultFilter,
			message: `Default filter is now ${room.defaultFilter ? 'enabled' : 'disabled'}.`
		}
	})
}

module.exports = setFilterHandler
