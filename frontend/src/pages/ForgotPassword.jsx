import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import AuthShell from '../components/common/AuthShell.jsx';
import { authService } from '../services/authService.js';
import { getErrorMessage } from '../utils/format.js';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const data = await authService.forgotPassword(email);
      setResult(data);
      toast.success(data.message);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to send reset link'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell title="Forgot Password" subtitle="We'll help you get back to your glow.">
      {result ? (
        <div className="space-y-5">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
            <p className="mt-3 text-sm font-semibold text-cocoa">{result.message}</p>
            <p className="mt-1 text-xs text-cocoa-muted">Check your inbox for the password reset link.</p>
          </div>
          {result.devResetUrl && (
            <div className="rounded-2xl border border-blush-100 bg-white p-4 text-xs text-cocoa-light">
              <p className="font-semibold text-rosegold">Development Mode</p>
              <p className="mt-1">SMTP is not configured, so use this link to reset your password:</p>
              <Link to={`/reset-password/${result.devToken}`} className="mt-2 inline-block break-all font-semibold text-cocoa underline">
                Reset Password →
              </Link>
            </div>
          )}
          <Link to="/login" className="inline-flex items-center gap-2 text-xs font-semibold text-rosegold hover:underline">
            <ArrowLeft className="h-4 w-4" /> Back to Login
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-cocoa">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-rosegold" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-blush-100 bg-white py-3 pl-11 pr-4 text-sm text-cocoa outline-none focus:border-rosegold focus:ring-2 focus:ring-rosegold/15"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-cocoa py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-rosegold disabled:opacity-60"
          >
            {submitting ? 'Sending...' : 'Send Reset Link'}
          </button>
          <Link to="/login" className="inline-flex items-center gap-2 text-xs font-semibold text-rosegold hover:underline">
            <ArrowLeft className="h-4 w-4" /> Back to Login
          </Link>
        </form>
      )}
    </AuthShell>
  );
}
