import { useCallback } from 'react'
import { request } from '../services/socket'
import { useToast } from '../components/ui/Toasts'

/** Returns run(event, payload): sends an admin action, shows the outcome, resolves to whether it worked. */
function useRoomAction() {
	const showToast = useToast()

	return useCallback(async (event, payload) => {
		try {
			const { message } = await request(event, payload)
			if (message) showToast(message, 'success')
			return true
		} catch (error) {
			showToast(error.message)
			return false
		}
	}, [showToast])
}

export default useRoomAction
