import React from 'react'

export function Input(props) {
  const { label, className = '', ...rest } = props
  return (
    <div className={className}>
      {label && <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>}
      <input className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500" {...rest} />
    </div>
  )
}

export default Input
