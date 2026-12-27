import { marked } from 'marked'
import DOMPurify from 'dompurify'

marked.setOptions({ breaks: true, gfm: true })

// No images: a remote one would reveal every reader's IP to its host. Files are shared by upload.
const ALLOWED_TAGS = [
	'p', 'br', 'strong', 'em', 'del', 'code', 'pre', 'blockquote', 'a', 'ul', 'ol', 'li', 'hr',
	'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'table', 'thead', 'tbody', 'tr', 'th', 'td'
]

const purifier = DOMPurify(window)
purifier.addHook('afterSanitizeAttributes', (node) => {
	if (node.tagName === 'A') {
		node.setAttribute('target', '_blank')
		node.setAttribute('rel', 'noopener noreferrer')
	}
})

/** Turns a message into HTML that is safe to insert into the page. */
export function renderMarkdown(text) {
	return purifier.sanitize(marked.parse(text || ''), { ALLOWED_TAGS, ALLOWED_ATTR: ['href', 'title'] })
}
