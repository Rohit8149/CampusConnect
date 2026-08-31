import React, { useState } from 'react'
import { Card } from '../ui/Card'
import { Briefcase, Bookmark, ArrowRight, Building2 } from 'lucide-react'
import { AuthenticationRequiredModal } from '../AuthenticationRequiredModal'

const internships = [
  {
    id: 1,
    company: 'Demo Company',
    title: 'Web Development Intern',
    location: 'Remote',
    description: 'Work on a student-facing web application and gain experience with modern JavaScript workflows.',
  },
  {
    id: 2,
    company: 'Campus Labs',
    title: 'Product Design Intern',
    location: 'Hybrid',
    description: 'Support the design of learning tools, internships, and student networking experiences.',
  },
]

export default function InternshipPreview() {
  const [showModal, setShowModal] = useState(false)

  return (
    <section id="internships" className="bg-white py-24">
      <AuthenticationRequiredModal
        open={showModal}
        onClose={() => setShowModal(false)}
        onLogin={() => (window.location.href = '/login')}
        onRegister={() => (window.location.href = '/register')}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <p className="text-sm uppercase tracking-[0.3em] text-blue-600">Demo Internship Listings</p>
          <h2 className="mt-4 text-3xl font-bold text-slate-900 sm:text-4xl">Sample opportunities for students</h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm text-slate-500">These example opportunities show how students can explore internships and roles in CampusConnect.</p>
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          {internships.map((internship) => (
            <Card key={internship.id} className="p-6">
              <div className="flex items-center justify-between gap-4 mb-4">
                <div>
                  <p className="text-sm text-blue-600 uppercase tracking-[0.24em]">{internship.company}</p>
                  <h3 className="mt-2 text-2xl font-semibold text-slate-900">{internship.title}</h3>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-3xl bg-blue-50 text-blue-600">
                  <Building2 className="size-5" />
                </div>
              </div>
              <p className="text-sm text-slate-500 mb-4">{internship.location}</p>
              <p className="text-slate-700 mb-6">{internship.description}</p>
              <div className="flex flex-wrap gap-3">
                <button onClick={() => setShowModal(true)} className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
                  <Bookmark className="size-4" /> Save
                </button>
                <button onClick={() => setShowModal(true)} className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
                  <ArrowRight className="size-4" /> Apply
                </button>
                <button onClick={() => setShowModal(true)} className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
                  <Briefcase className="size-4" /> Contact
                </button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
