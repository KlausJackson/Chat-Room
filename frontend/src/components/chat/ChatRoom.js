import React, { useState } from 'react'
import Sidebar from '../sidebar/Sidebar'
import ChatHeader from './ChatHeader'
import MessageComposer from './MessageComposer'
import MessageList from './MessageList'
import SearchPanel from './SearchPanel'

function ChatRoom({ chat }) {
	const { session, isInRoom, messages, roomInfo, myStatus, leaveRoom } = chat
	const [isSidebarOpen, setIsSidebarOpen] = useState(false)
	const [isSearchOpen, setIsSearchOpen] = useState(false)

	return (
		<div className="chat-layout">
			{isSidebarOpen && <div className="sidebar-backdrop" onClick={() => setIsSidebarOpen(false)} />}
			<Sidebar
				session={session}
				roomInfo={roomInfo}
				myStatus={myStatus}
				isOpen={isSidebarOpen}
				onClose={() => setIsSidebarOpen(false)}
			/>
			<main className="chat glass">
				<ChatHeader
					name={roomInfo.name || session.roomName}
					roomInfo={roomInfo}
					isOnline={isInRoom}
					isSearchOpen={isSearchOpen}
					onOpenSidebar={() => setIsSidebarOpen(true)}
					onToggleSearch={() => setIsSearchOpen((open) => !open)}
					onLeave={leaveRoom}
				/>
				{isSearchOpen && <SearchPanel onClose={() => setIsSearchOpen(false)} />}
				<MessageList messages={messages} currentUser={session.username} />
				<MessageComposer session={session} isOnline={isInRoom} />
			</main>
		</div>
	)
}

export default ChatRoom
