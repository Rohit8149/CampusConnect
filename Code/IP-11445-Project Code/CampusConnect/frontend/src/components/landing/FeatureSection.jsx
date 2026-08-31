import React from 'react'
import { Card } from '../ui/Card'
import { Users, Briefcase, UserCheck, MessageCircle, TrendingUp, Globe2 } from 'lucide-react'

const features = [
  { title: 'Student Networking', description: 'Connect with peers, build relationships, and grow your campus network.', icon: Users },
  { title: 'Internship Discovery', description: 'Explore professional internships and opportunities tailored for students.', icon: Briefcase },
  { title: 'Professional Profiles', description: 'Showcase your skills, experience, and academic achievements.', icon: UserCheck },
  { title: 'Direct Messaging', description: 'Communicate privately with recruiters and fellow students.', icon: MessageCircle },
  { title: 'Career Growth', description: 'Track your progress and land the next step in your career journey.', icon: TrendingUp },
  { title: 'Campus Community', description: 'Engage with clubs, events, and college groups in one place.', icon: Globe2 },
]

export default function FeatureSection() {
  return (
    <section id="features" className="bg-slate-50 py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <p className="text-sm uppercase tracking-[0.3em] text-blue-600">Platform features</p>
          <h2 className="mt-4 text-3xl font-bold text-slate-900 sm:text-4xl">Everything students need to move from campus to career.</h2>
        </div>
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon
            return (
              <Card key={feature.title} className="p-8 border-slate-200">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-3xl bg-blue-600 text-white shadow-sm">
                  <Icon className="size-5" />
                </div>
                <h3 className="mt-6 text-xl font-semibold text-slate-900">{feature.title}</h3>
                <p className="mt-3 text-slate-600">{feature.description}</p>
              </Card>
            )
          })}
        </div>
      </div>
    </section>
  )
}
