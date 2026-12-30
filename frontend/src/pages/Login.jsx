import { useCallback, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import AuthShell from '../components/common/AuthShell.jsx';
import GoogleAuthButton from '../components/common/GoogleAuthButton.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { getErrorMessage } from '../utils/format.js';

export default function Login() {
  const { login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const redirect = params.get('redirect') || '/';
  const googleError = params.get('error') === 'not_registered'
    ? 'This Google account is not registered yet. Please create an account first.'
    : '';

  const dismissGoogleError = () => {
    params.delete('error');
    setParams(params, { replace: true });
  };

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const data = await login(form);
      toast.success(`Welcome back, ${data.user.name.split(' ')[0]}!`);
      navigate(data.user.role === 'admin' && redirect === '/' ? '/admin' : redirect, { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to log in'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSuccess = useCallback(async (credential) => {
    setSubmitting(true);
    try {
      const data = await loginWithGoogle(credential, 'signin');
      toast.success(data.isNew ? `Welcome to Glowora, ${data.user.name.split(' ')[0]}!` : `Welcome back, ${data.user.name.split(' ')[0]}!`);
      navigate(data.user.role === 'admin' && redirect === '/' ? '/admin' : redirect, { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Google sign-in failed'));
    } finally {
      setSubmitting(false);
    }
  }, [loginWithGoogle, navigate, redirect]);

  const fillDemo = (email, password) => setForm({ email, password });

  return (
    <AuthShell title="Welcome Back" subtitle="Sign in to continue your beauty ritual.">
      {googleError && (
        <div className="mb-5 flex items-start justify-between gap-3 rounded-xl border border-rosegold/30 bg-blush-50 px-4 py-3 text-xs text-cocoa">
          <div>
            <p>{googleError}</p>
            <Link to="/register" className="mt-1 inline-block font-semibold text-rosegold hover:underline">
              Create an account with Google →
            </Link>
          </div>
          <button type="button" onClick={dismissGoogleError} className="text-cocoa-muted hover:text-cocoa" aria-label="Dismiss">
            ✕
          </button>
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-cocoa">Email Address</label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-blush-100 bg-white px-4 py-3 text-sm text-cocoa outline-none transition focus:border-rosegold focus:ring-2 focus:ring-rosegold/15"
          />
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-xs font-semibold text-cocoa">Password</label>
            <Link to="/forgot-password" className="text-[11px] font-semibold text-rosegold hover:underline">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Enter your password"
              className="w-full rounded-xl border border-blush-100 bg-white px-4 py-3 pr-11 text-sm text-cocoa outline-none transition focus:border-rosegold focus:ring-2 focus:ring-rosegold/15"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label="Toggle password visibility"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-cocoa-muted hover:text-cocoa"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-cocoa py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white shadow-glow transition hover:bg-rosegold disabled:opacity-60"
        >
          {submitting ? 'Signing in...' : 'Sign In'} <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-blush-100" />
        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-cocoa-muted">or</span>
        <div className="h-px flex-1 bg-blush-100" />
      </div>

      <GoogleAuthButton context="signin" onSuccess={handleGoogleSuccess} />

      <div className="mt-6 rounded-2xl border border-blush-100 bg-white/80 p-4">
        <p className="mb-2.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-rosegold">
          <Sparkles className="h-3.5 w-3.5" /> Demo Accounts
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => fillDemo('priya@example.com', 'User@1234')}
            className="rounded-full border border-blush-100 px-3 py-1.5 text-[11px] font-medium text-cocoa transition hover:border-rosegold hover:text-rosegold"
          >
            Customer (Priya)
          </button>
          <button
            type="button"
            onClick={() => fillDemo('admin@glowora.in', 'Admin@1234')}
            className="rounded-full border border-blush-100 px-3 py-1.5 text-[11px] font-medium text-cocoa transition hover:border-rosegold hover:text-rosegold"
          >
            Admin
          </button>
        </div>
      </div>

      <p className="mt-6 text-center text-sm text-cocoa-muted lg:text-left">
        New to Glowora?{' '}
        <Link to="/register" className="font-semibold text-rosegold hover:underline">Create an account</Link>
      </p>
    </AuthShell>
  );
}
