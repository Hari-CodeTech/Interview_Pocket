import React, { useState } from 'react';

const GoogleIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24">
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

export default function GoogleAuthPopupPage() {
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customEmail, setCustomEmail] = useState('');
  const [customName, setCustomName] = useState('');

  const accounts = [
    {
      name: 'Hari',
      email: 'haripuvvala7924@gmail.com',
      avatarBg: '#0B63E5',
      initials: 'H',
      status: ''
    },
    {
      name: 'Hari Puvvala',
      email: 'haripuvvala12@gmail.com',
      avatarBg: '#673AB7',
      initials: 'H',
      status: 'Signed out'
    },
    {
      name: '22a21a05p9',
      email: '22a21a05p9@swarnandhra.ac.in',
      avatarBg: '#546E7A',
      initials: 'S',
      status: 'Signed out'
    }
  ];

  const handleSelectAccount = (acc) => {
    if (window.opener) {
      window.opener.postMessage(
        {
          type: 'GOOGLE_AUTH_SUCCESS',
          payload: {
            email: acc.email,
            name: acc.name,
            googleId: `google_${Date.now()}`
          }
        },
        window.location.origin
      );
      window.close();
    }
  };

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    if (!customEmail.trim() || !customEmail.includes('@')) return;
    const name = customName.trim() || customEmail.split('@')[0];
    handleSelectAccount({
      name,
      email: customEmail.trim().toLowerCase()
    });
  };

  return (
    <div
      style={{
        backgroundColor: '#1F1F1F',
        color: '#E8EAED',
        minHeight: '100vh',
        fontFamily: 'Google Sans, Roboto, Arial, sans-serif',
        padding: '36px 32px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        boxSizing: 'border-box'
      }}
    >
      <div>
        {/* Google Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '28px' }}>
          <GoogleIcon />
          <span style={{ fontSize: '15px', color: '#9AA0A6', fontWeight: 500 }}>
            Sign in with Google
          </span>
        </div>

        {/* Main Heading */}
        <h1 style={{ fontSize: '28px', fontWeight: 400, margin: '0 0 10px 0', letterSpacing: '-0.01em' }}>
          Choose an account
        </h1>
        <p style={{ fontSize: '15px', color: '#9AA0A6', margin: '0 0 24px 0' }}>
          to continue to <span style={{ color: '#8AB4F8', fontWeight: 500 }}>InterviewPocket</span>
        </p>

        {/* Accounts List */}
        {!showCustomInput ? (
          <div style={{ borderTop: '1px solid #3C4043', borderBottom: '1px solid #3C4043' }}>
            {accounts.map((acc) => (
              <div
                key={acc.email}
                onClick={() => handleSelectAccount(acc)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '14px 8px',
                  borderBottom: '1px solid #2C2C2C',
                  cursor: 'pointer',
                  transition: 'background-color 0.15s ease'
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#292A2D')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '50%',
                      backgroundColor: acc.avatarBg,
                      color: '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 600,
                      fontSize: '15px'
                    }}
                  >
                    {acc.initials}
                  </div>
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: 500, color: '#E8EAED' }}>
                      {acc.name}
                    </div>
                    <div style={{ fontSize: '12px', color: '#9AA0A6' }}>
                      {acc.email}
                    </div>
                  </div>
                </div>

                {acc.status && (
                  <span style={{ fontSize: '12px', color: '#9AA0A6' }}>
                    {acc.status}
                  </span>
                )}
              </div>
            ))}

            {/* Use Another Account */}
            <div
              onClick={() => setShowCustomInput(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                padding: '14px 8px',
                cursor: 'pointer',
                transition: 'background-color 0.15s ease'
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#292A2D')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  border: '1px solid #5F6368',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#9AA0A6',
                  fontSize: '18px'
                }}
              >
                👤
              </div>
              <span style={{ fontSize: '14px', color: '#E8EAED', fontWeight: 500 }}>
                Use another account
              </span>
            </div>
          </div>
        ) : (
          /* Custom Account Form */
          <form onSubmit={handleCustomSubmit} style={{ marginTop: '16px' }}>
            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '13px', color: '#9AA0A6', marginBottom: '6px' }}>
                Your Name
              </label>
              <input
                type="text"
                placeholder="e.g. Hari Puvvala"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  backgroundColor: '#292A2D',
                  border: '1px solid #5F6368',
                  borderRadius: '6px',
                  color: '#FFFFFF',
                  fontSize: '14px',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '13px', color: '#9AA0A6', marginBottom: '6px' }}>
                Google Email Address *
              </label>
              <input
                type="email"
                required
                placeholder="your.email@gmail.com"
                value={customEmail}
                onChange={(e) => setCustomEmail(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  backgroundColor: '#292A2D',
                  border: '1px solid #5F6368',
                  borderRadius: '6px',
                  color: '#FFFFFF',
                  fontSize: '14px',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setShowCustomInput(false)}
                style={{
                  padding: '8px 16px',
                  backgroundColor: 'transparent',
                  color: '#8AB4F8',
                  border: 'none',
                  fontSize: '14px',
                  cursor: 'pointer',
                  fontWeight: 500
                }}
              >
                Back
              </button>
              <button
                type="submit"
                style={{
                  padding: '8px 20px',
                  backgroundColor: '#8AB4F8',
                  color: '#202124',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '14px',
                  cursor: 'pointer',
                  fontWeight: 600
                }}
              >
                Continue
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Footer */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '12px',
          color: '#9AA0A6',
          borderTop: '1px solid #2C2C2C',
          paddingTop: '16px',
          marginTop: '32px'
        }}
      >
        <span>English (United States)</span>
        <div style={{ display: 'flex', gap: '16px' }}>
          <span>Help</span>
          <span>Privacy</span>
          <span>Terms</span>
        </div>
      </div>
    </div>
  );
}
