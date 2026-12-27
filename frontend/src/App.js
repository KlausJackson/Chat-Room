import React from 'react'
import useChatRoom from './hooks/useChatRoom'
import ChatRoom from './components/chat/ChatRoom'
import Home from './pages/Home'

function App() {
	const chat = useChatRoom()

	if (chat.session) return <ChatRoom key={chat.session.roomId} chat={chat} />

	return (
		<Home
			isConnected={chat.isConnected}
			notice={chat.notice}
			onJoin={chat.joinRoom}
			onCreate={chat.createRoom}
		/>
	)
}

export default App
