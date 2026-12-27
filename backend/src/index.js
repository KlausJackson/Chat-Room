const http = require('http')
const { Server } = require('socket.io')

const config = require('./config')
const connectDB = require('./database')
const createApp = require('./app')
const registerHandlers = require('./handlers')
const { ensureBucket } = require('./services/storage')
const { removeStaleUsers } = require('./services/roomService')
const { getUserIP } = require('./utils/ip')

async function start() {
	await connectDB()

	// Chat still works without MinIO, only file sharing does not.
	try {
		await ensureBucket()
	} catch (error) {
		console.warn(`MinIO is unavailable, file sharing will not work: ${error.message || error.code}`)
	}

	// Express must be on the server before Socket.IO attaches, or both answer the same request
	const io = new Server({ cors: config.cors })
	const server = http.createServer(createApp(io))
	io.attach(server)

	io.on('connection', (socket) => {
		socket.currentUserIP = getUserIP(socket)
		registerHandlers(io, socket)
	})

	server.listen(config.port, '0.0.0.0', () => {
		console.log(`Server running on port ${config.port} (LAN accessible)`)
	})

	// Users stored before a restart get the grace period to reconnect, then they are removed.
	setTimeout(() => {
		removeStaleUsers(io).catch((error) => console.error('Error removing stale users:', error))
	}, config.disconnectGraceMs)
}

start().catch((error) => {
	console.error('Failed to start server:', error.message)
	process.exit(1)
})
