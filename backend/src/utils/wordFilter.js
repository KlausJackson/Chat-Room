const Filter = require('bad-words')

const defaultFilter = new Filter()

function containsDefaultBadWord(text) {
	return defaultFilter.isProfane(text)
}

/** Matches whole words only, in any language (\b only understands English letters). */
function containsWord(text, words) {
	return words.some((word) => {
		const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
		return new RegExp(`(?<![\\p{L}\\p{N}_])${escaped}(?![\\p{L}\\p{N}_])`, 'iu').test(text)
	})
}

module.exports = { containsDefaultBadWord, containsWord }
