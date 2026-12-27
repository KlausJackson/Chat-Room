const pending = new Map() // roomId -> promise of the last queued task

/**
 * Runs tasks for the same room one after another. Handlers load a room, change it
 * and save it, so two at once (e.g. two people joining) would overwrite each other.
 * Do not nest calls for the same room: the inner one would wait forever.
 */
async function withRoomLock(roomId, task) {
	const key = String(roomId)
	const previous = pending.get(key) || Promise.resolve()
	const current = previous.then(task, task)
	pending.set(key, current)
	try {
		return await current
	} finally {
		if (pending.get(key) === current) pending.delete(key)
	}
}

module.exports = withRoomLock
