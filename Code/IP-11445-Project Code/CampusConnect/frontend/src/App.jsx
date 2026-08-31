import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import HomePage from './pages/home'
import JobsPage from './pages/jobs'
import LoginPage from './pages/LoginPage'
import ForgotPassword from './pages/ForgotPassword'
import VerifyOTP from './pages/VerifyOTP'
import ResetPassword from './pages/ResetPassword'
import MessagesPage from './pages/messages'
import NetworkPage from './pages/network'
import NotificationsPage from './pages/notifications'
import ProfilePage from './pages/profile'
import RegisterPage from './pages/register'
import LandingPage from './pages/LandingPage'
import ProtectedRoute from './components/ProtectedRoute'
import EditProfilePage from './pages/EditProfile'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/forgot-password/verify" element={<VerifyOTP />} />
      <Route path="/forgot-password/reset" element={<ResetPassword />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route path="/home" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
      <Route path="/jobs" element={<ProtectedRoute><JobsPage /></ProtectedRoute>} />
      <Route path="/network" element={<ProtectedRoute><NetworkPage /></ProtectedRoute>} />
      <Route path="/messages" element={<ProtectedRoute><MessagesPage /></ProtectedRoute>} />
      <Route path="/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
      <Route path="/profile/:id" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
      <Route path="/profile/edit" element={<ProtectedRoute><EditProfilePage /></ProtectedRoute>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
