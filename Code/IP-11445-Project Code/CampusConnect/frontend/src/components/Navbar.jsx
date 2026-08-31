import React, { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LogOut, Search, User, Briefcase, Users, Home, MessageSquare, Bell } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export function Navbar() {
  const { token, logout, user, loading } = useAuth()
  const navigate = useNavigate()

  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [isSearching, setIsSearching] = useState(false)
  const [showDropdown, setShowDropdown] = useState(false)
  const dropdownRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([])
      setIsSearching(false)
      return
    }

    const timer = setTimeout(async () => {
      setIsSearching(true)
      try {
        const res = await fetch(`/api/users/search?q=${encodeURIComponent(searchQuery)}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        })
        const data = await res.json()
        if (res.ok) {
          setSearchResults(data.users || [])
          setShowDropdown(true)
        }
      } catch (err) {
        console.error('Navbar search error:', err)
      } finally {
        setIsSearching(false)
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [searchQuery, token])

  const handleSelectUser = (userId) => {
    setShowDropdown(false)
    setSearchQuery('')
    navigate(`/profile/${userId}`)
  }

  const getInitials = (name) => {
    if (!name) return 'U'
    return name.split(' ').map((n) => n[0]).join('').toUpperCase().substring(0, 2)
  }

  return (
    <nav className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-4">
        
        {/* Brand & Search Container */}
        <div className="flex items-center gap-6 flex-1 min-w-[280px]">
          <Link to="/" className="text-2xl font-bold text-blue-600 tracking-tight flex-shrink-0">
            CampusConnect
          </Link>

          {!loading && token && user && (
            <div className="relative flex-1 max-w-md" ref={dropdownRef}>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search students, skills, colleges..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => searchQuery.trim() && setShowDropdown(true)}
                  className="w-full pl-9 pr-4 py-2 bg-gray-100 hover:bg-gray-50 focus:bg-white text-sm rounded-lg border border-transparent focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none transition-all"
                />
              </div>

              {/* Live Search Autocomplete Dropdown */}
              {showDropdown && (
                <div className="absolute left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-100 max-h-80 overflow-y-auto z-50 divide-y divide-gray-50">
                  {isSearching ? (
                    <div className="p-4 text-center text-sm text-gray-500">Searching students...</div>
                  ) : searchResults.length > 0 ? (
                    searchResults.map((u) => (
                      <div
                        key={u._id}
                        onClick={() => handleSelectUser(u._id)}
                        className="p-3 hover:bg-blue-50/60 cursor-pointer flex items-center gap-3 transition-colors"
                      >
                        <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-medium text-xs flex-shrink-0 overflow-hidden">
                          <img
                            src={u.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name || 'U')}&background=2563eb&color=fff`}
                            alt={u.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name || 'U')}&background=2563eb&color=fff`
                            }}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-semibold text-gray-900 truncate">{u.name}</h4>
                          <p className="text-xs text-gray-500 truncate">{u.title || u.school || 'Student'}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-4 text-center text-sm text-gray-500">No students found matching "{searchQuery}"</div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Navigation Actions */}
        <div className="flex flex-wrap items-center gap-5">
          {!loading && token && user ? (
            <>
              <Link to="/home" className="flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors">
                <Home className="size-4" /> Home
              </Link>
              <Link to="/jobs" className="flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors">
                <Briefcase className="size-4" /> Jobs
              </Link>
              <Link to="/network" className="flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors">
                <Users className="size-4" /> Network
              </Link>
              <Link to="/messages" className="flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors">
                <MessageSquare className="size-4" /> Messages
              </Link>
              <Link to="/notifications" className="flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors">
                <Bell className="size-4" /> Notifications
              </Link>
              
              <Link to="/profile" className="flex items-center gap-2 pl-2 border-l border-gray-200">
                <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-semibold overflow-hidden shadow-sm">
                  <img
                    src={user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || 'U')}&background=2563eb&color=fff`}
                    alt={user.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || 'U')}&background=2563eb&color=fff`
                    }}
                  />
                </div>
                <span className="text-sm font-medium text-gray-700 hover:text-blue-600 hidden sm:inline">{user.name?.split(' ')[0]}</span>
              </Link>

              <button onClick={logout} className="flex items-center gap-1.5 text-sm font-medium text-red-600 hover:text-red-700 transition-colors">
                <LogOut className="size-4" /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/" className="text-sm font-medium text-gray-600 hover:text-blue-600">Home</Link>
              <Link to="/login" className="btn-secondary text-sm px-4 py-2 rounded-lg border border-gray-300">Login</Link>
              <Link to="/register" className="btn-primary text-sm px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}

export default Navbar
