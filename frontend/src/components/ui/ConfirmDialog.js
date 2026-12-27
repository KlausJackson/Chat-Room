import React, { useEffect, useRef, useState } from 'react'

/** Asks before doing something serious. With `askReason`, the typed reason is passed to onConfirm. */
function ConfirmDialog({ title, text, confirmLabel, askReason, onConfirm, onClose }) {
	const dialogRef = useRef(null)
	const [reason, setReason] = useState('')

	useEffect(() => {
		dialogRef.current.showModal()
	}, [])

	const handleSubmit = (e) => {
		e.preventDefault()
		onConfirm(reason.trim())
		onClose()
	}

	return (
		<dialog ref={dialogRef} className="dialog" onClose={onClose} aria-labelledby="dialog-title">
			<form onSubmit={handleSubmit}>
				<h2 id="dialog-title">{title}</h2>
				<p>{text}</p>
				{askReason && (
					<label className="field">
						<span>Reason (optional)</span>
						<input className="input" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={200} />
					</label>
				)}
				<div className="dialog-actions">
					<button type="button" className="btn btn-quiet" onClick={onClose}>Cancel</button>
					<button type="submit" className="btn btn-danger">{confirmLabel}</button>
				</div>
			</form>
		</dialog>
	)
}

export default ConfirmDialog
