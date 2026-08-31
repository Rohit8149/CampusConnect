import React, { useState } from 'react'
import { Card } from '../ui/Card'
import { ThumbsUp, MessageCircle, Share2 } from 'lucide-react'
import { AuthenticationRequiredModal } from '../AuthenticationRequiredModal'

const posts = [
  {
    id: 1,
    author: 'Student A',
    role: 'Computer Science Student',
    college: 'State University',
    time: '2h ago',
    content: 'Excited to share a new project update and connect with classmates who are interested in internships.',
    likes: 124,
    comments: 18,
    shares: 5,
  },
  {
    id: 2,
    author: 'Student B',
    role: 'Business Analytics Student',
    college: 'City College',
    time: '5h ago',
    content: 'Just finished a data visualization project using Python. Looking to collaborate with other students on analytics work.',
    likes: 89,
    comments: 12,
    shares: 3,
  },
]

export default function PublicFeedPreview() {
  const [showModal, setShowModal] = useState(false)

  const handleRequireAuth = () => setShowModal(true)

  return (
    <section className="bg-slate-50 py-24">
      <AuthenticationRequiredModal
        open={showModal}
        onClose={() => setShowModal(false)}
        onLogin={() => (window.location.href = '/login')}
        onRegister={() => (window.location.href = '/register')}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <p className="text-sm uppercase tracking-[0.3em] text-blue-600">Demo Feed</p>
          <h2 className="mt-4 text-3xl font-bold text-slate-900 sm:text-4xl">Sample campus activity</h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm text-slate-500">These posts show how students can share projects, milestones, and opportunities on CampusConnect.</p>
        </div>
        <div className="space-y-6">
          {posts.map((post) => (
            <Card key={post.id} className="p-6">
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-lg">{post.author}</h3>
                    <p className="text-sm text-slate-500">{post.role} • {post.college}</p>
                  </div>
                  <span className="text-sm text-slate-400">{post.time}</span>
                </div>
                <p className="text-slate-700">{post.content}</p>
                <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500">
                  <span>{post.likes} likes</span>
                  <span>{post.comments} comments</span>
                  <span>{post.shares} shares</span>
                </div>
                <div className="flex flex-wrap gap-2 pt-4 border-t border-slate-200">
                  <button onClick={handleRequireAuth} className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100">
                    <ThumbsUp className="size-4" /> Like
                  </button>
                  <button onClick={handleRequireAuth} className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100">
                    <MessageCircle className="size-4" /> Comment
                  </button>
                  <button onClick={handleRequireAuth} className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100">
                    <Share2 className="size-4" /> Share
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
