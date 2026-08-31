import React from 'react'
import { Card } from '../ui/Card'
import { Trophy, Briefcase, Users, Sparkles, ShieldCheck, BookOpen } from 'lucide-react'

const benefits = [
  {
    title: 'Build Professional Student Profiles',
    description: 'Showcase skills, projects, achievements, and academic experiences in a clean, student-focused profile format.',
    icon: Trophy,
  },
  {
    title: 'Discover Internship Opportunities',
    description: 'Explore sample internship listings and learn how CampusConnect can support early career discovery.',
    icon: Briefcase,
  },
  {
    title: 'Connect With Peers',
    description: 'Build meaningful relationships with other students and explore potential collaborations.',
    icon: Users,
  },
  {
    title: 'Grow Your Professional Network',
    description: 'Create connections that support long-term career growth and academic momentum.',
    icon: Sparkles,
  },
  {
    title: 'Share Achievements',
    description: 'Publish projects, certifications, and milestones to build a stronger student presence.',
    icon: ShieldCheck,
  },
  {
    title: 'Prepare For Your Career',
    description: 'Develop your professional presence before graduation with a polished student portfolio.',
    icon: BookOpen,
  },
]

export default function WhyCampusConnectSection() {
  return (
    <section className="bg-white py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <p className="text-sm uppercase tracking-[0.3em] text-blue-600">Why CampusConnect?</p>
          <h2 className="mt-4 text-3xl font-bold text-slate-900 sm:text-4xl">A student networking platform built for learning and career preparation.</h2>
          <p className="mx-auto mt-4 max-w-2xl text-base text-slate-600">CampusConnect is a preview product for students who want to build a professional presence, explore opportunities, and connect with peers.</p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {benefits.map((item) => {
            const Icon = item.icon
            return (
              <Card key={item.title} className="p-8 border-slate-200">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-3xl bg-blue-600 text-white shadow-sm">
                  <Icon className="size-5" />
                </div>
                <h3 className="mt-6 text-xl font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-3 text-slate-600">{item.description}</p>
              </Card>
            )
          })}
        </div>
      </div>
    </section>
  )
}
