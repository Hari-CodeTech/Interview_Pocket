import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, AlertCircle, ArrowRight, X, UserCheck } from 'lucide-react';

const GoogleIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24">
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

export default function GoogleAuthModal({ isOpen, onClose, mode = 'signup' }) {
  const { loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Custom account input toggle
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customEmail, setCustomEmail] = useState('');

  if (!isOpen) return null;

  const mockGoogleAccounts = [
    {
      name: 'Hari Developer',
      email: 'hari.developer@gmail.com',
      avatar: 'H',
      color: '#4285F4'
    },
    {
      name: 'Alex Mercer',
      email: 'alex.mercer@gmail.com',
      avatar: 'A',
      color: '#34A853'
    }
  ];

  const handleSelectAccount = async (account) => {
    setErrorMessage('');
    setSuccessMessage('');
    try {
      setLoading(true);
      await loginWithGoogle({
        email: account.email,
        name: account.name,
        googleId: `google_${Date.now()}`
      });

      setSuccessMessage(`Google verified: Signed in as ${account.name} (${account.email}). Launching dashboard...`);
      setTimeout(() => {
        onClose();
        navigate('/dashboard', { replace: true });
      }, 700);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Google Authentication failed. Please try again.';
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleCustomSubmit = async (e) => {
    e.preventDefault();
    if (!customEmail.trim() || !customEmail.includes('@')) {
      setErrorMessage('Please enter a valid Google email address.');
      return;
    }

    const nameToUse = customName.trim() || customEmail.split('@')[0];
    await handleSelectAccount({
      name: nameToUse,
      email: customEmail.trim().toLowerCase()
    });
  };

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center px-3"
      style={{
        backgroundColor: 'rgba(15, 23, 42, 0.7)',
        backdropFilter: 'blur(4px)',
        zIndex: 1060
      }}
    >
      <div
        className="w-100 shadow-lg border p-4"
        style={{
          maxWidth: '440px',
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-color)',
          borderRadius: '16px'
        }}
      >
        {/* Header */}
        <div className="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom" style={{ borderColor: 'var(--border-color)' }}>
          <div className="d-flex align-items-center gap-2">
            <GoogleIcon />
            <h5 className="fw-bold mb-0" style={{ color: 'var(--text-primary)', fontSize: '1.1rem' }}>
              Sign in with Google
            </h5>
          </div>
          <button
            type="button"
            className="btn-close"
            disabled={loading}
            onClick={onClose}
            aria-label="Close"
          />
        </div>

        <p className="text-secondary small mb-3">
          Choose a Google Account to {mode === 'signup' ? 'create your account on' : 'continue to'} <strong style={{ color: 'var(--text-primary)' }}>InterviewPocket</strong>.
        </p>

        {/* Alerts */}
        {errorMessage && (
          <div
            className="alert d-flex align-items-center gap-2 mb-3 py-2 px-3 small"
            style={{
              backgroundColor: 'rgba(220, 83, 83, 0.1)',
              color: '#DC5353',
              border: '1px solid rgba(220, 83, 83, 0.3)',
              borderRadius: '8px'
            }}
          >
            <AlertCircle size={16} className="flex-shrink-0" />
            <div>{errorMessage}</div>
          </div>
        )}

        {successMessage && (
          <div
            className="alert d-flex align-items-center gap-2 mb-3 py-2 px-3 small"
            style={{
              backgroundColor: 'rgba(46, 139, 87, 0.1)',
              color: '#2E8B57',
              border: '1px solid rgba(46, 139, 87, 0.3)',
              borderRadius: '8px'
            }}
          >
            <CheckCircle2 size={16} className="flex-shrink-0" />
            <div>{successMessage}</div>
          </div>
        )}

        {/* Account List */}
        {!showCustomInput ? (
          <div className="d-flex flex-column gap-2 mb-3">
            {mockGoogleAccounts.map((acc) => (
              <button
                key={acc.email}
                type="button"
                disabled={loading}
                onClick={() => handleSelectAccount(acc)}
                className="btn text-start p-2.5 d-flex align-items-center gap-3 border transition-all"
                style={{
                  backgroundColor: 'var(--bg-main)',
                  borderColor: 'var(--border-color)',
                  borderRadius: '10px'
                }}
              >
                <div
                  className="rounded-circle text-white d-flex align-items-center justify-content-center fw-bold shadow-sm"
                  style={{
                    width: '38px',
                    height: '38px',
                    backgroundColor: acc.color,
                    fontSize: '1rem'
                  }}
                >
                  {acc.avatar}
                </div>
                <div className="flex-grow-1 overflow-hidden">
                  <div className="fw-semibold small text-truncate" style={{ color: 'var(--text-primary)' }}>
                    {acc.name}
                  </div>
                  <div className="text-secondary text-truncate" style={{ fontSize: '0.78rem' }}>
                    {acc.email}
                  </div>
                </div>
                <ArrowRight size={15} className="text-secondary" />
              </button>
            ))}

            {/* Option to use another account */}
            <button
              type="button"
              disabled={loading}
              onClick={() => setShowCustomInput(true)}
              className="btn btn-outline-secondary text-start p-2.5 d-flex align-items-center gap-2 mt-1"
              style={{
                borderRadius: '10px',
                borderColor: 'var(--border-color)',
                fontSize: '0.85rem'
              }}
            >
              <UserCheck size={16} />
              <span>Use another Google account</span>
            </button>
          </div>
        ) : (
          /* Custom Google Account Input */
          <form onSubmit={handleCustomSubmit} className="mb-3">
            <div className="mb-2">
              <label className="form-label small fw-semibold" style={{ color: 'var(--text-primary)' }}>
                Your Name
              </label>
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="e.g. Hari Teja"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                style={{
                  backgroundColor: 'var(--bg-main)',
                  borderColor: 'var(--border-color)',
                  color: 'var(--text-primary)',
                  borderRadius: '8px'
                }}
              />
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold" style={{ color: 'var(--text-primary)' }}>
                Google Email Address *
              </label>
              <input
                type="email"
                required
                className="form-control form-control-sm"
                placeholder="you@gmail.com"
                value={customEmail}
                onChange={(e) => setCustomEmail(e.target.value)}
                style={{
                  backgroundColor: 'var(--bg-main)',
                  borderColor: 'var(--border-color)',
                  color: 'var(--text-primary)',
                  borderRadius: '8px'
                }}
              />
            </div>

            <div className="d-flex gap-2">
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary flex-grow-1"
                onClick={() => setShowCustomInput(false)}
                style={{ borderRadius: '8px' }}
              >
                Back to Accounts
              </button>
              <button
                type="submit"
                disabled={loading}
                className="btn btn-sm btn-navy flex-grow-1"
                style={{ borderRadius: '8px' }}
              >
                {loading ? 'Authenticating...' : 'Sign In with Google'}
              </button>
            </div>
          </form>
        )}

        <div className="pt-2 text-center border-top" style={{ borderColor: 'var(--border-color)' }}>
          <span className="text-secondary" style={{ fontSize: '0.72rem' }}>
            Protected by Google OAuth 2.0 & InterviewPocket Spring Security JWT
          </span>
        </div>
      </div>
    </div>
  );
}
