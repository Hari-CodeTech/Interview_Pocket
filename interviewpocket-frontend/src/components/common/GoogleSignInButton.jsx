import React, { useEffect, useRef, useState } from 'react';
import { getGoogleStatusApi } from '../../services/authService';
import { useTheme } from '../../context/ThemeContext';
import { AlertCircle, Info } from 'lucide-react';

let gsiLoadPromise = null;

function loadGoogleGsiScript() {
  if (typeof window === 'undefined') return Promise.reject(new Error('No window context'));
  if (window.google?.accounts?.id) return Promise.resolve();
  if (gsiLoadPromise) return gsiLoadPromise;

  gsiLoadPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('Failed to load Google Sign-In script.')), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      gsiLoadPromise = null;
      reject(new Error('Unable to load Google Identity Services script.'));
    };
    document.head.appendChild(script);
  });

  return gsiLoadPromise;
}

const GoogleMark = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
    />
  </svg>
);

export default function GoogleSignInButton({ onCredential, onError, loading = false, mode = 'signin' }) {
  const { isDark } = useTheme();
  const buttonContainerRef = useRef(null);
  const onCredentialRef = useRef(onCredential);
  onCredentialRef.current = onCredential;

  const [checkingConfig, setCheckingConfig] = useState(true);
  const [clientId, setClientId] = useState(() => import.meta.env.VITE_GOOGLE_CLIENT_ID || '');
  const [sdkError, setSdkError] = useState('');
  const [showSetupNote, setShowSetupNote] = useState(false);

  useEffect(() => {
    let active = true;
    getGoogleStatusApi()
      .then((res) => {
        if (!active) return;
        if (res?.configured && res?.clientId) {
          setClientId(res.clientId);
        }
      })
      .catch(() => {
        // Keep VITE_GOOGLE_CLIENT_ID fallback if status endpoint is unreachable
      })
      .finally(() => {
        if (active) setCheckingConfig(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (checkingConfig || !clientId || !buttonContainerRef.current) return undefined;

    let cancelled = false;
    setSdkError('');

    loadGoogleGsiScript()
      .then(() => {
        if (cancelled || !buttonContainerRef.current || !window.google?.accounts?.id) return;

        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: (response) => {
            if (response?.credential) {
              onCredentialRef.current?.(response.credential);
            } else {
              onError?.('Google Sign-In did not return a credential.');
            }
          }
        });

        const containerWidth = Math.min(Math.max(buttonContainerRef.current.offsetWidth || 340, 220), 400);
        buttonContainerRef.current.innerHTML = '';
        window.google.accounts.id.renderButton(buttonContainerRef.current, {
          type: 'standard',
          theme: isDark ? 'filled_black' : 'outline',
          size: 'large',
          shape: 'pill',
          text: mode === 'register' ? 'signup_with' : 'continue_with',
          logo_alignment: 'left',
          width: containerWidth
        });
      })
      .catch((err) => {
        if (!cancelled) {
          const msg = err.message || 'Failed to initialize Google Sign-In.';
          setSdkError(msg);
          onError?.(msg);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [checkingConfig, clientId, isDark, mode, onError]);

  if (loading || checkingConfig) {
    return (
      <div
        className="w-100 py-2.5 d-flex align-items-center justify-content-center gap-2 border"
        style={{
          borderRadius: '24px',
          borderColor: 'var(--border-color)',
          backgroundColor: 'var(--bg-tertiary)',
          color: 'var(--text-secondary)',
          fontSize: '0.9rem',
          height: '44px'
        }}
      >
        <span className="spinner-border spinner-border-sm text-primary" role="status" aria-hidden="true" />
        <span className="fw-medium">
          {loading ? 'Verifying Google account...' : 'Checking Google Sign-In...'}
        </span>
      </div>
    );
  }

  if (!clientId) {
    return (
      <div>
        <button
          type="button"
          onClick={() => setShowSetupNote((prev) => !prev)}
          className="btn w-100 py-2 d-flex align-items-center justify-content-center gap-2 border"
          style={{
            borderRadius: '24px',
            borderColor: 'var(--border-color)',
            backgroundColor: 'var(--bg-card)',
            color: 'var(--text-secondary)',
            fontSize: '0.9rem',
            fontWeight: 500,
            height: '44px'
          }}
        >
          <GoogleMark />
          <span>Continue with Google</span>
          <Info size={14} className="ms-1 opacity-75" />
        </button>
        {showSetupNote && (
          <div
            className="mt-2 p-2.5 border small text-start"
            style={{
              borderRadius: '10px',
              backgroundColor: 'var(--bg-tertiary)',
              borderColor: 'var(--border-color)',
              color: 'var(--text-secondary)',
              fontSize: '0.78rem',
              lineHeight: 1.5
            }}
          >
            Google Sign-In is not enabled yet on this server. Please continue with email verification below.
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      {sdkError ? (
        <div
          className="alert d-flex align-items-center gap-2 py-2 px-3 small mb-0"
          style={{
            backgroundColor: 'rgba(220, 83, 83, 0.1)',
            color: '#DC5353',
            border: '1px solid rgba(220, 83, 83, 0.3)',
            borderRadius: '10px'
          }}
        >
          <AlertCircle size={15} className="flex-shrink-0" />
          <span>{sdkError}</span>
        </div>
      ) : (
        <div
          ref={buttonContainerRef}
          className="d-flex justify-content-center w-100"
          style={{ minHeight: '44px' }}
        />
      )}
    </div>
  );
}
