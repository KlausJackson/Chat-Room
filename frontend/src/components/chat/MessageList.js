import React, { useLayoutEffect, useRef } from 'react'
import MessageItem from './MessageItem'

const NEAR_BOTTOM_PX = 120
const GROUP_WINDOW_MS = 5 * 60 * 1000

/** Messages sent shortly after each other by the same person are shown as one group. */
function continuesGroup(message, previous) {
	return (
		previous &&
		message.type !== 'system' &&
		previous.type !== 'system' &&
		previous.username === message.username &&
		new Date(message.timestamp) - new Date(previous.timestamp) < GROUP_WINDOW_MS
	)
}

function MessageList({ messages, currentUser }) {
	const listRef = useRef(null)
	const isNearBottom = useRef(true)

	const scrollToBottom = () => {
		listRef.current.scrollTop = listRef.current.scrollHeight
	}

	const handleScroll = () => {
		const { scrollHeight, scrollTop, clientHeight } = listRef.current
		isNearBottom.current = scrollHeight - scrollTop - clientHeight < NEAR_BOTTOM_PX
	}

	// Follow new messages, but do not pull someone away from older ones they are reading
	useLayoutEffect(() => {
		const isOwnMessage = messages[messages.length - 1]?.username === currentUser
		if (isNearBottom.current || isOwnMessage) scrollToBottom()
	}, [messages, currentUser])

	return (
		<div
			ref={listRef}
			className="messages"
			onScroll={handleScroll}
			onLoadCapture={() => isNearBottom.current && scrollToBottom()} // images grow once loaded
			role="log"
			aria-label="Messages"
			tabIndex={0}
		>
			{messages.map((message, i) => (
				<MessageItem
					key={message._id}
					message={message}
					isOwn={message.username === currentUser}
					isGrouped={continuesGroup(message, messages[i - 1])}
				/>
			))}
		</div>
	)
}

export default MessageList
