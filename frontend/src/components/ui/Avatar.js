import React from 'react'

const HUES = [12, 38, 84, 150, 174, 204, 262, 330]

function getHue(name) {
	let hash = 0
	for (const char of name) hash = (hash * 31 + char.codePointAt(0)) | 0
	return HUES[Math.abs(hash) % HUES.length]
}

/** A colored initial. The same name always gets the same color. */
function Avatar({ name }) {
	return (
		<span className="avatar" style={{ '--hue': getHue(name) }} aria-hidden="true">
			{[...name][0].toUpperCase()}
		</span>
	)
}

export default Avatar
