const AppError = require('./AppError')

/**
 * Registers a socket event handler.
 *
 * The handler gets the payload object and returns what the client should receive
 * (`success: true` is added). Throw an AppError to answer with `{ error }` instead.
 * Clients may leave out the payload, the callback, or both.
 */
function onEvent(socket, event, handler) {
	socket.on(event, async (...args) => {
		const reply = typeof args[args.length - 1] === 'function' ? args.pop() : () => {}
		const payload = args[0] && typeof args[0] === 'object' ? args[0] : {}

		try {
			const result = await handler(payload)
			reply({ success: true, ...result })
		} catch (error) {
			if (error instanceof AppError) return reply({ error: error.message })
			console.error(`Error handling "${event}":`, error)
			reply({ error: 'Server error. Please try again.' })
		}
	})
}

module.exports = onEvent
