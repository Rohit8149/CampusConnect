import React, { useState } from 'react'
import { Card } from '../ui/Card'
import { UserPlus, MessageCircle } from 'lucide-react'
import { AuthenticationRequiredModal } from '../AuthenticationRequiredModal'

const suggestions = [
  { name: 'Emma Wilson', role: 'UX Designer', college: 'State University' },
  { name: 'David Park', role: 'Full Stack Developer', college: 'City College' },
  { name: 'Lisa Anderson', role: 'Product Manager', college: 'Community College' },
]

export default function SuggestedConnectionsPreview() {
  const [showModal, setShowModal] = useState(false)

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
          <p className="text-sm uppercase tracking-[0.3em] text-blue-600">Sample profiles</p>
          <h2 className="mt-4 text-3xl font-bold text-slate-900 sm:text-4xl">Explore example student profiles</h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm text-slate-500">These sample profiles show how students can showcase skills, experience, and career interests.</p>
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          {suggestions.map((person) => (
            <Card key={person.name} className="p-6">
              <div className="flex items-center gap-4 mb-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-blue-50 text-blue-600 text-lg font-semibold">
                  {person.name.split(' ').map((part) => part[0]).join('')}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">{person.name}</h3>
                  <p className="text-sm text-slate-500">{person.role}</p>
                  <p className="text-sm text-slate-500">{person.college}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => setShowModal(true)} className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100">
                  <UserPlus className="size-4" /> Connect
                </button>
                <button onClick={() => setShowModal(true)} className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100">
                  <MessageCircle className="size-4" /> Message
                </button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
