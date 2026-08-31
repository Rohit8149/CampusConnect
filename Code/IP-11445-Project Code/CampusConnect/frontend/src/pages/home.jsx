import React, { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import Navbar from '../components/Navbar'
import {
  ThumbsUp,
  MessageCircle,
  TrendingUp,
  Briefcase,
  UserPlus,
  Image as ImageIcon,
  Send,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

const trendingSkills = [
  { skill: 'React.js', growth: '+23%' },
  { skill: 'Python', growth: '+19%' },
  { skill: 'UI/UX Design', growth: '+15%' },
  { skill: 'Data Science', growth: '+12%' },
]

const internships = [
  { company: 'Google', role: 'Software Engineering Intern', location: 'Mountain View, CA' },
  { company: 'Microsoft', role: 'Product Management Intern', location: 'Redmond, WA' },
  { company: 'Amazon', role: 'Data Science Intern', location: 'Seattle, WA' },
]

export default function HomePage() {
  const { user, token } = useAuth()
  const navigate = useNavigate()

  const [posts, setPosts] = useState([])
  const [loadingFeed, setLoadingFeed] = useState(true)
  const [postContent, setPostContent] = useState('')
  const [postMedia, setPostMedia] = useState('')
  const [showMediaInput, setShowMediaInput] = useState(false)
  const [publishing, setPublishing] = useState(false)

  // Comment section toggle and input state per post
  const [activeCommentPostId, setActiveCommentPostId] = useState(null)
  const [commentText, setCommentText] = useState('')
  const [submittingComment, setSubmittingComment] = useState(false)

  useEffect(() => {
    fetchFeedPosts()
  }, [])

  const fetchFeedPosts = async () => {
    setLoadingFeed(true)
    try {
      const res = await fetch('/api/posts')
      const data = await res.json()
      if (res.ok) {
        setPosts(data.posts || [])
      }
    } catch (err) {
      console.error('Failed to fetch posts:', err)
    } finally {
      setLoadingFeed(false)
    }
  }

  const handleCreatePost = async (e) => {
    e.preventDefault()
    if (!postContent.trim()) return

    setPublishing(true)
    try {
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          content: postContent,
          media: postMedia,
        }),
      })

      const data = await res.json()
      if (res.ok && data.post) {
        setPosts((prevPosts) => [data.post, ...prevPosts])
        setPostContent('')
        setPostMedia('')
        setShowMediaInput(false)
        toast.success('Post published! 🎉')
      } else {
        toast.error(data.message || 'Failed to create post.')
      }
    } catch (err) {
      console.error('Create post error:', err)
      toast.error('Error creating post. Please try again.')
    } finally {
      setPublishing(false)
    }
  }

  const handleImageFileChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onloadend = () => {
      setPostMedia(reader.result)
    }
    reader.readAsDataURL(file)
  }

  const handleToggleLike = async (postId) => {
    if (!user) return

    const userId = user.id || user._id

    // Optimistic UI update: instantly update state locally for 0ms latency
    setPosts((prevPosts) =>
      prevPosts.map((p) => {
        if (p._id !== postId) return p
        const isLiked = p.likes?.some((id) => id === userId || id?._id === userId)
        const updatedLikes = isLiked
          ? p.likes.filter((id) => id !== userId && id?._id !== userId)
          : [...(p.likes || []), userId]
        return { ...p, likes: updatedLikes }
      })
    )

    try {
      const res = await fetch(`/api/posts/${postId}/like`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const data = await res.json()
      if (res.ok && data.post) {
        setPosts((prevPosts) =>
          prevPosts.map((p) => (p._id === postId ? data.post : p))
        )
      }
    } catch (err) {
      console.error('Like error:', err)
      fetchFeedPosts()
    }
  }

  const handleAddComment = async (postId) => {
    if (!commentText.trim()) return
    setSubmittingComment(true)
    try {
      const res = await fetch(`/api/posts/${postId}/comment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ text: commentText }),
      })
      const data = await res.json()
      if (res.ok && data.post) {
        setPosts(posts.map((p) => (p._id === postId ? data.post : p)))
        setCommentText('')
      }
    } catch (err) {
      console.error('Comment error:', err)
    } finally {
      setSubmittingComment(false)
    }
  }

  const handleDeletePost = async (postId) => {
    if (!window.confirm('Are you sure you want to delete this post?')) return
    try {
      const res = await fetch(`/api/posts/${postId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      if (res.ok) {
        setPosts(posts.filter((p) => p._id !== postId))
      }
    } catch (err) {
      console.error('Delete post error:', err)
    }
  }

  const getInitials = (name) => {
    if (!name) return 'U'
    return name.split(' ').map((n) => n[0]).join('').toUpperCase().substring(0, 2)
  }

  const formatTime = (dateStr) => {
    if (!dateStr) return ''
    const date = new Date(dateStr)
    const now = new Date()
    const diffHours = Math.floor((now - date) / (1000 * 60 * 60))
    if (diffHours < 1) return 'Just now'
    if (diffHours < 24) return `${diffHours}h ago`
    return date.toLocaleDateString()
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-12 gap-6">
          
          {/* Left Sidebar - User Profile Card */}
          <div className="col-span-12 lg:col-span-3">
            <Card className="p-6 overflow-hidden">
              <div className="text-center">
                <div className="w-20 h-20 bg-blue-600 rounded-full mx-auto mb-3 flex items-center justify-center overflow-hidden border-2 border-white shadow-md">
                  {user?.avatar ? (
                    <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-2xl text-white font-bold">{getInitials(user?.name)}</span>
                  )}
                </div>
                <h3 className="font-semibold text-lg text-gray-900 mb-0.5">{user?.name || 'Student'}</h3>
                <p className="text-xs text-gray-500 mb-4">{user?.title || user?.school || 'Campus Member'}</p>
                <div className="flex justify-around py-3 border-t border-gray-100">
                  <div className="text-center">
                    <p className="text-sm font-bold text-gray-900">{user?.connections ?? 0}</p>
                    <p className="text-xs text-gray-400 font-medium">Connections</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-bold text-gray-900">{user?.profileViews ?? 0}</p>
                    <p className="text-xs text-gray-400 font-medium">Views</p>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-6 mt-4">
              <h4 className="font-semibold mb-3 text-sm text-gray-900">Quick Navigation</h4>
              <ul className="space-y-2.5 text-sm">
                <li onClick={() => navigate('/profile')} className="text-gray-600 hover:text-blue-600 cursor-pointer font-medium transition-colors">
                  My Profile
                </li>
                <li onClick={() => navigate('/network')} className="text-gray-600 hover:text-blue-600 cursor-pointer font-medium transition-colors">
                  My Connections
                </li>
                <li onClick={() => navigate('/jobs')} className="text-gray-600 hover:text-blue-600 cursor-pointer font-medium transition-colors">
                  Explore Internships
                </li>
              </ul>
            </Card>
          </div>

          {/* Middle Main Content - Feed */}
          <div className="col-span-12 lg:col-span-6">
            
            {/* Create Post Card */}
            <Card className="p-4 mb-6">
              <div className="flex items-start gap-3 mb-3">
                <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden text-white font-semibold text-xs">
                  {user?.avatar ? (
                    <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                  ) : (
                    getInitials(user?.name)
                  )}
                </div>
                <textarea
                  rows={3}
                  value={postContent}
                  onChange={(e) => setPostContent(e.target.value)}
                  placeholder="Share an update, milestone, or question with your campus network..."
                  className="flex-1 px-4 py-2.5 bg-gray-50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white text-sm resize-none border border-transparent"
                />
              </div>

              {/* Media Preview */}
              {postMedia && (
                <div className="relative mb-3 rounded-xl overflow-hidden max-h-60 border border-gray-200">
                  <img src={postMedia} alt="Post attachment" className="w-full h-full object-cover" />
                  <button
                    onClick={() => setPostMedia('')}
                    className="absolute top-2 right-2 p-1 bg-black/60 text-white rounded-full hover:bg-black"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              )}

              {/* Optional URL Input */}
              {showMediaInput && !postMedia && (
                <div className="mb-3 flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Paste image URL..."
                    value={postMedia}
                    onChange={(e) => setPostMedia(e.target.value)}
                    className="flex-1 px-3 py-1.5 bg-gray-100 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <label className="cursor-pointer px-3 py-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg text-xs font-medium flex items-center gap-1">
                    <Upload className="size-3" /> Upload File
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageFileChange} />
                  </label>
                </div>
              )}

              {/* Post Actions */}
              <div className="flex items-center justify-between border-t border-gray-100 pt-3">
                <button
                  onClick={() => setShowMediaInput(!showMediaInput)}
                  className="flex items-center gap-2 text-gray-500 hover:text-blue-600 transition-colors text-sm font-medium"
                >
                  <ImageIcon className="size-5 text-blue-500" />
                  <span>Photo</span>
                </button>
                <Button
                  onClick={handleCreatePost}
                  disabled={publishing || !postContent.trim()}
                  size="sm"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-5 rounded-lg"
                >
                  {publishing ? 'Posting...' : 'Post'}
                </Button>
              </div>
            </Card>

            {/* Posts List */}
            {loadingFeed ? (
              <div className="text-center py-10 text-gray-500 text-sm">Loading feed updates...</div>
            ) : posts.length === 0 ? (
              <Card className="p-8 text-center">
                <p className="text-gray-500 font-medium">No posts in the feed yet.</p>
                <p className="text-xs text-gray-400 mt-1">Be the first to share an update with your campus network!</p>
              </Card>
            ) : (
              <div className="space-y-4">
                {posts.map((post) => {
                  const author = post.author || {}
                  const isLikedByMe = user && post.likes?.some((id) => {
                    const uid = user.id || user._id
                    return id === uid || id?._id === uid
                  })
                  const isAuthor = user && (author._id === user.id || author._id === user._id)

                  return (
                    <Card key={post._id} className="p-6">
                      {/* Post Author Header */}
                      <div className="flex items-start justify-between gap-3 mb-4">
                        <Link to={`/profile/${author._id}`} className="flex items-start gap-3 flex-1 min-w-0">
                          <div className="w-11 h-11 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden text-white font-semibold text-sm">
                            <img
                              src={author.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(author.name || 'Student')}&background=2563eb&color=fff`}
                              alt={author.name}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(author.name || 'Student')}&background=2563eb&color=fff`
                              }}
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-semibold text-gray-900 truncate hover:text-blue-600 transition-colors">
                              {author.name || 'Campus Student'}
                            </h4>
                            <p className="text-xs text-gray-500 truncate">{author.title || author.school || 'Student'}</p>
                            <p className="text-[11px] text-gray-400 mt-0.5">{formatTime(post.createdAt)}</p>
                          </div>
                        </Link>
                        {isAuthor && (
                          <button
                            onClick={() => handleDeletePost(post._id)}
                            className="text-gray-400 hover:text-red-600 transition-colors p-1"
                            title="Delete post"
                          >
                            <Trash2 className="size-4" />
                          </button>
                        )}
                      </div>

                      {/* Content */}
                      <p className="mb-4 text-gray-800 whitespace-pre-line text-sm leading-relaxed">{post.content}</p>

                      {/* Media attachment */}
                      {post.media && (
                        <div className="mb-4 rounded-xl overflow-hidden border border-gray-100 max-h-96">
                          <img
                            src={post.media}
                            alt="Post content"
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.parentElement.style.display = 'none'
                            }}
                          />
                        </div>
                      )}

                      {/* Reactions count */}
                      <div className="flex items-center justify-between py-2.5 border-y border-gray-100 text-xs text-gray-500">
                        <span>{post.likes?.length || 0} likes</span>
                        <span>{post.comments?.length || 0} comments</span>
                      </div>

                      {/* Interactive Buttons */}
                      <div className="flex justify-around pt-2">
                        <button
                          onClick={() => handleToggleLike(post._id)}
                          className={`flex items-center gap-2 text-sm font-medium transition-colors ${
                            isLikedByMe ? 'text-blue-600 font-semibold' : 'text-gray-500 hover:text-blue-600'
                          }`}
                        >
                          <ThumbsUp className={`size-4 ${isLikedByMe ? 'fill-blue-600' : ''}`} />
                          <span>Like</span>
                        </button>
                        <button
                          onClick={() => setActiveCommentPostId(activeCommentPostId === post._id ? null : post._id)}
                          className="flex items-center gap-2 text-gray-500 hover:text-blue-600 text-sm font-medium transition-colors"
                        >
                          <MessageCircle className="size-4" />
                          <span>Comment</span>
                        </button>
                      </div>

                      {/* Comment Drawer */}
                      {activeCommentPostId === post._id && (
                        <div className="mt-4 pt-4 border-t border-gray-100 space-y-3">
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              placeholder="Write a comment..."
                              value={commentText}
                              onChange={(e) => setCommentText(e.target.value)}
                              onKeyDown={(e) => e.key === 'Enter' && handleAddComment(post._id)}
                              className="flex-1 px-3 py-1.5 bg-gray-100 text-xs rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                            />
                            <button
                              onClick={() => handleAddComment(post._id)}
                              disabled={submittingComment || !commentText.trim()}
                              className="p-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                            >
                              <Send className="size-3.5" />
                            </button>
                          </div>

                          {/* Comments List */}
                          <div className="space-y-2 max-h-48 overflow-y-auto pt-2">
                            {post.comments?.length > 0 ? (
                              post.comments.map((c, idx) => (
                                <div key={idx} className="flex items-start gap-2.5 text-xs bg-gray-50 p-2.5 rounded-lg">
                                  <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-semibold flex-shrink-0 overflow-hidden">
                                    {c.user?.avatar ? (
                                      <img src={c.user.avatar} alt={c.user.name} className="w-full h-full object-cover" />
                                    ) : (
                                      getInitials(c.user?.name)
                                    )}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between">
                                      <span className="font-semibold text-gray-900">{c.user?.name || 'Student'}</span>
                                      <span className="text-[10px] text-gray-400">{formatTime(c.createdAt)}</span>
                                    </div>
                                    <p className="text-gray-700 mt-0.5">{c.text}</p>
                                  </div>
                                </div>
                              ))
                            ) : (
                              <p className="text-[11px] text-gray-400 italic">No comments yet. Be the first!</p>
                            )}
                          </div>
                        </div>
                      )}
                    </Card>
                  )
                })}
              </div>
            )}
          </div>

          {/* Right Sidebar - Widgets */}
          <div className="col-span-12 lg:col-span-3 space-y-4">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-semibold text-gray-900">Trending Skills</h4>
                <TrendingUp className="size-4 text-blue-600" />
              </div>
              <div className="space-y-3">
                {trendingSkills.map((item, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <span className="text-xs font-medium text-gray-700">{item.skill}</span>
                    <span className="text-xs text-green-600 font-semibold">{item.growth}</span>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-semibold text-gray-900">Featured Internships</h4>
                <Briefcase className="size-4 text-blue-600" />
              </div>
              <div className="space-y-3.5">
                {internships.map((internship, index) => (
                  <div key={index} className="border-b border-gray-100 last:border-0 pb-3 last:pb-0">
                    <h5 className="text-xs font-bold text-blue-600">{internship.company}</h5>
                    <p className="text-xs font-medium text-gray-800 mt-0.5">{internship.role}</p>
                    <p className="text-[11px] text-gray-400 mt-0.5">{internship.location}</p>
                  </div>
                ))}
                <Button onClick={() => navigate('/jobs')} className="w-full bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs py-2">
                  View All Jobs
                </Button>
              </div>
            </Card>
          </div>

        </div>
      </div>
    </div>
  )
}
