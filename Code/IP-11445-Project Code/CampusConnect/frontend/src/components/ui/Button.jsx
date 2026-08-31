import React from 'react'

export function Button({ children, className = '', variant = 'primary', size = 'md', ...rest }) {
  const baseClass = 'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors cursor-pointer whitespace-nowrap'
  
  const sizeClass = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base'
  }[size] || 'px-4 py-2 text-sm'

  const variantClass = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700 disabled:bg-gray-400',
    outline: 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50',
    ghost: 'text-blue-600 hover:bg-blue-50'
  }[variant] || 'bg-blue-600 text-white hover:bg-blue-700 disabled:bg-gray-400'

  return (
    <button className={`${baseClass} ${sizeClass} ${variantClass} ${className}`} {...rest}>
      {children}
    </button>
  )
}

export default Button
