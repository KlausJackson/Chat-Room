import React from 'react'
import Icon from '../ui/Icon'
import RoomId from './RoomId'
import RoomSettings from './RoomSettings'
import UserItem from './UserItem'

function Sidebar({ session, roomInfo, myStatus, isOpen, onClose }) {
	const { users, maxUsers } = roomInfo

	return (
		<aside className={`sidebar glass ${isOpen ? 'is-open' : ''}`}>
			<div className="sidebar-top">
				<RoomId id={session.roomId} />
				<button className="btn-icon mobile-only" onClick={onClose} aria-label="Close">
					<Icon name="close" />
				</button>
			</div>

			<div className="sidebar-scroll">
				<section>
					<h2>People <span>{users.length}{maxUsers && ` of ${maxUsers}`}</span></h2>
					<ul className="user-list">
						{users.map((user) => (
							<UserItem
								key={user.socketId}
								user={user}
								isMe={user.username === session.username}
								myStatus={myStatus}
							/>
						))}
					</ul>
				</section>
				{myStatus.isAdmin && <RoomSettings roomInfo={roomInfo} myStatus={myStatus} />}
			</div>
		</aside>
	)
}

export default Sidebar
