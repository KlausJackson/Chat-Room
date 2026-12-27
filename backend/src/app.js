const express = require('express')
const cors = require('cors')

const config = require('./config')
const createFileRoutes = require('./routes/files')

function createApp(io) {
	const app = express()
	app.disable('x-powered-by')
	app.use(cors(config.cors))

	app.get('/health', (req, res) => res.json({ status: 'ok' }))
	app.use(createFileRoutes(io))

	app.use((req, res) => res.status(404).json({ error: 'Not found' }))

	app.use((error, req, res, _next) => {
		console.error('Unhandled request error:', error)
		if (res.headersSent) return res.destroy()
		res.status(500).json({ error: 'Server error.' })
	})

	return app
}

module.exports = createApp
