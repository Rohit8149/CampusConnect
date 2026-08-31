import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import Navbar from '../components/Navbar'
import { MapPin, Briefcase, GraduationCap, Award, Code, Users, Edit, Mail, Globe, UserPlus, ThumbsUp, MessageCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function ProfilePage() {
  const { id } = useParams()
  const { user: currentUser, token, loading: authLoading } = useAuth()
  const navigate = useNavigate()

  const [profileUser, setProfileUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [connStatus, setConnStatus] = useState('none')
  const [connectionId, setConnectionId] = useState(null)

  const isOwnProfile = !id || (currentUser && (id === currentUser.id || id === currentUser._id))

  const handleConnectAction = async () => {
    if (!token) {
      navigate('/login')
      return
    }

    if (connStatus === 'none') {
      try {
        const res = await fetch(`/api/connections/request/${id}`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        })
        if (res.ok) {
          setConnStatus('pending_sent')
          toast.success('Connection request sent! 🚀')
        } else {
          const d = await res.json()
          toast.error(d.message || 'Could not send request.')
        }
      } catch (err) {
        console.error('Connect request error:', err)
        toast.error('Something went wrong.')
      }
    } else if (connStatus === 'pending_received' && connectionId) {
      try {
        const res = await fetch(`/api/connections/accept/${connectionId}`, {
          method: 'PUT',
          headers: { Authorization: `Bearer ${token}` },
        })
        if (res.ok) {
          setConnStatus('accepted')
          toast.success('You are now connected! 🤝')
        }
      } catch (err) {
        console.error('Accept request error:', err)
        toast.error('Could not accept request.')
      }
    }
  }

  useEffect(() => {
    if (isOwnProfile) {
      setProfileUser(currentUser)
      setLoading(false)
      return
    }

    const fetchPublicProfile = async () => {
      setLoading(true)
      setError('')
      try {
        const res = await fetch(`/api/users/${id}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        })
        const data = await res.json()
        if (!res.ok) {
          throw new Error(data.message || 'User profile not found')
        }
        setProfileUser(data.user)

        // Also fetch connection status if logged in and not own profile
        if (token) {
          const statusRes = await fetch(`/api/connections/status/${id}`, {
            headers: { Authorization: `Bearer ${token}` },
          })
          const statusData = await statusRes.json()
          if (statusRes.ok) {
            setConnStatus(statusData.status)
            setConnectionId(statusData.connectionId)
          }
        }
      } catch (err) {
        setError(err.message || 'Failed to load user profile')
      } finally {
        setLoading(false)
      }
    }

    fetchPublicProfile()
  }, [id, currentUser, isOwnProfile, token])

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center text-muted-foreground font-medium">Loading profile details...</div>
      </div>
    )
  }

  if (error || !profileUser) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold text-gray-800">{error || 'User not found'}</h1>
          <p className="text-gray-500 mt-2">The requested student profile could not be loaded.</p>
          <Button onClick={() => navigate('/home')} className="mt-6">Back to Home</Button>
        </div>
      </div>
    )
  }

  const getInitials = (name) => {
    if (!name) return 'U'
    return name.split(' ').map((n) => n[0]).join('').toUpperCase().substring(0, 2)
  }

  const profile = {
    name: profileUser.name || 'Student Name',
    title: profileUser.title || 'Student | Aspiring Professional',
    school: profileUser.school || 'University / College',
    location: profileUser.location || 'Location',
    connections: profileUser.connections ?? 0,
    about: profileUser.about || (isOwnProfile ? 'Add a summary about yourself in the edit profile page.' : 'No summary provided.'),
    avatar: profileUser.avatar,
    coverPhoto: profileUser.coverPhoto,
    links: {
      portfolio: profileUser.links?.portfolio || '',
      github: profileUser.links?.github || '',
      linkedin: profileUser.links?.linkedin || '',
      website: profileUser.links?.website || '',
    },
    stats: {
      posts: profileUser.posts ?? 0,
      followers: profileUser.followers ?? 0,
      profileViews: profileUser.profileViews ?? 0,
    },
  }

  const skills = Array.isArray(profileUser.skills) && profileUser.skills.length ? profileUser.skills : (isOwnProfile ? ['Add skills in Edit Profile'] : ['No skills listed'])
  const experience = Array.isArray(profileUser.experience) ? profileUser.experience : []
  const education = Array.isArray(profileUser.education) ? profileUser.education : []
  const certifications = Array.isArray(profileUser.certifications) ? profileUser.certifications : []

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 py-8">
        <Card className="overflow-hidden mb-6 shadow-md border-0">
          {/* Cover Header */}
          <div className="relative h-52 bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-900">
            {profile.coverPhoto && (
              <img
                src={profile.coverPhoto}
                alt=""
                className="absolute inset-0 w-full h-full object-cover"
                onError={(e) => { e.target.style.display = 'none' }}
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>
          </div>

          {/* Profile Header Details */}
          <div className="px-6 pb-6 pt-0 relative bg-white">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-gray-100 pb-6">
              {/* Avatar + Main Details */}
              <div className="flex flex-col sm:flex-row items-start sm:items-end gap-5">
                <div className="w-32 h-32 rounded-3xl overflow-hidden border-4 border-white shadow-xl bg-blue-600 flex items-center justify-center text-white text-3xl font-bold flex-shrink-0 -mt-16 z-10">
                  <img
                    src={profile.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.name || 'User')}&background=2563eb&color=fff&size=128`}
                    alt={profile.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.name || 'User')}&background=2563eb&color=fff&size=128`
                    }}
                  />
                </div>
                <div className="pt-2 sm:pt-0">
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">{profile.name}</h1>
                  <p className="text-sm sm:text-base font-medium text-blue-700 mt-0.5">{profile.title}</p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-2 text-xs sm:text-sm text-gray-500 font-medium">
                    {profile.school && (
                      <span className="inline-flex items-center gap-1.5">
                        <GraduationCap className="size-4 text-blue-600" />
                        {profile.school}
                      </span>
                    )}
                    {profile.location && (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="size-4 text-gray-400" />
                        {profile.location}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="size-4 text-gray-400" />
                      {profile.connections || 0} connections
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3 pb-1">
                {isOwnProfile ? (
                  <Button size="sm" onClick={() => navigate('/profile/edit')} className="bg-blue-600 hover:bg-blue-700 text-white">
                    <Edit className="size-4" /> Edit Profile
                  </Button>
                ) : (
                  <>
                    {connStatus === 'accepted' ? (
                      <Button size="sm" disabled className="bg-green-50 text-green-700 border border-green-200">
                        <Users className="size-4" /> Connected
                      </Button>
                    ) : connStatus === 'pending_sent' ? (
                      <Button size="sm" disabled className="bg-gray-100 text-gray-500">
                        <UserPlus className="size-4" /> Request Sent
                      </Button>
                    ) : connStatus === 'pending_received' ? (
                      <Button size="sm" onClick={handleConnectAction} className="bg-blue-600 hover:bg-blue-700 text-white">
                        <UserPlus className="size-4" /> Accept Request
                      </Button>
                    ) : (
                      <Button size="sm" onClick={handleConnectAction} className="bg-blue-600 hover:bg-blue-700 text-white">
                        <UserPlus className="size-4" /> Connect
                      </Button>
                    )}
                    <Button size="sm" variant="outline" onClick={() => navigate('/messages')} className="border-gray-300">
                      <Mail className="size-4" /> Message
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        </Card>

        {/* Profile Content Layout */}
        <div className="grid gap-6 lg:grid-cols-[2.2fr_1fr]">
          <div className="space-y-6">
            
            {/* About Card */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900">About</h2>
                <Globe className="size-5 text-gray-400" />
              </div>
              <p className="text-gray-700 leading-relaxed whitespace-pre-line">{profile.about}</p>
              
              {/* Links */}
              <div className="mt-5 flex flex-wrap gap-2">
                {profile.links.portfolio && (
                  <a href={profile.links.portfolio} target="_blank" rel="noreferrer" className="px-3.5 py-1.5 bg-blue-50 text-blue-700 font-medium rounded-full text-xs hover:bg-blue-100 transition-colors">
                    Portfolio
                  </a>
                )}
                {profile.links.github && (
                  <a href={profile.links.github} target="_blank" rel="noreferrer" className="px-3.5 py-1.5 bg-gray-100 text-gray-700 font-medium rounded-full text-xs hover:bg-gray-200 transition-colors">
                    GitHub
                  </a>
                )}
                {profile.links.linkedin && (
                  <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className="px-3.5 py-1.5 bg-blue-50 text-blue-700 font-medium rounded-full text-xs hover:bg-blue-100 transition-colors">
                    LinkedIn
                  </a>
                )}
                {profile.links.website && (
                  <a href={profile.links.website} target="_blank" rel="noreferrer" className="px-3.5 py-1.5 bg-gray-100 text-gray-700 font-medium rounded-full text-xs hover:bg-gray-200 transition-colors">
                    Website
                  </a>
                )}
              </div>
            </Card>

            {/* Experience Card */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-xl font-semibold text-gray-900">Experience</h2>
                <Briefcase className="size-5 text-gray-400" />
              </div>
              {experience.length > 0 ? (
                <div className="space-y-6">
                  {experience.map((item, index) => (
                    <div key={index} className="space-y-1.5 pb-5 border-b border-gray-100 last:border-0 last:pb-0">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                        <div>
                          <h3 className="text-base font-semibold text-gray-900">{item.role}</h3>
                          <p className="text-sm text-gray-600">{item.company} {item.location && `· ${item.location}`}</p>
                        </div>
                        <span className="text-xs font-medium text-gray-400">{item.period}</span>
                      </div>
                      {item.description && <p className="text-sm text-gray-600 leading-relaxed pt-1">{item.description}</p>}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500 italic">No experience added yet.</p>
              )}
            </Card>

            {/* Education Card */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-xl font-semibold text-gray-900">Education</h2>
                <GraduationCap className="size-5 text-gray-400" />
              </div>
              {education.length > 0 ? (
                <div className="space-y-5">
                  {education.map((edu, index) => (
                    <div key={index} className="pb-4 border-b border-gray-100 last:border-0 last:pb-0">
                      <h3 className="text-base font-semibold text-gray-900">{edu.degree || 'Degree'}</h3>
                      <p className="text-sm text-gray-600">{edu.school} {edu.period && `· ${edu.period}`}</p>
                      {edu.description && <p className="text-sm text-gray-600 mt-1">{edu.description}</p>}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500 italic">No education details added yet.</p>
              )}
            </Card>

            {/* Certifications Card */}
            {certifications.length > 0 && (
              <Card className="p-6">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-xl font-semibold text-gray-900">Certifications</h2>
                  <Award className="size-5 text-gray-400" />
                </div>
                <div className="space-y-4">
                  {certifications.map((cert, index) => (
                    <div key={index} className="flex items-start gap-4 border-b border-gray-100 last:border-0 pb-4 last:pb-0">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0">
                        <Award className="size-5 text-blue-600" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-sm text-gray-900">{cert.name}</h4>
                        <p className="text-xs text-gray-600">{cert.issuer}</p>
                        {cert.date && <p className="text-xs text-gray-400 mt-0.5">{cert.date}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>

          {/* Sidebar Info */}
          <div className="space-y-6">
            {/* Stats */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Analytics</h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-gray-50 p-3.5 border border-gray-100">
                  <p className="text-xs text-gray-500 font-medium">Profile Views</p>
                  <p className="mt-1 text-2xl font-bold text-gray-900">{profile.stats.profileViews}</p>
                </div>
                <div className="rounded-xl bg-gray-50 p-3.5 border border-gray-100">
                  <p className="text-xs text-gray-500 font-medium">Connections</p>
                  <p className="mt-1 text-2xl font-bold text-gray-900">{profile.connections}</p>
                </div>
              </div>
            </Card>

            {/* Skills */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Skills</h3>
                <Code className="size-5 text-gray-400" />
              </div>
              <div className="flex flex-wrap gap-2">
                {skills.map((skill, index) => (
                  <span key={index} className="inline-flex items-center rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700">
                    {skill}
                  </span>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
