import React, { useState } from 'react';
import { Lock, Eye, EyeOff, AlertCircle, ArrowRight } from 'lucide-react';

export default function GooglePasswordModal({
  isOpen,
  googleProfile,
  onSubmitPassword,
  loading,
  errorMessage
}) {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [localError, setLocalError] = useState('');

  if (!isOpen || !googleProfile) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setLocalError('');

    if (!newPassword) {
      setLocalError('Please create a password.');
      return;
    }
    if (newPassword.length < 6) {
      setLocalError('Password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setLocalError('Passwords do not match. Please verify your confirm password.');
      return;
    }

    onSubmitPassword(newPassword);
  };

  const initial = (googleProfile.name || googleProfile.email || 'U')[0].toUpperCase();

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center px-3"
      style={{
        backgroundColor: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(5px)',
        zIndex: 1070
      }}
    >
      <div
        className="w-100 shadow-2xl p-4 p-md-5 text-center position-relative"
        style={{
          maxWidth: '480px',
          backgroundColor: 'var(--bg-card)',
          borderRadius: '20px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.35)',
          border: '1px solid var(--border-color)'
        }}
      >
        {/* User Google Avatar with Blue Glow Ring (Image 4) */}
        <div className="d-flex justify-content-center mb-3">
          <div
            className="d-flex align-items-center justify-content-center rounded-circle shadow-sm"
            style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              backgroundColor: '#0B63E5',
              color: '#FFFFFF',
              fontSize: '2rem',
              fontWeight: 700,
              boxShadow: '0 0 0 5px rgba(11, 99, 229, 0.18)',
              border: '3px solid var(--bg-card)'
            }}
          >
            {initial}
          </div>
        </div>

        {/* Title & Subtitle */}
        <h4 className="fw-bold mb-1" style={{ color: 'var(--text-primary)', fontSize: '1.45rem', letterSpacing: '-0.02em' }}>
          Set Your Account Password
        </h4>
        <div className="text-secondary small mb-2" style={{ fontSize: '0.88rem' }}>
          Welcome, <strong>{googleProfile.name}</strong> ({googleProfile.email})
        </div>

        <p className="text-muted small mb-4" style={{ fontSize: '0.82rem', lineHeight: 1.5 }}>
          Please create a password for your account. You will be able to log in using either Google or your email & password.
        </p>

        {/* Error Alerts */}
        {(localError || errorMessage) && (
          <div
            className="alert d-flex align-items-center gap-2 mb-3 py-2 px-3 small text-start"
            style={{
              backgroundColor: 'rgba(220, 83, 83, 0.1)',
              color: '#DC5353',
              border: '1px solid rgba(220, 83, 83, 0.3)',
              borderRadius: '8px'
            }}
          >
            <AlertCircle size={16} className="flex-shrink-0" />
            <div>{localError || errorMessage}</div>
          </div>
        )}

        {/* Password Form */}
        <form onSubmit={handleSubmit} noValidate className="text-start">
          {/* New Password */}
          <div className="mb-3">
            <label className="form-label small fw-semibold" style={{ color: 'var(--text-primary)' }}>
              New Password *
            </label>
            <div className="input-group">
              <span
                className="input-group-text"
                style={{ borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }}
              >
                <Lock size={16} />
              </span>
              <input
                type={showNewPassword ? 'text' : 'password'}
                className="form-control"
                placeholder="Enter a secure password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                style={{
                  borderColor: 'var(--border-color)',
                  color: 'var(--text-primary)',
                  padding: '10px 14px'
                }}
              />
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => setShowNewPassword(!showNewPassword)}
                style={{
                  borderColor: 'var(--border-color)',
                  backgroundColor: 'var(--bg-card)',
                  color: 'var(--text-secondary)'
                }}
              >
                {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div className="mb-4">
            <label className="form-label small fw-semibold" style={{ color: 'var(--text-primary)' }}>
              Confirm Password *
            </label>
            <div className="input-group">
              <span
                className="input-group-text"
                style={{ borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }}
              >
                <Lock size={16} />
              </span>
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                className="form-control"
                placeholder="Re-enter password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                style={{
                  borderColor: 'var(--border-color)',
                  color: 'var(--text-primary)',
                  padding: '10px 14px'
                }}
              />
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                style={{
                  borderColor: 'var(--border-color)',
                  backgroundColor: 'var(--bg-card)',
                  color: 'var(--text-secondary)'
                }}
              >
                {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Submit Button (Image 4 gradient button) */}
          <button
            type="submit"
            disabled={loading}
            className="btn w-100 py-2.5 text-white fw-semibold d-flex align-items-center justify-content-center gap-2 shadow-sm"
            style={{
              background: 'linear-gradient(135deg, #0B63E5 0%, #4F46E5 100%)',
              border: 'none',
              borderRadius: '12px',
              fontSize: '1rem',
              height: '48px'
            }}
          >
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
                <span>Completing Setup...</span>
              </>
            ) : (
              <>
                <span>Complete Registration & Sign In</span>
                <ArrowRight size={17} />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
