const mongoose = require('mongoose')
const config = require('./config')

mongoose.set('strictQuery', true)

async function connectDB() {
	await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 10000 })
	console.log('MongoDB connected.')
}

module.exports = connectDB
