import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Loader from '../components/common/Loader.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { setToken } from '../services/api.js';

export default function AuthCallback() {
  const { refreshUser } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  useEffect(() => {
    const token = new URLSearchParams(window.location.hash.replace(/^#/, '')).get('token');
    if (!token) {
      setError('Google sign-in did not return a session. Please try again.');
      return;
    }
    (async () => {
      setToken(token);
      const user = await refreshUser();
      window.history.replaceState(null, '', '/');
      if (!user) {
        setError('Unable to load your account after Google sign-in.');
        return;
      }
      toast.success(`Welcome, ${user.name.split(' ')[0]}!`);
      navigate('/', { replace: true });
    })();
  }, [navigate, refreshUser]);

  if (error) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
        <p className="text-sm text-cocoa">{error}</p>
        <button
          type="button"
          onClick={() => navigate('/login', { replace: true })}
          className="rounded-full bg-cocoa px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-rosegold"
        >
          Back to Sign In
        </button>
      </div>
    );
  }
  return <Loader text="Completing Google sign-in..." />;
}
