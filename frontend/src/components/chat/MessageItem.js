import React, { memo, useMemo } from 'react'
import Avatar from '../ui/Avatar'
import FileAttachment from './FileAttachment'
import { formatTime } from '../../utils/format'
import { renderMarkdown } from '../../utils/markdown'

function MessageText({ content }) {
	const html = useMemo(() => renderMarkdown(content), [content])
	return <div className="bubble markdown" dangerouslySetInnerHTML={{ __html: html }} />
}

function MessageItem({ message, isOwn, isGrouped }) {
	const { username, content, type, timestamp, fileInfo } = message

	if (type === 'system') return <p className="system-message">{content}</p>

	return (
		<article className={`message ${isOwn ? 'is-own' : ''} ${isGrouped ? 'is-grouped' : ''}`}>
			{!isOwn && !isGrouped && <Avatar name={username} />}
			<div className="message-body">
				{!isGrouped && (
					<div className="message-meta">
						{!isOwn && <strong>{username}</strong>}
						<time dateTime={timestamp}>{formatTime(timestamp)}</time>
					</div>
				)}
				{type === 'file' && fileInfo ? <FileAttachment file={fileInfo} /> : <MessageText content={content} />}
			</div>
		</article>
	)
}

export default memo(MessageItem)
