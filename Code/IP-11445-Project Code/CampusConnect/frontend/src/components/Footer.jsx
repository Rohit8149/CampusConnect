import React from 'react'
import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <Link to="/" className="text-xl font-bold text-white">CampusConnect</Link>
            <p className="mt-2 max-w-md text-sm text-slate-400">A student professional network preview for internship discovery, peer connections, and career readiness.</p>
          </div>
          <div className="flex flex-wrap gap-4 text-sm text-slate-400">
            <Link to="/login" className="hover:text-white">Login</Link>
            <Link to="/register" className="hover:text-white">Sign Up</Link>
            <a href="#features" className="hover:text-white">Features</a>
            <a href="#internships" className="hover:text-white">Internships</a>
          </div>
        </div>
        <div className="mt-10 border-t border-slate-800 pt-6 text-sm text-slate-500">
          <p>CampusConnect is a demo product for student networking and opportunity discovery.</p>
        </div>
      </div>
    </footer>
  )
}
