/** Everything an admin can be allowed to do. The owner always has all of them. */
const RIGHTS = ['kick', 'ban', 'lock', 'changePassword', 'setBadWords']

/** Builds a complete rights object, ignoring unknown keys. */
function pickRights(rights) {
	return Object.fromEntries(RIGHTS.map((right) => [right, Boolean(rights?.[right])]))
}

const ALL_RIGHTS = Object.freeze(Object.fromEntries(RIGHTS.map((right) => [right, true])))

module.exports = { RIGHTS, ALL_RIGHTS, pickRights }
