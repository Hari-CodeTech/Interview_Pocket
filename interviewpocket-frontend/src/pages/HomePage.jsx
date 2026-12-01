import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  CheckCircle2,
  XCircle,
  Zap,
  ArrowRight,
  Lock,
  BookOpen,
  Code2,
  Database,
  Award,
  Layers,
  Sparkles,
  Clock,
  Check,
  Target,
  FileText,
  HelpCircle,
  BarChart2,
  Cpu,
  ShieldCheck,
  Flame,
  Layout,
  Server
} from 'lucide-react';
import { FaJava } from 'react-icons/fa';
import {
  SiMysql,
  SiSpringboot,
  SiReact,
  SiHtml5,
  SiJavascript,
  SiLeetcode
} from 'react-icons/si';

export default function HomePage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-vh-100" style={{ backgroundColor: 'var(--bg-main)' }}>
      {/* 1. HERO SECTION (Clean, Executive Style Approved by User) */}
      <section className="py-5 text-center container">
        <div className="row py-lg-4 justify-content-center">
          <div className="col-lg-10 col-md-11">
            {/* Prestige Pill Tag */}
            <div
              className="d-inline-flex align-items-center gap-2 px-3 py-1.5 rounded-pill mb-4 border shadow-sm"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-color)'
              }}
            >
              <span className="badge-gold d-inline-flex align-items-center gap-1.5">
                <Sparkles size={13} /> Technical Knowledge Bank
              </span>
              <span className="small text-secondary" style={{ fontSize: '0.84rem', fontWeight: 500 }}>
                152 Verified Topics • 608 Curated Q&As • Spring Boot & MySQL Active
              </span>
            </div>

            <h1
              className="display-4 fw-extrabold mb-3 tracking-tight"
              style={{
                color: 'var(--text-primary)',
                letterSpacing: '-0.03em',
                lineHeight: 1.18,
                fontSize: 'clamp(2.1rem, 4.5vw, 3.4rem)'
              }}
            >
              Your Technical Knowledge.<br />
              <span style={{ color: 'var(--color-primary)' }}>One Place. </span>
              <span style={{ color: 'var(--color-accent)' }}>Always Ready.</span>
            </h1>

            <p className="lead text-secondary mb-4 mx-auto" style={{ maxWidth: '720px', fontSize: '1.15rem', lineHeight: 1.65 }}>
              InterviewPocket is an executive technical interview preparation platform. Eliminate scattered bookmarks, endless browser tabs, and generic answers. Master deep runtime architecture, tricky traps, and verified questions to cut prep time by over 70%.
            </p>

            {/* Main Action Buttons */}
            <div className="d-flex justify-content-center gap-3 flex-wrap mb-4">
              {isAuthenticated ? (
                <Link
                  to="/dashboard"
                  className="btn btn-navy px-4 py-2.5 shadow-sm d-inline-flex align-items-center gap-2 fw-semibold"
                  style={{ fontSize: '1rem', borderRadius: '12px' }}
                >
                  <span>Go to My Dashboard</span>
                  <ArrowRight size={17} />
                </Link>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="btn btn-navy px-4 py-2.5 shadow-sm d-inline-flex align-items-center gap-2 fw-semibold"
                    style={{ fontSize: '1rem', borderRadius: '12px' }}
                  >
                    <span>Create Free Account</span>
                    <ArrowRight size={17} />
                  </Link>
                  <Link
                    to="/login"
                    className="btn btn-outline-secondary px-4 py-2.5 fw-semibold"
                    style={{ fontSize: '1rem', borderRadius: '12px', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
                  >
                    Sign In
                  </Link>
                </>
              )}
              <Link
                to="/subjects"
                className="btn btn-royal text-white px-4 py-2.5 shadow-sm d-inline-flex align-items-center gap-2 fw-semibold"
                style={{ fontSize: '1rem', borderRadius: '12px' }}
              >
                <span>Explore Subjects</span>
                <BookOpen size={17} />
              </Link>
            </div>

            {/* Quick Stats Pill Strip */}
            <div className="d-flex flex-wrap justify-content-center align-items-center gap-3 pt-3 text-secondary small">
              <span className="d-flex align-items-center gap-1.5 fw-medium">
                <CheckCircle2 size={16} color="#2E8B57" /> 18 Core Java Modules (130 Topics)
              </span>
              <span className="d-none d-md-inline text-muted">•</span>
              <span className="d-flex align-items-center gap-1.5 fw-medium">
                <CheckCircle2 size={16} color="#2E8B57" /> 4 Frontend Modules (22 Topics)
              </span>
              <span className="d-none d-md-inline text-muted">•</span>
              <span className="d-flex align-items-center gap-1.5 fw-medium">
                <CheckCircle2 size={16} color="#2E8B57" /> 3-Card Technical Mastery Workflow
              </span>
              <span className="d-none d-md-inline text-muted">•</span>
              <span className="d-flex align-items-center gap-1.5 fw-medium">
                <CheckCircle2 size={16} color="#2E8B57" /> 0% AI Hallucinations
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. HOW IT REDUCES PREPARATION TIME (Solving the Candidate's Biggest Problem) */}
      <section className="py-5 border-top" style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}>
        <div className="container py-3">
          <div className="text-center mb-5">
            <span className="badge-gold mb-2 d-inline-block">TIME-SAVING REVISION ARCHITECTURE</span>
            <h2 className="fw-extrabold tracking-tight" style={{ color: 'var(--text-primary)', fontSize: 'clamp(1.75rem, 3vw, 2.3rem)' }}>
              How InterviewPocket Cuts Prep Time by 70%
            </h2>
            <p className="text-secondary mx-auto" style={{ maxWidth: '640px', fontSize: '1rem' }}>
              Most candidates spend 80% of their prep time searching for reliable answers instead of retaining knowledge. Here is how InterviewPocket replaces chaotic study with surgical efficiency.
            </p>
          </div>

          <div className="row g-4 align-items-stretch">
            {/* The Old Way */}
            <div className="col-md-6">
              <div
                className="p-4 p-lg-5 h-100 shadow-sm border"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderColor: 'var(--border-color)',
                  borderRadius: '12px'
                }}
              >
                <div className="d-flex align-items-center gap-2 mb-3">
                  <span
                    className="p-2 rounded-circle text-danger d-inline-flex"
                    style={{ backgroundColor: 'rgba(220, 83, 83, 0.1)' }}
                  >
                    <XCircle size={22} />
                  </span>
                  <h4 className="fw-bold mb-0 text-danger" style={{ fontSize: '1.25rem' }}>
                    The Traditional Way (Chaotic & Slow)
                  </h4>
                </div>
                <p className="text-secondary small mb-4">
                  Hours wasted sorting through contradictory internet articles, outdated forum posts, and shallow definitions.
                </p>

                <div className="d-flex flex-column gap-3">
                  <div className="d-flex align-items-start gap-3">
                    <XCircle size={18} className="text-danger flex-shrink-0 mt-0.5" />
                    <div>
                      <strong className="d-block text-danger small">20+ Open Browser Tabs & Fragmented Notes</strong>
                      <span className="text-secondary small">Jumping between disconnected blogs, random GitHub repos, and YouTube playlists creates mental fatigue.</span>
                    </div>
                  </div>

                  <div className="d-flex align-items-start gap-3">
                    <XCircle size={18} className="text-danger flex-shrink-0 mt-0.5" />
                    <div>
                      <strong className="d-block text-danger small">Surface-Level Definitions That Fail in Interviews</strong>
                      <span className="text-secondary small">Memorizing generic 1-liners without understanding internal mechanics or JVM execution models leads to rejection.</span>
                    </div>
                  </div>

                  <div className="d-flex align-items-start gap-3">
                    <XCircle size={18} className="text-danger flex-shrink-0 mt-0.5" />
                    <div>
                      <strong className="d-block text-danger small">Blindsided by Tricky Edge Cases & Corner Traps</strong>
                      <span className="text-secondary small">Most guides skip tricky traps like string pool immutability, thread deadlocks, or CSS stacking contexts.</span>
                    </div>
                  </div>

                  <div className="d-flex align-items-start gap-3">
                    <XCircle size={18} className="text-danger flex-shrink-0 mt-0.5" />
                    <div>
                      <strong className="d-block text-danger small">Passive Reading With Zero Real Retention Testing</strong>
                      <span className="text-secondary small">Reading notes gives the illusion of learning without testing recall, leaving candidates unprepared under pressure.</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* The InterviewPocket Way */}
            <div className="col-md-6">
              <div
                className="p-4 p-lg-5 h-100 shadow-sm border"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderColor: 'rgba(212, 160, 23, 0.35)',
                  borderRadius: '12px'
                }}
              >
                <div className="d-flex align-items-center gap-2 mb-3">
                  <span
                    className="p-2 rounded-circle text-success d-inline-flex"
                    style={{ backgroundColor: 'rgba(46, 139, 87, 0.12)' }}
                  >
                    <CheckCircle2 size={22} color="#2E8B57" />
                  </span>
                  <h4 className="fw-bold mb-0" style={{ color: 'var(--color-primary)', fontSize: '1.25rem' }}>
                    The InterviewPocket Method (Fast & Job-Ready)
                  </h4>
                </div>
                <p className="text-secondary small mb-4">
                  A unified repository organized by modules, engineered to get you senior interview-ready in minutes per topic.
                </p>

                <div className="d-flex flex-column gap-3">
                  <div className="d-flex align-items-start gap-3">
                    <CheckCircle2 size={18} color="#2E8B57" className="flex-shrink-0 mt-0.5" />
                    <div>
                      <strong className="d-block small" style={{ color: 'var(--text-primary)' }}>One Single Authoritative Source of Truth</strong>
                      <span className="text-secondary small">All 152 topics organized into verified 13-point breakdowns: definition, real analogy, code, and execution pipeline.</span>
                    </div>
                  </div>

                  <div className="d-flex align-items-start gap-3">
                    <CheckCircle2 size={18} color="#2E8B57" className="flex-shrink-0 mt-0.5" />
                    <div>
                      <strong className="d-block small" style={{ color: 'var(--text-primary)' }}>60-Second Recruiter-Ready Answers</strong>
                      <span className="text-secondary small">Every topic includes an executive verbatim formula to immediately answer "Tell me how X works internally".</span>
                    </div>
                  </div>

                  <div className="d-flex align-items-start gap-3">
                    <CheckCircle2 size={18} color="#2E8B57" className="flex-shrink-0 mt-0.5" />
                    <div>
                      <strong className="d-block small" style={{ color: 'var(--text-primary)' }}>Section 11: Dedicated Tricky Traps & Corner Cases</strong>
                      <span className="text-secondary small">Anticipate exactly what senior interviewers use to filter candidates with explicit trap warnings.</span>
                    </div>
                  </div>

                  <div className="d-flex align-items-start gap-3">
                    <CheckCircle2 size={18} color="#2E8B57" className="flex-shrink-0 mt-0.5" />
                    <div>
                      <strong className="d-block small" style={{ color: 'var(--text-primary)' }}>Instant Dynamic Randomized Quizzes</strong>
                      <span className="text-secondary small">Active recall with 5 shuffled MCQs per topic, live timers, and detailed answer explanations to cement mastery.</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. WHAT SUBJECTS IT HAS (Complete Curriculum Roadmap) */}
      <section className="py-5" style={{ backgroundColor: 'var(--bg-main)' }}>
        <div className="container py-3">
          <div className="text-center mb-5">
            <span className="badge-gold mb-2 d-inline-block">CURRICULUM ROADMAP</span>
            <h2 className="fw-extrabold tracking-tight" style={{ color: 'var(--text-primary)', fontSize: 'clamp(1.75rem, 3vw, 2.3rem)' }}>
              Explore Structured Subject Modules
            </h2>
            <p className="text-secondary mx-auto" style={{ maxWidth: '640px', fontSize: '1rem' }}>
              Our curriculums are designed around real software engineering interview requirements. Dive straight into fully loaded subjects or track incoming modules.
            </p>
          </div>

          <div className="row g-4">
            {/* Subject 1: Core Java */}
            <div className="col-md-6 col-lg-4">
              <div
                className="p-4 h-100 shadow-sm border d-flex flex-column justify-content-between transition-all"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderColor: 'rgba(212, 160, 23, 0.35)',
                  borderRadius: '12px'
                }}
              >
                <div>
                  <div className="d-flex align-items-center justify-content-between mb-3">
                    <div
                      className="d-inline-flex align-items-center justify-content-center shadow-sm"
                      style={{
                        width: '54px',
                        height: '54px',
                        borderRadius: '12px',
                        backgroundColor: '#14213D',
                        border: '1px solid rgba(231, 111, 0, 0.4)'
                      }}
                    >
                      <FaJava size={32} color="#E76F00" />
                    </div>
                    <span className="badge-completed text-white">Active Curriculum</span>
                  </div>

                  <h4 className="fw-bold mb-1" style={{ color: 'var(--text-primary)', fontSize: '1.3rem' }}>
                    Core Java
                  </h4>
                  <div className="small fw-semibold text-accent mb-2">
                    18 Modules • 130 Topics • 520 Q&As
                  </div>
                </div>

                <Link
                  to="/subjects/core-java"
                  className="btn btn-navy w-100 py-2.5 fw-semibold d-inline-flex align-items-center justify-content-center gap-2 shadow-sm mt-3"
                  style={{ borderRadius: '12px' }}
                >
                  <span>Explore 18 Modules</span>
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>

            {/* Subject 2: Frontend Engineering */}
            <div className="col-md-6 col-lg-4">
              <div
                className="p-4 h-100 shadow-sm border d-flex flex-column justify-content-between transition-all"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderColor: 'rgba(212, 160, 23, 0.35)',
                  borderRadius: '12px'
                }}
              >
                <div>
                  <div className="d-flex align-items-center justify-content-between mb-3">
                    <div
                      className="d-inline-flex align-items-center justify-content-center gap-1 shadow-sm px-2"
                      style={{
                        height: '54px',
                        minWidth: '54px',
                        borderRadius: '12px',
                        backgroundColor: '#14213D',
                        border: '1px solid rgba(227, 79, 38, 0.4)'
                      }}
                    >
                      <SiHtml5 size={26} color="#E34F26" />
                      <SiJavascript size={22} color="#F7DF1E" />
                    </div>
                    <span className="badge-completed text-white">Active Curriculum</span>
                  </div>

                  <h4 className="fw-bold mb-1" style={{ color: 'var(--text-primary)', fontSize: '1.3rem' }}>
                    Frontend Engineering
                  </h4>
                  <div className="small fw-semibold text-accent mb-2">
                    4 Modules • 22 Topics • 88 Q&As
                  </div>
                </div>

                <Link
                  to="/subjects/frontend"
                  className="btn btn-navy w-100 py-2.5 fw-semibold d-inline-flex align-items-center justify-content-center gap-2 shadow-sm mt-3"
                  style={{ borderRadius: '12px' }}
                >
                  <span>Explore 4 Modules</span>
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>

            {/* Subject 3: React.js */}
            <div className="col-md-6 col-lg-4">
              <div
                className="p-4 h-100 shadow-sm border d-flex flex-column justify-content-between transition-all"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderColor: 'var(--border-color)',
                  borderRadius: '12px'
                }}
              >
                <div>
                  <div className="d-flex align-items-center justify-content-between mb-3">
                    <div
                      className="d-inline-flex align-items-center justify-content-center shadow-sm"
                      style={{
                        width: '54px',
                        height: '54px',
                        borderRadius: '12px',
                        backgroundColor: '#14213D',
                        border: '1px solid rgba(97, 218, 251, 0.4)'
                      }}
                    >
                      <SiReact size={32} color="#61DAFB" />
                    </div>
                    <span className="badge rounded-pill bg-light text-muted border small">In Development</span>
                  </div>

                  <h4 className="fw-bold mb-1" style={{ color: 'var(--text-primary)', fontSize: '1.3rem' }}>
                    React.js
                  </h4>
                  <div className="small fw-semibold text-secondary mb-2">
                    Modern Single Page Apps & Hooks
                  </div>
                </div>

                <button
                  type="button"
                  disabled
                  className="btn btn-outline-secondary w-100 py-2.5 fw-semibold small mt-3"
                  style={{ borderRadius: '12px' }}
                >
                  Curriculum Loading Soon
                </button>
              </div>
            </div>

            {/* Subject 4: Advanced Java & Enterprise */}
            <div className="col-md-6 col-lg-4">
              <div
                className="p-4 h-100 shadow-sm border d-flex flex-column justify-content-between transition-all"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderColor: 'var(--border-color)',
                  borderRadius: '12px'
                }}
              >
                <div>
                  <div className="d-flex align-items-center justify-content-between mb-3">
                    <div
                      className="d-inline-flex align-items-center justify-content-center shadow-sm"
                      style={{
                        width: '54px',
                        height: '54px',
                        borderRadius: '12px',
                        backgroundColor: '#14213D',
                        border: '1px solid rgba(109, 179, 63, 0.4)'
                      }}
                    >
                      <SiSpringboot size={32} color="#6DB33F" />
                    </div>
                    <span className="badge rounded-pill bg-light text-muted border small">In Development</span>
                  </div>

                  <h4 className="fw-bold mb-1" style={{ color: 'var(--text-primary)', fontSize: '1.3rem' }}>
                    Advanced Java & Spring
                  </h4>
                  <div className="small fw-semibold text-secondary mb-2">
                    Enterprise Backend & Microservices
                  </div>
                </div>

                <button
                  type="button"
                  disabled
                  className="btn btn-outline-secondary w-100 py-2.5 fw-semibold small mt-3"
                  style={{ borderRadius: '12px' }}
                >
                  Curriculum Loading Soon
                </button>
              </div>
            </div>

            {/* Subject 5: MySQL Database Engineering */}
            <div className="col-md-6 col-lg-4">
              <div
                className="p-4 h-100 shadow-sm border d-flex flex-column justify-content-between transition-all"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderColor: 'var(--border-color)',
                  borderRadius: '12px'
                }}
              >
                <div>
                  <div className="d-flex align-items-center justify-content-between mb-3">
                    <div
                      className="d-inline-flex align-items-center justify-content-center shadow-sm"
                      style={{
                        width: '54px',
                        height: '54px',
                        borderRadius: '12px',
                        backgroundColor: '#14213D',
                        border: '1px solid rgba(0, 117, 143, 0.4)'
                      }}
                    >
                      <SiMysql size={38} color="#00758F" />
                    </div>
                    <span className="badge rounded-pill bg-light text-muted border small">In Development</span>
                  </div>

                  <h4 className="fw-bold mb-1" style={{ color: 'var(--text-primary)', fontSize: '1.3rem' }}>
                    MySQL & Databases
                  </h4>
                  <div className="small fw-semibold text-secondary mb-2">
                    Relational Modeling & Optimization
                  </div>
                </div>

                <button
                  type="button"
                  disabled
                  className="btn btn-outline-secondary w-100 py-2.5 fw-semibold small mt-3"
                  style={{ borderRadius: '12px' }}
                >
                  Curriculum Loading Soon
                </button>
              </div>
            </div>

            {/* Subject 6: Data Structures & Problem Solving */}
            <div className="col-md-6 col-lg-4">
              <div
                className="p-4 h-100 shadow-sm border d-flex flex-column justify-content-between transition-all"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderColor: 'var(--border-color)',
                  borderRadius: '12px'
                }}
              >
                <div>
                  <div className="d-flex align-items-center justify-content-between mb-3">
                    <div
                      className="d-inline-flex align-items-center justify-content-center shadow-sm"
                      style={{
                        width: '54px',
                        height: '54px',
                        borderRadius: '12px',
                        backgroundColor: '#14213D',
                        border: '1px solid rgba(255, 161, 22, 0.4)'
                      }}
                    >
                      <SiLeetcode size={30} color="#FFA116" />
                    </div>
                    <span className="badge rounded-pill bg-light text-muted border small">In Development</span>
                  </div>

                  <h4 className="fw-bold mb-1" style={{ color: 'var(--text-primary)', fontSize: '1.3rem' }}>
                    Problem Solving & DSA
                  </h4>
                  <div className="small fw-semibold text-secondary mb-2">
                    Algorithmic Patterns & Traps
                  </div>
                </div>

                <button
                  type="button"
                  disabled
                  className="btn btn-outline-secondary w-100 py-2.5 fw-semibold small mt-3"
                  style={{ borderRadius: '12px' }}
                >
                  Curriculum Loading Soon
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. HOW TO USE IT (The 3-Card Technical Mastery Workflow) */}
      <section className="py-5 border-top" style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}>
        <div className="container py-3">
          <div className="text-center mb-5">
            <span className="badge-gold mb-2 d-inline-block">THE 3-CARD METHODOLOGY</span>
            <h2 className="fw-extrabold tracking-tight" style={{ color: 'var(--text-primary)', fontSize: 'clamp(1.75rem, 3vw, 2.3rem)' }}>
              How Students Master Every Topic
            </h2>
            <p className="text-secondary mx-auto" style={{ maxWidth: '640px', fontSize: '1rem' }}>
              Every topic in InterviewPocket is structured with exactly three interactive cards. Follow this 3-step cycle to guarantee retention and interview confidence.
            </p>
          </div>

          <div className="row g-4">
            {/* Step 1: Notes Card */}
            <div className="col-md-4">
              <div
                className="p-4 h-100 shadow-sm border position-relative"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderColor: 'var(--border-color)',
                  borderRadius: '12px'
                }}
              >
                <div
                  className="position-absolute top-0 end-0 m-3 fw-bold small px-2.5 py-1 rounded-pill"
                  style={{ backgroundColor: 'rgba(20, 33, 61, 0.08)', color: 'var(--color-primary)' }}
                >
                  CARD 01
                </div>

                <div
                  className="d-inline-flex p-3 mb-3 text-white shadow-sm"
                  style={{
                    backgroundColor: '#14213D',
                    borderRadius: '12px',
                    border: '1px solid rgba(212, 160, 23, 0.35)'
                  }}
                >
                  <FileText size={22} color="#D4A017" />
                </div>

                <h5 className="fw-bold mb-2" style={{ color: 'var(--text-primary)' }}>
                  13-Point Structured Notes
                </h5>
                <p className="text-secondary small mb-3" style={{ lineHeight: 1.6 }}>
                  Read exhaustive, structured technical notes. Rather than wall-of-text paragraphs, you get clean definitions, real-world analogies, internal execution pipelines, and clean code blocks.
                </p>

                <ul className="list-unstyled small text-secondary d-flex flex-column gap-2 mb-0">
                  <li className="d-flex align-items-center gap-2">
                    <CheckCircle2 size={16} color="#2E8B57" /> Simple meaning & real-world analogies
                  </li>
                  <li className="d-flex align-items-center gap-2">
                    <CheckCircle2 size={16} color="#2E8B57" /> Internal execution & JVM mechanics
                  </li>
                  <li className="d-flex align-items-center gap-2">
                    <CheckCircle2 size={16} color="#2E8B57" /> Section 12: 60-Sec Recruiter Summary
                  </li>
                </ul>
              </div>
            </div>

            {/* Step 2: Interview Questions Card */}
            <div className="col-md-4">
              <div
                className="p-4 h-100 shadow-sm border position-relative"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderColor: 'rgba(212, 160, 23, 0.35)',
                  borderRadius: '12px'
                }}
              >
                <div
                  className="position-absolute top-0 end-0 m-3 fw-bold small px-2.5 py-1 rounded-pill badge-gold"
                >
                  CARD 02
                </div>

                <div
                  className="d-inline-flex p-3 mb-3 text-white shadow-sm"
                  style={{
                    backgroundColor: '#1D3557',
                    borderRadius: '12px',
                    border: '1px solid rgba(212, 160, 23, 0.35)'
                  }}
                >
                  <HelpCircle size={22} color="#D4A017" />
                </div>

                <h5 className="fw-bold mb-2" style={{ color: 'var(--text-primary)' }}>
                  Curated Interview Q&As
                </h5>
                <p className="text-secondary small mb-3" style={{ lineHeight: 1.6 }}>
                  Drill curated questions filtered by difficulty: Beginner, Intermediate, Advanced, and Tricky Edge Cases. Includes instant reveal/hide answer modes and memory hooks.
                </p>

                <ul className="list-unstyled small text-secondary d-flex flex-column gap-2 mb-0">
                  <li className="d-flex align-items-center gap-2">
                    <CheckCircle2 size={16} color="#2E8B57" /> Filter by Beginner, Advanced & Tricky
                  </li>
                  <li className="d-flex align-items-center gap-2">
                    <CheckCircle2 size={16} color="#2E8B57" /> Senior-level "Say This in Interview" formula
                  </li>
                  <li className="d-flex align-items-center gap-2">
                    <CheckCircle2 size={16} color="#2E8B57" /> One-click "Mark as Practiced" tracking
                  </li>
                </ul>
              </div>
            </div>

            {/* Step 3: Quiz Card */}
            <div className="col-md-4">
              <div
                className="p-4 h-100 shadow-sm border position-relative"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderColor: 'var(--border-color)',
                  borderRadius: '12px'
                }}
              >
                <div
                  className="position-absolute top-0 end-0 m-3 fw-bold small px-2.5 py-1 rounded-pill"
                  style={{ backgroundColor: 'rgba(20, 33, 61, 0.08)', color: 'var(--color-primary)' }}
                >
                  CARD 03
                </div>

                <div
                  className="d-inline-flex p-3 mb-3 text-white shadow-sm"
                  style={{
                    backgroundColor: '#14213D',
                    borderRadius: '12px',
                    border: '1px solid rgba(212, 160, 23, 0.35)'
                  }}
                >
                  <Award size={22} color="#D4A017" />
                </div>

                <h5 className="fw-bold mb-2" style={{ color: 'var(--text-primary)' }}>
                  Randomized Practice Quiz
                </h5>
                <p className="text-secondary small mb-3" style={{ lineHeight: 1.6 }}>
                  Test true conceptual retention with dynamic, randomized MCQs. Every attempt shuffles question order and option distractors, complete with timers and instant answer verification.
                </p>

                <ul className="list-unstyled small text-secondary d-flex flex-column gap-2 mb-0">
                  <li className="d-flex align-items-center gap-2">
                    <CheckCircle2 size={16} color="#2E8B57" /> Shuffled options with zero identical retakes
                  </li>
                  <li className="d-flex align-items-center gap-2">
                    <CheckCircle2 size={16} color="#2E8B57" /> Instant answer feedback with full explanation
                  </li>
                  <li className="d-flex align-items-center gap-2">
                    <CheckCircle2 size={16} color="#2E8B57" /> Attempts history & mastery percentage
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. FEATURES & PLATFORM HIGHLIGHTS */}
      <section className="py-5" style={{ backgroundColor: 'var(--bg-main)' }}>
        <div className="container py-3">
          <div className="text-center mb-5">
            <span className="badge-gold mb-2 d-inline-block">CORE CAPABILITIES</span>
            <h2 className="fw-extrabold tracking-tight" style={{ color: 'var(--text-primary)', fontSize: 'clamp(1.75rem, 3vw, 2.3rem)' }}>
              Engineered for Rigorous Engineering Interviews
            </h2>
            <p className="text-secondary mx-auto" style={{ maxWidth: '640px', fontSize: '1rem' }}>
              Built with full-stack enterprise standards to provide a clean, distraction-free environment for serious interview candidates.
            </p>
          </div>

          <div className="row g-4">
            <div className="col-md-6 col-lg-3">
              <div
                className="p-4 h-100 shadow-sm border"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderColor: 'var(--border-color)',
                  borderRadius: '12px'
                }}
              >
                <div
                  className="p-2.5 rounded-3 d-inline-flex mb-3"
                  style={{ backgroundColor: 'rgba(20, 33, 61, 0.08)', color: 'var(--color-primary)' }}
                >
                  <ShieldCheck size={22} className="text-accent" />
                </div>
                <h6 className="fw-bold mb-2" style={{ color: 'var(--text-primary)' }}>Enterprise JWT Security</h6>
                <p className="text-secondary small mb-0" style={{ lineHeight: 1.5 }}>
                  Stateless token authentication backed by Spring Security, BCrypt password hashing, and MySQL database storage.
                </p>
              </div>
            </div>

            <div className="col-md-6 col-lg-3">
              <div
                className="p-4 h-100 shadow-sm border"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderColor: 'var(--border-color)',
                  borderRadius: '12px'
                }}
              >
                <div
                  className="p-2.5 rounded-3 d-inline-flex mb-3"
                  style={{ backgroundColor: 'rgba(29, 53, 87, 0.08)', color: 'var(--color-secondary)' }}
                >
                  <BarChart2 size={22} className="text-accent" />
                </div>
                <h6 className="fw-bold mb-2" style={{ color: 'var(--text-primary)' }}>Progress Tracking</h6>
                <p className="text-secondary small mb-0" style={{ lineHeight: 1.5 }}>
                  Real-time syllabus completion tracking. Keep tabs on completed notes, practiced questions, and passed quizzes.
                </p>
              </div>
            </div>

            <div className="col-md-6 col-lg-3">
              <div
                className="p-4 h-100 shadow-sm border"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderColor: 'var(--border-color)',
                  borderRadius: '12px'
                }}
              >
                <div
                  className="p-2.5 rounded-3 d-inline-flex mb-3"
                  style={{ backgroundColor: 'rgba(20, 33, 61, 0.08)', color: 'var(--color-primary)' }}
                >
                  <Flame size={22} className="text-accent" />
                </div>
                <h6 className="fw-bold mb-2" style={{ color: 'var(--text-primary)' }}>Zero AI Slop</h6>
                <p className="text-secondary small mb-0" style={{ lineHeight: 1.5 }}>
                  Every note, explanation, and question is grounded in authentic Java and web platform engineering standards.
                </p>
              </div>
            </div>

            <div className="col-md-6 col-lg-3">
              <div
                className="p-4 h-100 shadow-sm border"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderColor: 'var(--border-color)',
                  borderRadius: '12px'
                }}
              >
                <div
                  className="p-2.5 rounded-3 d-inline-flex mb-3"
                  style={{ backgroundColor: 'rgba(29, 53, 87, 0.08)', color: 'var(--color-secondary)' }}
                >
                  <Cpu size={22} className="text-accent" />
                </div>
                <h6 className="fw-bold mb-2" style={{ color: 'var(--text-primary)' }}>Executive Navy & Gold</h6>
                <p className="text-secondary small mb-0" style={{ lineHeight: 1.5 }}>
                  Distraction-free high-contrast typography, 12px ergonomic borders, and instant one-click Light/Dark mode toggling.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. CALL TO ACTION (CTA) */}
      <section className="py-5" style={{ backgroundColor: 'var(--bg-secondary)' }}>
        <div className="container py-4">
          <div
            className="p-4 p-md-5 text-center text-white shadow-lg"
            style={{
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #14213D 0%, #1D3557 100%)',
              border: '1px solid rgba(212, 160, 23, 0.35)',
              boxShadow: '0 12px 32px rgba(20, 33, 61, 0.2)'
            }}
          >
            <span className="badge-gold mb-3 d-inline-block">ELEVATE YOUR INTERVIEW READINESS</span>
            <h2 className="fw-extrabold mb-3 text-white" style={{ fontSize: 'clamp(1.8rem, 3.2vw, 2.6rem)' }}>
              Ready to Accelerate Your Technical Career?
            </h2>
            <p className="mb-4 small mx-auto" style={{ color: '#E2E8F0', maxWidth: '580px', fontSize: '1rem', lineHeight: 1.6 }}>
              Join software engineers and developers preparing for top-tier roles. Access the full 18-module Core Java syllabus, verified frontend topics, and interactive quiz sessions today.
            </p>
            <div className="d-flex justify-content-center gap-3 flex-wrap">
              <Link
                to="/register"
                className="btn btn-gold px-4 py-2.5 fw-bold text-dark shadow-sm"
                style={{ borderRadius: '12px', fontSize: '0.98rem' }}
              >
                Create Free Account
              </Link>
              <Link
                to="/login"
                className="btn btn-outline-light px-4 py-2.5 fw-semibold"
                style={{ borderRadius: '12px', fontSize: '0.98rem' }}
              >
                Sign In to Workspace
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
