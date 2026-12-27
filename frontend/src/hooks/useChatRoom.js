import { useCallback, useEffect, useState } from 'react'
import { request, socket } from '../services/socket'
import { clearSession, loadSession, saveSession } from '../services/session'

const EMPTY_ROOM = { users: [] }
const NO_ROLE = { isAdmin: false, isOwner: false, isHidden: false, myRights: {} }

function toSession({ room, sessionToken }, username) {
	return { roomId: room.id, roomName: room.name, username, token: sessionToken }
}

/**
 * Connection and room state. The listeners stay registered for the whole life of
 * the app, so nothing the server sends right after joining gets lost.
 */
function useChatRoom() {
	const [isConnected, setIsConnected] = useState(socket.connected)
	const [isInRoom, setIsInRoom] = useState(false) // false while (re)joining
	const [session, setSession] = useState(loadSession)
	const [messages, setMessages] = useState([])
	const [roomInfo, setRoomInfo] = useState(EMPTY_ROOM)
	const [myStatus, setMyStatus] = useState(NO_ROLE)
	const [notice, setNotice] = useState(null) // why the user is back on the home page

	const enter = useCallback((newSession) => {
		saveSession(newSession)
		setSession(newSession)
		setIsInRoom(true)
		setNotice(null)
	}, [])

	const exit = useCallback((reason = null) => {
		clearSession()
		setSession(null)
		setIsInRoom(false)
		setMessages([])
		setRoomInfo(EMPTY_ROOM)
		setMyStatus(NO_ROLE)
		setNotice(reason)
	}, [])

	useEffect(() => {
		const onConnect = async () => {
			setIsConnected(true)
			const saved = loadSession()
			if (!saved) return
			try {
				const reply = await request('joinRoom', {
					roomId: saved.roomId,
					username: saved.username,
					sessionToken: saved.token
				})
				enter(toSession(reply, saved.username))
			} catch (error) {
				// If the connection dropped again, the next connect retries
				if (socket.connected) exit(error.message)
			}
		}

		const listeners = {
			connect: onConnect,
			disconnect: () => {
				setIsConnected(false)
				setIsInRoom(false)
			},
			kicked: ({ roomName, reason }) => exit(`You were removed from ${roomName}. ${reason}`),
			loadMessages: setMessages,
			newMessage: (message) =>
				setMessages((prev) => (prev.some((m) => m._id === message._id) ? prev : [...prev, message])),
			roomDetailsUpdated: setRoomInfo,
			adminRoomDetailsUpdated: setRoomInfo,
			personalStatus: setMyStatus
		}

		Object.entries(listeners).forEach(([event, listener]) => socket.on(event, listener))
		if (socket.connected) onConnect()
		return () => Object.entries(listeners).forEach(([event, listener]) => socket.off(event, listener))
	}, [enter, exit])

	const createRoom = async (username, roomName, roomPassword) => {
		enter(toSession(await request('createRoom', { username, roomName, roomPassword }), username))
	}

	const joinRoom = async (username, roomId, roomPassword) => {
		enter(toSession(await request('joinRoom', { username, roomId, roomPassword }), username))
	}

	const leaveRoom = () => {
		request('leaveRoom').catch(() => {}) // when offline, the server removes us by itself
		exit()
	}

	return { isConnected, isInRoom, session, messages, roomInfo, myStatus, notice, createRoom, joinRoom, leaveRoom }
}

export default useChatRoom
