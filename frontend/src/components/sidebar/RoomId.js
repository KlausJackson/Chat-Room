import React, { useState } from 'react'
import Icon from '../ui/Icon'
import { useToast } from '../ui/Toasts'
import { copyText } from '../../utils/clipboard'

function RoomId({ id }) {
	const showToast = useToast()
	const [isCopied, setIsCopied] = useState(false)

	const handleCopy = async () => {
		try {
			await copyText(id)
			setIsCopied(true)
			setTimeout(() => setIsCopied(false), 2000)
		} catch {
			showToast(`Could not copy. The room ID is ${id}`)
		}
	}

	return (
		<button className="room-id" onClick={handleCopy} title="Copy the room ID to invite someone">
			<span className="room-id-text">
				<span>{isCopied ? 'Copied' : 'Copy room ID to invite'}</span>
				<code>{id}</code>
			</span>
			<Icon name={isCopied ? 'check' : 'copy'} size={18} />
		</button>
	)
}

export default RoomId
