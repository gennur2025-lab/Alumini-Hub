import React, { useState } from 'react';
import {
  GraduationCap,
  Mail,
  Lock,
  User,
  Building2,
  MapPin,
  Phone,
  BookOpen,
  Calendar,
  ShieldCheck,
  Sparkles,
  Users,
  Briefcase,
  MessageSquare,
} from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { Watermark } from '../common/UserBadges';

export default function AuthPage() {
  const {
    isFirebaseConfigured,
    needsOnboarding,
    pendingAuthUser,
    loginWithEmail,
    loginWithGoogle,
    quickDemoLogin,
    registerUser,
    completeGoogleOnboarding,
  } = useApp();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [form, setForm] = useState({
    fullName: pendingAuthUser?.displayName || '',
    email: pendingAuthUser?.email || '',
    password: '',
    batch: '2020–2024',
    department: 'Computer Science & Engineering',
    roleTitle: '',
    company: '',
    city: '',
    phone: '',
    role: 'member',
    willingToMentor: false,
  });

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await loginWithEmail(loginEmail, loginPassword);
    } catch (err) {
      setError(err.message || 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.fullName.trim() || !form.batch.trim() || !form.department.trim()) {
      setError('Please fill in your Full Name, Batch, and Department.');
      return;
    }
    setSubmitting(true);
    try {
      if (needsOnboarding) {
        await completeGoogleOnboarding(form);
      } else {
        await registerUser(form);
      }
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const showOnboarding = needsOnboarding;

  return (
    <div className="min-h-screen bg-[#F0F2F5] flex flex-col justify-between px-4 py-8">
      <div className="mx-auto w-full max-w-5xl my-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Hero */}
        <div className="lg:col-span-6 space-y-5 text-center lg:text-left">
          <div className="inline-flex items-center gap-3">
            <img
              src={`${import.meta.env.BASE_URL}icons/icon-192.png`}
              alt="AlumniHub Logo"
              className="h-12 w-12 rounded-2xl object-cover shadow-lg shadow-blue-500/25"
            />
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-[#1877F2]">
                AlumniHub
              </h1>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                Mutual Alumni Community & Network
              </p>
            </div>
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 leading-snug">
            Every batch, one connected campus network in real time.
          </h2>
          <p className="text-slate-600 text-sm sm:text-base max-w-lg mx-auto lg:mx-0">
            Share thoughts and achievements, receive pinned institutional announcements, explore alumni job referrals, RSVP to reunions, and message peers directly—on mobile or desktop.
          </p>

          <div className="grid grid-cols-2 gap-3 max-w-lg mx-auto lg:mx-0 pt-1 text-left">
            <div className="rounded-xl bg-white p-3.5 shadow-xs border border-slate-200/80 flex items-start gap-2.5">
              <Users className="h-5 w-5 text-[#1877F2] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-slate-800">Mutual Directory</p>
                <p className="text-[11px] text-slate-500">All alumni automatically connected</p>
              </div>
            </div>
            <div className="rounded-xl bg-white p-3.5 shadow-xs border border-slate-200/80 flex items-start gap-2.5">
              <Briefcase className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-slate-800">Jobs & Referrals</p>
                <p className="text-[11px] text-slate-500">Direct peer referrals & internships</p>
              </div>
            </div>
            <div className="rounded-xl bg-white p-3.5 shadow-xs border border-slate-200/80 flex items-start gap-2.5">
              <MessageSquare className="h-5 w-5 text-violet-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-slate-800">Lounge & 1-on-1 DMs</p>
                <p className="text-[11px] text-slate-500">Instant group & private messaging</p>
              </div>
            </div>
            <div className="rounded-xl bg-white p-3.5 shadow-xs border border-slate-200/80 flex items-start gap-2.5">
              <Sparkles className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-slate-800">Mentorship Connect</p>
                <p className="text-[11px] text-slate-500">Spot mentors ready to guide you</p>
              </div>
            </div>
          </div>

          {!isFirebaseConfigured && (
            <div className="rounded-2xl bg-blue-50/90 border border-blue-200 p-4 max-w-lg mx-auto lg:mx-0 text-left">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-[#1877F2] uppercase tracking-wider">
                  Starter Demo Mode Active
                </span>
                <span className="text-[11px] text-slate-500">Plug keys in src/firebaseConfig.js anytime</span>
              </div>
              <p className="text-xs text-slate-600 mb-3">
                Jump straight in with a pre-populated sample account or register a new profile below:
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => quickDemoLogin('alumni-arjun')}
                  className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 border border-slate-200 hover:border-[#1877F2] hover:text-[#1877F2] shadow-2xs"
                >
                  Demo Alumnus (Arjun)
                </button>
                <button
                  type="button"
                  onClick={() => quickDemoLogin('admin-dean')}
                  className="rounded-lg bg-[#1877F2] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#166FE5] shadow-2xs inline-flex items-center gap-1"
                >
                  <ShieldCheck className="h-3.5 w-3.5" /> Demo Admin (Dean)
                </button>
                <button
                  type="button"
                  onClick={() => quickDemoLogin('student-ananya')}
                  className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 border border-slate-200 hover:border-[#1877F2] hover:text-[#1877F2] shadow-2xs"
                >
                  Demo Student (Ananya)
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Form Card */}
        <div className="lg:col-span-6">
          <div className="mx-auto w-full max-w-md rounded-2xl bg-white p-6 sm:p-7 shadow-xl border border-slate-200/70">
            {!showOnboarding && (
              <div className="flex rounded-xl bg-slate-100 p-1 mb-5">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                  }}
                  className={`flex-1 rounded-lg py-2 text-sm font-semibold transition ${
                    mode === 'login' ? 'bg-white text-[#1877F2] shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setError('');
                  }}
                  className={`flex-1 rounded-lg py-2 text-sm font-semibold transition ${
                    mode === 'register' ? 'bg-white text-[#1877F2] shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Create Alumni Account
                </button>
              </div>
            )}

            {showOnboarding && (
              <div className="mb-4">
                <h3 className="text-lg font-bold text-slate-900">Complete Your Alumni Profile</h3>
                <p className="text-xs text-slate-500">
                  Add your batch and career details so peers can find and connect with you.
                </p>
              </div>
            )}

            {error && (
              <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            {mode === 'login' && !showOnboarding ? (
              <form onSubmit={handleLogin} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Email</label>
                  <div className="relative">
                    <Mail className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="arjun.mehta@techcorp.io"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2.5 text-sm focus:border-[#1877F2] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Password</label>
                  <div className="relative">
                    <Lock className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required={isFirebaseConfigured}
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2.5 text-sm focus:border-[#1877F2] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-[#1877F2] py-2.5 text-sm font-bold text-white hover:bg-[#166FE5] disabled:opacity-60 transition shadow-sm"
                >
                  {submitting ? 'Signing in...' : 'Sign In'}
                </button>

                <div className="relative my-3 flex items-center justify-center">
                  <span className="h-px w-full bg-slate-200" />
                  <span className="bg-white px-3 text-[11px] font-semibold uppercase text-slate-400">
                    or
                  </span>
                  <span className="h-px w-full bg-slate-200" />
                </div>

                <button
                  type="button"
                  onClick={loginWithGoogle}
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 flex items-center justify-center gap-2 transition"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                    />
                  </svg>
                  Continue with Google
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name *</label>
                    <div className="relative">
                      <User className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        value={form.fullName}
                        onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                        placeholder="e.g. Sneha Patil"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm focus:border-[#1877F2] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  {!showOnboarding && (
                    <>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Email *</label>
                        <input
                          type="email"
                          required
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                          placeholder="you@domain.com"
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-[#1877F2] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Password *</label>
                        <input
                          type="password"
                          required
                          minLength={6}
                          value={form.password}
                          onChange={(e) => setForm({ ...form, password: e.target.value })}
                          placeholder="Min 6 chars"
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-[#1877F2] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Graduation Batch *</label>
                    <div className="relative">
                      <Calendar className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        value={form.batch}
                        onChange={(e) => setForm({ ...form, batch: e.target.value })}
                        placeholder="2020–2024"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm focus:border-[#1877F2] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Department / Course *</label>
                    <div className="relative">
                      <BookOpen className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        value={form.department}
                        onChange={(e) => setForm({ ...form, department: e.target.value })}
                        placeholder="CSE / ECE / MBA"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm focus:border-[#1877F2] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Current Role</label>
                    <input
                      type="text"
                      value={form.roleTitle}
                      onChange={(e) => setForm({ ...form, roleTitle: e.target.value })}
                      placeholder="Software Engineer"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-[#1877F2] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Company / Org</label>
                    <div className="relative">
                      <Building2 className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={form.company}
                        onChange={(e) => setForm({ ...form, company: e.target.value })}
                        placeholder="Acme Inc."
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm focus:border-[#1877F2] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">City</label>
                    <div className="relative">
                      <MapPin className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={form.city}
                        onChange={(e) => setForm({ ...form, city: e.target.value })}
                        placeholder="Bengaluru"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm focus:border-[#1877F2] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Phone (Optional)</label>
                    <div className="relative">
                      <Phone className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        placeholder="+91 98..."
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm focus:border-[#1877F2] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Account Role</label>
                    <select
                      value={form.role}
                      onChange={(e) => setForm({ ...form, role: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-[#1877F2] focus:bg-white focus:outline-none"
                    >
                      <option value="member">Standard Alumni / Student</option>
                      <option value="admin">Admin (Moderator)</option>
                    </select>
                  </div>

                  <div className="flex items-end pb-1">
                    <label className="flex items-center gap-2 cursor-pointer select-none text-xs font-semibold text-slate-700">
                      <input
                        type="checkbox"
                        checked={form.willingToMentor}
                        onChange={(e) => setForm({ ...form, willingToMentor: e.target.checked })}
                        className="h-4 w-4 rounded accent-emerald-600"
                      />
                      Willing to Mentor peers
                    </label>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-[#1877F2] py-2.5 text-sm font-bold text-white hover:bg-[#166FE5] disabled:opacity-60 transition shadow-sm mt-2"
                >
                  {submitting ? 'Creating Account...' : showOnboarding ? 'Save & Enter Network' : 'Join Alumni Network'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      <footer className="mt-8 flex items-center justify-center">
        <Watermark />
      </footer>
    </div>
  );
}
