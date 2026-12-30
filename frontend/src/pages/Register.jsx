import { useCallback, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import AuthShell from '../components/common/AuthShell.jsx';
import GoogleAuthButton from '../components/common/GoogleAuthButton.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { getErrorMessage } from '../utils/format.js';

export default function Register() {
  const { register, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const googleError = params.get('error') === 'already_registered'
    ? 'An account with this Google email already exists. Please sign in instead.'
    : '';

  const dismissGoogleError = () => {
    params.delete('error');
    setParams(params, { replace: true });
  };
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [agree, setAgree] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      return toast.error('Passwords do not match');
    }
    if (!agree) {
      return toast.error('Please accept the terms to continue');
    }
    setSubmitting(true);
    try {
      const data = await register({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
      });
      toast.success(`Welcome to Glowora, ${data.user.name.split(' ')[0]}!`);
      navigate('/', { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to create account'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSuccess = useCallback(async (credential) => {
    setSubmitting(true);
    try {
      const data = await loginWithGoogle(credential, 'signup');
      toast.success(data.isNew ? `Welcome to Glowora, ${data.user.name.split(' ')[0]}!` : `Welcome back, ${data.user.name.split(' ')[0]}!`);
      navigate('/', { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Google sign-in failed'));
    } finally {
      setSubmitting(false);
    }
  }, [loginWithGoogle, navigate]);

  const inputClass =
    'w-full rounded-xl border border-blush-100 bg-white px-4 py-3 text-sm text-cocoa outline-none transition focus:border-rosegold focus:ring-2 focus:ring-rosegold/15';

  return (
    <AuthShell title="Create Account" subtitle="A world of clean, luxurious beauty awaits.">
      {googleError && (
        <div className="mb-5 flex items-start justify-between gap-3 rounded-xl border border-rosegold/30 bg-blush-50 px-4 py-3 text-xs text-cocoa">
          <div>
            <p>{googleError}</p>
            <Link to="/login" className="mt-1 inline-block font-semibold text-rosegold hover:underline">
              Sign in instead →
            </Link>
          </div>
          <button type="button" onClick={dismissGoogleError} className="text-cocoa-muted hover:text-cocoa" aria-label="Dismiss">
            ✕
          </button>
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-cocoa">Full Name</label>
          <input type="text" required minLength={2} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" className={inputClass} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-cocoa">Email Address</label>
            <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" className={inputClass} />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-cocoa">Phone (optional)</label>
            <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 98765 43210" className={inputClass} />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-cocoa">Password</label>
            <input type="password" required minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Min. 8 characters" className={inputClass} />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-cocoa">Confirm Password</label>
            <input type="password" required minLength={8} value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} placeholder="Repeat password" className={inputClass} />
          </div>
        </div>

        <label className="flex cursor-pointer items-start gap-2.5 text-xs text-cocoa-light">
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 accent-rosegold" />
          <span>I agree to the Terms of Service and Privacy Policy of Glowora.</span>
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-cocoa py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white shadow-glow transition hover:bg-rosegold disabled:opacity-60"
        >
          {submitting ? 'Creating Account...' : 'Create Account'} <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-blush-100" />
        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-cocoa-muted">or</span>
        <div className="h-px flex-1 bg-blush-100" />
      </div>

      <GoogleAuthButton context="signup" onSuccess={handleGoogleSuccess} />

      <div className="mt-6 flex items-center gap-2 rounded-xl bg-blush-50 px-4 py-3 text-xs text-cocoa-light">
        <Check className="h-4 w-4 shrink-0 text-rosegold" />
        Enjoy 10% off your first order with code <strong className="text-cocoa">BLISS10</strong>
      </div>

      <p className="mt-6 text-center text-sm text-cocoa-muted lg:text-left">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-rosegold hover:underline">Sign in</Link>
      </p>
    </AuthShell>
  );
}
