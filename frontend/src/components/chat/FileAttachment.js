import React from 'react'
import Icon from '../ui/Icon'
import { BACKEND_URL } from '../../services/socket'
import { formatFileSize } from '../../utils/format'

function FilePreview({ file, url }) {
	switch ((file.type || '').split('/')[0]) {
		case 'image':
			return (
				<a href={url} target="_blank" rel="noopener noreferrer">
					<img src={url} alt={file.name} />
				</a>
			)
		case 'video':
			return <video controls preload="metadata" src={url} />
		case 'audio':
			return <audio controls preload="metadata" src={url} />
		default:
			return null
	}
}

function FileAttachment({ file }) {
	const url = `${BACKEND_URL}${file.url}`
	return (
		<div className="bubble attachment">
			<FilePreview file={file} url={url} />
			<a className="attachment-info" href={url} target="_blank" rel="noopener noreferrer">
				<Icon name="file" size={18} />
				<span className="attachment-name">{file.name}</span>
				<span className="attachment-size">{formatFileSize(file.size)}</span>
			</a>
		</div>
	)
}

export default FileAttachment
