import React, { useState, useEffect } from 'react';
import {
  Key,
  Eye,
  EyeOff,
  ShieldCheck,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  X,
  Trash2,
  Sparkles
} from 'lucide-react';
import {
  getStoredGeminiKey,
  saveGeminiKey,
  removeGeminiKey,
  verifyGeminiKey
} from '../../services/geminiQuizService';

export default function ConnectGeminiModal({ isOpen, onClose, onKeyUpdated }) {
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [showGuide, setShowGuide] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [existingKey, setExistingKey] = useState('');

  useEffect(() => {
    if (isOpen) {
      const stored = getStoredGeminiKey();
      setExistingKey(stored);
      setApiKey(stored || '');
      setErrorMessage('');
      setSuccessMessage(stored ? 'Active Gemini API key is configured.' : '');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSaveAndVerify = async (e) => {
    if (e) e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!apiKey.trim()) {
      setErrorMessage('Please paste your Google Gemini API key.');
      return;
    }

    try {
      setLoading(true);
      // Verify key against Google Gemini REST endpoint
      const result = await verifyGeminiKey(apiKey);
      saveGeminiKey(apiKey);
      setExistingKey(apiKey.trim());
      setSuccessMessage(`Key verified and connected! Using Google Gemini (${result.model || 'Flash'}).`);

      if (onKeyUpdated) {
        onKeyUpdated(apiKey.trim());
      }

      setTimeout(() => {
        onClose();
      }, 1200);
    } catch (err) {
      setErrorMessage(err.message || 'Verification failed. Please verify your Google Gemini API key.');
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnect = () => {
    removeGeminiKey();
    setExistingKey('');
    setApiKey('');
    setSuccessMessage('');
    setErrorMessage('Gemini API key removed. Quizzes will now use the 10-15 verified backend questions.');
    if (onKeyUpdated) {
      onKeyUpdated('');
    }
  };

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center px-3"
      style={{
        backgroundColor: 'rgba(10, 15, 12, 0.75)',
        backdropFilter: 'blur(6px)',
        zIndex: 1080
      }}
    >
      <div
        className="w-100 shadow-2xl p-4 p-md-4 position-relative"
        style={{
          maxWidth: '520px',
          backgroundColor: '#111C15', // Dark green-tinted charcoal as in screenshot
          color: '#E2E8F0',
          borderRadius: '16px',
          border: '1px solid rgba(46, 139, 87, 0.35)',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.6)'
        }}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="btn position-absolute top-0 end-0 m-3 text-secondary p-1"
          style={{ background: 'transparent', border: 'none', color: '#94A3B8' }}
        >
          <X size={18} />
        </button>

        {/* Header (Matching User Screenshot) */}
        <div className="d-flex align-items-start gap-3 mb-3">
          <div
            className="d-flex align-items-center justify-content-center flex-shrink-0 rounded-circle"
            style={{
              width: '42px',
              height: '42px',
              backgroundColor: 'rgba(46, 139, 87, 0.2)',
              border: '1px solid rgba(46, 139, 87, 0.4)',
              color: '#34D399'
            }}
          >
            <Key size={20} />
          </div>
          <div>
            <h5 className="fw-bold mb-0 text-white" style={{ fontSize: '1.25rem', letterSpacing: '-0.01em' }}>
              Connect Google Gemini API Key
            </h5>
            <div className="small text-muted" style={{ fontSize: '0.78rem', color: '#94A3B8' }}>
              InterviewPocket runs 100% in your browser • Free • Direct from Google AI Studio
            </div>
          </div>
        </div>

        {/* Input Label & How to get a key toggle */}
        <div className="d-flex align-items-center justify-content-between mb-1.5">
          <label className="form-label small fw-semibold text-white mb-0" style={{ fontSize: '0.85rem' }}>
            Paste your API Key
          </label>
          <button
            type="button"
            className="btn btn-link p-0 text-decoration-none small d-flex align-items-center gap-1"
            style={{ color: '#94A3B8', fontSize: '0.78rem' }}
            onClick={() => setShowGuide(!showGuide)}
          >
            <HelpCircle size={14} />
            <span>How to get a key?</span>
            <span style={{ fontSize: '0.7rem' }}>{showGuide ? '▲' : '▼'}</span>
          </button>
        </div>

        {/* API Key Input Field */}
        <div className="position-relative mb-3">
          <input
            type={showKey ? 'text' : 'password'}
            className="form-control"
            placeholder="AIzaSy... or AQ..."
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            style={{
              backgroundColor: '#0A120D',
              border: '1px solid rgba(46, 139, 87, 0.4)',
              color: '#F8FAFC',
              borderRadius: '8px',
              padding: '11px 44px 11px 14px',
              fontFamily: 'monospace',
              fontSize: '0.9rem'
            }}
          />
          <button
            type="button"
            className="btn position-absolute top-50 end-0 translate-middle-y me-2 p-1 text-secondary"
            onClick={() => setShowKey(!showKey)}
            style={{ background: 'transparent', border: 'none', color: '#94A3B8' }}
          >
            {showKey ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        {/* Expandable Guide Box (Matching Screenshot) */}
        {showGuide && (
          <div
            className="p-3 mb-3"
            style={{
              backgroundColor: '#0D1711',
              border: '1px solid rgba(46, 139, 87, 0.25)',
              borderRadius: '10px'
            }}
          >
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="small fw-bold text-white d-flex align-items-center gap-1.5" style={{ fontSize: '0.82rem' }}>
                <span className="text-primary">ℹ️</span> How to get your free key (3 easy steps):
              </span>
              <span
                className="badge px-2 py-0.5 small"
                style={{
                  backgroundColor: 'rgba(46, 139, 87, 0.25)',
                  color: '#34D399',
                  border: '1px solid rgba(46, 139, 87, 0.4)',
                  fontSize: '0.72rem'
                }}
              >
                100% Free
              </span>
            </div>

            <ol className="small mb-2 ps-3 text-secondary" style={{ fontSize: '0.78rem', lineHeight: 1.6, color: '#CBD5E1' }}>
              <li>
                Open{' '}
                <a
                  href="https://aistudio.google.com/app/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="fw-semibold text-decoration-none"
                  style={{ color: '#34D399' }}
                >
                  Google AI Studio <ExternalLink size={11} className="d-inline" />
                </a>{' '}
                and sign in with your regular Google account.
              </li>
              <li>
                Click the blue <strong>"Create API key"</strong> button, then select <strong>"Create key in new project"</strong> (recommended to ensure full API permissions).
              </li>
              <li>
                Copy the generated key (starts with <code style={{ color: '#FBBF24' }}>AIzaSy...</code> or <code style={{ color: '#FBBF24' }}>AQ...</code>) and paste it into the box above.
              </li>
            </ol>

            <div className="d-flex align-items-center gap-3 pt-1 text-muted" style={{ fontSize: '0.75rem', color: '#94A3B8' }}>
              <span>💳 No credit card needed</span>
              <span>⚡ Instant activation</span>
            </div>
          </div>
        )}

        {/* Security Assurance Callout (Matching Screenshot) */}
        <div
          className="p-3 mb-3 d-flex align-items-center gap-2.5"
          style={{
            backgroundColor: 'rgba(16, 185, 129, 0.08)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            borderRadius: '10px'
          }}
        >
          <ShieldCheck size={20} className="flex-shrink-0" style={{ color: '#34D399' }} />
          <div className="small" style={{ fontSize: '0.78rem', color: '#D1FAE5', lineHeight: 1.45 }}>
            Your key is saved only in your browser's <code style={{ color: '#FBBF24', backgroundColor: 'rgba(0,0,0,0.3)', padding: '1px 4px', borderRadius: '4px' }}>localStorage</code>. It is sent directly to Google's official endpoint and never stored on any server.
          </div>
        </div>

        {/* Feedback Messages */}
        {errorMessage && (
          <div
            className="alert d-flex flex-column gap-2 mb-3 py-2.5 px-3 small text-start"
            style={{
              backgroundColor: 'rgba(220, 83, 83, 0.15)',
              color: '#F87171',
              border: '1px solid rgba(220, 83, 83, 0.4)',
              borderRadius: '8px'
            }}
          >
            <div className="d-flex align-items-start gap-2">
              <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
              <div style={{ lineHeight: 1.5 }}>{errorMessage}</div>
            </div>
            <div className="pt-1 border-top" style={{ borderColor: 'rgba(220, 83, 83, 0.3)' }}>
              <a
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="d-inline-flex align-items-center gap-1 fw-bold text-decoration-none small"
                style={{ color: '#FBBF24' }}
              >
                <span>Generate a clean key in Google AI Studio (Create key in new project)</span>
                <ExternalLink size={12} />
              </a>
            </div>
          </div>
        )}

        {successMessage && (
          <div
            className="alert d-flex align-items-center gap-2 mb-3 py-2 px-3 small text-start"
            style={{
              backgroundColor: 'rgba(46, 139, 87, 0.2)',
              color: '#34D399',
              border: '1px solid rgba(46, 139, 87, 0.5)',
              borderRadius: '8px'
            }}
          >
            <CheckCircle2 size={16} className="flex-shrink-0" />
            <div>{successMessage}</div>
          </div>
        )}

        {/* Save and Verify Button (Matching Screenshot) */}
        <button
          type="button"
          disabled={loading}
          onClick={handleSaveAndVerify}
          className="btn w-100 py-2.5 fw-bold d-flex align-items-center justify-content-center gap-2 mb-3 shadow-sm transition-all"
          style={{
            backgroundColor: apiKey.trim() ? '#2E8B57' : '#2D4A38',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: '10px',
            fontSize: '0.94rem',
            height: '46px',
            cursor: apiKey.trim() ? 'pointer' : 'default'
          }}
        >
          {loading ? (
            <>
              <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
              <span>Verifying with Google Gemini...</span>
            </>
          ) : (
            <span>Save and verify key</span>
          )}
        </button>

        {/* Disconnect button if key is saved */}
        {existingKey && (
          <div className="d-flex justify-content-center mb-3">
            <button
              type="button"
              onClick={handleDisconnect}
              className="btn btn-link text-danger p-0 text-decoration-none small d-flex align-items-center gap-1.5"
              style={{ fontSize: '0.78rem' }}
            >
              <Trash2 size={13} />
              <span>Disconnect Gemini API Key (Revert to Database Questions)</span>
            </button>
          </div>
        )}

        {/* Footer (Matching Screenshot) */}
        <div
          className="d-flex align-items-center justify-content-between pt-2 border-top"
          style={{ borderColor: 'rgba(46, 139, 87, 0.25)', fontSize: '0.8rem' }}
        >
          <span style={{ color: '#94A3B8' }}>Get your key from Google AI Studio:</span>
          <a
            href="https://aistudio.google.com/app/apikey"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-sm d-flex align-items-center gap-1 fw-semibold text-white px-3 py-1"
            style={{
              backgroundColor: '#1E2922',
              border: '1px solid rgba(46, 139, 87, 0.4)',
              borderRadius: '8px',
              fontSize: '0.78rem'
            }}
          >
            <span>Open Google AI Studio</span>
            <ExternalLink size={12} />
          </a>
        </div>
      </div>
    </div>
  );
}
