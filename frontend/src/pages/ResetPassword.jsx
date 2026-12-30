import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import AuthShell from '../components/common/AuthShell.jsx';
import { authService } from '../services/authService.js';
import { getErrorMessage } from '../utils/format.js';

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirm) return toast.error('Passwords do not match');
    setSubmitting(true);
    try {
      await authService.resetPassword(password, token);
      toast.success('Password reset successfully! Please log in.');
      navigate('/login', { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to reset password'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell title="Reset Password" subtitle="Choose a strong new password for your account.">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-cocoa">New Password</label>
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
            className="w-full rounded-xl border border-blush-100 bg-white px-4 py-3 text-sm text-cocoa outline-none focus:border-rosegold focus:ring-2 focus:ring-rosegold/15"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-cocoa">Confirm New Password</label>
          <input
            type="password"
            required
            minLength={8}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Repeat new password"
            className="w-full rounded-xl border border-blush-100 bg-white px-4 py-3 text-sm text-cocoa outline-none focus:border-rosegold focus:ring-2 focus:ring-rosegold/15"
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-cocoa py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-rosegold disabled:opacity-60"
        >
          {submitting ? 'Updating...' : 'Reset Password'}
        </button>
        <Link to="/login" className="inline-block text-xs font-semibold text-rosegold hover:underline">
          Back to Login
        </Link>
      </form>
    </AuthShell>
  );
}
