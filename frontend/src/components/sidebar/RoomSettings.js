import React from 'react'
import Icon from '../ui/Icon'
import Switch from '../ui/Switch'
import SettingForm from './SettingForm'
import useRoomAction from '../../hooks/useRoomAction'

function RoomSettings({ roomInfo, myStatus }) {
	const run = useRoomAction()
	const { name = '', locked, hasPassword, useDefaultFilter, customFilteredWords = [], bannedIPs = [] } = roomInfo
	const { isOwner, isHidden, myRights } = myStatus
	const blockedWords = customFilteredWords.join(', ')

	return (
		<details className="settings">
			<summary>
				<Icon name="settings" size={18} /> Room settings <Icon name="chevron" size={18} />
			</summary>

			<div className="settings-body">
				{myRights.lock && (
					<Switch label="Lock room to newcomers" checked={Boolean(locked)} onChange={() => run('toggleLockRoom')} />
				)}
				{myRights.setBadWords && (
					<Switch
						label="Block common swear words"
						checked={Boolean(useDefaultFilter)}
						onChange={() => run('adminToggleDefaultFilter')}
					/>
				)}
				<Switch label="Hide my role from others" checked={isHidden} onChange={() => run('toggleStatusVisibility')} />

				{/* The keys reset a field when someone else changes its value */}
				{isOwner && (
					<SettingForm
						key={`name:${name}`}
						label="Room name"
						initialValue={name}
						maxLength={50}
						required
						onSave={(newName) => run('changeRoomName', { newName })}
					/>
				)}
				{myRights.changePassword && (
					<SettingForm
						label={hasPassword ? 'New password (empty removes it)' : 'Password'}
						type="password"
						placeholder={hasPassword ? 'Password is set' : 'No password'}
						maxLength={72}
						clearOnSave
						onSave={(newPassword) => run('adminChangePassword', { newPassword })}
					/>
				)}
				{myRights.setBadWords && (
					<SettingForm
						key={`words:${blockedWords}`}
						label="Other blocked words"
						initialValue={blockedWords}
						placeholder="word, another word"
						onSave={(words) => run('adminSetFilteredWords', { filteredWords: words.split(',') })}
					/>
				)}

				{myRights.ban && bannedIPs.length > 0 && (
					<div className="field">
						<span>Banned IP addresses</span>
						<ul className="ban-list">
							{bannedIPs.map(({ ipAddress, reason }) => (
								<li key={ipAddress}>
									<span><code>{ipAddress}</code><small>{reason}</small></span>
									<button className="btn btn-small" onClick={() => run('adminUnbanIP', { ipToUnban: ipAddress })}>Unban</button>
								</li>
							))}
						</ul>
					</div>
				)}
			</div>
		</details>
	)
}

export default RoomSettings
