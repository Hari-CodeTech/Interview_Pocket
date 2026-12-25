import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { resendLoginOtpApi } from '../services/authService';
import GooglePasswordModal from '../components/common/GooglePasswordModal';
import GoogleSignInButton from '../components/common/GoogleSignInButton';
import {
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  Lock,
  Mail,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
  ArrowLeft
} from 'lucide-react';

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
  const { login, completeTwoStepLogin, loginWithGoogle, isAuthenticated } = useAuth();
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

  // Two-Step Email Verification State
  const [twoStepChallenge, setTwoStepChallenge] = useState(null);
  const [otpCode, setOtpCode] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resendingOtp, setResendingOtp] = useState(false);

  useEffect(() => {
    if (resendCooldown <= 0) return undefined;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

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

  const handleGoogleCredential = useCallback(async (idToken) => {
    setErrorMessage('');
    setGoogleError('');
    try {
      setIsAuthenticatingGoogle(true);
      setGoogleLoading(true);
      const result = await loginWithGoogle({ idToken });
      if (result?.isNewUser) {
        setGoogleProfile({
          email: result.email,
          name: result.name,
          googleId: result.googleId,
          picture: result.picture,
          setupToken: result.setupToken
        });
        setShowGooglePasswordModal(true);
      } else {
        navigate(from, { replace: true });
      }
    } catch (err) {
      setErrorMessage(err.response?.data?.message || err.message || 'Google Authentication failed.');
    } finally {
      setIsAuthenticatingGoogle(false);
      setGoogleLoading(false);
    }
  }, [loginWithGoogle, from, navigate]);

  const handleCompleteGooglePassword = async (newPassword) => {
    if (!googleProfile?.setupToken) return;
    setGoogleError('');
    try {
      setGoogleLoading(true);
      await loginWithGoogle({
        setupToken: googleProfile.setupToken,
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
      const res = await login({
        email: email.trim(),
        password,
        rememberMe: true
      });
      if (res?.requiresTwoStep) {
        setTwoStepChallenge({
          email: res.email || email.trim().toLowerCase(),
          twoStepToken: res.twoStepToken
        });
        setOtpCode('');
        setResendCooldown(45);
        setInfoMessage(`A 6-digit verification code has been sent to ${res.email || email.trim()}.`);
        return;
      }
      navigate(from, { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid email or password. Please verify your credentials.';
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyTwoStepSubmit = async (e) => {
    e.preventDefault();
    if (!twoStepChallenge?.twoStepToken) return;
    setErrorMessage('');
    setInfoMessage('');

    const cleanOtp = otpCode.trim();
    if (!/^[0-9]{6}$/.test(cleanOtp)) {
      setErrorMessage('Please enter the 6-digit verification code sent to your email.');
      return;
    }

    try {
      setLoading(true);
      await completeTwoStepLogin({
        twoStepToken: twoStepChallenge.twoStepToken,
        otp: cleanOtp,
        rememberMe: true
      });
      navigate(from, { replace: true });
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Invalid verification code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendTwoStepOtp = async () => {
    if (!twoStepChallenge?.twoStepToken || resendCooldown > 0) return;
    setErrorMessage('');
    setInfoMessage('');
    try {
      setResendingOtp(true);
      const res = await resendLoginOtpApi(twoStepChallenge.twoStepToken);
      setResendCooldown(res?.cooldownSeconds || 45);
      setInfoMessage(res?.message || `New verification code sent to ${twoStepChallenge.email}.`);
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Failed to resend verification code.');
    } finally {
      setResendingOtp(false);
    }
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
        {/* Top Logo & Title */}
        <div className="text-center mb-4">
          <div className="d-flex justify-content-center">
            <AppLogo />
          </div>
          <h2 className="fw-bold mb-1" style={{ color: 'var(--text-primary)', fontSize: '1.65rem', letterSpacing: '-0.02em' }}>
            {twoStepChallenge ? 'Two-Step Verification' : 'Login'}
          </h2>
          <p className="text-muted small mb-0">
            {twoStepChallenge
              ? `Enter the 6-digit code sent to ${twoStepChallenge.email}`
              : 'Sign in to your account'}
          </p>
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

        {twoStepChallenge ? (
          <form onSubmit={handleVerifyTwoStepSubmit} noValidate>
            <div className="mb-3">
              <label className="form-label small fw-semibold" style={{ color: 'var(--text-primary)' }}>
                Verification Code (6 Digits) *
              </label>
              <div className="input-group">
                <span className="input-group-text" style={{ borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }}>
                  <ShieldCheck size={16} />
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  autoFocus
                  className="form-control fw-bold text-center"
                  placeholder="000000"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  required
                  style={{
                    borderColor: 'var(--border-color)',
                    color: 'var(--text-primary)',
                    letterSpacing: '0.35em',
                    fontSize: '1.15rem',
                    padding: '10px 14px'
                  }}
                />
              </div>
              <div className="small text-secondary mt-1" style={{ fontSize: '0.78rem' }}>
                Code expires in 10 minutes. Check Spam/Promotions if not in Inbox.
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || otpCode.length !== 6}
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
                  <span>Verifying Code...</span>
                </>
              ) : (
                <>
                  <span>Verify &amp; Sign In</span>
                  <ArrowRight size={17} />
                </>
              )}
            </button>

            <div className="d-flex align-items-center justify-content-between pt-2">
              <button
                type="button"
                className="btn btn-link p-0 text-decoration-none small fw-semibold d-inline-flex align-items-center gap-1"
                style={{ color: 'var(--text-secondary)' }}
                onClick={() => {
                  setTwoStepChallenge(null);
                  setOtpCode('');
                  setErrorMessage('');
                  setInfoMessage('');
                }}
              >
                <ArrowLeft size={14} /> Back to Password
              </button>

              <button
                type="button"
                disabled={resendCooldown > 0 || resendingOtp}
                onClick={handleResendTwoStepOtp}
                className="btn btn-link p-0 text-decoration-none small fw-semibold d-inline-flex align-items-center gap-1"
                style={{ color: resendCooldown > 0 ? 'var(--text-muted)' : '#0B63E5' }}
              >
                <RefreshCw size={13} />
                <span>{resendCooldown > 0 ? `Resend in ${resendCooldown}s` : resendingOtp ? 'Sending...' : 'Resend Code'}</span>
              </button>
            </div>
          </form>
        ) : (
        <>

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

        {/* Continue with Google Button */}
        <div className="mb-4">
          <GoogleSignInButton
            onCredential={handleGoogleCredential}
            onError={setErrorMessage}
            loading={isAuthenticatingGoogle}
            mode="signin"
          />
        </div>
        </>
        )}

        {/* Bottom Link to Register */}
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
            <div className="modal-content border shadow-lg" style={{ borderRadius: '16px', backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
              <div className="modal-header border-0 pb-0">
                <h5 className="modal-title fw-bold" style={{ color: 'var(--text-primary)' }}>Password Assistance</h5>
                <button type="button" className="btn-close" onClick={() => setShowForgotModal(false)} />
              </div>
              <div className="modal-body text-secondary small py-3">
                <p className="mb-0">
                  Use your registered email &amp; password (with two-step email verification) or sign in with Google if enabled. Contact your administrator if you need a manual password reset.
                </p>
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
