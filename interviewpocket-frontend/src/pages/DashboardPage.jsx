import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getUserProgressApi } from '../services/subjectService';
import { getPsDashboardApi } from '../services/problemSolvingService';
import { getMysqlChallengesApi } from '../services/mysqlSandboxService';
import ModuleBrandLogo from '../components/common/ModuleBrandLogo';
import {
  LayoutDashboard,
  BookOpen,
  HelpCircle,
  Code2,
  Terminal,
  Video,
  Award,
  Bookmark,
  User,
  LogOut,
  Shield,
  ArrowRight,
  CheckCircle2,
  Target,
  Flame,
  Menu,
  X,
  RefreshCw,
  AlertCircle,
  Play,
  Mail,
  BadgeCheck
} from 'lucide-react';

function StatCard({ icon: Icon, label, value, helper }) {
  return (
    <div className="col-12 col-sm-6 col-xl-3">
      <div
        className="h-100 p-3 p-md-4 border"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-color)',
          borderRadius: '12px',
          boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)'
        }}
      >
        <div className="d-flex align-items-center justify-content-between mb-3">
          <span className="small fw-semibold text-secondary">{label}</span>
          <div
            className="d-flex align-items-center justify-content-center dash-icon-box"
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '8px'
            }}
          >
            <Icon size={17} />
          </div>
        </div>
        <div className="h4 fw-bold mb-1" style={{ color: 'var(--text-primary)' }}>
          {value}
        </div>
        <div className="small text-secondary" style={{ fontSize: '0.8rem' }}>
          {helper}
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const [activeView, setActiveView] = useState('overview');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [progress, setProgress] = useState(null);
  const [psStats, setPsStats] = useState(null);
  const [mysqlCount, setMysqlCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    setError('');
    try {
      const [progRes, psRes, mysqlRes] = await Promise.allSettled([
        getUserProgressApi(user.id),
        getPsDashboardApi(),
        getMysqlChallengesApi()
      ]);

      if (progRes.status === 'fulfilled' && progRes.value) {
        setProgress(progRes.value);
      }
      if (psRes.status === 'fulfilled' && psRes.value) {
        setPsStats(psRes.value);
      }
      if (mysqlRes.status === 'fulfilled' && Array.isArray(mysqlRes.value)) {
        setMysqlCount(mysqlRes.value.length);
      }

      if (progRes.status === 'rejected' && psRes.status === 'rejected') {
        setError('Unable to reach the server to load your learning progress.');
      }
    } catch (err) {
      setError('Something went wrong while loading your dashboard.');
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const recentTopics = Array.isArray(progress?.recentTopics) ? progress.recentTopics : [];
  const primaryRecent = recentTopics[0] || null;
  const continueLearningUrl = primaryRecent
    ? `/subjects/${primaryRecent.subjectSlug}/topics/${primaryRecent.topicSlug}`
    : '/subjects/core-java';
  const interviewPracticeUrl = primaryRecent
    ? `/subjects/${primaryRecent.subjectSlug}/topics/${primaryRecent.topicSlug}/questions`
    : '/subjects/core-java';
  const quizQuickUrl = primaryRecent
    ? `/subjects/${primaryRecent.subjectSlug}/topics/${primaryRecent.topicSlug}/quiz`
    : '/subjects/core-java/topics/what-is-java/quiz';

  const dailyChallenge = psStats?.dailyChallenge || null;
  const codingChallengeUrl = dailyChallenge?.slug
    ? `/problem-solving/problems/${dailyChallenge.slug}`
    : '/problem-solving';

  const subjectProgress = progress?.subjectProgress || {};
  const moduleProgress = progress?.moduleProgress || {};

  const getCombinedModuleStats = (slugs) => {
    let completed = 0;
    let total = 0;
    slugs.forEach((s) => {
      const m = moduleProgress[s];
      if (m) {
        completed += m.completedTopics || 0;
        total += m.totalTopics || 0;
      }
    });
    const pct = total > 0 ? Math.round((completed * 100) / total) : 0;
    return { completed, total, pct };
  };

  const getSubjectStat = (slug) => {
    const s = subjectProgress[slug];
    if (!s) return { completed: 0, total: 0, pct: 0 };
    return {
      completed: s.completedTopics || 0,
      total: s.totalTopics || 0,
      pct: s.percentage || 0
    };
  };

  const psSolved = psStats?.solvedProblems ?? 0;
  const psTotal = psStats?.totalProblems ?? 0;
  const psPct = psTotal > 0 ? Math.round((psSolved * 100) / psTotal) : 0;

  const learningModules = [
    {
      key: 'core-java',
      name: 'Core Java',
      description: 'Java fundamentals and OOP.',
      route: '/subjects/core-java',
      stats: getSubjectStat('core-java'),
      unit: 'topics'
    },
    {
      key: 'advanced-java',
      name: 'Advanced Java',
      description: 'JDBC, Servlets, JSP and Hibernate.',
      route: '/subjects/advanced-java',
      stats: getSubjectStat('advanced-java'),
      unit: 'topics'
    },
    {
      key: 'html-css',
      name: 'HTML & CSS',
      description: 'Build responsive web pages.',
      route: '/subjects/frontend',
      stats: getCombinedModuleStats(['html5-architecture-forms', 'css3-responsive-layouts']),
      unit: 'topics'
    },
    {
      key: 'javascript',
      name: 'JavaScript',
      description: 'Modern JavaScript and DOM concepts.',
      route: '/subjects/frontend',
      stats: getCombinedModuleStats(['core-javascript-async']),
      unit: 'topics'
    },
    {
      key: 'react',
      name: 'React',
      description: 'Components, Hooks and state management.',
      route: '/subjects/react',
      stats: getSubjectStat('react'),
      unit: 'topics'
    },
    {
      key: 'mysql',
      name: 'MySQL',
      description: 'SQL queries and database management.',
      route: '/subjects/mysql',
      stats: getSubjectStat('mysql'),
      unit: 'topics'
    },
    {
      key: 'problem-solving',
      name: 'Problem Solving',
      description: 'Practice DSA coding challenges.',
      route: '/problem-solving',
      stats: { completed: psSolved, total: psTotal, pct: psPct },
      unit: 'problems'
    }
  ];

  const sidebarItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      onClick: () => {
        setActiveView('overview');
        setMobileSidebarOpen(false);
      },
      isActive: activeView === 'overview'
    },
    { id: 'notes', label: 'Learning Notes', icon: BookOpen, to: '/subjects' },
    { id: 'questions', label: 'Interview Questions', icon: HelpCircle, to: interviewPracticeUrl },
    { id: 'problems', label: 'Problem Solving', icon: Code2, to: '/problem-solving' },
    { id: 'query-box', label: 'MySQL Query Box', icon: Terminal, to: '/subjects/mysql/query-box' },
    { id: 'mock', label: 'Mock Interview', icon: Video, to: '/mock-interview' },
    { id: 'quiz', label: 'Quiz', icon: Award, to: quizQuickUrl },
    { id: 'bookmarks', label: 'Bookmarks', icon: Bookmark, to: '/problem-solving/problems?status=BOOKMARKED' },
    {
      id: 'profile',
      label: 'Profile',
      icon: User,
      onClick: () => {
        setActiveView('profile');
        setMobileSidebarOpen(false);
      },
      isActive: activeView === 'profile'
    }
  ];

  if (isAdmin) {
    sidebarItems.push({
      id: 'admin',
      label: 'Admin Portal',
      icon: Shield,
      to: '/admin'
    });
  }

  const completedTopicsCount = progress?.completedTopicsCount ?? 0;
  const totalTopicsCount = progress?.totalTopicsCount ?? 0;
  const topicPct = Math.round(progress?.topicCompletionPercentage ?? 0);
  const practisedQuestionsCount = progress?.practisedQuestionsCount ?? 0;
  const understoodCount = progress?.understoodQuestionsCount ?? 0;
  const revisionCount = progress?.revisionQuestionsCount ?? 0;
  const quizAttemptsCount = progress?.quizAttemptsCount ?? 0;
  const quizAccuracy = Math.round(progress?.quizAccuracyPercentage ?? 0);

  const renderSidebarContent = () => (
    <div className="d-flex flex-column h-100 py-3 px-3">
      <div className="px-2 pb-2 mb-2 border-bottom" style={{ borderColor: 'var(--border-color)' }}>
        <div className="small fw-semibold text-uppercase text-secondary" style={{ letterSpacing: '0.06em', fontSize: '0.72rem' }}>
          Workspace
        </div>
      </div>

      <nav className="d-flex flex-column gap-1 flex-grow-1" aria-label="Dashboard sidebar navigation">
        {sidebarItems.map((item) => {
          const Icon = item.icon;
          const active = Boolean(item.isActive);
          const sharedStyle = {
            borderRadius: '8px',
            fontSize: '0.9rem',
            padding: '0.55rem 0.75rem',
            backgroundColor: active ? '#14213D' : 'transparent',
            color: active ? '#FFFFFF' : 'var(--text-primary)',
            border: 'none',
            transition: 'background-color 0.15s ease'
          };

          if (item.to) {
            return (
              <Link
                key={item.id}
                to={item.to}
                onClick={() => setMobileSidebarOpen(false)}
                className="d-flex align-items-center gap-2 text-decoration-none fw-medium sidebar-nav-link"
                style={sharedStyle}
              >
                <Icon size={17} style={{ flexShrink: 0, opacity: 0.9 }} />
                <span>{item.label}</span>
              </Link>
            );
          }

          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className="d-flex align-items-center gap-2 text-start fw-medium w-100 sidebar-nav-link"
              style={sharedStyle}
            >
              <Icon size={17} style={{ flexShrink: 0, color: active ? '#D4A017' : 'inherit' }} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="pt-3 mt-3 border-top" style={{ borderColor: 'var(--border-color)' }}>
        <button
          type="button"
          onClick={handleLogout}
          className="d-flex align-items-center gap-2 w-100 text-start fw-medium border-0 bg-transparent px-2 py-2 text-danger"
          style={{ fontSize: '0.9rem', borderRadius: '8px' }}
        >
          <LogOut size={17} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div style={{ backgroundColor: 'var(--bg-main)', minHeight: 'calc(100vh - 68px)' }}>
      <style>{`
        .sidebar-nav-link:hover {
          background-color: rgba(20, 33, 61, 0.06) !important;
        }
        [data-theme='dark'] .sidebar-nav-link:hover {
          background-color: rgba(255, 255, 255, 0.08) !important;
        }
        .dashboard-card-hover {
          transition: border-color 0.15s ease, box-shadow 0.15s ease;
        }
        .dashboard-card-hover:hover {
          border-color: #14213D !important;
          box-shadow: 0 4px 12px rgba(15, 23, 42, 0.07) !important;
        }
        [data-theme='dark'] .dashboard-card-hover:hover {
          border-color: #D4A017 !important;
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.35) !important;
        }
        .dash-icon-box {
          background-color: rgba(20, 33, 61, 0.08);
          color: #14213D;
        }
        .dash-progress-bar {
          background-color: #14213D;
        }
        [data-theme='dark'] .dash-icon-box {
          background-color: rgba(212, 160, 23, 0.14);
          color: #D4A017;
        }
        [data-theme='dark'] .dash-progress-bar {
          background-color: #D4A017;
        }
      `}</style>

      <div className="d-flex">
        {/* Desktop Fixed/Sticky Sidebar */}
        <aside
          className="d-none d-lg-block border-end flex-shrink-0"
          style={{
            width: '248px',
            backgroundColor: 'var(--bg-secondary)',
            borderColor: 'var(--border-color)',
            position: 'sticky',
            top: '68px',
            height: 'calc(100vh - 68px)',
            overflowY: 'auto'
          }}
        >
          {renderSidebarContent()}
        </aside>

        {/* Mobile Drawer Sidebar */}
        {mobileSidebarOpen && (
          <div
            className="d-lg-none position-fixed top-0 start-0 w-100 h-100"
            style={{ zIndex: 1045, backgroundColor: 'rgba(15, 23, 42, 0.45)' }}
            onClick={() => setMobileSidebarOpen(false)}
          >
            <div
              className="h-100 border-end shadow-lg d-flex flex-column"
              style={{
                width: '264px',
                backgroundColor: 'var(--bg-secondary)',
                borderColor: 'var(--border-color)'
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="d-flex align-items-center justify-content-between px-3 py-3 border-bottom" style={{ borderColor: 'var(--border-color)' }}>
                <span className="fw-bold" style={{ color: 'var(--text-primary)' }}>Menu</span>
                <button
                  type="button"
                  className="btn btn-sm border"
                  style={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
                  onClick={() => setMobileSidebarOpen(false)}
                  aria-label="Close navigation menu"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="flex-grow-1 overflow-auto">{renderSidebarContent()}</div>
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex-grow-1 min-w-0">
          <div className="container-fluid py-4 px-3 px-md-4 px-xl-5" style={{ maxWidth: '1200px' }}>
            {/* Mobile Menu Button */}
            <div className="d-flex d-lg-none align-items-center justify-content-between mb-3">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                className="btn btn-sm d-inline-flex align-items-center gap-2 border fw-medium"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderColor: 'var(--border-color)',
                  color: 'var(--text-primary)',
                  borderRadius: '8px'
                }}
              >
                <Menu size={16} />
                <span>Navigation</span>
              </button>
              {isAdmin && (
                <Link to="/admin" className="btn btn-sm fw-semibold" style={{ backgroundColor: '#14213D', color: '#FFFFFF', borderRadius: '8px' }}>
                  Admin Portal
                </Link>
              )}
            </div>

            {error && (
              <div
                className="alert d-flex align-items-center justify-content-between gap-2 mb-4 border"
                style={{ backgroundColor: 'rgba(220, 38, 38, 0.08)', borderColor: 'rgba(220, 38, 38, 0.25)', borderRadius: '10px', color: 'var(--text-primary)' }}
              >
                <div className="d-flex align-items-center gap-2 small fw-medium">
                  <AlertCircle size={16} className="text-danger flex-shrink-0" />
                  <span>{error}</span>
                </div>
                <button type="button" onClick={loadDashboard} className="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1">
                  <RefreshCw size={13} /> Retry
                </button>
              </div>
            )}

            {activeView === 'profile' ? (
              /* Clean Profile View */
              <div className="row justify-content-center">
                <div className="col-12 col-lg-8">
                  <div
                    className="p-4 p-md-5 border"
                    style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)', borderRadius: '12px' }}
                  >
                    <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4 pb-3 border-bottom" style={{ borderColor: 'var(--border-color)' }}>
                      <div className="d-flex align-items-center gap-3">
                        <div
                          className="d-flex align-items-center justify-content-center fw-bold"
                          style={{
                            width: '56px',
                            height: '56px',
                            borderRadius: '12px',
                            backgroundColor: '#14213D',
                            color: '#D4A017',
                            fontSize: '1.2rem'
                          }}
                        >
                          {(user?.fullName || 'U').slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <h2 className="h4 fw-bold mb-1" style={{ color: 'var(--text-primary)' }}>
                            {user?.fullName || 'Student'}
                          </h2>
                          <div className="d-flex flex-wrap align-items-center gap-2 small text-secondary">
                            <span className="d-inline-flex align-items-center gap-1">
                              <Mail size={14} /> {user?.email}
                            </span>
                            <span className="badge" style={{ backgroundColor: 'rgba(20, 33, 61, 0.1)', color: 'var(--text-primary)' }}>
                              <BadgeCheck size={12} className="me-1" />
                              {isAdmin ? 'Administrator' : 'Student'}
                            </span>
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveView('overview')}
                        className="btn btn-sm fw-semibold"
                        style={{ backgroundColor: '#14213D', color: '#FFFFFF', borderRadius: '8px' }}
                      >
                        Back to Dashboard
                      </button>
                    </div>

                    <div className="row g-3">
                      <div className="col-6 col-md-3">
                        <div className="p-3 border rounded-3" style={{ borderColor: 'var(--border-color)' }}>
                          <div className="small text-secondary mb-1">Topics Done</div>
                          <div className="h5 fw-bold mb-0" style={{ color: 'var(--text-primary)' }}>
                            {completedTopicsCount} / {totalTopicsCount}
                          </div>
                        </div>
                      </div>
                      <div className="col-6 col-md-3">
                        <div className="p-3 border rounded-3" style={{ borderColor: 'var(--border-color)' }}>
                          <div className="small text-secondary mb-1">Q&A Practised</div>
                          <div className="h5 fw-bold mb-0" style={{ color: 'var(--text-primary)' }}>
                            {practisedQuestionsCount}
                          </div>
                        </div>
                      </div>
                      <div className="col-6 col-md-3">
                        <div className="p-3 border rounded-3" style={{ borderColor: 'var(--border-color)' }}>
                          <div className="small text-secondary mb-1">Coding Solved</div>
                          <div className="h5 fw-bold mb-0" style={{ color: 'var(--text-primary)' }}>
                            {psSolved} / {psTotal}
                          </div>
                        </div>
                      </div>
                      <div className="col-6 col-md-3">
                        <div className="p-3 border rounded-3" style={{ borderColor: 'var(--border-color)' }}>
                          <div className="small text-secondary mb-1">Quiz Accuracy</div>
                          <div className="h5 fw-bold mb-0" style={{ color: 'var(--text-primary)' }}>
                            {quizAccuracy}%
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <>
                {/* B. Welcome Section */}
                <section
                  className="p-4 p-md-4 mb-4 border"
                  style={{
                    backgroundColor: 'var(--bg-card)',
                    borderColor: 'var(--border-color)',
                    borderRadius: '12px',
                    boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)'
                  }}
                >
                  <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3">
                    <div>
                      <div className="d-flex align-items-center gap-2 mb-1">
                        <h1 className="h3 fw-bold mb-0" style={{ color: 'var(--text-primary)' }}>
                          Welcome back, {user?.fullName || 'Student'}
                        </h1>
                        {isAdmin && (
                          <span
                            className="badge fw-semibold"
                            style={{ backgroundColor: 'rgba(20, 33, 61, 0.1)', color: 'var(--text-primary)', fontSize: '0.72rem' }}
                          >
                            Admin
                          </span>
                        )}
                      </div>
                      <p className="text-secondary mb-0">
                        Continue your preparation and achieve your career goals.
                      </p>
                    </div>

                    <Link
                      to={continueLearningUrl}
                      className="btn fw-semibold d-inline-flex align-items-center gap-2 px-4 py-2 flex-shrink-0"
                      style={{
                        backgroundColor: '#14213D',
                        color: '#FFFFFF',
                        borderRadius: '8px'
                      }}
                    >
                      <span>Continue Learning</span>
                      <ArrowRight size={16} />
                    </Link>
                  </div>
                </section>

                {/* C. Progress Overview */}
                <section className="mb-4" aria-label="Progress Overview">
                  {loading ? (
                    <div className="row g-3">
                      {[1, 2, 3, 4].map((n) => (
                        <div key={n} className="col-12 col-sm-6 col-xl-3">
                          <div
                            className="p-4 border placeholder-glow"
                            style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)', borderRadius: '12px', height: '130px' }}
                          >
                            <span className="placeholder col-7 mb-3 rounded"></span>
                            <span className="placeholder col-5 d-block rounded" style={{ height: '24px' }}></span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="row g-3">
                      <StatCard
                        icon={CheckCircle2}
                        label="Topics Completed"
                        value={`${completedTopicsCount} / ${totalTopicsCount}`}
                        helper={`${topicPct}% of curriculum completed`}
                      />
                      <StatCard
                        icon={HelpCircle}
                        label="Interview Questions Practised"
                        value={practisedQuestionsCount}
                        helper={`${understoodCount} understood · ${revisionCount} for revision`}
                      />
                      <StatCard
                        icon={Code2}
                        label="Coding Problems Solved"
                        value={`${psSolved} / ${psTotal}`}
                        helper={
                          <span className="d-inline-flex align-items-center gap-1">
                            <Flame size={13} /> {psStats?.currentStreak ?? 0} day current streak
                          </span>
                        }
                      />
                      <StatCard
                        icon={Target}
                        label="Quiz Accuracy"
                        value={`${quizAccuracy}%`}
                        helper={`${quizAttemptsCount} completed quiz ${quizAttemptsCount === 1 ? 'attempt' : 'attempts'}`}
                      />
                    </div>
                  )}
                </section>

                {/* D. Continue Learning */}
                <section className="mb-4" aria-label="Continue Learning">
                  <div className="d-flex align-items-center justify-content-between mb-3">
                    <h2 className="h5 fw-bold mb-0" style={{ color: 'var(--text-primary)' }}>
                      Continue Learning
                    </h2>
                    <Link to="/subjects" className="small fw-semibold text-decoration-none" style={{ color: 'var(--text-secondary)' }}>
                      Browse all subjects
                    </Link>
                  </div>

                  {!loading && recentTopics.length === 0 ? (
                    <div
                      className="p-4 border d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between gap-3"
                      style={{
                        backgroundColor: 'var(--bg-card)',
                        borderColor: 'var(--border-color)',
                        borderRadius: '12px'
                      }}
                    >
                      <div>
                        <div className="fw-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
                          No recent topics yet
                        </div>
                        <p className="small text-secondary mb-0">
                          Open any topic from Core Java, Advanced Java, React, or MySQL to resume right where you left off.
                        </p>
                      </div>
                      <Link
                        to="/subjects/core-java"
                        className="btn btn-sm fw-semibold flex-shrink-0"
                        style={{ backgroundColor: '#14213D', color: '#FFFFFF', borderRadius: '8px' }}
                      >
                        Start First Topic
                      </Link>
                    </div>
                  ) : (
                    <div className="row g-3">
                      {recentTopics.slice(0, 4).map((item) => (
                        <div key={item.topicId} className="col-12 col-md-6">
                          <div
                            className="p-3 p-md-4 border h-100 d-flex flex-column justify-content-between dashboard-card-hover"
                            style={{
                              backgroundColor: 'var(--bg-card)',
                              borderColor: 'var(--border-color)',
                              borderRadius: '12px'
                            }}
                          >
                            <div>
                              <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
                                <span
                                  className="badge fw-semibold"
                                  style={{
                                    backgroundColor: 'rgba(20, 33, 61, 0.08)',
                                    color: 'var(--text-primary)',
                                    fontSize: '0.74rem'
                                  }}
                                >
                                  {item.subjectName}
                                </span>
                                <span className="small fw-semibold text-secondary">
                                  {item.progressPercentage ?? 0}%
                                </span>
                              </div>
                              <h3 className="h6 fw-bold mb-3" style={{ color: 'var(--text-primary)' }}>
                                {item.topicTitle}
                              </h3>
                            </div>

                            <div>
                              <div className="progress mb-3" style={{ height: '6px', backgroundColor: 'rgba(148, 163, 184, 0.2)', borderRadius: '999px' }}>
                                <div
                                  className="progress-bar dash-progress-bar"
                                  style={{
                                    width: `${item.progressPercentage ?? 0}%`,
                                    borderRadius: '999px'
                                  }}
                                />
                              </div>
                              <Link
                                to={`/subjects/${item.subjectSlug}/topics/${item.topicSlug}`}
                                className="btn btn-sm fw-semibold d-inline-flex align-items-center gap-1"
                                style={{
                                  backgroundColor: '#14213D',
                                  color: '#FFFFFF',
                                  borderRadius: '8px'
                                }}
                              >
                                <span>Continue</span>
                                <ArrowRight size={14} />
                              </Link>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* E. Today's Practice */}
                <section className="mb-4" aria-label="Today's Practice">
                  <h2 className="h5 fw-bold mb-3" style={{ color: 'var(--text-primary)' }}>
                    Today&apos;s Practice
                  </h2>
                  <div className="row g-3">
                    <div className="col-12 col-md-4">
                      <div
                        className="p-4 border h-100 d-flex flex-column justify-content-between dashboard-card-hover"
                        style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)', borderRadius: '12px' }}
                      >
                        <div>
                          <div className="d-flex align-items-center gap-2 mb-2">
                            <Code2 size={18} style={{ color: 'var(--color-primary, #14213D)' }} />
                            <span className="small fw-semibold text-secondary">Coding Challenge</span>
                          </div>
                          <h3 className="h6 fw-bold mb-1" style={{ color: 'var(--text-primary)' }}>
                            {dailyChallenge?.title || 'Daily Coding Challenge'}
                          </h3>
                          <p className="small text-secondary mb-3">
                            {dailyChallenge
                              ? `${dailyChallenge.difficulty} · ${dailyChallenge.categoryName}`
                              : 'Solve today’s featured algorithm problem in our online editor.'}
                          </p>
                        </div>
                        <Link
                          to={codingChallengeUrl}
                          className="btn btn-sm fw-semibold d-inline-flex align-items-center justify-content-center gap-2"
                          style={{ backgroundColor: '#14213D', color: '#FFFFFF', borderRadius: '8px' }}
                        >
                          <Play size={14} />
                          <span>Start Problem</span>
                        </Link>
                      </div>
                    </div>

                    <div className="col-12 col-md-4">
                      <div
                        className="p-4 border h-100 d-flex flex-column justify-content-between dashboard-card-hover"
                        style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)', borderRadius: '12px' }}
                      >
                        <div>
                          <div className="d-flex align-items-center gap-2 mb-2">
                            <HelpCircle size={18} style={{ color: 'var(--color-primary, #14213D)' }} />
                            <span className="small fw-semibold text-secondary">Interview Practice</span>
                          </div>
                          <h3 className="h6 fw-bold mb-1" style={{ color: 'var(--text-primary)' }}>
                            Topic Interview Q&amp;A
                          </h3>
                          <p className="small text-secondary mb-3">
                            Review structured answers and mark questions you need to revise.
                          </p>
                        </div>
                        <Link
                          to={interviewPracticeUrl}
                          className="btn btn-sm fw-semibold d-inline-flex align-items-center justify-content-center gap-2 border"
                          style={{
                            backgroundColor: 'transparent',
                            borderColor: '#14213D',
                            color: 'var(--text-primary)',
                            borderRadius: '8px'
                          }}
                        >
                          <span>Practise Questions</span>
                          <ArrowRight size={14} />
                        </Link>
                      </div>
                    </div>

                    <div className="col-12 col-md-4">
                      <div
                        className="p-4 border h-100 d-flex flex-column justify-content-between dashboard-card-hover"
                        style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)', borderRadius: '12px' }}
                      >
                        <div>
                          <div className="d-flex align-items-center gap-2 mb-2">
                            <Terminal size={18} style={{ color: 'var(--color-primary, #14213D)' }} />
                            <span className="small fw-semibold text-secondary">SQL Challenge</span>
                          </div>
                          <h3 className="h6 fw-bold mb-1" style={{ color: 'var(--text-primary)' }}>
                            MySQL Query Sandbox
                          </h3>
                          <p className="small text-secondary mb-3">
                            {mysqlCount > 0
                              ? `${mysqlCount} interview SQL queries with live schema & instant check.`
                              : 'Write, execute, and verify real SQL queries against test tables.'}
                          </p>
                        </div>
                        <Link
                          to="/subjects/mysql/query-box"
                          className="btn btn-sm fw-semibold d-inline-flex align-items-center justify-content-center gap-2 border"
                          style={{
                            backgroundColor: 'transparent',
                            borderColor: '#14213D',
                            color: 'var(--text-primary)',
                            borderRadius: '8px'
                          }}
                        >
                          <span>Open Query Box</span>
                          <ArrowRight size={14} />
                        </Link>
                      </div>
                    </div>
                  </div>
                </section>

                {/* F. Learning Modules */}
                <section aria-label="Learning Modules">
                  <div className="d-flex align-items-center justify-content-between mb-3">
                    <h2 className="h5 fw-bold mb-0" style={{ color: 'var(--text-primary)' }}>
                      Learning Modules
                    </h2>
                    <Link to="/subjects" className="small fw-semibold text-decoration-none" style={{ color: 'var(--text-secondary)' }}>
                      View curriculum
                    </Link>
                  </div>

                  <div className="row g-3 g-lg-4">
                    {learningModules.map((mod) => (
                      <div key={mod.key} className="col-12 col-md-6 col-xl-4">
                        <div
                          className="p-4 border h-100 d-flex flex-column justify-content-between dashboard-card-hover"
                          style={{
                            backgroundColor: 'var(--bg-card)',
                            borderColor: 'var(--border-color)',
                            borderRadius: '12px',
                            boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)'
                          }}
                        >
                          <div>
                            <div className="d-flex align-items-center justify-content-between mb-3">
                              <ModuleBrandLogo moduleKey={mod.key} />
                              {mod.stats.total > 0 && (
                                <span
                                  className="small fw-semibold text-secondary"
                                  style={{ fontSize: '0.82rem' }}
                                >
                                  {mod.stats.completed}/{mod.stats.total} {mod.unit}
                                </span>
                              )}
                            </div>

                            <h3
                              className="fw-bold mb-1"
                              style={{ color: 'var(--text-primary)', fontSize: '1.08rem' }}
                            >
                              {mod.name}
                            </h3>
                            <p
                              className="small text-secondary mb-3"
                              style={{
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                                lineHeight: '1.45',
                                minHeight: '1.45em'
                              }}
                            >
                              {mod.description}
                            </p>
                          </div>

                          <div>
                            {mod.stats.total > 0 && (
                              <div className="mb-3">
                                <div
                                  className="d-flex justify-content-between align-items-center small text-secondary mb-1"
                                  style={{ fontSize: '0.78rem' }}
                                >
                                  <span>Progress</span>
                                  <span className="fw-semibold" style={{ color: 'var(--text-primary)' }}>
                                    {mod.stats.pct}%
                                  </span>
                                </div>
                                <div
                                  className="progress"
                                  style={{
                                    height: '6px',
                                    backgroundColor: 'rgba(148, 163, 184, 0.2)',
                                    borderRadius: '999px'
                                  }}
                                >
                                  <div
                                    className="progress-bar dash-progress-bar"
                                    style={{
                                      width: `${mod.stats.pct}%`,
                                      borderRadius: '999px'
                                    }}
                                  />
                                </div>
                              </div>
                            )}

                            <Link
                              to={mod.route}
                              className="btn w-100 fw-semibold d-inline-flex align-items-center justify-content-center gap-2 py-2"
                              style={{
                                backgroundColor: '#14213D',
                                color: '#FFFFFF',
                                borderRadius: '8px',
                                fontSize: '0.875rem'
                              }}
                            >
                              <span>Start Learning</span>
                              <ArrowRight size={15} />
                            </Link>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
