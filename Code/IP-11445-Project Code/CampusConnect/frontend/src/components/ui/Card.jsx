import React from 'react'

export function Card({ children, className = '', ...props }) {
  return (
    <div className={`bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow border border-gray-200 ${className}`} {...props}>
      {children}
    </div>
  )
}

export default Card
