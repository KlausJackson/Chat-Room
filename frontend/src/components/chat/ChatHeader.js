import React from 'react'
import Icon from '../ui/Icon'

function getSubtitle({ users, locked, hasPassword }, isOnline) {
	if (!isOnline) return 'Reconnecting…'
	const parts = [`${users.length} ${users.length === 1 ? 'person' : 'people'} here`]
	if (locked) parts.push('locked')
	if (hasPassword) parts.push('password protected')
	return parts.join(', ')
}

function ChatHeader({ name, roomInfo, isOnline, isSearchOpen, onOpenSidebar, onToggleSearch, onLeave }) {
	return (
		<header className="chat-header">
			<button className="btn-icon mobile-only" onClick={onOpenSidebar} aria-label="Show people and settings">
				<Icon name="users" />
			</button>
			<div className="chat-title">
				<h1>{name}</h1>
				<p className={isOnline ? '' : 'is-offline'}>{getSubtitle(roomInfo, isOnline)}</p>
			</div>
			<button className="btn-icon" onClick={onToggleSearch} aria-label="Search messages" aria-pressed={isSearchOpen}>
				<Icon name="search" />
			</button>
			<button className="btn btn-quiet" onClick={onLeave}>
				<Icon name="leave" size={18} /> Leave
			</button>
		</header>
	)
}

export default ChatHeader
