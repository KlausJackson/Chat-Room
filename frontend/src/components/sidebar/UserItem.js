import React, { useState } from 'react'
import Avatar from '../ui/Avatar'
import ConfirmDialog from '../ui/ConfirmDialog'
import Icon from '../ui/Icon'
import Switch from '../ui/Switch'
import useRoomAction from '../../hooks/useRoomAction'

const RIGHT_LABELS = {
	kick: 'Kick people',
	ban: 'Ban people',
	lock: 'Lock the room',
	changePassword: 'Change the password',
	setBadWords: 'Edit blocked words'
}

function getRoleLabel({ isOwner, isAdmin, isHidden }) {
	if (!isAdmin) return null
	return (isOwner ? 'Owner' : 'Admin') + (isHidden ? ' (hidden)' : '')
}

/** What the current user may do to this user. The server checks all of it again. */
function getPermissions(user, isMe, { isOwner, isAdmin, myRights }) {
	const canModerate = isAdmin && !isMe && (isOwner || !user.isAdmin)
	const canManageRole = isOwner && !isMe && !user.isOwner
	return {
		canKick: canModerate && myRights.kick,
		canBan: canModerate && !user.isOwner && myRights.ban,
		canManageRole
	}
}

function UserItem({ user, isMe, myStatus }) {
	const run = useRoomAction()
	const [isExpanded, setIsExpanded] = useState(false)
	const [dialog, setDialog] = useState(null)
	const { canKick, canBan, canManageRole } = getPermissions(user, isMe, myStatus)
	const canManage = canKick || canBan || canManageRole
	const roleLabel = getRoleLabel(user)

	const askToKick = () => setDialog({
		title: `Kick ${user.username}?`,
		text: 'They leave the room now, but can join again.',
		confirmLabel: 'Kick',
		askReason: true,
		onConfirm: (reason) => run('kickUser', { socketIdToKick: user.socketId, reason })
	})

	const askToBan = () => setDialog({
		title: `Ban ${user.username}?`,
		text: `Everyone using the IP address ${user.ipAddress} is removed and cannot come back until you unban it.`,
		confirmLabel: 'Ban',
		askReason: true,
		onConfirm: (reason) => run('adminBanIP', { ipToBan: user.ipAddress, reason })
	})

	const askToTransfer = () => setDialog({
		title: `Make ${user.username} the owner?`,
		text: 'You lose your owner rights and cannot take them back yourself.',
		confirmLabel: 'Transfer ownership',
		onConfirm: () => run('transferOwnership', { targetUserSocketId: user.socketId })
	})

	const toggleAdmin = () =>
		user.isAdmin
			? run('removeAdmin', { targetSocketId: user.socketId })
			: run('adminMakeAdmin', { targetUserSocketId: user.socketId })

	const toggleRight = (right) =>
		run('setAdminRights', {
			targetSocketId: user.socketId,
			newRights: { ...user.rights, [right]: !user.rights[right] }
		})

	return (
		<li className="user">
			<div className="user-row">
				<Avatar name={user.username} />
				<span className="user-name">{user.username}{isMe && <small> (you)</small>}</span>
				{roleLabel && <span className={`role ${user.isOwner ? 'role-owner' : ''}`}>{roleLabel}</span>}
				{canManage && (
					<button
						className={`btn-icon ${isExpanded ? 'is-flipped' : ''}`}
						onClick={() => setIsExpanded(!isExpanded)}
						aria-expanded={isExpanded}
						aria-label={`Manage ${user.username}`}
					>
						<Icon name="chevron" size={18} />
					</button>
				)}
			</div>

			{canManage && isExpanded && (
				<div className="user-manage">
					{canManageRole && user.isAdmin && Object.entries(RIGHT_LABELS).map(([right, label]) => (
						<Switch key={right} label={label} checked={user.rights[right]} onChange={() => toggleRight(right)} />
					))}
					<div className="user-actions">
						{canManageRole && (
							<button className="btn btn-small" onClick={toggleAdmin}>{user.isAdmin ? 'Remove admin' : 'Make admin'}</button>
						)}
						{canManageRole && <button className="btn btn-small" onClick={askToTransfer}>Make owner</button>}
						{canKick && <button className="btn btn-small btn-danger-quiet" onClick={askToKick}>Kick</button>}
						{canBan && <button className="btn btn-small btn-danger-quiet" onClick={askToBan}>Ban</button>}
					</div>
				</div>
			)}

			{dialog && <ConfirmDialog {...dialog} onClose={() => setDialog(null)} />}
		</li>
	)
}

export default UserItem
