import React, { useState, useEffect } from 'react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import Navbar from '../components/Navbar'
import {
  Search,
  MapPin,
  Briefcase,
  Building2,
  PlusCircle,
  CheckCircle2,
  FileText,
  Clock,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function JobsPage() {
  const { user, token } = useAuth()

  const [activeTab, setActiveTab] = useState('browse')
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedType, setSelectedType] = useState('All')
  const [selectedJob, setSelectedJob] = useState(null)

  // My Applications state
  const [myApplications, setMyApplications] = useState([])
  const [loadingApps, setLoadingApps] = useState(false)

  // Apply Modal state
  const [showApplyModal, setShowApplyModal] = useState(false)
  const [resumeUrl, setResumeUrl] = useState('')
  const [coverNote, setCoverNote] = useState('')
  const [applying, setApplying] = useState(false)
  const [applySuccess, setApplySuccess] = useState(false)

  // Post Job Modal state
  const [showPostModal, setShowPostModal] = useState(false)
  const [newJob, setNewJob] = useState({
    title: '',
    company: '',
    location: '',
    type: 'Internship',
    workplaceType: 'Remote',
    description: '',
    requirements: '',
    logo: '',
  })
  const [posting, setPosting] = useState(false)

  useEffect(() => {
    fetchJobs()
  }, [searchQuery, selectedType])

  useEffect(() => {
    if (activeTab === 'my-applications' && token) {
      fetchMyApplications()
    }
  }, [activeTab, token])

  const fetchMyApplications = async () => {
    if (!token) return
    setLoadingApps(true)
    try {
      const res = await fetch('/api/jobs/my-applications', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const data = await res.json()
      if (res.ok && data.applications) {
        setMyApplications(data.applications)
      }
    } catch (err) {
      console.error('Fetch my applications error:', err)
    } finally {
      setLoadingApps(false)
    }
  }

  const fetchJobs = async () => {
    setLoading(true)
    try {
      let url = `/api/jobs?search=${encodeURIComponent(searchQuery)}`
      if (selectedType !== 'All') {
        url += `&type=${encodeURIComponent(selectedType)}`
      }
      const res = await fetch(url)
      const data = await res.json()
      if (res.ok && data.jobs) {
        setJobs(data.jobs)
        if (data.jobs.length > 0 && !selectedJob) {
          setSelectedJob(data.jobs[0])
        }
      }
    } catch (err) {
      console.error('Fetch jobs error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleApplySubmit = async (e) => {
    e.preventDefault()
    if (!selectedJob) return

    setApplying(true)
    try {
      const res = await fetch(`/api/jobs/${selectedJob._id}/apply`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ resume: resumeUrl, coverNote }),
      })
      const data = await res.json()
      if (res.ok && data.job) {
        setApplySuccess(true)
        setSelectedJob(data.job)
        setJobs(jobs.map((j) => (j._id === data.job._id ? data.job : j)))
        toast.success('Application submitted! Good luck 🎯')
        setTimeout(() => {
          setShowApplyModal(false)
          setApplySuccess(false)
          setResumeUrl('')
          setCoverNote('')
        }, 1500)
      } else {
        toast.error(data.message || 'Error submitting application')
      }
    } catch (err) {
      console.error('Apply error:', err)
      toast.error('Something went wrong. Please try again.')
    } finally {
      setApplying(false)
    }
  }

  const handlePostJobSubmit = async (e) => {
    e.preventDefault()
    if (!newJob.title || !newJob.company || !newJob.location || !newJob.description) {
      toast.error('Please fill in all required fields.')
      return
    }

    setPosting(true)
    try {
      const res = await fetch('/api/jobs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newJob),
      })
      const data = await res.json()
      if (res.ok && data.job) {
        setJobs([data.job, ...jobs])
        setSelectedJob(data.job)
        setShowPostModal(false)
        setNewJob({ title: '', company: '', location: '', type: 'Internship', workplaceType: 'Remote', description: '', requirements: '', logo: '' })
        toast.success('Opportunity published! 🚀')
      } else {
        toast.error(data.message || 'Error posting job')
      }
    } catch (err) {
      console.error('Post job error:', err)
    } finally {
      setPosting(false)
    }
  }

  const isApplied = (job) => {
    if (!user || !job?.applications) return false
    const uid = user.id || user._id
    return job.applications.some((app) => app.applicant === uid || app.applicant?._id === uid)
  }

  const formatTime = (dateStr) => {
    if (!dateStr) return ''
    const d = new Date(dateStr)
    return d.toLocaleDateString()
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 py-8">

        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Internships &amp; Jobs</h1>
            <p className="text-sm text-gray-500 mt-1">Discover career opportunities tailored for students and graduates</p>
          </div>
          {token && (
            <Button
              onClick={() => setShowPostModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium flex items-center gap-2 self-start sm:self-auto"
            >
              <PlusCircle className="size-4" /> Post an Opportunity
            </Button>
          )}
        </div>

        {/* Navigation Tabs - only shown when logged in */}
        {token && (
          <div className="flex items-center gap-2 mb-6 border-b border-gray-200">
            <button
              id="browse-jobs-tab"
              onClick={() => setActiveTab('browse')}
              className={`pb-3 px-4 text-sm font-semibold border-b-2 flex items-center gap-2 transition-colors ${
                activeTab === 'browse'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <Briefcase className="size-4" /> Browse Jobs
            </button>
            <button
              id="my-applications-tab"
              onClick={() => setActiveTab('my-applications')}
              className={`pb-3 px-4 text-sm font-semibold border-b-2 flex items-center gap-2 transition-colors ${
                activeTab === 'my-applications'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <FileText className="size-4" /> My Applications
              {myApplications.length > 0 && (
                <span className="px-2 py-0.5 rounded-full text-xs bg-blue-100 text-blue-700 font-bold">
                  {myApplications.length}
                </span>
              )}
            </button>
          </div>
        )}

        {/* ===== MY APPLICATIONS TAB VIEW ===== */}
        {activeTab === 'my-applications' ? (
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <FileText className="size-5 text-blue-600" /> My Submitted Applications
            </h2>

            {loadingApps ? (
              <div className="text-center py-16 text-gray-500 font-medium">Loading your applications...</div>
            ) : myApplications.length === 0 ? (
              <Card className="p-12 text-center text-gray-500">
                <FileText className="size-12 text-gray-300 mx-auto mb-3" />
                <h3 className="text-lg font-semibold text-gray-800">No applications submitted yet</h3>
                <p className="text-xs text-gray-400 mt-1">Browse available opportunities and click "Easy Apply" to track them here.</p>
                <Button
                  onClick={() => setActiveTab('browse')}
                  className="mt-4 bg-blue-600 hover:bg-blue-700 text-white text-xs px-5"
                >
                  Browse Opportunities
                </Button>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {myApplications.map((job) => {
                  const userApp = job.applications?.[0]

                  return (
                    <Card key={job._id} className="p-5 hover:shadow-md transition-shadow">
                      <div className="flex items-start gap-3 mb-3">
                        <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center font-bold text-blue-600 text-base flex-shrink-0 overflow-hidden relative">
                          {job.logo ? (
                            <img
                              src={job.logo}
                              alt=""
                              className="w-full h-full object-contain p-1"
                              onError={(e) => {
                                e.target.style.display = 'none'
                                e.target.nextSibling.style.display = 'flex'
                              }}
                            />
                          ) : null}
                          <span className={`w-full h-full items-center justify-center ${job.logo ? 'hidden' : 'flex'}`}>
                            {job.company ? job.company.substring(0, 2).toUpperCase() : 'CO'}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-base text-gray-900 truncate">{job.title}</h3>
                          <p className="text-xs font-semibold text-blue-600 mt-0.5">{job.company}</p>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 text-xs text-gray-500 mb-4">
                        <span className="inline-flex items-center gap-1 bg-gray-100 px-2.5 py-1 rounded-lg">
                          <MapPin className="size-3 text-gray-400" /> {job.location}
                        </span>
                        <span className="inline-flex items-center gap-1 bg-gray-100 px-2.5 py-1 rounded-lg">
                          <Briefcase className="size-3 text-gray-400" /> {job.workplaceType || job.type}
                        </span>
                      </div>

                      <div className="border-t border-gray-100 pt-3 flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-50 text-green-700 font-bold">
                          <CheckCircle2 className="size-3.5" /> Applied
                        </span>
                        {userApp?.appliedAt && (
                          <span className="text-gray-400 inline-flex items-center gap-1">
                            <Clock className="size-3" /> {formatTime(userApp.appliedAt)}
                          </span>
                        )}
                      </div>
                    </Card>
                  )
                })}
              </div>
            )}
          </div>
        ) : (
          /* ===== BROWSE JOBS TAB VIEW ===== */
          <>
            {/* Search & Filter Bar */}
            <Card className="p-4 mb-6">
              <div className="flex flex-col md:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search by job title, company, or skills..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-gray-50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 border border-transparent"
                  />
                </div>

                <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
                  {['All', 'Internship', 'Full-time', 'Part-time'].map((type) => (
                    <button
                      key={type}
                      onClick={() => setSelectedType(type)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                        selectedType === type ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>
            </Card>

            {/* Main Content Layout */}
            {loading ? (
              <div className="text-center py-16 text-gray-500 font-medium">Loading opportunities...</div>
            ) : jobs.length === 0 ? (
              <Card className="p-12 text-center text-gray-500">
                <Building2 className="size-12 text-gray-300 mx-auto mb-3" />
                <h3 className="text-lg font-semibold text-gray-800">No opportunities found</h3>
                <p className="text-xs text-gray-400 mt-1">Try adjusting your search keywords or category filters.</p>
              </Card>
            ) : (
              <div className="grid grid-cols-12 gap-6">

                {/* Left Panel - Job Cards List */}
                <div className="col-span-12 lg:col-span-5 space-y-3 max-h-[750px] overflow-y-auto pr-1">
                  {jobs.map((job) => {
                    const isSelected = selectedJob && selectedJob._id === job._id
                    const applied = isApplied(job)

                    return (
                      <Card
                        key={job._id}
                        onClick={() => setSelectedJob(job)}
                        className={`p-4 cursor-pointer transition-all border-l-4 ${
                          isSelected
                            ? 'border-l-blue-600 bg-blue-50/50 shadow-md'
                            : 'border-l-transparent hover:border-l-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center font-bold text-blue-600 text-base flex-shrink-0 overflow-hidden relative">
                            {job.logo ? (
                              <img
                                src={job.logo}
                                alt=""
                                className="w-full h-full object-contain p-1"
                                onError={(e) => {
                                  e.target.style.display = 'none'
                                  e.target.nextSibling.style.display = 'flex'
                                }}
                              />
                            ) : null}
                            <span className={`w-full h-full items-center justify-center ${job.logo ? 'hidden' : 'flex'}`}>
                              {job.company ? job.company.substring(0, 2).toUpperCase() : 'CO'}
                            </span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <h3 className="font-semibold text-sm text-gray-900 truncate">{job.title}</h3>
                              {applied && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-50 text-green-700 text-[10px] font-bold">
                                  <CheckCircle2 className="size-3" /> Applied
                                </span>
                              )}
                            </div>
                            <p className="text-xs font-semibold text-blue-600 mt-0.5">{job.company}</p>

                            <div className="flex flex-wrap gap-2 mt-2 text-[11px] text-gray-500">
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="size-3 text-gray-400" /> {job.location}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Briefcase className="size-3 text-gray-400" /> {job.workplaceType}
                              </span>
                            </div>
                          </div>
                        </div>
                      </Card>
                    )
                  })}
                </div>

                {/* Right Panel - Detailed Job View */}
                <div className="col-span-12 lg:col-span-7">
                  {selectedJob ? (
                    <Card className="p-6 sticky top-24">
                      <div className="border-b border-gray-100 pb-6 mb-6">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-center gap-4">
                            <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center font-bold text-blue-600 text-xl overflow-hidden relative">
                              {selectedJob.logo ? (
                                <img
                                  src={selectedJob.logo}
                                  alt=""
                                  className="w-full h-full object-contain p-1.5"
                                  onError={(e) => {
                                    e.target.style.display = 'none'
                                    e.target.nextSibling.style.display = 'flex'
                                  }}
                                />
                              ) : null}
                              <span className={`w-full h-full items-center justify-center ${selectedJob.logo ? 'hidden' : 'flex'}`}>
                                {selectedJob.company ? selectedJob.company.substring(0, 2).toUpperCase() : 'CO'}
                              </span>
                            </div>
                            <div>
                              <h2 className="text-2xl font-bold text-gray-900">{selectedJob.title}</h2>
                              <p className="text-base font-semibold text-blue-600 mt-0.5">{selectedJob.company}</p>
                              <p className="text-xs text-gray-400 mt-1">{selectedJob.location} · {selectedJob.workplaceType}</p>
                            </div>
                          </div>

                          <div>
                            {isApplied(selectedJob) ? (
                              <Button disabled className="bg-green-50 text-green-700 border border-green-200 text-xs px-5">
                                <CheckCircle2 className="size-4" /> Applied
                              </Button>
                            ) : (
                              <Button
                                onClick={() => setShowApplyModal(true)}
                                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-6 py-2.5 rounded-xl shadow-md"
                              >
                                Easy Apply
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Job Details Content */}
                      <div className="space-y-6 max-h-[500px] overflow-y-auto pr-2">
                        <div>
                          <h3 className="text-sm font-bold text-gray-900 mb-2">About the Role</h3>
                          <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">
                            {selectedJob.description}
                          </p>
                        </div>

                        {selectedJob.requirements?.length > 0 && (
                          <div>
                            <h3 className="text-sm font-bold text-gray-900 mb-2.5">Key Requirements</h3>
                            <ul className="list-disc list-inside text-sm text-gray-700 space-y-1.5">
                              {selectedJob.requirements.map((req, idx) => (
                                <li key={idx}>{req}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </Card>
                  ) : (
                    <Card className="p-12 text-center text-gray-400">Select a job from the list to view details.</Card>
                  )}
                </div>

              </div>
            )}
          </>
        )}

      </div>

      {/* Easy Apply Modal */}
      {showApplyModal && selectedJob && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-lg p-6 bg-white rounded-2xl shadow-2xl relative">
            <button
              onClick={() => setShowApplyModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <X className="size-5" />
            </button>

            <h3 className="text-xl font-bold text-gray-900 mb-1">Apply to {selectedJob.company}</h3>
            <p className="text-xs text-gray-500 mb-6">{selectedJob.title} · {selectedJob.location}</p>

            {applySuccess ? (
              <div className="py-8 text-center text-green-600 space-y-2">
                <CheckCircle2 className="size-12 mx-auto" />
                <h4 className="font-bold text-lg">Application Submitted!</h4>
                <p className="text-xs text-gray-500">Your profile and application notes have been sent to the recruiter.</p>
              </div>
            ) : (
              <form onSubmit={handleApplySubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Resume Link / Portfolio URL</label>
                  <input
                    type="url"
                    placeholder="https://drive.google.com/your-resume.pdf"
                    value={resumeUrl}
                    onChange={(e) => setResumeUrl(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Cover Note / Note to Recruiter</label>
                  <textarea
                    rows={4}
                    placeholder="Introduce yourself and explain why you're a great fit for this internship..."
                    value={coverNote}
                    onChange={(e) => setCoverNote(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowApplyModal(false)}
                    className="px-4 py-2 text-xs text-gray-600 font-medium hover:text-gray-900"
                  >
                    Cancel
                  </button>
                  <Button type="submit" disabled={applying} className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-5">
                    {applying ? 'Submitting...' : 'Submit Application'}
                  </Button>
                </div>
              </form>
            )}
          </Card>
        </div>
      )}

      {/* Post a Job Modal */}
      {showPostModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-xl p-6 bg-white rounded-2xl shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowPostModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <X className="size-5" />
            </button>

            <h3 className="text-xl font-bold text-gray-900 mb-1">Post an Opportunity</h3>
            <p className="text-xs text-gray-500 mb-6">Create a job or internship posting for student applicants.</p>

            <form onSubmit={handlePostJobSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Job Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Software Engineering Intern"
                    value={newJob.title}
                    onChange={(e) => setNewJob({ ...newJob, title: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Company Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Google"
                    value={newJob.company}
                    onChange={(e) => setNewJob({ ...newJob, company: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Location *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Mountain View, CA"
                    value={newJob.location}
                    onChange={(e) => setNewJob({ ...newJob, location: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Type</label>
                  <select
                    value={newJob.type}
                    onChange={(e) => setNewJob({ ...newJob, type: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option>Internship</option>
                    <option>Full-time</option>
                    <option>Part-time</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Workplace</label>
                  <select
                    value={newJob.workplaceType}
                    onChange={(e) => setNewJob({ ...newJob, workplaceType: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option>Remote</option>
                    <option>Hybrid</option>
                    <option>On-site</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Company Logo URL</label>
                <input
                  type="url"
                  placeholder="https://example.com/logo.png"
                  value={newJob.logo}
                  onChange={(e) => setNewJob({ ...newJob, logo: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Job Description *</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Describe the opportunity, responsibilities, and team..."
                  value={newJob.description}
                  onChange={(e) => setNewJob({ ...newJob, description: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Requirements (One per line)</label>
                <textarea
                  rows={3}
                  placeholder="Enrolled in Computer Science&#10;Proficiency in Python/React&#10;Strong communication skills"
                  value={newJob.requirements}
                  onChange={(e) => setNewJob({ ...newJob, requirements: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowPostModal(false)}
                  className="px-4 py-2 text-xs text-gray-600 font-medium hover:text-gray-900"
                >
                  Cancel
                </button>
                <Button type="submit" disabled={posting} className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-5">
                  {posting ? 'Publishing...' : 'Publish Job'}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

    </div>
  )
}
