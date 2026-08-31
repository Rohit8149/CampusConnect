import React from 'react'

const skills = ['JavaScript', 'React', 'Web Design', 'Data Analysis', 'Project Management', 'Communication', 'Problem Solving']

export default function SkillsSection() {
  return (
    <section className="bg-slate-50 py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <p className="text-sm uppercase tracking-[0.3em] text-blue-600">Trending skills</p>
          <h2 className="mt-4 text-3xl font-bold text-slate-900 sm:text-4xl">Skills students can showcase on CampusConnect.</h2>
        </div>

        <div className="flex flex-wrap justify-center gap-4">
          {skills.map((skill) => (
            <span key={skill} className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-700 shadow-sm">
              {skill}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
