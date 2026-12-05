import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import GooglePasswordModal from '../components/common/GooglePasswordModal';
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Sparkles,
  ShieldCheck
} from 'lucide-react';

const GoogleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24">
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

const AppLogo = () => (
  <div
    className="d-flex align-items-center justify-content-center shadow-md mb-3"
    style={{
      width: '64px',
      height: '64px',
      borderRadius: '16px',
      backgroundColor: '#0F172A',
      border: '1.5px solid rgba(11, 99, 229, 0.4)',
      boxShadow: '0 8px 24px rgba(11, 99, 229, 0.25)'
    }}
  >
    <span style={{ fontSize: '28px' }}>🎓</span>
  </div>
);

export default function RegisterPage() {
  const { register, loginWithGoogle, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Exactly requested fields: Name, email, password, create password, I agree - terms
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(true);

  // UI state
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Google Authentication state
  const [isAuthenticatingGoogle, setIsAuthenticatingGoogle] = useState(false);
  const [googleProfile, setGoogleProfile] = useState(null);
  const [showGooglePasswordModal, setShowGooglePasswordModal] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleError, setGoogleError] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  // Listen for Google popup callback
  useEffect(() => {
    const handleMessage = async (event) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type === 'GOOGLE_AUTH_SUCCESS') {
        const profile = event.data.payload;
        setGoogleProfile(profile);
        setErrorMessage('');
        setGoogleError('');

        try {
          setGoogleLoading(true);
          const result = await loginWithGoogle({
            email: profile.email,
            name: profile.name,
            googleId: profile.googleId
          });

          // If new Google user, prompt to set password (Image 4)
          if (result?.isNewUser) {
            setIsAuthenticatingGoogle(false);
            setShowGooglePasswordModal(true);
          } else {
            setIsAuthenticatingGoogle(false);
            navigate('/dashboard', { replace: true });
          }
        } catch (err) {
          setIsAuthenticatingGoogle(false);
          setErrorMessage(err.response?.data?.message || err.message || 'Google Authentication failed.');
        } finally {
          setGoogleLoading(false);
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [loginWithGoogle, navigate]);

  const handleStartGoogleAuth = () => {
    setErrorMessage('');
    setIsAuthenticatingGoogle(true);

    const width = 480;
    const height = 580;
    const left = window.screen.width / 2 - width / 2;
    const top = window.screen.height / 2 - height / 2;

    const popup = window.open(
      '/google-auth-popup',
      'GoogleSignIn',
      `width=${width},height=${height},top=${top},left=${left},menubar=no,toolbar=no,status=no`
    );

    const checkClosed = setInterval(() => {
      if (!popup || popup.closed) {
        clearInterval(checkClosed);
        setTimeout(() => setIsAuthenticatingGoogle(false), 500);
      }
    }, 500);
  };

  const handleCompleteGooglePassword = async (newPassword) => {
    if (!googleProfile) return;
    setGoogleError('');
    try {
      setGoogleLoading(true);
      await loginWithGoogle({
        email: googleProfile.email,
        name: googleProfile.name,
        googleId: googleProfile.googleId,
        password: newPassword
      });

      setShowGooglePasswordModal(false);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setGoogleError(err.response?.data?.message || err.message || 'Failed to complete registration.');
    } finally {
      setGoogleLoading(false);
    }
  };

  const isValidEmail = (val) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!fullName.trim()) {
      setErrorMessage('Please enter your Name.');
      return;
    }
    if (!email.trim() || !isValidEmail(email)) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setErrorMessage('Password is required.');
      return;
    }
    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters.');
      return;
    }
    if (!confirmPassword) {
      setErrorMessage('Please confirm your password.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match. Please re-enter matching passwords.');
      return;
    }
    if (!agreeTerms) {
      setErrorMessage('You must agree to the Terms of Service to create an account.');
      return;
    }

    try {
      setLoading(true);
      await register({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        password
      });

      setSuccessMessage('Account created successfully! Redirecting to workspace...');
      setTimeout(() => {
        navigate('/dashboard', { replace: true });
      }, 700);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Registration failed. Please check your details.';
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemoFill = () => {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const demoEmail = `candidate${randomSuffix}@interviewpocket.test`;
    setFullName('Hari Puvvala');
    setEmail(demoEmail);
    setPassword('Interview@2026');
    setConfirmPassword('Interview@2026');
    setAgreeTerms(true);
    setErrorMessage('');
    setSuccessMessage(`Auto-filled valid credentials for "${demoEmail}". Click "Create Account" below.`);
  };

  return (
    <div
      className="d-flex align-items-center justify-content-center py-5 px-3 min-vh-100"
      style={{ backgroundColor: 'var(--bg-main)' }}
    >
      <div
        className="w-100 shadow-sm"
        style={{
          maxWidth: '480px',
          backgroundColor: 'var(--bg-card)',
          borderRadius: '16px',
          border: '1px solid var(--border-color)',
          padding: 'clamp(24px, 5vw, 40px) clamp(18px, 4vw, 34px)',
          boxShadow: 'var(--card-shadow)'
        }}
      >
        {/* Brand & Heading */}
        <div className="text-center mb-4">
          <div className="d-flex justify-content-center">
            <AppLogo />
          </div>
          <h2
            className="fw-bold mb-1"
            style={{
              color: 'var(--text-primary)',
              fontSize: '1.65rem',
              letterSpacing: '-0.02em'
            }}
          >
            Create Account
          </h2>
          <p className="text-muted small mb-0">
            Sign up to access verified interview notes and practice quizzes
          </p>
        </div>

        {/* Quick Testing Auto-Fill Box */}
        <div
          className="mb-3 p-2.5 d-flex align-items-center justify-content-between flex-wrap gap-2 border"
          style={{
            backgroundColor: 'var(--bg-tertiary)',
            borderColor: 'var(--border-color)',
            borderRadius: '10px'
          }}
        >
          <div className="d-flex align-items-center gap-1.5">
            <Sparkles size={15} color="#D4A017" />
            <span className="small fw-semibold" style={{ color: 'var(--text-primary)', fontSize: '0.78rem' }}>
              Fast Test Demo?
            </span>
          </div>
          <button
            type="button"
            onClick={handleQuickDemoFill}
            className="btn btn-sm fw-bold px-2.5 py-0.5 text-dark border-0"
            style={{
              backgroundColor: '#D4A017',
              borderRadius: '6px',
              fontSize: '0.75rem'
            }}
          >
            ⚡ Auto-Fill
          </button>
        </div>

        {/* Feedback Alerts */}
        {errorMessage && (
          <div
            className="alert d-flex align-items-center gap-2 mb-3 py-2 px-3 small"
            style={{
              backgroundColor: 'rgba(220, 83, 83, 0.1)',
              color: '#DC5353',
              border: '1px solid rgba(220, 83, 83, 0.3)',
              borderRadius: '8px'
            }}
            role="alert"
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
            role="alert"
          >
            <CheckCircle2 size={16} className="flex-shrink-0" />
            <div>{successMessage}</div>
          </div>
        )}

        {/* Continue with Google Button */}
        {isAuthenticatingGoogle ? (
          <div
            className="w-100 py-2.5 d-flex align-items-center justify-content-center gap-2 mb-3 border"
            style={{
              borderRadius: '24px',
              borderColor: '#CBD5E1',
              backgroundColor: '#F8FAFC',
              color: '#64748B',
              fontSize: '0.9rem',
              height: '46px'
            }}
          >
            <span className="spinner-grow spinner-grow-sm text-primary" role="status" aria-hidden="true" />
            <span className="fw-medium">Authenticating with Google...</span>
          </div>
        ) : googleProfile ? (
          <button
            type="button"
            onClick={handleStartGoogleAuth}
            className="btn w-100 py-2 d-flex align-items-center justify-content-between px-3 mb-3 border shadow-sm"
            style={{
              borderRadius: '24px',
              borderColor: '#0B63E5',
              backgroundColor: '#F0F7FF',
              color: '#0F172A',
              height: '48px'
            }}
          >
            <div className="d-flex align-items-center gap-2 text-start overflow-hidden">
              <div
                className="rounded-circle text-white d-flex align-items-center justify-content-center fw-bold"
                style={{ width: '32px', height: '32px', backgroundColor: '#0B63E5', fontSize: '0.9rem' }}
              >
                {(googleProfile.name || 'H')[0].toUpperCase()}
              </div>
              <div className="overflow-hidden">
                <div className="fw-semibold text-truncate" style={{ fontSize: '0.84rem' }}>
                  Continue as {googleProfile.name}
                </div>
                <div className="text-muted text-truncate" style={{ fontSize: '0.72rem' }}>
                  {googleProfile.email}
                </div>
              </div>
            </div>
            <GoogleIcon />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleStartGoogleAuth}
            className="btn w-100 py-2 d-flex align-items-center justify-content-center gap-2 mb-3 shadow-sm border transition-all"
            style={{
              borderRadius: '24px',
              borderColor: 'var(--border-color)',
              backgroundColor: 'var(--bg-card)',
              color: 'var(--text-primary)',
              fontSize: '0.92rem',
              fontWeight: 500,
              height: '46px'
            }}
          >
            <GoogleIcon />
            <span>Continue with Google</span>
          </button>
        )}

        {/* Divider */}
        <div className="d-flex align-items-center my-3">
          <div className="flex-grow-1" style={{ height: '1px', backgroundColor: 'var(--border-color)' }} />
          <span className="px-3 text-secondary small fw-bold" style={{ fontSize: '0.74rem' }}>
            OR REGISTER WITH EMAIL
          </span>
          <div className="flex-grow-1" style={{ height: '1px', backgroundColor: 'var(--border-color)' }} />
        </div>

        {/* Registration Form */}
        <form onSubmit={handleSubmit} noValidate>
          {/* 1. Name */}
          <div className="mb-3">
            <label className="form-label small fw-semibold" style={{ color: 'var(--text-primary)' }}>
              Full Name *
            </label>
            <div className="input-group">
              <span className="input-group-text" style={{ borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }}>
                <User size={16} />
              </span>
              <input
                type="text"
                className="form-control"
                placeholder="Enter your full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                style={{
                  borderColor: 'var(--border-color)',
                  color: 'var(--text-primary)',
                  padding: '10px 14px'
                }}
              />
            </div>
          </div>

          {/* 2. Email */}
          <div className="mb-3">
            <label className="form-label small fw-semibold" style={{ color: 'var(--text-primary)' }}>
              Email Address *
            </label>
            <div className="input-group">
              <span className="input-group-text" style={{ borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }}>
                <Mail size={16} />
              </span>
              <input
                type="email"
                className="form-control"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={{
                  borderColor: 'var(--border-color)',
                  color: 'var(--text-primary)',
                  padding: '10px 14px'
                }}
              />
            </div>
          </div>

          {/* 3. Password */}
          <div className="mb-3">
            <label className="form-label small fw-semibold" style={{ color: 'var(--text-primary)' }}>
              Password *
            </label>
            <div className="input-group">
              <span className="input-group-text" style={{ borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }}>
                <Lock size={16} />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                className="form-control"
                placeholder="Create password (min. 6 characters)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  borderColor: 'var(--border-color)',
                  backgroundColor: 'var(--bg-card)',
                  color: 'var(--text-secondary)'
                }}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* 4. Confirm Password / Create Password */}
          <div className="mb-3">
            <label className="form-label small fw-semibold" style={{ color: 'var(--text-primary)' }}>
              Confirm Password *
            </label>
            <div className="input-group">
              <span className="input-group-text" style={{ borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }}>
                <ShieldCheck size={16} />
              </span>
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                className="form-control"
                placeholder="Re-enter password to confirm"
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

          {/* 5. I Agree - Terms Checkbox */}
          <div className="form-check mb-4">
            <input
              type="checkbox"
              className="form-check-input"
              id="agreeTerms"
              checked={agreeTerms}
              onChange={(e) => setAgreeTerms(e.target.checked)}
              style={{
                borderColor: 'var(--border-color)',
                cursor: 'pointer'
              }}
            />
            <label
              className="form-check-label text-secondary"
              htmlFor="agreeTerms"
              style={{ fontSize: '0.84rem', cursor: 'pointer' }}
            >
              I agree to the <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>Terms of Service</span> and <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>Privacy Policy</span>.
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="btn w-100 py-2.5 text-white fw-bold d-flex align-items-center justify-content-center gap-2 shadow-sm"
            style={{
              backgroundColor: '#0B63E5',
              border: 'none',
              borderRadius: '12px',
              fontSize: '0.98rem',
              height: '46px'
            }}
          >
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
                <span>Creating Account...</span>
              </>
            ) : (
              <>
                <span>Create Account</span>
                <ArrowRight size={17} />
              </>
            )}
          </button>
        </form>

        {/* Link to Login */}
        <div className="text-center pt-3 mt-3" style={{ borderTop: '1px solid #E2E8F0' }}>
          <p className="text-secondary small mb-0">
            Already have an account?{' '}
            <Link
              to="/login"
              className="fw-bold text-decoration-none"
              style={{ color: '#0B63E5' }}
            >
              Sign In
            </Link>
          </p>
        </div>
      </div>

      {/* Set Your Account Password Modal (Image 4) */}
      <GooglePasswordModal
        isOpen={showGooglePasswordModal}
        googleProfile={googleProfile}
        onSubmitPassword={handleCompleteGooglePassword}
        loading={googleLoading}
        errorMessage={googleError}
      />
    </div>
  );
}
