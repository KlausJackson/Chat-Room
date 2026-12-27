import React, { useLayoutEffect, useRef, useState } from 'react'
import Icon from '../ui/Icon'
import { useToast } from '../ui/Toasts'
import { request } from '../../services/socket'
import { uploadFile } from '../../services/upload'

const MAX_LENGTH = 4000 // Same as the backend limit

function MessageComposer({ session, isOnline }) {
	const showToast = useToast()
	const [text, setText] = useState('')
	const [isSending, setIsSending] = useState(false)
	const [uploadProgress, setUploadProgress] = useState(null) // 0..1, null when idle
	const inputRef = useRef(null)
	const fileInputRef = useRef(null)
	const isUploading = uploadProgress !== null

	// Grow with the text, CSS sets the maximum
	useLayoutEffect(() => {
		const input = inputRef.current
		input.style.height = 'auto'
		input.style.height = `${input.scrollHeight}px`
	}, [text])

	const handleSubmit = async (e) => {
		e.preventDefault()
		if (!text.trim() || isSending || !isOnline) return
		setIsSending(true)
		try {
			await request('sendMessage', { messageText: text })
			// Keep whatever was typed while this one was being sent
			setText((current) => (current.startsWith(text) ? current.slice(text.length) : current))
		} catch (error) {
			showToast(error.message) // the text stays, so it can be edited and sent again
		} finally {
			setIsSending(false)
		}
	}

	const handleKeyDown = (e) => {
		// isComposing: Enter is confirming a word in an input method (Vietnamese, Japanese, ...)
		if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) handleSubmit(e)
	}

	const handleFile = async (e) => {
		const file = e.target.files[0]
		e.target.value = '' // so that the same file can be picked again
		if (!file) return
		setUploadProgress(0)
		try {
			await uploadFile(file, session, setUploadProgress)
		} catch (error) {
			showToast(error.message)
		} finally {
			setUploadProgress(null)
			inputRef.current?.focus()
		}
	}

	return (
		<form className="composer" onSubmit={handleSubmit}>
			{isUploading && <progress value={uploadProgress} aria-label="Upload progress" />}
			<input type="file" ref={fileInputRef} onChange={handleFile} hidden />
			<button
				type="button"
				className="btn-icon"
				onClick={() => fileInputRef.current.click()}
				disabled={isUploading || !isOnline}
				aria-label="Share a file"
			>
				<Icon name="attach" />
			</button>
			<textarea
				ref={inputRef}
				value={text}
				onChange={(e) => setText(e.target.value)}
				onKeyDown={handleKeyDown}
				placeholder={isOnline ? 'Write a message' : 'Reconnecting…'}
				aria-label="Message"
				maxLength={MAX_LENGTH}
				rows={1}
				autoFocus
			/>
			<button type="submit" className="btn-send" disabled={!text.trim() || isSending || !isOnline} aria-label="Send">
				<Icon name="send" />
			</button>
		</form>
	)
}

export default MessageComposer
