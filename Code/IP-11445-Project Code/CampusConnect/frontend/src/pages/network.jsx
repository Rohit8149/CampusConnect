import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import Navbar from '../components/Navbar'
import { UserPlus, UserCheck, UserX, MessageSquare, Check, X, Users, Sparkles } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function NetworkPage() {
  const { token } = useAuth()
  const navigate = useNavigate()

  const [requests, setRequests] = useState([])
  const [connections, setConnections] = useState([])
  const [suggestions, setSuggestions] = useState([])
  const [loading, setLoading] = useState(true)
  const [pendingSentIds, setPendingSentIds] = useState(new Set())

  useEffect(() => {
    fetchNetworkData()
  }, [])

  const fetchNetworkData = async () => {
    setLoading(true)
    try {
      const headers = { Authorization: `Bearer ${token}` }

      const [resRequests, resConnections, resSuggestions] = await Promise.all([
        fetch('/api/connections/requests', { headers }),
        fetch('/api/connections', { headers }),
        fetch('/api/connections/suggestions', { headers }),
      ])

      const dataRequests = await resRequests.json()
      const dataConnections = await resConnections.json()
      const dataSuggestions = await resSuggestions.json()

      if (resRequests.ok) setRequests(dataRequests.requests || [])
      if (resConnections.ok) setConnections(dataConnections.connections || [])
      if (resSuggestions.ok) setSuggestions(dataSuggestions.suggestions || [])
    } catch (err) {
      console.error('Fetch network data error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleAcceptRequest = async (requestId) => {
    try {
      const res = await fetch(`/api/connections/accept/${requestId}`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.ok) {
        setRequests(requests.filter((r) => r._id !== requestId))
        fetchNetworkData()
        toast.success('Connection request accepted! 🤝')
      } else {
        toast.error('Failed to accept request.')
      }
    } catch (err) {
      console.error('Accept request error:', err)
      toast.error('Something went wrong.')
    }
  }

  const handleRejectRequest = async (requestId) => {
    try {
      const res = await fetch(`/api/connections/reject/${requestId}`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.ok) {
        setRequests(requests.filter((r) => r._id !== requestId))
        toast('Request dismissed.', { icon: '✋' })
      }
    } catch (err) {
      console.error('Reject request error:', err)
    }
  }

  const handleSendConnectRequest = async (userId) => {
    setPendingSentIds((prev) => new Set(prev).add(userId))
    try {
      const res = await fetch(`/api/connections/request/${userId}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.ok) {
        toast.success('Connection request sent! 🚀')
      } else {
        setPendingSentIds((prev) => { const next = new Set(prev); next.delete(userId); return next })
        toast.error('Could not send request.')
      }
    } catch (err) {
      console.error('Send request error:', err)
      setPendingSentIds((prev) => { const next = new Set(prev); next.delete(userId); return next })
      toast.error('Something went wrong.')
    }
  }

  const handleRemoveConnection = async (userId) => {
    toast((t) => (
      <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        Remove this connection?
        <button
          onClick={async () => {
            toast.dismiss(t.id)
            try {
              const res = await fetch(`/api/connections/${userId}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` },
              })
              if (res.ok) {
                setConnections(connections.filter((c) => c.user._id !== userId))
                toast('Connection removed.', { icon: '👋' })
              }
            } catch (err) {
              console.error('Remove connection error:', err)
              toast.error('Could not remove connection.')
            }
          }}
          style={{ marginLeft: 4, background: '#ef4444', color: '#fff', border: 'none', borderRadius: 6, padding: '4px 10px', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}
        >Confirm</button>
        <button
          onClick={() => toast.dismiss(t.id)}
          style={{ background: '#e5e7eb', color: '#374151', border: 'none', borderRadius: 6, padding: '4px 10px', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}
        >Cancel</button>
      </span>
    ), { duration: 6000, icon: '⚠️' })
  }

  const getInitials = (name) => {
    if (!name) return 'U'
    return name.split(' ').map((n) => n[0]).join('').toUpperCase().substring(0, 2)
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 tracking-tight">My Network</h1>
            <p className="text-sm text-gray-500 mt-1">Manage connection requests and expand your student network</p>
          </div>
          <div className="flex items-center gap-2 bg-blue-50 px-4 py-2 rounded-xl text-blue-700 font-semibold text-sm">
            <Users className="size-4" />
            <span>{connections.length} Connections</span>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12 text-gray-500 font-medium">Loading network recommendations...</div>
        ) : (
          <div className="space-y-8">
            
            {/* Section 1: Pending Requests */}
            {requests.length > 0 && (
              <section>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                    <UserPlus className="size-5 text-blue-600" /> Pending Invitations ({requests.length})
                  </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {requests.map((reqItem) => {
                    const sender = reqItem.sender || {}
                    return (
                      <Card key={reqItem._id} className="p-4 flex items-center justify-between gap-4 border-l-4 border-l-blue-600">
                        <Link to={`/profile/${sender._id}`} className="flex items-center gap-3 flex-1 min-w-0">
                          <div className="w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm flex-shrink-0 overflow-hidden">
                            <img
                              src={sender.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(sender.name || 'Student')}&background=2563eb&color=fff`}
                              alt={sender.name}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(sender.name || 'Student')}&background=2563eb&color=fff`
                              }}
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-sm text-gray-900 truncate hover:text-blue-600 transition-colors">
                              {sender.name}
                            </h3>
                            <p className="text-xs text-gray-500 truncate">{sender.title || sender.school || 'Student'}</p>
                          </div>
                        </Link>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleAcceptRequest(reqItem._id)}
                            className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                            title="Accept request"
                          >
                            <Check className="size-4" />
                          </button>
                          <button
                            onClick={() => handleRejectRequest(reqItem._id)}
                            className="p-2 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg transition-colors"
                            title="Ignore request"
                          >
                            <X className="size-4" />
                          </button>
                        </div>
                      </Card>
                    )
                  })}
                </div>
              </section>
            )}

            {/* Section 2: People You May Know (Suggestions) */}
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <Sparkles className="size-5 text-amber-500" /> People You May Know
                </h2>
              </div>
              {suggestions.length === 0 ? (
                <Card className="p-6 text-center text-gray-500 text-sm">No new connection suggestions right now.</Card>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {suggestions.map((student) => {
                    const isPendingSent = pendingSentIds.has(student._id)
                    return (
                      <Card key={student._id} className="p-5 flex flex-col items-center text-center justify-between">
                        <Link to={`/profile/${student._id}`} className="w-full flex flex-col items-center">
                          <div className="w-20 h-20 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-lg mb-3 overflow-hidden border-2 border-white shadow-md">
                            <img
                              src={student.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(student.name || 'Student')}&background=2563eb&color=fff`}
                              alt={student.name}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(student.name || 'Student')}&background=2563eb&color=fff`
                              }}
                            />
                          </div>
                          <h3 className="font-semibold text-base text-gray-900 truncate hover:text-blue-600 transition-colors w-full">
                            {student.name}
                          </h3>
                          <p className="text-xs text-gray-500 truncate w-full mt-0.5">{student.title || 'Student'}</p>
                          <p className="text-xs text-gray-400 truncate w-full mt-0.5">{student.school || 'University'}</p>
                        </Link>

                        <div className="w-full mt-4">
                          {isPendingSent ? (
                            <Button disabled className="w-full bg-gray-100 text-gray-500 text-xs cursor-default">
                              <UserCheck className="size-3.5" /> Pending
                            </Button>
                          ) : (
                            <Button
                              onClick={() => handleSendConnectRequest(student._id)}
                              className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs"
                            >
                              <UserPlus className="size-3.5" /> Connect
                            </Button>
                          )}
                        </div>
                      </Card>
                    )
                  })}
                </div>
              )}
            </section>

            {/* Section 3: My Connections */}
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <UserCheck className="size-5 text-green-600" /> My Connections ({connections.length})
                </h2>
              </div>
              {connections.length === 0 ? (
                <Card className="p-8 text-center text-gray-500">
                  <p className="font-medium">You haven't connected with any students yet.</p>
                  <p className="text-xs text-gray-400 mt-1">Connect with students above to build your network!</p>
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {connections.map((conn) => {
                    const friend = conn.user || {}
                    return (
                      <Card key={conn.connectionId} className="p-5 flex items-center justify-between gap-4">
                        <Link to={`/profile/${friend._id}`} className="flex items-center gap-4 flex-1 min-w-0">
                          <div className="w-14 h-14 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-base flex-shrink-0 overflow-hidden">
                            {friend.avatar ? (
                              <img src={friend.avatar} alt={friend.name} className="w-full h-full object-cover" />
                            ) : (
                              getInitials(friend.name)
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-base text-gray-900 truncate hover:text-blue-600 transition-colors">
                              {friend.name}
                            </h3>
                            <p className="text-xs text-gray-500 truncate">{friend.title || friend.school || 'Student'}</p>
                            <p className="text-xs text-gray-400 truncate mt-0.5">{friend.location || 'Location'}</p>
                          </div>
                        </Link>

                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            onClick={() => navigate(`/messages?user=${friend._id}`)}
                            className="bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs px-3"
                          >
                            <MessageSquare className="size-3.5" /> Message
                          </Button>
                          <button
                            onClick={() => handleRemoveConnection(friend._id)}
                            className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                            title="Remove connection"
                          >
                            <UserX className="size-4" />
                          </button>
                        </div>
                      </Card>
                    )
                  })}
                </div>
              )}
            </section>

          </div>
        )}
      </div>
    </div>
  )
}
