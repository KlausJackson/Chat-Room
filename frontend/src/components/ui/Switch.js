import React from 'react'

function Switch({ label, checked, onChange }) {
	return (
		<label className="switch">
			<span>{label}</span>
			<input type="checkbox" role="switch" checked={checked} onChange={onChange} />
		</label>
	)
}

export default Switch
