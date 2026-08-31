import React, { useState, useEffect, useRef } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { Card } from '../components/ui/Card'
import Navbar from '../components/Navbar'
import { Search, Send, MessageSquare, User, CheckCheck } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function MessagesPage() {
  const { user: currentUser, token } = useAuth()
  const [searchParams] = useSearchParams()
  const targetUserIdParam = searchParams.get('user')

  const [conversations, setConversations] = useState([])
  const [activeUser, setActiveUser] = useState(null)
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [loadingConv, setLoadingConv] = useState(true)
  const [loadingChat, setLoadingChat] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const messagesEndRef = useRef(null)

  useEffect(() => {
    fetchConversations()
  }, [])

  // Auto-scroll to bottom of chat messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Real-time chat polling every 3 seconds for active conversation
  useEffect(() => {
    if (!activeUser) return
    const targetId = activeUser._id || activeUser.id

    const pollInterval = setInterval(async () => {
      try {
        const res = await fetch(`/api/messages/${targetId}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        const data = await res.json()
        if (res.ok && data.messages) {
          setMessages((prev) => {
            // Only update state if message count or content changed to prevent needless re-renders
            if (prev.length !== data.messages.length) {
              return data.messages
            }
            return prev
          })
        }
      } catch (err) {
        // silent fail during polling
      }
    }, 3000)

    return () => clearInterval(pollInterval)
  }, [activeUser, token])

  const fetchConversations = async (silent = false) => {
    if (!silent) setLoadingConv(true)
    try {
      const res = await fetch('/api/messages/conversations', {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (res.ok && data.conversations) {
        setConversations(data.conversations)

        if (!silent) {
          // If targetUserIdParam is present in URL query
          if (targetUserIdParam) {
            const match = data.conversations.find(
              (c) => c.user._id === targetUserIdParam || c.user.id === targetUserIdParam
            )
            if (match) {
              selectConversation(match.user)
            } else {
              fetchTargetUser(targetUserIdParam)
            }
          } else if (data.conversations.length > 0) {
            selectConversation(data.conversations[0].user)
          }
        }
      }
    } catch (err) {
      console.error('Fetch conversations error:', err)
    } finally {
      if (!silent) setLoadingConv(false)
    }
  }

  const fetchTargetUser = async (userId) => {
    try {
      const res = await fetch(`/api/users/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (res.ok && data.user) {
        selectConversation(data.user)
      }
    } catch (err) {
      console.error('Fetch target user error:', err)
    }
  }

  const selectConversation = async (user) => {
    setActiveUser(user)
    setLoadingChat(true)
    try {
      const res = await fetch(`/api/messages/${user._id || user.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (res.ok && data.messages) {
        setMessages(data.messages)
        // Clear unread indicator locally
        setConversations((prev) =>
          prev.map((c) =>
            (c.user._id || c.user.id) === (user._id || user.id) ? { ...c, unreadCount: 0 } : c
          )
        )
      }
    } catch (err) {
      console.error('Fetch chat history error:', err)
    } finally {
      setLoadingChat(false)
    }
  }

  const handleSendMessage = async (e) => {
    e.preventDefault()
    if (!text.trim() || !activeUser) return

    const messageText = text.trim()
    setText('')

    try {
      const targetId = activeUser._id || activeUser.id
      const res = await fetch(`/api/messages/${targetId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ text: messageText }),
      })

      const data = await res.json()
      if (res.ok && data.message) {
        setMessages((prev) => [...prev, data.message])

        // Update conversation list snapshot
        setConversations((prev) => {
          const exists = prev.some((c) => (c.user._id || c.user.id) === targetId)
          if (exists) {
            return prev.map((c) =>
              (c.user._id || c.user.id) === targetId
                ? { ...c, lastMessage: messageText, updatedAt: new Date() }
                : c
            )
          } else {
            return [
              { user: activeUser, lastMessage: messageText, unreadCount: 0, updatedAt: new Date() },
              ...prev,
            ]
          }
        })
      }
    } catch (err) {
      console.error('Send message error:', err)
    }
  }

  const getInitials = (name) => {
    if (!name) return 'U'
    return name.split(' ').map((n) => n[0]).join('').toUpperCase().substring(0, 2)
  }

  const formatTime = (dateStr) => {
    if (!dateStr) return ''
    const d = new Date(dateStr)
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  const filteredConversations = conversations.filter((c) =>
    c.user?.name?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 py-6">
        <Card className="h-[700px] flex overflow-hidden border border-gray-200 shadow-lg rounded-2xl">
          
          {/* Left Sidebar - Conversations List */}
          <div className="w-80 border-r border-gray-200 flex flex-col bg-gray-50/50">
            <div className="p-4 border-b border-gray-200 bg-white">
              <h2 className="text-xl font-bold text-gray-900 mb-3 flex items-center gap-2">
                <MessageSquare className="size-5 text-blue-600" /> Messages
              </h2>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search student messages..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-gray-100">
              {loadingConv ? (
                <div className="p-6 text-center text-xs text-gray-400">Loading messages...</div>
              ) : filteredConversations.length === 0 ? (
                <div className="p-6 text-center text-xs text-gray-400">No message threads found.</div>
              ) : (
                filteredConversations.map((conv) => {
                  const targetUser = conv.user || {}
                  const isSelected = activeUser && (activeUser._id || activeUser.id) === (targetUser._id || targetUser.id)

                  return (
                    <div
                      key={targetUser._id || targetUser.id}
                      onClick={() => selectConversation(targetUser)}
                      className={`p-3.5 cursor-pointer transition-colors flex items-center gap-3 ${
                        isSelected ? 'bg-blue-50/80 border-l-4 border-l-blue-600' : 'hover:bg-gray-100/70 bg-white'
                      }`}
                    >
                      <div className="w-11 h-11 bg-blue-600 rounded-full flex items-center justify-center font-bold text-xs text-white flex-shrink-0 overflow-hidden shadow-sm">
                        {targetUser.avatar ? (
                          <img src={targetUser.avatar} alt={targetUser.name} className="w-full h-full object-cover" />
                        ) : (
                          getInitials(targetUser.name)
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h4 className="font-semibold text-xs text-gray-900 truncate">{targetUser.name || 'Student'}</h4>
                          {conv.updatedAt && (
                            <span className="text-[10px] text-gray-400 font-medium">{formatTime(conv.updatedAt)}</span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 truncate mt-0.5">
                          {conv.lastMessage || 'Connected on CampusConnect'}
                        </p>
                      </div>

                      {conv.unreadCount > 0 && (
                        <div className="w-4 h-4 bg-blue-600 text-white rounded-full flex items-center justify-center text-[10px] font-bold">
                          {conv.unreadCount}
                        </div>
                      )}
                    </div>
                  )
                })
              )}
            </div>
          </div>

          {/* Right Main Chat Window */}
          <div className="flex-1 flex flex-col bg-white">
            {activeUser ? (
              <>
                {/* Active Chat Header */}
                <div className="p-4 border-b border-gray-200 flex items-center justify-between bg-white shadow-sm">
                  <Link to={`/profile/${activeUser._id || activeUser.id}`} className="flex items-center gap-3 group">
                    <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs overflow-hidden">
                      {activeUser.avatar ? (
                        <img src={activeUser.avatar} alt={activeUser.name} className="w-full h-full object-cover" />
                      ) : (
                        getInitials(activeUser.name)
                      )}
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-gray-900 group-hover:text-blue-600 transition-colors">
                        {activeUser.name}
                      </h3>
                      <p className="text-xs text-gray-500">{activeUser.title || activeUser.school || 'Student'}</p>
                    </div>
                  </Link>
                </div>

                {/* Messages Feed Area */}
                <div className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-slate-50/50">
                  {loadingChat ? (
                    <div className="flex items-center justify-center h-full text-xs text-gray-400">Loading chat history...</div>
                  ) : messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-gray-400 space-y-2">
                      <MessageSquare className="size-10 text-gray-300" />
                      <p className="text-xs font-medium">No previous messages with {activeUser.name}.</p>
                      <p className="text-[11px] text-gray-400">Send a message below to start the conversation!</p>
                    </div>
                  ) : (
                    messages.map((msg, idx) => {
                      const isMe = (msg.sender._id || msg.sender.id) === (currentUser?.id || currentUser?._id)
                      return (
                        <div key={idx} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-[70%] rounded-2xl px-4 py-2.5 shadow-sm text-xs leading-relaxed ${
                            isMe ? 'bg-blue-600 text-white rounded-br-none' : 'bg-white border border-gray-200 text-gray-800 rounded-bl-none'
                          }`}>
                            <p className="whitespace-pre-line">{msg.text}</p>
                            <div className={`flex items-center justify-end gap-1 mt-1 text-[10px] ${
                              isMe ? 'text-blue-100' : 'text-gray-400'
                            }`}>
                              <span>{formatTime(msg.createdAt)}</span>
                              {isMe && <CheckCheck className="size-3" />}
                            </div>
                          </div>
                        </div>
                      )
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Message Input Box */}
                <form onSubmit={handleSendMessage} className="p-3 border-t border-gray-200 bg-white">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder={`Message ${activeUser.name}...`}
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      className="flex-1 px-4 py-2.5 bg-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white text-xs border border-transparent transition-all"
                    />
                    <button
                      type="submit"
                      disabled={!text.trim()}
                      className="p-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-40 transition-colors shadow-sm"
                    >
                      <Send className="size-4" />
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-gray-400 space-y-3">
                <div className="p-4 bg-blue-50 rounded-full">
                  <MessageSquare className="size-8 text-blue-600" />
                </div>
                <p className="text-sm font-semibold text-gray-700">Select a conversation</p>
                <p className="text-xs text-gray-400 text-center max-w-xs">
                  Choose a student from the sidebar to view your chat thread or start a new conversation.
                </p>
              </div>
            )}
          </div>

        </Card>
      </div>
    </div>
  )
}
