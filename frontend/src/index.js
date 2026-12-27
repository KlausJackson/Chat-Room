import React from 'react'
import ReactDOM from 'react-dom/client'
import './styles/index.css'
import App from './App'
import { ToastProvider } from './components/ui/Toasts'

const root = ReactDOM.createRoot(document.getElementById('root'))
root.render(
	<ToastProvider>
		<App />
	</ToastProvider>
)
