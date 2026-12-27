import { BACKEND_URL } from './socket'

const MAX_FILE_SIZE = 100 * 1024 * 1024 // Same as the backend limit

/** Uploads a file to a room. Uses XHR because fetch cannot report upload progress. */
export function uploadFile(file, { roomId, token }, onProgress) {
	return new Promise((resolve, reject) => {
		if (file.size > MAX_FILE_SIZE) return reject(new Error('Files cannot be larger than 100MB.'))

		const form = new FormData()
		form.append('roomId', roomId)
		form.append('sessionToken', token)
		form.append('file', file)

		const xhr = new XMLHttpRequest()
		xhr.open('POST', `${BACKEND_URL}/upload`)
		xhr.responseType = 'json'
		xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total)
		xhr.onload = () => {
			if (xhr.status === 200) resolve(xhr.response)
			else reject(new Error(xhr.response?.error || 'Upload failed.'))
		}
		xhr.onerror = () => reject(new Error('Upload failed. Check your connection.'))
		xhr.send(form)
	})
}
