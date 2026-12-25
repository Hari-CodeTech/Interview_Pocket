import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ModuleBrandLogo from '../components/common/ModuleBrandLogo';
import {
  ArrowRight,
  BookOpen,
  Code2,
  CheckCircle2
} from 'lucide-react';

const ROTATE_INTERVAL_MS = 5000;
const TRANSITION_DURATION_MS = 500;
const HERO_HEADLINES = [
  'Structured Technical Interview Preparation',
  'ALL IN ONE Interview Guide',
  'AI Interview Platform',
  'Interview 2.0 - Astra to Become an Innovative'
];

const SUBJECT_TRACKS = [
  {
    key: 'core-java',
    name: 'Core Java',
    description: 'Java fundamentals and OOP.',
    to: '/subjects/core-java'
  },
  {
    key: 'advanced-java',
    name: 'Advanced Java',
    description: 'JDBC, Servlets, JSP, Hibernate and Spring.',
    to: '/subjects/advanced-java'
  },
  {
    key: 'html-css',
    name: 'HTML & CSS',
    description: 'Build responsive web pages.',
    to: '/subjects/frontend'
  },
  {
    key: 'javascript',
    name: 'JavaScript',
    description: 'Modern JavaScript and DOM concepts.',
    to: '/subjects/frontend'
  },
  {
    key: 'react',
    name: 'React',
    description: 'Components, Hooks and state management.',
    to: '/subjects/react'
  },
  {
    key: 'mysql',
    name: 'MySQL',
    description: 'SQL queries and database concepts.',
    to: '/subjects/mysql'
  },
  {
    key: 'mysql-query-box',
    name: 'MySQL Query Box',
    description: 'Write and validate SQL queries online.',
    to: '/subjects/mysql/query-box'
  },
  {
    key: 'problem-solving',
    name: 'Problem Solving',
    description: 'Practice DSA coding challenges.',
    to: '/problem-solving'
  },
  {
    key: 'mock-interview',
    name: 'Mock Interview',
    description: 'Simulated technical interview practice.',
    to: '/mock-interview'
  }
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Read Focused Notes',
    description: 'Review structured explanations and examples topic by topic without searching across dozens of tabs.',
    icon: BookOpen
  },
  {
    step: '02',
    title: 'Practice Questions & Code',
    description: 'Work through interview Q&As, execute live SQL queries, and solve coding problems in Java, Python, or JS.',
    icon: Code2
  },
  {
    step: '03',
    title: 'Test & Track Progress',
    description: 'Take topic quizzes and monitor completed topics, solved problems, and quiz accuracy on your dashboard.',
    icon: CheckCircle2
  }
];

export default function HomePage() {
  const { isAuthenticated } = useAuth();
  const [headlineIndex, setHeadlineIndex] = useState(0);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const heroHeadingRef = useRef(null);

  useEffect(() => {
    if (!heroHeadingRef.current) return undefined;

    let swapTimeoutId = null;
    const prefersReducedMotion = () =>
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const intervalId = window.setInterval(() => {
      if (!heroHeadingRef.current) return;

      if (prefersReducedMotion()) {
        setHeadlineIndex((prev) => (prev + 1) % HERO_HEADLINES.length);
        return;
      }

      setIsFadingOut(true);
      if (swapTimeoutId) {
        window.clearTimeout(swapTimeoutId);
      }
      swapTimeoutId = window.setTimeout(() => {
        setHeadlineIndex((prev) => (prev + 1) % HERO_HEADLINES.length);
        setIsFadingOut(false);
      }, TRANSITION_DURATION_MS);
    }, ROTATE_INTERVAL_MS);

    return () => {
      window.clearInterval(intervalId);
      if (swapTimeoutId) {
        window.clearTimeout(swapTimeoutId);
      }
    };
  }, []);

  return (
    <div style={{ backgroundColor: 'var(--bg-main)' }}>
      <style>{`
        .home-icon-box {
          background-color: #F0F2F5;
          color: #17233F;
        }
        [data-theme='dark'] .home-icon-box {
          background-color: rgba(255, 255, 255, 0.08);
          color: #E2E8F0;
        }
        .home-card-hover {
          transition: border-color 0.15s ease, box-shadow 0.15s ease;
        }
        .home-card-hover:hover {
          border-color: #14213D !important;
          box-shadow: 0 4px 12px rgba(15, 23, 42, 0.07) !important;
        }
        [data-theme='dark'] .home-card-hover:hover {
          border-color: #D4A017 !important;
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.35) !important;
        }
      `}</style>

      {/* 1. Hero Section */}
      <section className="py-5 border-bottom" style={{ borderColor: 'var(--border-color)' }}>
        <div className="container py-4 py-lg-5" style={{ maxWidth: '960px' }}>
          <div className="text-center">
            <h1
              ref={heroHeadingRef}
              className={`fw-bold mb-3 hero-rotating-headline${isFadingOut ? ' is-fading-out' : ''}`}
              style={{
                color: 'var(--text-primary)',
                fontSize: 'clamp(2rem, 4vw, 3rem)',
                letterSpacing: '-0.02em',
                lineHeight: 1.2
              }}
            >
              {HERO_HEADLINES[headlineIndex]}
            </h1>
            <p
              className="text-secondary mx-auto mb-4"
              style={{ maxWidth: '640px', fontSize: '1.08rem', lineHeight: 1.6 }}
            >
              Study clear topic notes, practice real interview questions, run SQL queries, and solve coding problems in one organized workspace.
            </p>

            <div className="d-flex justify-content-center gap-3 flex-wrap">
              {isAuthenticated ? (
                <>
                  <Link
                    to="/dashboard"
                    className="btn px-4 py-2.5 fw-semibold d-inline-flex align-items-center gap-2"
                    style={{ backgroundColor: '#14213D', color: '#FFFFFF', borderRadius: '8px' }}
                  >
                    <span>Go to Dashboard</span>
                    <ArrowRight size={17} />
                  </Link>
                  <Link
                    to="/subjects"
                    className="btn px-4 py-2.5 fw-semibold border"
                    style={{
                      backgroundColor: 'var(--bg-card)',
                      borderColor: 'var(--border-color)',
                      color: 'var(--text-primary)',
                      borderRadius: '8px'
                    }}
                  >
                    Browse Subjects
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="btn px-4 py-2.5 fw-semibold d-inline-flex align-items-center gap-2"
                    style={{ backgroundColor: '#14213D', color: '#FFFFFF', borderRadius: '8px' }}
                  >
                    <span>Get Started Free</span>
                    <ArrowRight size={17} />
                  </Link>
                  <Link
                    to="/login"
                    className="btn px-4 py-2.5 fw-semibold border"
                    style={{
                      backgroundColor: 'var(--bg-card)',
                      borderColor: 'var(--border-color)',
                      color: 'var(--text-primary)',
                      borderRadius: '8px'
                    }}
                  >
                    Sign In
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Subjects & Practice Modules */}
      <section className="py-5" style={{ backgroundColor: 'var(--bg-secondary)' }}>
        <div className="container py-2" style={{ maxWidth: '1140px' }}>
          <div className="d-flex flex-column flex-sm-row align-items-start align-items-sm-end justify-content-between gap-2 mb-4">
            <div>
              <h2 className="h4 fw-bold mb-1" style={{ color: 'var(--text-primary)' }}>
                What You Can Learn &amp; Practice
              </h2>
              <p className="small text-secondary mb-0">
                Choose a subject or practice workspace to begin.
              </p>
            </div>
            <Link
              to={isAuthenticated ? '/subjects' : '/login'}
              className="small fw-semibold text-decoration-none d-inline-flex align-items-center gap-1"
              style={{ color: 'var(--text-primary)' }}
            >
              <span>View all subjects</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="row g-3 g-lg-4">
            {SUBJECT_TRACKS.map((track) => (
              <div key={track.key} className="col-12 col-sm-6 col-lg-4">
                <Link
                  to={isAuthenticated ? track.to : '/login'}
                  className="text-decoration-none d-block h-100"
                >
                  <div
                    className="p-4 border h-100 d-flex align-items-start gap-3 home-card-hover"
                    style={{
                      backgroundColor: 'var(--bg-card)',
                      borderColor: 'var(--border-color)',
                      borderRadius: '12px',
                      boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)'
                    }}
                  >
                    <ModuleBrandLogo moduleKey={track.key} />
                    <div className="min-w-0">
                      <h3 className="h6 fw-bold mb-1" style={{ color: 'var(--text-primary)' }}>
                        {track.name}
                      </h3>
                      <p className="small text-secondary mb-0" style={{ lineHeight: 1.45 }}>
                        {track.description}
                      </p>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. How It Works */}
      <section className="py-5 border-top" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
        <div className="container py-2" style={{ maxWidth: '1140px' }}>
          <div className="mb-4">
            <h2 className="h4 fw-bold mb-1" style={{ color: 'var(--text-primary)' }}>
              How It Works
            </h2>
            <p className="small text-secondary mb-0">
              A straightforward routine for learning and interview revision.
            </p>
          </div>

          <div className="row g-3 g-lg-4">
            {WORKFLOW_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="col-12 col-md-4">
                  <div
                    className="p-4 border h-100"
                    style={{
                      backgroundColor: 'var(--bg-card)',
                      borderColor: 'var(--border-color)',
                      borderRadius: '12px'
                    }}
                  >
                    <div className="d-flex align-items-center justify-content-between mb-3">
                      <div
                        className="d-flex align-items-center justify-content-center home-icon-box"
                        style={{ width: '40px', height: '40px', borderRadius: '10px' }}
                      >
                        <Icon size={20} />
                      </div>
                      <span className="small fw-semibold text-secondary">{item.step}</span>
                    </div>
                    <h3 className="h6 fw-bold mb-2" style={{ color: 'var(--text-primary)' }}>
                      {item.title}
                    </h3>
                    <p className="small text-secondary mb-0" style={{ lineHeight: 1.55 }}>
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Simple Bottom Action */}
      <section className="py-5 border-top" style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}>
        <div className="container" style={{ maxWidth: '880px' }}>
          <div
            className="p-4 p-md-5 border text-center"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-color)',
              borderRadius: '12px'
            }}
          >
            <h2 className="h4 fw-bold mb-2" style={{ color: 'var(--text-primary)' }}>
              {isAuthenticated ? 'Continue Your Preparation' : 'Ready to Start Practicing?'}
            </h2>
            <p className="small text-secondary mx-auto mb-4" style={{ maxWidth: '500px', lineHeight: 1.55 }}>
              {isAuthenticated
                ? 'Open your dashboard to resume recent topics, solve today’s problem, or practice SQL queries.'
                : 'Create a free account to save topic progress, track solved coding problems, and review quiz accuracy.'}
            </p>
            <div className="d-flex justify-content-center gap-3 flex-wrap">
              {isAuthenticated ? (
                <Link
                  to="/dashboard"
                  className="btn px-4 py-2 fw-semibold d-inline-flex align-items-center gap-2"
                  style={{ backgroundColor: '#14213D', color: '#FFFFFF', borderRadius: '8px' }}
                >
                  <span>Open Dashboard</span>
                  <ArrowRight size={16} />
                </Link>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="btn px-4 py-2 fw-semibold d-inline-flex align-items-center gap-2"
                    style={{ backgroundColor: '#14213D', color: '#FFFFFF', borderRadius: '8px' }}
                  >
                    <span>Create Free Account</span>
                    <ArrowRight size={16} />
                  </Link>
                  <Link
                    to="/login"
                    className="btn px-4 py-2 fw-semibold border"
                    style={{
                      backgroundColor: 'transparent',
                      borderColor: 'var(--border-color)',
                      color: 'var(--text-primary)',
                      borderRadius: '8px'
                    }}
                  >
                    Sign In
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
