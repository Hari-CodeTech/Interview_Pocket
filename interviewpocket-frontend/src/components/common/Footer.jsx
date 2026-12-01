import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ShieldCheck, BookOpen, Sparkles } from 'lucide-react';

export default function Footer() {
  const { isAuthenticated } = useAuth();

  return (
    <footer
      className="mt-auto py-5 border-top"
      style={{
        backgroundColor: '#14213D',
        borderColor: 'rgba(212, 160, 23, 0.25)',
        color: '#94A3B8'
      }}
    >
      <div className="container py-2">
        <div className="row g-4 align-items-center">
          <div className="col-12 col-md-6">
            <div className="d-flex align-items-center gap-2 mb-2">
              <div
                className="d-flex align-items-center justify-content-center fw-bold"
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(212, 160, 23, 0.15)',
                  border: '1px solid rgba(212, 160, 23, 0.4)',
                  color: '#D4A017',
                  fontSize: '0.78rem'
                }}
              >
                IP
              </div>
              <span className="fw-bold fs-6 text-white tracking-tight">
                Interview<span style={{ color: '#D4A017' }}>Pocket</span>
              </span>
              <span
                className="badge rounded-pill"
                style={{
                  backgroundColor: 'rgba(212, 160, 23, 0.15)',
                  color: '#D4A017',
                  border: '1px solid rgba(212, 160, 23, 0.3)',
                  fontSize: '0.68rem',
                  fontWeight: 600
                }}
              >
                v1.0
              </span>
            </div>
            <p className="small mb-0" style={{ color: '#94A3B8', maxWidth: '420px' }}>
              Your Technical Knowledge. One Place. Always Ready. Engineered for rapid interview revision and conceptual mastery.
            </p>
          </div>

          <div className="col-12 col-md-6 text-md-end">
            <div className="d-flex align-items-center justify-content-md-end gap-3 small mb-2">
              <Link to="/" className="text-decoration-none" style={{ color: '#CBD5E1', transition: 'color 0.15s ease' }}>
                Home
              </Link>
              <Link to="/subjects" className="text-decoration-none" style={{ color: '#CBD5E1', transition: 'color 0.15s ease' }}>
                Subjects
              </Link>
              <Link to="/about" className="text-decoration-none" style={{ color: '#CBD5E1', transition: 'color 0.15s ease' }}>
                About
              </Link>
              {isAuthenticated ? (
                <Link to="/dashboard" className="text-decoration-none" style={{ color: '#D4A017', fontWeight: 600 }}>
                  Dashboard
                </Link>
              ) : (
                <>
                  <Link to="/login" className="text-decoration-none" style={{ color: '#CBD5E1' }}>
                    Sign In
                  </Link>
                  <Link to="/register" className="text-decoration-none" style={{ color: '#D4A017', fontWeight: 600 }}>
                    Register
                  </Link>
                </>
              )}
            </div>
            <small className="d-block" style={{ fontSize: '0.76rem', color: '#64748B' }}>
              © {new Date().getFullYear()} InterviewPocket. Built with React, Spring Boot & MySQL.
            </small>
          </div>
        </div>
      </div>
    </footer>
  );
}
