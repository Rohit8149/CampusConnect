import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { GraduationCap, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { token, login } = useAuth();
  const location = useLocation();

  React.useEffect(() => {
    if (token) {
      const dest = location.state?.from?.pathname || '/home';
      navigate(dest);
    }
  }, [token, navigate, location]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = data.message || 'Login failed';
        setError(msg);
        toast.error(msg);
        return;
      }
      login(data.token, data.user);
      toast.success(`Welcome back, ${data.user?.name?.split(' ')[0] || 'Student'}! 👋`);
      const dest = location.state?.from?.pathname || '/home';
      navigate(dest);
    } catch (err) {
      const msg = 'Network error. Please try again.';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center p-4">
      <div className="w-full max-w-6xl grid lg:grid-cols-2 gap-8 items-center">
        
        {/* Left – Form */}
        <div className="w-full max-w-md mx-auto">
          {/* Brand */}
          <div className="mb-8 text-center">
            <div className="flex items-center justify-center gap-3 mb-3">
              <div className="bg-blue-600 p-2.5 rounded-2xl shadow-lg shadow-blue-200">
                <GraduationCap className="size-8 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900">CampusConnect</h1>
            </div>
            <p className="text-gray-500 text-sm">Your Professional Student Network</p>
          </div>

          <Card className="p-8 bg-white shadow-xl border border-gray-100 rounded-2xl">
            <h2 className="text-2xl font-bold mb-2 text-gray-900">Welcome back 👋</h2>
            <p className="text-sm text-gray-500 mb-6">Sign in to continue to CampusConnect</p>

            {/* Error Banner */}
            {error && (
              <div className="mb-5 flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm animate-[fadeIn_0.2s_ease-out] fade-in">
                <AlertCircle className="size-4 mt-0.5 flex-shrink-0 text-red-500" />
                <span className="font-medium">{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Email */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email Address</label>
                <input
                  type="email"
                  placeholder="you@university.edu"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError(''); }}
                  className={`w-full px-4 py-2.5 rounded-xl border text-sm transition-all outline-none focus:ring-2 focus:ring-blue-500 ${
                    error ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-gray-50 focus:bg-white'
                  }`}
                  required
                />
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); setError(''); }}
                    className={`w-full px-4 py-2.5 pr-11 rounded-xl border text-sm transition-all outline-none focus:ring-2 focus:ring-blue-500 ${
                      error ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-gray-50 focus:bg-white'
                    }`}
                    required
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 bg-transparent border-none p-0"
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>

              {/* Forgot password */}
              <div className="flex justify-end">
                <Link to="/forgot-password" className="text-xs text-blue-600 hover:text-blue-700 font-medium">
                  Forgot Password?
                </Link>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-blue-600 text-white rounded-xl font-semibold text-sm hover:bg-blue-700 active:bg-blue-800 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed shadow-md shadow-blue-100"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-gray-100 text-center">
              <p className="text-sm text-gray-500">
                New to CampusConnect?{' '}
                <Link to="/register" className="text-blue-600 hover:text-blue-700 font-semibold">
                  Create Account
                </Link>
              </p>
            </div>
          </Card>
        </div>

        {/* Right – Hero Image */}
        <div className="hidden lg:block">
          <div className="relative rounded-3xl overflow-hidden shadow-2xl h-[620px]">
            <img
              src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=900&h=650&fit=crop&q=85"
              alt="Students collaborating and networking"
              className="w-full h-full object-cover"
            />
            <div
              className="absolute inset-0 flex items-end p-10"
              style={{ background: 'linear-gradient(to top, rgba(10,20,60,0.88) 0%, rgba(10,20,60,0.4) 50%, rgba(0,0,0,0.08) 100%)' }}
            >
              <div className="text-white">
                <span className="inline-block bg-white/15 text-white text-xs font-semibold px-3 py-1.5 rounded-full border border-white/20 backdrop-blur-sm mb-4">
                  🎓 25,000+ Students Worldwide
                </span>
                <h3 className="text-3xl font-bold mb-2 leading-tight">Build Your Professional Network</h3>
                <p className="text-white/75 text-sm">Connect with peers, land internships, and grow your career on CampusConnect</p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
