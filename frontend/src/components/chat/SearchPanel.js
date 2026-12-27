import React, { useState } from 'react'
import Icon from '../ui/Icon'
import { useToast } from '../ui/Toasts'
import { request } from '../../services/socket'

function SearchPanel({ onClose }) {
	const showToast = useToast()
	const [query, setQuery] = useState('')
	const [results, setResults] = useState(null) // null until the first search

	const handleSubmit = async (e) => {
		e.preventDefault()
		if (!query.trim()) return
		try {
			setResults((await request('searchMessages', { query })).results)
		} catch (error) {
			showToast(error.message)
		}
	}

	return (
		<section className="search" aria-label="Search" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
			<form onSubmit={handleSubmit}>
				<input
					className="input"
					value={query}
					onChange={(e) => setQuery(e.target.value)}
					placeholder="Search messages, people and files"
					aria-label="Search text"
					maxLength={200}
					autoFocus
				/>
				<button type="submit" className="btn btn-primary">Search</button>
				<button type="button" className="btn-icon" onClick={onClose} aria-label="Close search">
					<Icon name="close" />
				</button>
			</form>
			{results?.length === 0 && <p className="search-empty">Nothing found. Try a shorter word.</p>}
			{results?.length > 0 && (
				<ul>
					{results.map((message) => (
						<li key={message._id}>
							<div className="message-meta">
								<strong>{message.username}</strong>
								<time dateTime={message.timestamp}>{new Date(message.timestamp).toLocaleString()}</time>
							</div>
							<p>{message.content}</p>
						</li>
					))}
				</ul>
			)}
		</section>
	)
}

export default SearchPanel
