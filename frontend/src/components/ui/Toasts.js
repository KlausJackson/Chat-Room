import React, { createContext, useCallback, useContext, useState } from 'react'

const VISIBLE_MS = 4500
const ToastContext = createContext(() => {})

/** Returns showToast(text, type), where type is 'error' (default) or 'success'. */
export const useToast = () => useContext(ToastContext)

export function ToastProvider({ children }) {
	const [toasts, setToasts] = useState([])

	const showToast = useCallback((text, type = 'error') => {
		const id = Math.random()
		setToasts((prev) => [...prev.slice(-2), { id, text, type }])
		setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), VISIBLE_MS)
	}, [])

	return (
		<ToastContext.Provider value={showToast}>
			{children}
			<div className="toasts" role="status">
				{toasts.map((t) => <div key={t.id} className={`toast toast-${t.type}`}>{t.text}</div>)}
			</div>
		</ToastContext.Provider>
	)
}
