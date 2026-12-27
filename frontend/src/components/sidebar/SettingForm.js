import React, { useState } from 'react'

/** One text setting with a save button. `onSave` resolves to whether saving worked. */
function SettingForm({ label, initialValue = '', placeholder, submitLabel = 'Save', clearOnSave, onSave, ...inputProps }) {
	const [value, setValue] = useState(initialValue)

	const handleSubmit = async (e) => {
		e.preventDefault()
		if ((await onSave(value)) && clearOnSave) setValue('')
	}

	return (
		<form className="setting-form" onSubmit={handleSubmit}>
			<label className="field">
				<span>{label}</span>
				<input
					className="input"
					value={value}
					onChange={(e) => setValue(e.target.value)}
					placeholder={placeholder}
					autoComplete="off"
					{...inputProps}
				/>
			</label>
			<button type="submit" className="btn btn-small">{submitLabel}</button>
		</form>
	)
}

export default SettingForm
