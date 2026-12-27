const AppError = require('./AppError')

/** Returns the trimmed text, or throws when it is missing or too long. */
function requireText(value, label, maxLength) {
	const text = optionalText(value, label, maxLength)
	if (!text) throw new AppError(`${label} is required.`)
	return text
}

/** Same as requireText, but returns '' when nothing was given. */
function optionalText(value, label, maxLength) {
	const text = typeof value === 'string' ? value.trim() : ''
	if (maxLength && text.length > maxLength) {
		throw new AppError(`${label} cannot exceed ${maxLength} characters.`)
	}
	return text
}

module.exports = { requireText, optionalText }
