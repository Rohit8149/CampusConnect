import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Save, Plus, Trash2, Upload, Image as ImageIcon } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { useAuth } from '../context/AuthContext'

const emptyExperience = () => ({ role: '', company: '', period: '', location: '', description: '' })
const emptyEducation = () => ({ school: '', degree: '', period: '', description: '' })
const emptyCertification = () => ({ name: '', issuer: '', date: '' })

export default function EditProfilePage() {
  const { token, user, loading, login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '',
    avatar: '',
    coverPhoto: '',
    title: '',
    school: '',
    location: '',
    about: '',
    links: { portfolio: '', github: '', linkedin: '', website: '' },
    skillsText: '',
    experience: [emptyExperience()],
    education: [emptyEducation()],
    certifications: [emptyCertification()],
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    if (!user) return

    setForm({
      name: user.name || '',
      avatar: user.avatar || '',
      coverPhoto: user.coverPhoto || '',
      title: user.title || '',
      school: user.school || '',
      location: user.location || '',
      about: user.about || '',
      links: {
        portfolio: user.links?.portfolio || '',
        github: user.links?.github || '',
        linkedin: user.links?.linkedin || '',
        website: user.links?.website || '',
      },
      skillsText: Array.isArray(user.skills) ? user.skills.join(', ') : (user.skills || ''),
      experience: Array.isArray(user.experience) && user.experience.length ? user.experience : [emptyExperience()],
      education: Array.isArray(user.education) && user.education.length ? user.education : [emptyEducation()],
      certifications: Array.isArray(user.certifications) && user.certifications.length ? user.certifications : [emptyCertification()],
    })
  }, [user])

  useEffect(() => {
    if (!token && !loading) {
      navigate('/login')
    }
  }, [token, loading, navigate])

  const handleChange = (field) => (event) => {
    const value = event.target.value
    if (field.startsWith('links.')) {
      const key = field.split('.')[1]
      setForm((prev) => ({
        ...prev,
        links: { ...prev.links, [key]: value },
      }))
      return
    }
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleFileUpload = (field) => (event) => {
    const file = event.target.files[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      setError('File size must be under 5MB')
      return
    }

    const reader = new FileReader()
    reader.onloadend = () => {
      setForm((prev) => ({ ...prev, [field]: reader.result }))
    }
    reader.readAsDataURL(file)
  }

  const handleArrayChange = (section, index, field) => (event) => {
    const value = event.target.value
    setForm((prev) => ({
      ...prev,
      [section]: prev[section].map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item
      ),
    }))
  }

  const addItem = (section, createItem) => () => {
    setForm((prev) => ({ ...prev, [section]: [...prev[section], createItem()] }))
  }

  const removeItem = (section, index) => () => {
    setForm((prev) => ({
      ...prev,
      [section]: prev[section].filter((_, itemIndex) => itemIndex !== index),
    }))
  }

  const cleanArray = (items) => items.filter((item) => Object.values(item).some((value) => value && value.trim?.() !== ''))

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')
    setSaving(true)

    const payload = {
      name: form.name,
      avatar: form.avatar,
      coverPhoto: form.coverPhoto,
      title: form.title,
      school: form.school,
      location: form.location,
      about: form.about,
      links: form.links,
      skills: form.skillsText
        .split(',')
        .map((skill) => skill.trim())
        .filter(Boolean),
      experience: cleanArray(form.experience),
      education: cleanArray(form.education),
      certifications: cleanArray(form.certifications),
    }

    try {
      const res = await fetch('/api/auth/me', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.message || 'Unable to save changes')
      }

      login(token, data.user)
      setSuccess('Profile updated successfully.')
      navigate('/profile')
    } catch (err) {
      setError(err.message || 'Unable to save changes')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="min-h-screen bg-background flex items-center justify-center">Loading your profile…</div>
  }

  return (
    <div className="min-h-screen bg-background px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6 gap-4">
          <div>
            <h1 className="text-3xl font-bold">Edit Profile</h1>
            <p className="text-sm text-muted-foreground mt-1">Update your photo, title, skills, experience, and education.</p>
          </div>
          <button onClick={() => navigate('/profile')} className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
            <ArrowLeft size={18} /> Back to Profile
          </button>
        </div>

        <Card className="p-6 space-y-6">
          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-700">{error}</div>
          )}
          {success && (
            <div className="rounded-lg bg-green-50 border border-green-200 p-4 text-sm text-green-700">{success}</div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            
            {/* Photos & Branding */}
            <section className="space-y-4 border-b border-gray-200 pb-6">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <ImageIcon className="size-5 text-blue-600" /> Profile & Cover Images
              </h2>
              <div className="grid gap-6 lg:grid-cols-2">
                <div>
                  <Input label="Avatar Image URL" value={form.avatar} onChange={handleChange('avatar')} placeholder="https://example.com/avatar.jpg" />
                  <div className="mt-2 flex items-center gap-3">
                    <label className="cursor-pointer inline-flex items-center gap-2 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md text-xs font-medium transition-colors">
                      <Upload className="size-3.5" /> Upload Avatar File
                      <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload('avatar')} />
                    </label>
                    {form.avatar && (
                      <img src={form.avatar} alt="Avatar preview" className="w-10 h-10 rounded-full object-cover border border-gray-300" />
                    )}
                  </div>
                </div>

                <div>
                  <Input label="Cover Photo Image URL" value={form.coverPhoto} onChange={handleChange('coverPhoto')} placeholder="https://example.com/cover.jpg" />
                  <div className="mt-2 flex items-center gap-3">
                    <label className="cursor-pointer inline-flex items-center gap-2 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md text-xs font-medium transition-colors">
                      <Upload className="size-3.5" /> Upload Cover Image
                      <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload('coverPhoto')} />
                    </label>
                    {form.coverPhoto && (
                      <img src={form.coverPhoto} alt="Cover preview" className="w-16 h-10 rounded object-cover border border-gray-300" />
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* Basic Info */}
            <section className="grid gap-4 lg:grid-cols-2">
              <Input label="Full name" value={form.name} onChange={handleChange('name')} required />
              <Input label="Headline / Title" value={form.title} onChange={handleChange('title')} />
              <Input label="University / School" value={form.school} onChange={handleChange('school')} />
              <Input label="Location" value={form.location} onChange={handleChange('location')} />
              <div className="lg:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">About</label>
                <textarea
                  value={form.about}
                  onChange={handleChange('about')}
                  className="w-full min-h-[120px] rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                />
              </div>
            </section>

            {/* Links */}
            <section>
              <h2 className="text-xl font-semibold mb-4">Links</h2>
              <div className="grid gap-4 lg:grid-cols-2">
                <Input label="Portfolio URL" value={form.links.portfolio} onChange={handleChange('links.portfolio')} />
                <Input label="GitHub URL" value={form.links.github} onChange={handleChange('links.github')} />
                <Input label="LinkedIn URL" value={form.links.linkedin} onChange={handleChange('links.linkedin')} />
                <Input label="Website URL" value={form.links.website} onChange={handleChange('links.website')} />
              </div>
            </section>

            {/* Skills */}
            <section>
              <h2 className="text-xl font-semibold mb-4">Skills</h2>
              <Input label="Skills (comma-separated)" value={form.skillsText} onChange={handleChange('skillsText')} placeholder="React, Node.js, Python, Figma" />
            </section>

            {/* Experience */}
            <section>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-xl font-semibold">Experience</h2>
                  <p className="text-sm text-muted-foreground">Add roles, companies, and descriptions.</p>
                </div>
                <Button type="button" variant="outline" onClick={addItem('experience', emptyExperience)}>
                  <Plus size={16} /> Add role
                </Button>
              </div>
              <div className="space-y-4">
                {form.experience.map((item, index) => (
                  <Card key={index} className="p-4 bg-slate-50 border border-slate-200">
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <div className="text-sm font-semibold text-slate-700">Role {index + 1}</div>
                      {form.experience.length > 1 && (
                        <button type="button" onClick={removeItem('experience', index)} className="inline-flex items-center gap-1.5 text-sm text-red-600 hover:text-red-700">
                          <Trash2 size={16} /> Remove
                        </button>
                      )}
                    </div>
                    <div className="grid gap-4 lg:grid-cols-2">
                      <Input label="Role" value={item.role} onChange={handleArrayChange('experience', index, 'role')} />
                      <Input label="Company" value={item.company} onChange={handleArrayChange('experience', index, 'company')} />
                      <Input label="Period" value={item.period} onChange={handleArrayChange('experience', index, 'period')} />
                      <Input label="Location" value={item.location} onChange={handleArrayChange('experience', index, 'location')} />
                      <div className="lg:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                        <textarea
                          value={item.description}
                          onChange={handleArrayChange('experience', index, 'description')}
                          className="w-full min-h-[90px] rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                        />
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </section>

            {/* Education */}
            <section>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-xl font-semibold">Education</h2>
                  <p className="text-sm text-muted-foreground">Add your academic background.</p>
                </div>
                <Button type="button" variant="outline" onClick={addItem('education', emptyEducation)}>
                  <Plus size={16} /> Add education
                </Button>
              </div>
              <div className="space-y-4">
                {form.education.map((item, index) => (
                  <Card key={index} className="p-4 bg-slate-50 border border-slate-200">
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <div className="text-sm font-semibold text-slate-700">Education {index + 1}</div>
                      {form.education.length > 1 && (
                        <button type="button" onClick={removeItem('education', index)} className="inline-flex items-center gap-1.5 text-sm text-red-600 hover:text-red-700">
                          <Trash2 size={16} /> Remove
                        </button>
                      )}
                    </div>
                    <div className="grid gap-4 lg:grid-cols-2">
                      <Input label="School" value={item.school} onChange={handleArrayChange('education', index, 'school')} />
                      <Input label="Degree" value={item.degree} onChange={handleArrayChange('education', index, 'degree')} />
                      <Input label="Period" value={item.period} onChange={handleArrayChange('education', index, 'period')} />
                      <div className="lg:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                        <textarea
                          value={item.description}
                          onChange={handleArrayChange('education', index, 'description')}
                          className="w-full min-h-[90px] rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                        />
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </section>

            {/* Certifications */}
            <section>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-xl font-semibold">Certifications</h2>
                  <p className="text-sm text-muted-foreground">Add certifications and achievements.</p>
                </div>
                <Button type="button" variant="outline" onClick={addItem('certifications', emptyCertification)}>
                  <Plus size={16} /> Add certification
                </Button>
              </div>
              <div className="space-y-4">
                {form.certifications.map((item, index) => (
                  <Card key={index} className="p-4 bg-slate-50 border border-slate-200">
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <div className="text-sm font-semibold text-slate-700">Certification {index + 1}</div>
                      {form.certifications.length > 1 && (
                        <button type="button" onClick={removeItem('certifications', index)} className="inline-flex items-center gap-1.5 text-sm text-red-600 hover:text-red-700">
                          <Trash2 size={16} /> Remove
                        </button>
                      )}
                    </div>
                    <div className="grid gap-4 lg:grid-cols-3">
                      <Input label="Name" value={item.name} onChange={handleArrayChange('certifications', index, 'name')} />
                      <Input label="Issuer" value={item.issuer} onChange={handleArrayChange('certifications', index, 'issuer')} />
                      <Input label="Date" value={item.date} onChange={handleArrayChange('certifications', index, 'date')} />
                    </div>
                  </Card>
                ))}
              </div>
            </section>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pt-4 border-t border-gray-200">
              <Button type="submit" disabled={saving} className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white">
                <Save size={16} /> {saving ? 'Saving...' : 'Save changes'}
              </Button>
              <button type="button" onClick={() => navigate('/profile')} className="text-sm text-gray-600 hover:text-gray-900">
                Cancel
              </button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  )
}
