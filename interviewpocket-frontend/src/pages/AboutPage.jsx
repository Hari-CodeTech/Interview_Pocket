import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Layers, Database, Cpu, Shield, ArrowRight } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="container py-5" style={{ maxWidth: '860px' }}>
      {/* Header */}
      <div className="text-center mb-5">
        <span className="badge-gold mb-3 d-inline-block">
          ABOUT INTERVIEWPOCKET
        </span>
        <h1 className="fw-extrabold mb-3" style={{ color: 'var(--text-primary)', fontSize: 'clamp(2rem, 3.5vw, 2.6rem)', letterSpacing: '-0.02em' }}>
          Mastering Technical Interviews
        </h1>
        <p className="text-secondary lead mx-auto" style={{ maxWidth: '680px' }}>
          InterviewPocket provides a consolidated, reliable repository designed specifically for rapid revision, systematic conceptual depth, and executive interview readiness.
        </p>
      </div>

      {/* Main Philosophy Card */}
      <div
        className="p-4 p-md-5 mb-4 shadow-sm"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderRadius: '12px',
          border: '1px solid var(--border-color)',
          boxShadow: 'var(--shadow-subtle)'
        }}
      >
        <h3 className="fw-bold mb-3" style={{ color: 'var(--text-primary)' }}>Our Architecture & Purpose</h3>
        <p className="text-secondary mb-4" style={{ lineHeight: 1.7 }}>
          When preparing for software developer and full-stack interviews, candidates often jump across dozens of browser tabs, PDFs, scratch notes, and repositories. InterviewPocket provides a consolidated, reliable repository designed specifically for rapid revision and deep understanding.
        </p>

        <h4 className="fw-bold mb-3" style={{ color: 'var(--text-primary)' }}>Technology Stack</h4>
        <div className="row g-3">
          <div className="col-sm-6">
            <div
              className="p-3.5 border h-100"
              style={{
                backgroundColor: 'var(--bg-secondary)',
                borderColor: 'var(--border-color)',
                borderRadius: '12px'
              }}
            >
              <div className="fw-bold small mb-2 d-flex align-items-center gap-2" style={{ color: 'var(--color-primary)' }}>
                <Layers size={16} className="text-accent" /> Frontend Architecture
              </div>
              <ul className="list-unstyled small text-secondary mb-0 d-flex flex-column gap-1.5">
                <li>• React.js 18 (Single Page Application)</li>
                <li>• React Router DOM v6</li>
                <li>• Axios HTTP Client with JWT interceptors</li>
                <li>• Lucide React Icons & Custom Navy-Gold Theme</li>
              </ul>
            </div>
          </div>
          <div className="col-sm-6">
            <div
              className="p-3.5 border h-100"
              style={{
                backgroundColor: 'var(--bg-secondary)',
                borderColor: 'var(--border-color)',
                borderRadius: '12px'
              }}
            >
              <div className="fw-bold small mb-2 d-flex align-items-center gap-2" style={{ color: 'var(--color-primary)' }}>
                <Database size={16} className="text-accent" /> Backend & Database Architecture
              </div>
              <ul className="list-unstyled small text-secondary mb-0 d-flex flex-column gap-1.5">
                <li>• Java 21 & Spring Boot 3</li>
                <li>• Spring Security & BCrypt Password Hashing</li>
                <li>• Spring Data JPA & Hibernate ORM</li>
                <li>• MySQL 8.0 Enterprise Relational Store</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Box: Deep Navy with Royal Gold */}
      <div
        className="p-4 p-md-5 text-center text-white shadow-sm"
        style={{
          borderRadius: '12px',
          background: 'linear-gradient(135deg, #14213D 0%, #1D3557 100%)',
          border: '1px solid rgba(212, 160, 23, 0.3)',
          boxShadow: '0 8px 24px rgba(20, 33, 61, 0.14)'
        }}
      >
        <span className="badge-gold mb-2 d-inline-block">ELEVATE YOUR PREPARATION</span>
        <h3 className="fw-extrabold mb-2 text-white">Ready to Start Preparing?</h3>
        <p className="mb-4 small mx-auto" style={{ color: '#E2E8F0', maxWidth: '520px' }}>
          Create your developer account or sign in to access your dashboard, track curriculum completion, and practice questions.
        </p>
        <div className="d-flex justify-content-center gap-3">
          <Link to="/register" className="btn btn-gold px-4 py-2 fw-bold text-dark" style={{ borderRadius: '12px' }}>
            Create Account
          </Link>
          <Link to="/login" className="btn btn-outline-light px-4 py-2 fw-semibold" style={{ borderRadius: '12px' }}>
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
