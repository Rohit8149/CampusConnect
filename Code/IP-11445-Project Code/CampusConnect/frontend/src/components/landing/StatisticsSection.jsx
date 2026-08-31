import React from 'react'

const stats = [
  { label: 'Demo profiles', value: 'Sample data' },
  { label: 'Internship previews', value: 'Illustrative listings' },
  { label: 'Campus communities', value: 'Example connections' },
  { label: 'Student stories', value: 'Preview content' },
]

export default function StatisticsSection() {
  return (
    <section className="bg-white py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <p className="text-sm uppercase tracking-[0.3em] text-blue-600">Product preview</p>
          <h2 className="mt-4 text-3xl font-bold text-slate-900 sm:text-4xl">Demo content for student networking.</h2>
          <p className="mx-auto mt-4 max-w-2xl text-base text-slate-600">CampusConnect is a preview of how students can build profiles, discover opportunities, and connect with peers.</p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-3xl bg-slate-50 p-8 text-center shadow-sm ring-1 ring-slate-200">
              <p className="text-4xl font-semibold text-slate-900">{stat.value}</p>
              <p className="mt-3 text-sm text-slate-500">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
