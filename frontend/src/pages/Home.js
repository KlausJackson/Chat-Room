import React, { useState } from 'react'

const MODES = {
	join: { tab: 'Join a room', roomLabel: 'Room ID', placeholder: 'Paste the ID you were sent', submit: 'Join room' },
	create: { tab: 'Create a room', roomLabel: 'Room name', placeholder: 'What is it about?', submit: 'Create room' }
}

function Home({ isConnected, notice, onJoin, onCreate }) {
	const [mode, setMode] = useState('join')
	const [username, setUsername] = useState('')
	const [roomField, setRoomField] = useState('')
	const [password, setPassword] = useState('')
	const [error, setError] = useState(notice)
	const [isSubmitting, setIsSubmitting] = useState(false)
	const { roomLabel, placeholder, submit } = MODES[mode]

	const switchMode = (newMode) => {
		setMode(newMode)
		setRoomField('')
		setError(null)
	}

	const handleSubmit = async (e) => {
		e.preventDefault()
		setError(null)
		setIsSubmitting(true)
		try {
			const enterRoom = mode === 'create' ? onCreate : onJoin
			await enterRoom(username.trim(), roomField.trim(), password)
		} catch (err) {
			setError(err.message)
			setIsSubmitting(false)
		}
	}

	return (
		<main className="home">
			<div className="home-intro">
				<h1>Talk now.<br />Gone when everyone leaves.</h1>
				<p>Open a room, share its ID, and chat. No account needed. When the last person leaves, the room closes for good.</p>
			</div>

			<div className="home-card glass">
				<div className="tabs">
					{Object.entries(MODES).map(([key, { tab }]) => (
						<button key={key} type="button" aria-pressed={mode === key} onClick={() => switchMode(key)}>{tab}</button>
					))}
				</div>

				{error && <div className="alert" role="alert">{error}</div>}

				<form onSubmit={handleSubmit}>
					<label className="field">
						<span>Display name</span>
						<input
							className="input"
							value={username}
							onChange={(e) => setUsername(e.target.value)}
							placeholder="How others will see you"
							maxLength={20}
							pattern=".*\S.*"
							title="Enter a name"
							required
							autoFocus
						/>
					</label>
					<label className="field">
						<span>{roomLabel}</span>
						<input
							className="input"
							value={roomField}
							onChange={(e) => setRoomField(e.target.value)}
							placeholder={placeholder}
							maxLength={50}
							pattern=".*\S.*"
							title={`Enter a ${roomLabel.toLowerCase()}`}
							autoComplete="off"
							required
						/>
					</label>
					<label className="field">
						<span>Password (optional)</span>
						<input
							className="input"
							type="password"
							value={password}
							onChange={(e) => setPassword(e.target.value)}
							placeholder={mode === 'create' ? 'Leave empty for an open room' : 'Only if the room has one'}
							maxLength={72}
							autoComplete="off"
						/>
					</label>
					<button type="submit" className="btn btn-primary btn-large" disabled={!isConnected || isSubmitting}>
						{isConnected ? submit : 'Connecting…'}
					</button>
				</form>
			</div>
		</main>
	)
}

export default Home
