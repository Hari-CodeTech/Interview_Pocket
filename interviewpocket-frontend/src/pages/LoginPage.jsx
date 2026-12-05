import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import GooglePasswordModal from '../components/common/GooglePasswordModal';
import {
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  Lock,
  Mail,
  ArrowRight,
  Sparkles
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

export default function LoginPage() {
  const { login, loginWithGoogle, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Form Fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [infoMessage, setInfoMessage] = useState(location.state?.message || '');
  const [showForgotModal, setShowForgotModal] = useState(false);

  // Google Authentication State
  const [isAuthenticatingGoogle, setIsAuthenticatingGoogle] = useState(false);
  const [googleProfile, setGoogleProfile] = useState(null);
  const [showGooglePasswordModal, setShowGooglePasswordModal] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleError, setGoogleError] = useState('');

  const from = location.state?.from?.pathname || '/dashboard';
  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  // Listen for Google Auth Popup postMessage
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

          // Check if this new user needs to set a password (Image 4)
          if (result?.isNewUser) {
            setIsAuthenticatingGoogle(false);
            setShowGooglePasswordModal(true);
          } else {
            setIsAuthenticatingGoogle(false);
            navigate(from, { replace: true });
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
  }, [loginWithGoogle, from, navigate]);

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

    // Watch for popup closed without selecting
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
      navigate(from, { replace: true });
    } catch (err) {
      setGoogleError(err.response?.data?.message || err.message || 'Failed to complete registration.');
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setInfoMessage('');

    if (!email.trim()) {
      setErrorMessage('Please enter your email address.');
      return;
    }
    if (!password) {
      setErrorMessage('Please enter your password.');
      return;
    }

    try {
      setLoading(true);
      await login({
        email: email.trim(),
        password,
        rememberMe: true
      });
      navigate(from, { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid email or password. Please verify your credentials.';
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleAutofill = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setErrorMessage('');
    setInfoMessage(`Pre-filled demo credentials for ${demoEmail}. Click "Sign In" to continue.`);
  };

  return (
    <div
      className="d-flex align-items-center justify-content-center py-5 px-3 min-vh-100"
      style={{ backgroundColor: 'var(--bg-main)' }}
    >
      <div
        className="w-100 shadow-sm"
        style={{
          maxWidth: '460px',
          backgroundColor: 'var(--bg-card)',
          borderRadius: '16px',
          border: '1px solid var(--border-color)',
          padding: 'clamp(24px, 5vw, 40px) clamp(18px, 4vw, 34px)',
          boxShadow: 'var(--card-shadow)'
        }}
      >
        {/* Top Logo & Title (Image 1) */}
        <div className="text-center mb-4">
          <div className="d-flex justify-content-center">
            <AppLogo />
          </div>
          <h2 className="fw-bold mb-1" style={{ color: 'var(--text-primary)', fontSize: '1.65rem', letterSpacing: '-0.02em' }}>
            Login
          </h2>
          <p className="text-muted small mb-0">Sign in to your account</p>
        </div>

        {/* Quick Demo Access Strip */}
        <div
          className="p-2.5 mb-3 border d-flex align-items-center justify-content-between flex-wrap gap-2"
          style={{
            backgroundColor: 'var(--bg-tertiary)',
            borderColor: 'var(--border-color)',
            borderRadius: '10px'
          }}
        >
          <div className="d-flex align-items-center gap-1.5">
            <Sparkles size={15} color="#D4A017" />
            <span className="small fw-semibold" style={{ color: 'var(--text-primary)', fontSize: '0.78rem' }}>
              Quick Demo:
            </span>
          </div>
          <div className="d-flex gap-1.5">
            <button
              type="button"
              className="btn btn-sm py-0.5 px-2 fw-bold border"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-color)',
                color: 'var(--text-primary)',
                fontSize: '0.75rem',
                borderRadius: '6px'
              }}
              onClick={() => handleAutofill('dev@interviewpocket.com', 'dev123')}
            >
              Developer
            </button>
            <button
              type="button"
              className="btn btn-sm py-0.5 px-2 fw-bold border"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-color)',
                color: 'var(--text-primary)',
                fontSize: '0.75rem',
                borderRadius: '6px'
              }}
              onClick={() => handleAutofill('admin@interviewpocket.com', 'admin123')}
            >
              Admin
            </button>
          </div>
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
          >
            <AlertCircle size={16} className="flex-shrink-0" />
            <div>{errorMessage}</div>
          </div>
        )}

        {infoMessage && (
          <div
            className="alert d-flex align-items-center gap-2 mb-3 py-2 px-3 small"
            style={{
              backgroundColor: 'rgba(11, 99, 229, 0.1)',
              color: '#0B63E5',
              border: '1px solid rgba(11, 99, 229, 0.25)',
              borderRadius: '8px'
            }}
          >
            <CheckCircle2 size={16} className="flex-shrink-0" />
            <div>{infoMessage}</div>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} noValidate>
          {/* Email Address */}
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

          {/* Password */}
          <div className="mb-2">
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
                placeholder="Enter your password"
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

          {/* Forgot Password Link (Image 1) */}
          <div className="text-end mb-4">
            <button
              type="button"
              className="btn btn-link p-0 text-decoration-none small fw-semibold"
              style={{ color: '#0B63E5', fontSize: '0.82rem' }}
              onClick={() => setShowForgotModal(true)}
            >
              Forgot Password?
            </button>
          </div>

          {/* Sign In Button (Image 1 Vibrant Blue) */}
          <button
            type="submit"
            disabled={loading}
            className="btn w-100 py-2.5 text-white fw-bold d-flex align-items-center justify-content-center gap-2 shadow-sm mb-3"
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
                <span>Signing In...</span>
              </>
            ) : (
              <span>Sign In</span>
            )}
          </button>
        </form>

        {/* Divider OR (Image 1) */}
        <div className="d-flex align-items-center my-3">
          <div className="flex-grow-1" style={{ height: '1px', backgroundColor: 'var(--border-color)' }} />
          <span className="px-3 text-secondary small fw-bold" style={{ fontSize: '0.74rem' }}>
            OR
          </span>
          <div className="flex-grow-1" style={{ height: '1px', backgroundColor: 'var(--border-color)' }} />
        </div>

        {/* Continue with Google Button (Image 1, 3, 4) */}
        {isAuthenticatingGoogle ? (
          /* Image 3: Authenticating state */
          <div
            className="w-100 py-2.5 d-flex align-items-center justify-content-center gap-2 mb-4 border"
            style={{
              borderRadius: '24px',
              borderColor: 'var(--border-color)',
              backgroundColor: 'var(--bg-tertiary)',
              color: 'var(--text-secondary)',
              fontSize: '0.9rem',
              height: '46px'
            }}
          >
            <span className="spinner-grow spinner-grow-sm text-primary" role="status" aria-hidden="true" />
            <span className="fw-medium">Authenticating with Google...</span>
          </div>
        ) : googleProfile ? (
          /* Image 4: Account active */
          <button
            type="button"
            onClick={handleStartGoogleAuth}
            className="btn w-100 py-2 d-flex align-items-center justify-content-between px-3 mb-4 border shadow-sm"
            style={{
              borderRadius: '24px',
              borderColor: '#0B63E5',
              backgroundColor: 'var(--bg-tertiary)',
              color: 'var(--text-primary)',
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
          /* Image 1: Normal Pill Button */
          <button
            type="button"
            onClick={handleStartGoogleAuth}
            className="btn w-100 py-2 d-flex align-items-center justify-content-center gap-2 mb-4 shadow-sm border transition-all"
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

        {/* Bottom Link to Register (Image 1) */}
        <div className="text-center pt-2 border-top" style={{ borderColor: 'var(--border-color)' }}>
          <span className="text-secondary small">Don't have an account? </span>
          <Link
            to="/register"
            className="text-decoration-none fw-bold small ms-1"
            style={{ color: '#0B63E5' }}
          >
            Register
          </Link>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(15, 23, 42, 0.65)', zIndex: 1060 }} tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '16px' }}>
              <div className="modal-header border-0 pb-0">
                <h5 className="modal-title fw-bold" style={{ color: '#0F172A' }}>Password Assistance</h5>
                <button type="button" className="btn-close" onClick={() => setShowForgotModal(false)} />
              </div>
              <div className="modal-body text-secondary small py-3">
                <p>
                  To test your account, you can use our pre-configured demo credentials or sign in with Google:
                </p>
                <div className="p-3 border text-secondary" style={{ borderRadius: '10px', backgroundColor: '#F8FAFC' }}>
                  <div><strong>Developer:</strong> <code>dev@interviewpocket.com</code> (Pass: <code>dev123</code>)</div>
                  <div className="mt-1"><strong>Admin:</strong> <code>admin@interviewpocket.com</code> (Pass: <code>admin123</code>)</div>
                </div>
              </div>
              <div className="modal-footer border-0 pt-0">
                <button
                  type="button"
                  className="btn btn-navy px-4"
                  style={{ borderRadius: '8px' }}
                  onClick={() => setShowForgotModal(false)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Image 4: Set Your Account Password Modal */}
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
