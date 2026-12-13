import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap, Mail, Lock, User, GraduationCap, ArrowRight, Loader2, AlertCircle } from 'lucide-react';
import { useCampus } from '../context/useCampus';

export default function Login() {
  const navigate = useNavigate();
  const { login, registerAccount } = useCampus();
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [signupForm, setSignupForm] = useState({
    name: '',
    email: '',
    studentId: '',
    department: 'School of Computer Engineering (KIIT)',
    year: 'B.Tech CSE · 2nd Year',
    password: '',
  });

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(loginForm.email, loginForm.password);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await registerAccount(signupForm);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center py-6">
      <div className="w-full max-w-md rounded-[22px] bg-[var(--bg-card)] border border-[var(--border-subtle)] p-6 sm:p-7 shadow-[var(--shadow-modal)] space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-[var(--accent-primary)] flex items-center justify-center mx-auto shadow-[var(--shadow-glow)]">
            <Zap className="w-6 h-6 text-[var(--text-primary)] fill-current" />
          </div>
          <h1 className="font-display text-xl font-bold text-[var(--text-primary)]">
            {mode === 'login' ? 'Sign In to CampusPulse' : 'Create KIIT Student Account'}
          </h1>
          <p className="text-xs text-[var(--text-secondary)]">
            Access personalized event tracking, registrations, and AI recommendations
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 p-1 rounded-full bg-[var(--bg-input)] border border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={`py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'login'
                ? 'bg-[var(--accent-primary)] text-[var(--text-on-accent)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--accent-text)]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError(null);
            }}
            className={`py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'signup'
                ? 'bg-[var(--accent-primary)] text-[var(--text-on-accent)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--accent-text)]'
            }`}
          >
            Create Account
          </button>
        </div>

        {error && (
          <div className="rounded-[12px] bg-[var(--status-danger-bg)] border border-[var(--status-danger-border)] p-3 flex items-start gap-2 text-xs text-[var(--status-danger-text)]">
            <AlertCircle className="w-4 h-4 text-[var(--status-danger-text)] shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {mode === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-4 text-xs">
            <label className="block">
              <span className="text-[var(--text-secondary)] font-medium">University Email</span>
              <div className="relative mt-1.5">
                <Mail className="w-4 h-4 text-[var(--text-secondary)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={loginForm.email}
                  onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                  placeholder="rollnumber@kiit.ac.in"
                  className="w-full pl-10 pr-4 py-2.5 rounded-[12px] bg-[var(--bg-input)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
                />
              </div>
            </label>

            <label className="block">
              <span className="text-[var(--text-secondary)] font-medium">Password</span>
              <div className="relative mt-1.5">
                <Lock className="w-4 h-4 text-[var(--text-secondary)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-4 py-2.5 rounded-[12px] bg-[var(--bg-input)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
                />
              </div>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-full bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--text-on-accent)] font-semibold flex items-center justify-center gap-2 shadow-[var(--shadow-glow)] cursor-pointer disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
              <span>{loading ? 'Signing In...' : 'Sign In'}</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handleSignup} className="space-y-3 text-xs">
            <label className="block">
              <span className="text-[var(--text-secondary)] font-medium">Full Name</span>
              <div className="relative mt-1">
                <User className="w-4 h-4 text-[var(--text-secondary)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={signupForm.name}
                  onChange={(e) => setSignupForm({ ...signupForm, name: e.target.value })}
                  placeholder="Your full name"
                  className="w-full pl-10 pr-4 py-2.5 rounded-[12px] bg-[var(--bg-input)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                />
              </div>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block">
                <span className="text-[var(--text-secondary)] font-medium">KIIT Email</span>
                <input
                  type="email"
                  required
                  value={signupForm.email}
                  onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
                  placeholder="2305xxxx@kiit.ac.in"
                  className="mt-1 w-full px-3.5 py-2.5 rounded-[12px] bg-[var(--bg-input)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                />
              </label>

              <label className="block">
                <span className="text-[var(--text-secondary)] font-medium">Roll Number</span>
                <input
                  type="text"
                  required
                  value={signupForm.studentId}
                  onChange={(e) => setSignupForm({ ...signupForm, studentId: e.target.value })}
                  placeholder="23051042"
                  className="mt-1 w-full px-3.5 py-2.5 rounded-[12px] bg-[var(--bg-input)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block">
                <span className="text-[var(--text-secondary)] font-medium">School / Dept</span>
                <div className="relative mt-1">
                  <GraduationCap className="w-4 h-4 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={signupForm.department}
                    onChange={(e) =>
                      setSignupForm({ ...signupForm, department: e.target.value })
                    }
                    className="w-full pl-9 pr-3 py-2.5 rounded-[12px] bg-[var(--bg-input)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                  />
                </div>
              </label>

              <label className="block">
                <span className="text-[var(--text-secondary)] font-medium">Year</span>
                <select
                  value={signupForm.year}
                  onChange={(e) => setSignupForm({ ...signupForm, year: e.target.value })}
                  className="mt-1 w-full px-3 py-2.5 rounded-[12px] bg-[var(--bg-input)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                >
                  <option value="B.Tech · 1st Year">1st Year</option>
                  <option value="B.Tech · 2nd Year">2nd Year</option>
                  <option value="B.Tech · 3rd Year">3rd Year</option>
                  <option value="B.Tech · 4th Year">4th Year</option>
                  <option value="Postgraduate / MBA / M.Tech">Postgraduate</option>
                </select>
              </label>
            </div>

            <label className="block">
              <span className="text-[var(--text-secondary)] font-medium">Password (min 6 chars)</span>
              <input
                type="password"
                required
                minLength={6}
                value={signupForm.password}
                onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })}
                placeholder="Create a secure password"
                className="mt-1 w-full px-3.5 py-2.5 rounded-[12px] bg-[var(--bg-input)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
              />
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-full bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--text-on-accent)] font-semibold flex items-center justify-center gap-2 shadow-[var(--shadow-glow)] cursor-pointer disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
              <span>{loading ? 'Creating Account...' : 'Create Account'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
