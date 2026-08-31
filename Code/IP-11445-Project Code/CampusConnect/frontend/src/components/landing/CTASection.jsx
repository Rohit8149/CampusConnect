import React from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../ui/Button'

export default function CTASection() {
  return (
    <section className="bg-blue-600 py-24 text-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <p className="text-sm uppercase tracking-[0.3em] text-blue-200">Get started</p>
        <h2 className="mt-4 text-3xl font-bold sm:text-4xl">Try the CampusConnect experience today.</h2>
        <p className="mx-auto mt-4 max-w-2xl text-sm text-blue-100">Sign up to explore how student profiles, internship previews, and peer networking can help shape your next step.</p>
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link to="/register">
            <Button className="!px-7 !py-3" size="lg">
              Create an account
            </Button>
          </Link>
          <Link to="/login">
            <Button variant="outline" className="!border-white/30 !text-white !shadow-none !px-7 !py-3" size="lg">
              Login
            </Button>
          </Link>
        </div>
      </div>
    </section>
  )
}
