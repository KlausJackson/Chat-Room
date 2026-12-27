/** Copies text. navigator.clipboard only exists on HTTPS and localhost, so LAN users need the fallback. */
export async function copyText(text) {
	if (navigator.clipboard) return navigator.clipboard.writeText(text)

	const field = document.createElement('textarea')
	field.value = text
	field.style.position = 'fixed'
	field.style.opacity = '0'
	document.body.appendChild(field)
	field.select()
	const copied = document.execCommand('copy')
	field.remove()
	if (!copied) throw new Error('Could not copy.')
}
