import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getSubjectsApi } from '../services/subjectService';
import { getInterviewAnalyticsApi } from '../services/mockInterviewService';
import {
  BookOpen,
  Award,
  CheckCircle2,
  Clock,
  TrendingUp,
  Zap,
  ArrowRight,
  Search,
  Code2,
  RotateCcw,
  Layers,
  Sparkles,
  Video
} from 'lucide-react';
import { FaJava, FaHtml5, FaReact, FaDatabase, FaBrain } from 'react-icons/fa';
import { SiSpringboot } from 'react-icons/si';

export default function DashboardPage() {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [memoryTrickIdx, setMemoryTrickIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [mockAnalytics, setMockAnalytics] = useState(null);

  // Compute actual completed topics from localStorage
  const completedCount = (() => {
    try {
      const saved = localStorage.getItem(`interviewpocket_completed_topics_${user?.id || 'guest'}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        return Array.isArray(parsed) ? parsed.length : 0;
      }
      return 0;
    } catch {
      return 0;
    }
  })();

  const TOTAL_CORE_JAVA_TOPICS = 130;
  const overallMasteryPct = Math.min(100, Math.round((completedCount / TOTAL_CORE_JAVA_TOPICS) * 100));

  const memoryTricks = [
    {
      topic: 'Core Java - OOP',
      title: 'Four Pillars of OOP: E-I-P-A',
      content: 'E - Encapsulation (Protect data with private fields & public accessors)\nI - Inheritance (Code reuse & hierarchical relationships)\nP - Polymorphism (Adaptability: Overloading & Overriding)\nA - Abstraction (Simplify complexity via Abstract Classes & Interfaces)'
    },
    {
      topic: 'JVM Architecture',
      title: 'JVM Execution Flow',
      content: 'Class Loader -> Bytecode Verifier -> JIT Compiler / Interpreter -> Garbage Collector.\nWrite Once, Run Anywhere (WORA) via universal .class bytecode.'
    },
    {
      topic: 'SQL Mastery',
      title: 'WHERE vs HAVING in SQL',
      content: 'WHERE filters individual ROWS before grouping.\nHAVING filters aggregated GROUPS after GROUP BY.'
    },
    {
      topic: 'Polymorphism',
      title: 'Method Overloading vs Overriding',
      content: 'Overloading: Same name, different parameters in SAME class (Compile-time).\nOverriding: Same name, identical signature in SUBCLASS (Runtime dynamic dispatch).'
    }
  ];

  const getSubjectMeta = (slug) => {
    switch (slug) {
      case 'core-java':
        return {
          icon: <FaJava size={26} />,
          color: '#14213D',
          badgeColor: '#D4A017',
          topicsText: '130 Topics • 18 Modules',
          progress: overallMasteryPct,
          isReady: true,
          badge: 'Active Curriculum',
          actionText: 'Explore 18 Modules'
        };
      case 'frontend':
        return {
          icon: <FaHtml5 size={26} />,
          color: '#14213D',
          badgeColor: '#D4A017',
          topicsText: '22 Topics • 4 Modules',
          progress: 10,
          isReady: true,
          badge: 'Active Curriculum',
          actionText: 'Explore 22 Topics'
        };
      case 'react':
        return {
          icon: <FaReact size={26} />,
          color: '#1D3557',
          badgeColor: '#64748B',
          topicsText: 'Curriculum in Prep',
          progress: 0,
          isReady: false,
          badge: 'Coming Soon',
          actionText: 'Coming Soon'
        };
      case 'advanced-java':
        return {
          icon: <SiSpringboot size={26} />,
          color: '#1D3557',
          badgeColor: '#64748B',
          topicsText: 'Curriculum in Prep',
          progress: 0,
          isReady: false,
          badge: 'Coming Soon',
          actionText: 'Coming Soon'
        };
      case 'mysql':
        return {
          icon: <FaDatabase size={26} />,
          color: '#1D3557',
          badgeColor: '#64748B',
          topicsText: 'Curriculum in Prep',
          progress: 0,
          isReady: false,
          badge: 'Coming Soon',
          actionText: 'Coming Soon'
        };
      case 'problem-solving':
        return {
          icon: <FaBrain size={26} />,
          color: '#1D3557',
          badgeColor: '#64748B',
          topicsText: 'Curriculum in Prep',
          progress: 0,
          isReady: false,
          badge: 'Coming Soon',
          actionText: 'Coming Soon'
        };
      default:
        return {
          icon: <Layers size={26} />,
          color: '#14213D',
          badgeColor: '#64748B',
          topicsText: 'In Development',
          progress: 0,
          isReady: false,
          badge: 'Coming Soon',
          actionText: 'Coming Soon'
        };
    }
  };

  useEffect(() => {
    let isMounted = true;
    const fetchSubjects = async () => {
      try {
        const [data, analyticsData] = await Promise.all([
          getSubjectsApi(),
          getInterviewAnalyticsApi().catch(() => null)
        ]);
        if (isMounted) {
          setSubjects(data);
          if (analyticsData) setMockAnalytics(analyticsData);
          setLoading(false);
        }
      } catch (err) {
        console.error('Failed to load subjects:', err);
        if (isMounted) setLoading(false);
      }
    };
    fetchSubjects();
    return () => { isMounted = false; };
  }, []);

  const filteredSubjects = subjects.filter((s) =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="container py-4 py-lg-5">
      {/* 1. Executive Welcome Banner (Deep Navy + Royal Gold) */}
      <div
        className="p-4 p-md-5 mb-4 position-relative overflow-hidden text-white"
        style={{
          backgroundColor: '#14213D',
          border: '1px solid rgba(212, 160, 23, 0.3)',
          borderRadius: '12px',
          boxShadow: 'var(--card-shadow)'
        }}
      >
        <div className="row align-items-center">
          <div className="col-lg-8">
            <div
              className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill mb-3"
              style={{
                backgroundColor: 'rgba(212, 160, 23, 0.15)',
                color: '#D4A017',
                border: '1px solid rgba(212, 160, 23, 0.4)',
                fontSize: '0.78rem',
                fontWeight: 700
              }}
            >
              <Zap size={13} /> TECHNICAL INTERVIEW ENGINE
            </div>
            <h1 className="fw-bold mb-2 tracking-tight text-white" style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.3rem)' }}>
              Welcome back, {user?.fullName || 'Engineer'}!
            </h1>
            <p className="mb-4" style={{ color: '#94A3B8', maxWidth: '580px', fontSize: '0.96rem', lineHeight: 1.6 }}>
              Your technical knowledge, runtime execution models, code examples, and curated interview questions are primed for revision.
            </p>

            <div className="d-flex flex-wrap gap-2.5">
              <Link
                to="/subjects/core-java"
                className="btn-gold px-3.5 py-2 shadow-sm"
                style={{ fontSize: '0.9rem' }}
              >
                <span>Continue Core Java (18 Modules)</span>
                <ArrowRight size={15} />
              </Link>
              <Link
                to="/subjects/frontend"
                className="btn-royal px-3.5 py-2 shadow-sm"
                style={{ fontSize: '0.9rem' }}
              >
                <span>Explore Frontend (22 Topics)</span>
                <BookOpen size={15} />
              </Link>
              <Link
                to="/mock-interview"
                className="btn btn-outline-light px-3.5 py-2 shadow-sm d-inline-flex align-items-center gap-2 fw-semibold"
                style={{ fontSize: '0.9rem', borderRadius: '12px' }}
              >
                <Video size={15} style={{ color: '#D4A017' }} />
                <span>Virtual Mock Interview</span>
              </Link>
            </div>
          </div>

          <div className="col-lg-4 mt-4 mt-lg-0 text-lg-end">
            <div
              className="p-3.5 border d-inline-block text-start w-100"
              style={{
                backgroundColor: '#1D3557',
                borderColor: 'rgba(212, 160, 23, 0.35)',
                borderRadius: '12px',
                maxWidth: '330px'
              }}
            >
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="small text-white fw-semibold" style={{ letterSpacing: '0.02em' }}>Core Java Mastery</span>
                <span className="badge-gold" style={{ fontSize: '0.72rem' }}>{overallMasteryPct}%</span>
              </div>
              <div className="progress-royal-track mb-2" style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}>
                <div
                  className="progress-royal-fill"
                  style={{
                    width: `${overallMasteryPct}%`,
                    background: 'linear-gradient(90deg, #D4A017 0%, #F1C40F 100%)'
                  }}
                ></div>
              </div>
              <div className="d-flex justify-content-between" style={{ fontSize: '0.75rem', color: '#94A3B8' }}>
                <span>{completedCount} of 130 Topics Completed</span>
                <span style={{ color: '#D4A017', fontWeight: 600 }}>18 Modules</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Key Metrics Row (Navy Blue + Royal Gold Grounding) */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <div
            className="p-3.5 border shadow-sm text-center"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-color)',
              borderRadius: '12px'
            }}
          >
            <div className="fs-3 fw-bold mb-1" style={{ color: '#14213D' }}>18</div>
            <div className="small fw-semibold" style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
              Core Java Modules
            </div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div
            className="p-3.5 border shadow-sm text-center"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-color)',
              borderRadius: '12px'
            }}
          >
            <div className="fs-3 fw-bold mb-1" style={{ color: '#2E8B57' }}>152</div>
            <div className="small fw-semibold" style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
              In-Depth Topics
            </div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div
            className="p-3.5 border shadow-sm text-center"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-color)',
              borderRadius: '12px'
            }}
          >
            <div className="fs-3 fw-bold mb-1" style={{ color: '#D4A017' }}>608</div>
            <div className="small fw-semibold" style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
              Curated Interview Q&As
            </div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div
            className="p-3.5 border shadow-sm text-center"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-color)',
              borderRadius: '12px'
            }}
          >
            <div className="fs-3 fw-bold mb-1" style={{ color: '#1D3557' }}>304</div>
            <div className="small fw-semibold" style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
              Verified Practice MCQs
            </div>
          </div>
        </div>
      </div>

      {/* 2b. Virtual Mock Interview Performance Strip */}
      <div
        className="p-4 border shadow-sm mb-4 d-flex flex-wrap align-items-center justify-content-between gap-3"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-color)',
          borderRadius: '12px'
        }}
      >
        <div className="d-flex align-items-center gap-3">
          <div
            className="d-flex align-items-center justify-content-center flex-shrink-0 shadow-sm"
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '12px',
              backgroundColor: '#14213D',
              color: '#D4A017',
              border: '1px solid rgba(212, 160, 23, 0.35)'
            }}
          >
            <Video size={22} />
          </div>
          <div>
            <h6 className="fw-bold mb-1" style={{ color: 'var(--text-primary)' }}>
              Virtual Mock Interview Analytics
            </h6>
            <div className="small text-secondary">
              {mockAnalytics && mockAnalytics.totalInterviews > 0
                ? `${mockAnalytics.completedInterviews} completed • Avg Overall: ${mockAnalytics.averageOverallScore}% (Technical: ${mockAnalytics.averageTechnicalScore}% | Communication: ${mockAnalytics.averageCommunicationScore}%)`
                : 'Practice face-to-face technical interviews with webcam, voice input, and detailed evaluations.'}
            </div>
          </div>
        </div>
        <Link
          to="/mock-interview"
          className="btn btn-navy px-3.5 py-2 fw-semibold d-inline-flex align-items-center gap-2 text-white"
          style={{ borderRadius: '12px', fontSize: '0.88rem' }}
        >
          <span>{mockAnalytics?.totalInterviews > 0 ? 'View History & Start New' : 'Launch Mock Interview'}</span>
          <ArrowRight size={15} style={{ color: '#D4A017' }} />
        </Link>
      </div>

      {/* 3. Quick Revision Flashcard & Featured Problem */}
      <div className="row g-4 mb-5">
        {/* Flashcard / Memory Trick */}
        <div className="col-lg-7">
          <div
            className="p-4 border shadow-sm h-100"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-color)',
              borderRadius: '12px'
            }}
          >
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div className="d-flex align-items-center gap-2">
                <div
                  className="rounded-2 p-1.5 d-flex align-items-center justify-content-center"
                  style={{ backgroundColor: 'rgba(212, 160, 23, 0.12)', color: '#D4A017' }}
                >
                  <RotateCcw size={16} />
                </div>
                <h5 className="fw-bold mb-0" style={{ color: 'var(--text-primary)' }}>
                  Quick Revision Flashcard
                </h5>
              </div>
              <button
                type="button"
                className="btn btn-sm btn-outline-navy py-1 px-2.5"
                style={{ fontSize: '0.78rem' }}
                onClick={() => setMemoryTrickIdx((prev) => (prev + 1) % memoryTricks.length)}
              >
                Next Trick ({memoryTrickIdx + 1}/{memoryTricks.length})
              </button>
            </div>

            <div className="callout-gold mb-0">
              <span className="badge-gold mb-2" style={{ fontSize: '0.7rem' }}>
                {memoryTricks[memoryTrickIdx].topic}
              </span>
              <h6 className="fw-bold mb-1.5" style={{ color: 'var(--text-primary)' }}>
                {memoryTricks[memoryTrickIdx].title}
              </h6>
              <p className="small mb-0" style={{ color: 'var(--text-secondary)', whiteSpace: 'pre-line', lineHeight: 1.6 }}>
                {memoryTricks[memoryTrickIdx].content}
              </p>
            </div>
          </div>
        </div>

        {/* Featured Interview Problem */}
        <div className="col-lg-5">
          <div
            className="p-4 border shadow-sm h-100 d-flex flex-column justify-content-between"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-color)',
              borderRadius: '12px'
            }}
          >
            <div>
              <div className="d-flex align-items-center gap-2 mb-3">
                <div
                  className="rounded-2 p-1.5 d-flex align-items-center justify-content-center"
                  style={{ backgroundColor: 'rgba(20, 33, 61, 0.08)', color: '#14213D' }}
                >
                  <Code2 size={16} />
                </div>
                <h5 className="fw-bold mb-0" style={{ color: 'var(--text-primary)' }}>
                  Featured Architectural Topic
                </h5>
              </div>

              <div className="p-3 border mb-3" style={{ backgroundColor: 'var(--bg-tertiary)', borderColor: 'var(--border-color)', borderRadius: '12px' }}>
                <div className="d-flex justify-content-between align-items-center mb-1.5">
                  <span className="badge-gold" style={{ fontSize: '0.68rem' }}>Senior Trap</span>
                  <span className="small text-muted" style={{ fontSize: '0.74rem' }}>Core Java / Collections</span>
                </div>
                <div className="fw-bold small mb-1" style={{ color: 'var(--text-primary)' }}>
                  Internal Working of HashMap: Buckets & Treeification
                </div>
                <p className="small mb-0" style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', lineHeight: 1.5 }}>
                  How HashMap achieves O(1) average lookup and switches to Red-Black Trees when collisions exceed 8.
                </p>
              </div>
            </div>

            <Link
              to="/subjects/core-java/topics/hashmap-internal-working-deepdive"
              className="btn-navy w-100 py-2 text-center"
              style={{ fontSize: '0.86rem' }}
            >
              <span>Explore HashMap Deep Dive</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>

      {/* 4. Subject Modules Section */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <div className="d-flex align-items-center gap-2 mb-1">
            <h3 className="fw-bold mb-0" style={{ color: 'var(--text-primary)' }}>
              Subject Curriculums
            </h3>
            <span className="badge-navy">Curated</span>
          </div>
          <p className="text-secondary small mb-0">Select any subject to explore structured notes and interview questions</p>
        </div>

        <div className="input-group" style={{ maxWidth: '300px' }}>
          <span className="input-group-text bg-transparent border-end-0 text-muted" style={{ borderColor: 'var(--border-color)' }}>
            <Search size={15} />
          </span>
          <input
            type="text"
            className="form-control border-start-0"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-color)',
              color: 'var(--text-primary)',
              borderRadius: '0 12px 12px 0',
              fontSize: '0.875rem'
            }}
            placeholder="Search subjects..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* 5. Subject Cards Grid */}
      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border" style={{ color: '#14213D' }} role="status">
            <span className="visually-hidden">Loading subjects...</span>
          </div>
        </div>
      ) : (
        <div className="row g-4">
          {filteredSubjects.map((sub) => {
            const meta = getSubjectMeta(sub.slug);
            return (
              <div key={sub.id} className="col-md-6 col-lg-4">
                <div
                  className="p-4 border shadow-sm h-100 d-flex flex-column justify-content-between transition-all"
                  style={{
                    backgroundColor: 'var(--bg-card)',
                    borderColor: 'var(--border-color)',
                    borderRadius: '12px'
                  }}
                >
                  <div>
                    {/* Header */}
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <div
                        className="d-flex align-items-center justify-content-center shadow-sm"
                        style={{
                          width: '48px',
                          height: '48px',
                          borderRadius: '12px',
                          backgroundColor: '#14213D',
                          color: '#D4A017',
                          border: '1px solid rgba(212, 160, 23, 0.3)'
                        }}
                      >
                        {meta.icon}
                      </div>
                      <span className={meta.isReady ? 'badge-gold' : 'badge-navy'}>
                        {meta.badge}
                      </span>
                    </div>

                    <h5 className="fw-bold mb-1.5" style={{ color: 'var(--text-primary)' }}>
                      {sub.name}
                    </h5>
                    <div className="small fw-semibold mb-2" style={{ color: 'var(--text-secondary)', fontSize: '0.78rem' }}>
                      {meta.topicsText}
                    </div>
                    <p className="text-secondary small mb-3" style={{ lineHeight: 1.6, minHeight: '44px' }}>
                      {sub.description}
                    </p>

                    {/* Progress Bar */}
                    <div className="mb-3">
                      <div className="d-flex justify-content-between text-muted mb-1" style={{ fontSize: '0.75rem' }}>
                        <span>Progress</span>
                        {meta.isReady && <span className="fw-bold" style={{ color: '#14213D' }}>{meta.progress}%</span>}
                      </div>
                      {meta.isReady ? (
                        <div className="progress-royal-track">
                          <div
                            className="progress-royal-fill"
                            style={{ width: `${meta.progress}%` }}
                          ></div>
                        </div>
                      ) : (
                        <div className="text-muted small" style={{ fontSize: '0.75rem', fontStyle: 'italic' }}>
                          Authoring in progress
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  {meta.isReady ? (
                    <Link
                      to={`/subjects/${sub.slug}`}
                      className="btn-navy w-100 py-2.5 mt-2 text-center"
                      style={{ fontSize: '0.88rem' }}
                    >
                      <span>{meta.actionText}</span>
                      <ArrowRight size={14} />
                    </Link>
                  ) : (
                    <button
                      disabled
                      className="btn btn-sm w-100 py-2.5 btn-outline-secondary d-flex align-items-center justify-content-center gap-2 mt-2 opacity-50"
                      style={{ cursor: 'not-allowed', borderRadius: '12px' }}
                    >
                      <span>Coming Soon</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
