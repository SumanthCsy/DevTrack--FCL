// Sign-In and Registration Forms
import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AuthProfileButton from '../components/common/AuthProfileButton';
import LoginSuccessAnimation from '../components/common/LoginSuccessAnimation';
import brandLogo from '../assets/images/devtrack_logo.png';
import wait from '../utils/wait';

// Sign-in and account-creation form.
export function AuthPage({ mode }) {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loginTransition, setLoginTransition] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  // Form submission and authentication flow.
  async function submit(event) {
    event.preventDefault();
    if (isSubmitting) return;
    setError('');
    setIsSubmitting(true);
    try {
      if (mode === 'login') {
        await login(form);
        setLoginTransition(true);
        const transitionDuration = window.matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 350
          : 2200;
        await wait(transitionDuration);
      } else {
        await register(form);
      }
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setLoginTransition(false);
      setError(err.response?.data?.message || 'Unable to continue');
    } finally {
      setIsSubmitting(false);
    }
  }
  return (
    <>
      <main className="auth-page">
        <motion.form
          className="glass auth-card popup-glass-surface"
          onSubmit={submit}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {/* Home Page Back Link */}
          <Link className="auth-home-button" to="/">
            <ArrowLeft size={16} /> Back to home
          </Link>
          {/* Brand and Authentication Heading */}
          <div className="auth-brand-logo-frame">
            <img src={brandLogo} alt="DevTrack — Job and Internship Tracker" />
          </div>
          <h1>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
          <p>
            {mode === 'login'
              ? 'Continue organizing your job search.'
              : 'Start tracking every opportunity.'}
          </p>
          {/* Registration Name Field */}
          {mode === 'register' && (
            <input
              placeholder="Full name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          )}
          {/* Email and Password Fields */}
          <input
            type="email"
            placeholder="Email address"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <div className="auth-password-field">
            <input
              id="auth-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
              minLength={6}
            />
            {/* Password Visibility Control */}
            <div className="auth-password-visibility">
              <div className="checkbox-wrapper">
                <input
                  id="auth-password-visibility"
                  name="password_visibility"
                  type="checkbox"
                  checked={showPassword}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-controls="auth-password"
                  onChange={(event) => setShowPassword(event.target.checked)}
                />
                <label htmlFor="auth-password-visibility" aria-hidden="true">
                  <div className="tick_mark">
                    <div className="cross" />
                  </div>
                </label>
              </div>
            </div>
          </div>
          {error && (
            <div className="error" role="alert">
              {error}
            </div>
          )}
          {/* Authentication Submit and Mode Switch */}
          <div className="auth-submit-row">
            <AuthProfileButton disabled={isSubmitting}>
              {mode === 'login' ? 'Log In' : 'Sign Up'}
            </AuthProfileButton>
          </div>
          <Link className="auth-link" to={mode === 'login' ? '/register' : '/login'}>
            {mode === 'login'
              ? 'New to DevTrack? Create account'
              : 'Already have an account? Sign in'}
          </Link>
        </motion.form>
      </main>
      {loginTransition && <LoginSuccessAnimation />}
    </>
  );
}
