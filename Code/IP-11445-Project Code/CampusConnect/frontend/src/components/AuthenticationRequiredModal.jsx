import React from 'react'
import { Button } from './ui/Button'


export function AuthenticationRequiredModal({ open, onClose, onLogin, onRegister }) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-xl rounded-3xl bg-white p-8 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-blue-600">Authentication required</p>
            <h2 className="mt-3 text-2xl font-semibold text-slate-900">Please sign in or create an account to interact with content.</h2>
          </div>
          <button onClick={onClose} className="rounded-full bg-slate-100 px-3 py-2 text-slate-700 hover:bg-slate-200">
            Close
          </button>
        </div>

        <p className="mt-6 text-slate-600">You need an account to like posts, comment, share, connect with students, or apply for opportunities.</p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Button className="!px-6" onClick={onLogin}>
            Login
          </Button>
          <Button variant="outline" className="!px-6" onClick={onRegister}>
            Create Account
          </Button>
        </div>
      </div>
    </div>
  )
}
