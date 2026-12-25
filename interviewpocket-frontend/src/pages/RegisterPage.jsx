import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { sendOtpApi, verifyOtpApi } from '../services/authService';
import GooglePasswordModal from '../components/common/GooglePasswordModal';
import GoogleSignInButton from '../components/common/GoogleSignInButton';
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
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

  // Two-step email verification state
  const [step, setStep] = useState('FORM'); // 'FORM' | 'OTP'
  const [otpCode, setOtpCode] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (resendCooldown <= 0) return undefined;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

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
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      setErrorMessage(err.response?.data?.message || err.message || 'Google Authentication failed.');
    } finally {
      setIsAuthenticatingGoogle(false);
      setGoogleLoading(false);
    }
  }, [loginWithGoogle, navigate]);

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
      const res = await sendOtpApi(email.trim().toLowerCase());
      setOtpCode('');
      setStep('OTP');
      setResendCooldown(res?.cooldownSeconds || 45);
      setSuccessMessage(res?.message || `Verification code sent to ${email.trim().toLowerCase()}. Please check your inbox.`);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Could not send verification code. Please check your email and try again.';
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyAndRegister = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    const cleanOtp = otpCode.trim();
    if (!/^[0-9]{6}$/.test(cleanOtp)) {
      setErrorMessage('Please enter the 6-digit verification code sent to your email.');
      return;
    }

    try {
      setLoading(true);
      const normalizedEmail = email.trim().toLowerCase();
      const otpResult = await verifyOtpApi({ email: normalizedEmail, otp: cleanOtp });

      await register({
        fullName: fullName.trim(),
        email: normalizedEmail,
        password,
        verificationToken: otpResult.verificationToken
      });

      setSuccessMessage('Email verified and account created! Redirecting to workspace...');
      setTimeout(() => {
        navigate('/dashboard', { replace: true });
      }, 600);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Verification failed. Please check your code.';
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0) return;
    setErrorMessage('');
    setSuccessMessage('');
    try {
      setLoading(true);
      const res = await sendOtpApi(email.trim().toLowerCase());
      setResendCooldown(res?.cooldownSeconds || 45);
      setSuccessMessage(res?.message || 'A new 6-digit verification code has been sent to your email.');
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Failed to resend verification code.');
    } finally {
      setLoading(false);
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
            {step === 'OTP' ? 'Verify Your Email' : 'Create Account'}
          </h2>
          <p className="text-muted small mb-0">
            {step === 'OTP'
              ? `Enter the 6-digit code sent to ${email.trim().toLowerCase()}`
              : 'Sign up with email verification to access notes, quizzes, and coding practice'}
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

        {step === 'OTP' ? (
          <form onSubmit={handleVerifyAndRegister} noValidate>
            <div className="mb-3">
              <label className="form-label small fw-semibold" style={{ color: 'var(--text-primary)' }}>
                6-Digit Verification Code *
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
                  <span>Verifying &amp; Creating Account...</span>
                </>
              ) : (
                <>
                  <span>Verify &amp; Create Account</span>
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
                  setStep('FORM');
                  setOtpCode('');
                  setErrorMessage('');
                  setSuccessMessage('');
                }}
              >
                <ArrowLeft size={14} /> Edit Email / Details
              </button>

              <button
                type="button"
                disabled={resendCooldown > 0 || loading}
                onClick={handleResendOtp}
                className="btn btn-link p-0 text-decoration-none small fw-semibold d-inline-flex align-items-center gap-1"
                style={{ color: resendCooldown > 0 ? 'var(--text-muted)' : '#0B63E5' }}
              >
                <RefreshCw size={13} />
                <span>{resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend Code'}</span>
              </button>
            </div>
          </form>
        ) : (
        <>

        {/* Continue with Google Button */}
        <div className="mb-3">
          <GoogleSignInButton
            onCredential={handleGoogleCredential}
            onError={setErrorMessage}
            loading={isAuthenticatingGoogle}
            mode="register"
          />
        </div>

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
                <span>Sending Verification Code...</span>
              </>
            ) : (
              <>
                <span>Send Verification Code</span>
                <ArrowRight size={17} />
              </>
            )}
          </button>
        </form>
        </>
        )}

        {/* Link to Login */}
        <div className="text-center pt-3 mt-3 border-top" style={{ borderColor: 'var(--border-color)' }}>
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
