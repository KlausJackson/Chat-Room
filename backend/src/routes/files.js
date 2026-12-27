const { randomUUID } = require('crypto')
const { pipeline } = require('stream')
const express = require('express')
const fileUpload = require('express-fileupload')
const { isValidObjectId } = require('mongoose')

const config = require('../config')
const Room = require('../models/Room')
const { uploadFile, getFileStream, getFileStat } = require('../services/storage')
const { postMessage } = require('../services/messageService')

const MAX_FILE_MB = config.limits.fileSize / (1024 * 1024)
const UUID_PREFIX_LENGTH = 37 // "<uuid>-"
const INLINE_TYPES = /^(image|video|audio)\/|^application\/pdf$/

const parseUpload = fileUpload({
	limits: { fileSize: config.limits.fileSize, files: 1 },
	defParamCharset: 'utf8' // keep non-English file names readable
})

/** Finds the connected socket that owns this session token and is in the given room. */
function findSession(io, roomId, sessionToken) {
	if (!sessionToken) return null
	for (const socket of io.sockets.sockets.values()) {
		if (socket.sessionToken === sessionToken && socket.currentRoomId === roomId) return socket
	}
	return null
}

function createFileRoutes(io) {
	const router = express.Router()

	router.post('/upload', parseUpload, async (req, res) => {
		const file = req.files?.file
		if (!file || Array.isArray(file)) return res.status(400).json({ error: 'Send exactly one file.' })
		if (file.truncated) return res.status(413).json({ error: `Files cannot be larger than ${MAX_FILE_MB}MB.` })

		const { roomId, sessionToken } = req.body
		const sender = findSession(io, roomId, sessionToken)
		if (!sender) return res.status(403).json({ error: 'You are not in this room.' })

		try {
			const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-100)
			const storedName = `${randomUUID()}-${safeName}`
			await uploadFile(`${roomId}/${storedName}`, file.data, file.mimetype)

			const message = await postMessage(io, {
				roomId,
				senderIP: sender.currentUserIP,
				username: sender.currentUsername,
				type: 'file',
				content: file.name,
				fileInfo: {
					name: file.name,
					type: file.mimetype,
					size: file.size,
					url: `/uploads/${roomId}/${storedName}`
				}
			})
			res.json({ success: true, message })
		} catch (error) {
			console.error('Error uploading file:', error)
			res.status(500).json({ error: 'Server error while uploading file.' })
		}
	})

	// Files are proxied so that MinIO itself never has to be public.
	router.get('/uploads/:roomId/:fileName', async (req, res) => {
		const { roomId, fileName } = req.params
		try {
			// Files disappear together with their room.
			const roomIsOpen = isValidObjectId(roomId) && (await Room.exists({ _id: roomId, deletedAt: null }))
			if (!roomIsOpen) return res.status(404).json({ error: 'File not found.' })

			const objectKey = `${roomId}/${fileName}`
			const stat = await getFileStat(objectKey)
			const contentType = stat.metaData?.['content-type'] || 'application/octet-stream'
			const disposition = INLINE_TYPES.test(contentType) ? 'inline' : 'attachment'
			const downloadName = fileName.slice(UUID_PREFIX_LENGTH) || 'file'

			res.set({
				'Content-Type': contentType,
				'Content-Length': stat.size,
				'Content-Disposition': `${disposition}; filename="${downloadName.replace(/["\\\r\n]/g, '_')}"`,
				// Uploaded files are untrusted: never let one run scripts on this origin.
				'X-Content-Type-Options': 'nosniff',
				...(contentType !== 'application/pdf' && { 'Content-Security-Policy': "default-src 'none'; img-src 'self'; media-src 'self'; style-src 'unsafe-inline'; sandbox" })
			})
			pipeline(await getFileStream(objectKey), res, (error) => {
				if (error && error.code !== 'ERR_STREAM_PREMATURE_CLOSE') console.error('Error streaming file:', error)
			})
		} catch (error) {
			if (error.code === 'NotFound' || error.code === 'NoSuchKey') {
				return res.status(404).json({ error: 'File not found.' })
			}
			console.error('Error streaming file:', error)
			res.status(500).json({ error: 'Error retrieving file.' })
		}
	})

	return router
}

module.exports = createFileRoutes
