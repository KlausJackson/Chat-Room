const path = require('path')
require('dotenv').config({ path: path.join(__dirname, '../../.env') })

const config = {
	port: parseInt(process.env.PORT, 10) || 3000,
	mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/chat_room',
	// Only enable behind a reverse proxy that sets X-Forwarded-For itself.
	// Otherwise any client can fake its IP, which means dodging bans or posing as the owner.
	trustProxy: process.env.TRUST_PROXY === 'true',
	cors: {
		origin: process.env.CORS_ORIGIN || '*', // allow all origins
		methods: ['GET', 'POST'] // allow GET and POST methods
	},
	limits: {
		fileSize: 100 * 1024 * 1024, // 100MB
		messageLength: 4000,
		roomName: 50,
		username: 20,
		password: 72, // bcrypt ignores everything after 72 bytes
		admins: 10,
		history: 50, // messages sent to a user when they join
		searchResults: 100
	},
	// How long a dropped connection keeps its place, so that refreshing the page
	// does not close the room or announce that the user has left.
	disconnectGraceMs: parseInt(process.env.DISCONNECT_GRACE_MS, 10) || 10000,
	minio: {
		endPoint: process.env.MINIO_ENDPOINT || 'localhost',
		port: parseInt(process.env.MINIO_PORT, 10) || 9000,
		useSSL: process.env.MINIO_USE_SSL === 'true',
		accessKey: process.env.MINIO_ACCESS_KEY || 'minioadmin',
		secretKey: process.env.MINIO_SECRET_KEY || 'minioadmin',
		bucket: process.env.MINIO_BUCKET || 'chat-room'
	}
}

module.exports = config
