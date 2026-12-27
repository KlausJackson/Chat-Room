const handlers = [
	require('./ban'),
	require('./changePassword'),
	require('./changeRoomName'),
	require('./kick'),
	require('./makeAdmin'),
	require('./removeAdmin'),
	require('./setFilter'),
	require('./setRights'),
	require('./toggleLock'),
	require('./toggleVisibility'),
	require('./transferOwnership')
]

function registerAdminHandlers(io, socket) {
	handlers.forEach((register) => register(io, socket))
}

module.exports = registerAdminHandlers
