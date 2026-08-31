import React from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../ui/Button'
import { Briefcase, Users, Sparkles } from 'lucide-react'

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-white py-24">
      <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-transparent to-cyan-500/10 pointer-events-none"></div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 shadow-sm">
              <Sparkles className="size-4" />
              Built for campus networking
            </div>
            <div className="space-y-6">
              <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
                Connect with Students. Discover Opportunities. Build Your Future.
              </h1>
              <p className="max-w-2xl text-lg text-slate-600">
                CampusConnect is the professional network designed for students who want to grow their careers, discover internships, and build meaningful connections across campus communities.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link to="/register">
                <Button className="!px-6 !py-3" size="lg">
                  Join CampusConnect
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="outline" className="!px-6 !py-3" size="lg">
                  Login
                </Button>
              </Link>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-8">
              <p className="text-sm uppercase tracking-[0.24em] text-slate-500">CampusConnect preview</p>
              <p className="mt-4 text-base leading-7 text-slate-600">
                Explore the product concept for a student-focused professional network with internship discovery, profile building, and peer connections.
              </p>
            </div>
          </div>

          <div className="rounded-[2rem] bg-slate-950/95 p-8 text-white shadow-2xl ring-1 ring-slate-900/10">
            <div className="flex items-center gap-4 border-b border-white/10 pb-6 mb-6">
              <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-blue-500">
                <Briefcase className="size-6" />
              </div>
              <div>
                <p className="text-sm uppercase tracking-[0.24em] text-slate-300">Student opportunities</p>
                <p className="text-xl font-semibold">Discover the latest internships and career paths.</p>
              </div>
            </div>
            <div className="space-y-4">
              <div className="rounded-3xl bg-slate-900/80 p-5">
                <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Featured story</p>
                <p className="mt-3 text-lg font-semibold">How students built professional networks across campus.</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <span className="rounded-full bg-blue-500/20 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-blue-200">Networking</span>
                <span className="rounded-full bg-slate-800/70 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-slate-200">Mentorship</span>
                <span className="rounded-full bg-slate-800/70 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-slate-200">Career growth</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
