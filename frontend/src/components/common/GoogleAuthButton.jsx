import { useEffect, useRef, useState } from 'react';
import { authService } from '../../services/authService.js';
import { getErrorMessage } from '../../utils/format.js';

let gsiPromise = null;
let initializedClientId = '';
let onCredential = null;
let renderQueue = Promise.resolve();

function loadGoogleScript() {
  if (window.google?.accounts?.id) return Promise.resolve();
  if (gsiPromise) return gsiPromise;
  gsiPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-google-gsi="true"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('Failed to load Google sign-in')), { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.dataset.googleGsi = 'true';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Google sign-in'));
    document.head.appendChild(script);
  });
  return gsiPromise;
}

function ensureInitialized(clientId) {
  if (initializedClientId === clientId && window.google?.accounts?.id) return;
  // Google Identity Services is a singleton; calling initialize twice in quick
  // succession (e.g. React StrictMode double effects) aborts pending button iframes.
  window.google.accounts.id.initialize({ client_id: clientId, callback: (res) => onCredential?.(res.credential) });
  initializedClientId = clientId;
}

function renderButton(container, options) {
  renderQueue = renderQueue
    .catch(() => {})
    .then(() => {
      if (!container.isConnected) return;
      container.innerHTML = '';
      window.google.accounts.id.renderButton(container, options);
    });
  return renderQueue;
}

/**
 * Renders the official Google Identity Services button.
 * `onSuccess(credential)` receives the Google ID token to verify on the backend.
 */
export default function GoogleAuthButton({ context = 'signin', onSuccess }) {
  const containerRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [redirectUrl, setRedirectUrl] = useState('');

  useEffect(() => {
    let cancelled = false;
    onCredential = (credential) => {
      if (credential && !cancelled) onSuccess?.(credential);
    };

    (async () => {
      try {
        const cfg = await authService.googleConfig();
        const configuredClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || cfg?.clientId || '';
        if (!cfg?.enabled || !configuredClientId) {
          if (!cancelled) setError('Google sign-in is not configured.');
          return;
        }
        // OAuth 2.0 redirect flow (works with Authorized redirect URIs; no GSI iframe origin needed).
        if (cfg.mode === 'redirect') {
          if (!cancelled) {
            setRedirectUrl(cfg.authUrl || '/api/auth/google/start');
            setReady(true);
          }
          return;
        }
        await loadGoogleScript();
        if (cancelled || !containerRef.current || !window.google?.accounts?.id) return;
        ensureInitialized(configuredClientId);
        await renderButton(containerRef.current, {
          theme: 'outline',
          size: 'large',
          shape: 'pill',
          text: context === 'signup' ? 'signup_with' : 'continue_with',
          width: 360,
          logo_alignment: 'left',
        });
        if (!cancelled) setReady(true);
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err, 'Google sign-in is unavailable'));
      }
    })();

    return () => {
      cancelled = true;
      onCredential = null;
    };
  }, [context, onSuccess]);

  return (
    <div className="space-y-2">
      {redirectUrl ? (
        <a
          href={`${redirectUrl}?intent=${context}`}
          className="flex w-full items-center justify-center gap-3 rounded-full border border-blush-100 bg-white px-4 py-3 text-sm font-medium text-cocoa shadow-sm transition hover:border-rosegold hover:bg-blush-50"
        >
          <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
          </svg>
          {context === 'signup' ? 'Sign up with Google' : 'Continue with Google'}
        </a>
      ) : (
        <div
          ref={containerRef}
          className={`flex min-h-[44px] items-center justify-center ${ready ? '' : 'rounded-full border border-blush-100 bg-white px-4 py-2.5 text-xs text-cocoa-muted'}`}
        >
          {!ready && !error && 'Loading Google sign-in...'}
        </div>
      )}
      {error && (
        <p className="rounded-xl border border-blush-100 bg-blush-50/70 px-4 py-3 text-[11px] leading-relaxed text-cocoa-muted">
          {error} {error.includes('not configured') ? 'Set GOOGLE_CLIENT_ID in backend/.env (and optionally VITE_GOOGLE_CLIENT_ID) to enable it.' : ''}
        </p>
      )}
    </div>
  );
}
