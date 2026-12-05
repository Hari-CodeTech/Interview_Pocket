import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Code2,
  CheckCircle2,
  Flame,
  Target,
  Clock,
  Calendar,
  ArrowRight,
  ListChecks,
  Timer,
  Bookmark,
  TrendingUp,
  History
} from 'lucide-react';
import { getPsDashboardApi, getPsAllSubmissionsApi } from '../services/problemSolvingService';

export default function ProblemSolvingDashboardPage() {
  const [dash, setDash] = useState(null);
  const [recentSubs, setRecentSubs] = useState([]);
  const [showDailyHistory, setShowDailyHistory] = useState(false);
  const [activityRange, setActivityRange] = useState('WEEK'); // WEEK | MONTH
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        setLoading(true);
        const [d, s] = await Promise.all([
          getPsDashboardApi(),
          getPsAllSubmissionsApi().catch(() => [])
        ]);
        if (mounted) {
          setDash(d);
          setRecentSubs(Array.isArray(s) ? s.slice(0, 8) : []);
        }
      } catch (err) {
        if (mounted) setError(err.response?.data?.message || 'Unable to load Problem Solving dashboard.');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => { mounted = false; };
  }, []);

  const getDiffColor = (d) => {
    if (d === 'Hard') return { bg: 'rgba(220, 38, 38, 0.14)', color: '#DC2626' };
    if (d === 'Medium') return { bg: 'rgba(212, 160, 23, 0.18)', color: '#B4820C' };
    return { bg: 'rgba(22, 163, 74, 0.14)', color: '#16A34A' };
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border" style={{ color: '#14213D' }} role="status">
          <span className="visually-hidden">Loading Problem Solving Hub...</span>
        </div>
      </div>
    );
  }

  if (error || !dash) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">{error || 'Dashboard unavailable.'}</div>
      </div>
    );
  }

  const activityBars = activityRange === 'MONTH' ? dash.monthlyActivity || [] : dash.weeklyActivity || [];
  const maxSubs = Math.max(1, ...activityBars.map((a) => a.submissions));

  return (
    <div className="container py-4 py-lg-5" style={{ maxWidth: '1280px' }}>
      {/* Hero Banner */}
      <div
        className="p-4 p-md-5 mb-4 text-white border shadow-sm"
        style={{
          backgroundColor: '#14213D',
          borderColor: 'rgba(212, 160, 23, 0.4)',
          borderRadius: '14px'
        }}
      >
        <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-center gap-4">
          <div>
            <div className="d-inline-flex align-items-center gap-2 small fw-bold text-uppercase mb-2" style={{ color: '#D4A017', letterSpacing: '0.05em' }}>
              <Code2 size={15} /> Coding Practice &amp; Algorithm Arena
            </div>
            <h1 className="h2 fw-bold text-white mb-2">Problem Solving Studio</h1>
            <p className="mb-0" style={{ color: '#94A3B8', maxWidth: '640px', fontSize: '0.95rem' }}>
              Practice {dash.totalProblems} curated database-driven DSA problems across 12 categories in a sandboxed Monaco IDE (Java, Python, JavaScript) with hints, solutions, daily challenges, and timed assessments.
            </p>
          </div>

          <div className="d-flex flex-wrap gap-2">
            <Link
              to="/problem-solving/problems"
              className="btn px-3.5 py-2 fw-bold d-inline-flex align-items-center gap-2 text-decoration-none"
              style={{ backgroundColor: '#D4A017', color: '#14213D', borderRadius: '10px', fontSize: '0.9rem' }}
            >
              <ListChecks size={16} /> Browse All Problems
            </Link>
            <Link
              to="/problem-solving/problems?status=BOOKMARKED"
              className="btn btn-outline-light px-3 py-2 fw-semibold d-inline-flex align-items-center gap-2 text-decoration-none"
              style={{ borderRadius: '10px', fontSize: '0.9rem' }}
            >
              <Bookmark size={15} color="#D4A017" /> Bookmarks
            </Link>
            <Link
              to="/problem-solving/assessments"
              className="btn btn-outline-light px-3 py-2 fw-semibold d-inline-flex align-items-center gap-2 text-decoration-none"
              style={{ borderRadius: '10px', fontSize: '0.9rem' }}
            >
              <Timer size={15} color="#38BDF8" /> Interview Mode
            </Link>
          </div>
        </div>
      </div>

      {/* Top KPI Grid */}
      <div className="row g-3 mb-4">
        {[
          { label: 'Total Problems', value: dash.totalProblems, icon: Code2, accent: '#38BDF8' },
          { label: 'Solved Problems', value: `${dash.solvedProblems} / ${dash.totalProblems}`, icon: CheckCircle2, accent: '#16A34A' },
          { label: 'Attempted (Unsolved)', value: dash.attemptedProblems, icon: Clock, accent: '#D97706' },
          { label: 'Accuracy Rate', value: `${dash.accuracyPercentage}%`, icon: Target, accent: '#D4A017' },
          { label: 'Current Daily Streak', value: `${dash.currentStreak} day${dash.currentStreak === 1 ? '' : 's'}`, icon: Flame, accent: '#F97316' }
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="col-6 col-md-4 col-lg">
              <div
                className="p-3 border rounded-3 h-100 shadow-sm"
                style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}
              >
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="small text-secondary fw-semibold">{kpi.label}</span>
                  <Icon size={17} color={kpi.accent} />
                </div>
                <div className="h4 fw-bold mb-0" style={{ color: 'var(--text-primary)' }}>{kpi.value}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Row 2: Daily Challenge + Difficulty & Insights */}
      <div className="row g-4 mb-4">
        <div className="col-lg-6">
          <div
            className="p-4 border rounded-3 h-100 shadow-sm"
            style={{ backgroundColor: 'var(--bg-card)', borderColor: 'rgba(212, 160, 23, 0.4)' }}
          >
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div className="d-flex align-items-center gap-2 fw-bold" style={{ color: 'var(--text-primary)' }}>
                <Calendar size={18} color="#D4A017" />
                <span>Daily Coding Challenge</span>
              </div>
              {dash.dailyChallenge && (
                <span className="small text-secondary fw-semibold">{dash.dailyChallenge.challengeDate}</span>
              )}
            </div>

            {dash.dailyChallenge ? (
              <div className="p-3 border rounded-3 mb-3" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                  <div className="d-flex align-items-center gap-2">
                    <span
                      className="px-2 py-0.5 rounded fw-bold"
                      style={{ fontSize: '0.75rem', backgroundColor: getDiffColor(dash.dailyChallenge.difficulty).bg, color: getDiffColor(dash.dailyChallenge.difficulty).color }}
                    >
                      {dash.dailyChallenge.difficulty}
                    </span>
                    <span className="small text-secondary">{dash.dailyChallenge.categoryName}</span>
                  </div>
                  {dash.dailyChallenge.solvedToday ? (
                    <span className="badge bg-success d-inline-flex align-items-center gap-1">
                      <CheckCircle2 size={12} /> Solved Today
                    </span>
                  ) : (
                    <span className="badge bg-warning text-dark">Pending Today</span>
                  )}
                </div>

                <h5 className="fw-bold mb-3" style={{ color: 'var(--text-primary)' }}>
                  {dash.dailyChallenge.title}
                </h5>

                <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
                  <Link
                    to={`/problem-solving/problems/${dash.dailyChallenge.slug}`}
                    className="btn btn-sm px-3 py-1.5 fw-bold d-inline-flex align-items-center gap-1.5 text-decoration-none"
                    style={{ backgroundColor: '#14213D', color: '#D4A017', borderRadius: '8px' }}
                  >
                    <span>{dash.dailyChallenge.solvedToday ? 'Review Solution' : 'Solve Challenge'}</span>
                    <ArrowRight size={14} />
                  </Link>
                  <button
                    type="button"
                    className="btn btn-sm btn-link text-decoration-none text-secondary p-0"
                    onClick={() => setShowDailyHistory((v) => !v)}
                  >
                    {showDailyHistory ? 'Hide History' : `Previous Challenges (${dash.previousDailyChallenges?.length || 0})`}
                  </button>
                </div>
              </div>
            ) : (
              <div className="small text-secondary">No daily challenge scheduled.</div>
            )}

            {showDailyHistory && dash.previousDailyChallenges?.length > 0 && (
              <div className="d-flex flex-column gap-1.5 mt-2" style={{ maxHeight: '170px', overflowY: 'auto' }}>
                {dash.previousDailyChallenges.map((dc) => (
                  <Link
                    key={dc.challengeDate}
                    to={`/problem-solving/problems/${dc.slug}`}
                    className="d-flex justify-content-between align-items-center px-2.5 py-1.5 rounded border text-decoration-none small"
                    style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
                  >
                    <span>
                      <strong className="me-2 text-secondary">{dc.challengeDate}</strong>
                      {dc.title}
                    </span>
                    {dc.solvedToday ? <CheckCircle2 size={14} color="#16A34A" /> : <span className="text-secondary">{dc.difficulty}</span>}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Difficulty + Strongest/Weakest + Avg Runtime */}
        <div className="col-lg-6">
          <div className="p-4 border rounded-3 h-100 shadow-sm" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div className="d-flex align-items-center gap-2 fw-bold" style={{ color: 'var(--text-primary)' }}>
                <TrendingUp size={18} color="#38BDF8" />
                <span>Difficulty Breakdown &amp; Performance Insights</span>
              </div>
              <span className="small text-secondary">Avg Runtime: <strong>{dash.averageRuntimeMs} ms</strong></span>
            </div>

            {[
              { label: 'Easy', solved: dash.easySolved, total: dash.easyTotal, color: '#16A34A' },
              { label: 'Medium', solved: dash.mediumSolved, total: dash.mediumTotal, color: '#D4A017' },
              { label: 'Hard', solved: dash.hardSolved, total: dash.hardTotal, color: '#DC2626' }
            ].map((row) => {
              const pct = row.total ? Math.round((row.solved * 100) / row.total) : 0;
              return (
                <div key={row.label} className="mb-2.5">
                  <div className="d-flex justify-content-between small mb-1">
                    <span className="fw-semibold" style={{ color: 'var(--text-primary)' }}>{row.label}</span>
                    <span className="text-secondary">{row.solved} / {row.total} ({pct}%)</span>
                  </div>
                  <div className="progress" style={{ height: '8px', backgroundColor: 'var(--bg-main)' }}>
                    <div className="progress-bar" style={{ width: `${pct}%`, backgroundColor: row.color }} />
                  </div>
                </div>
              );
            })}

            <div className="row g-2 mt-3 pt-2 border-top" style={{ borderColor: 'var(--border-color)' }}>
              <div className="col-sm-6">
                <div className="small text-secondary fw-semibold mb-1">Strongest Topics</div>
                <div className="d-flex flex-wrap gap-1">
                  {dash.strongestTopics?.length ? dash.strongestTopics.map((t) => (
                    <span key={t} className="badge bg-success-subtle text-success-emphasis">{t}</span>
                  )) : <span className="small text-secondary">Solve problems to track strengths</span>}
                </div>
              </div>
              <div className="col-sm-6">
                <div className="small text-secondary fw-semibold mb-1">Focus / Weakest Topics</div>
                <div className="d-flex flex-wrap gap-1">
                  {dash.weakestTopics?.length ? dash.weakestTopics.map((t) => (
                    <span key={t} className="badge bg-warning-subtle text-warning-emphasis">{t}</span>
                  )) : <span className="small text-secondary">All topics covered!</span>}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Topic-wise Progress across all 12 Categories */}
      <div className="p-4 border rounded-3 mb-4 shadow-sm" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="fw-bold mb-0" style={{ color: 'var(--text-primary)' }}>
            Topic-Wise Mastery (12 DSA Categories)
          </h5>
          <Link to="/problem-solving/problems" className="small fw-semibold text-decoration-none" style={{ color: '#D4A017' }}>
            View Problem Catalog →
          </Link>
        </div>

        <div className="row g-3">
          {(dash.topicProgress || []).map((tp) => (
            <div key={tp.categoryId} className="col-sm-6 col-md-4 col-lg-3">
              <Link
                to={`/problem-solving/problems?category=${tp.categorySlug}`}
                className="d-block p-3 border rounded-3 text-decoration-none h-100"
                style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}
              >
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <span className="fw-bold small" style={{ color: 'var(--text-primary)' }}>{tp.categoryName}</span>
                  <span className="small fw-semibold" style={{ color: '#D4A017' }}>{tp.solved}/{tp.total}</span>
                </div>
                <div className="progress mt-2" style={{ height: '6px', backgroundColor: 'var(--bg-card)' }}>
                  <div className="progress-bar" style={{ width: `${tp.accuracyPercentage}%`, backgroundColor: '#16A34A' }} />
                </div>
              </Link>
            </div>
          ))}
        </div>
      </div>

      {/* Activity + Recommended + Recently Solved */}
      <div className="row g-4 mb-4">
        <div className="col-lg-6">
          <div className="p-4 border rounded-3 h-100 shadow-sm" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0" style={{ color: 'var(--text-primary)' }}>Recommended Next Problems</h5>
              <span className="small text-secondary">Based on weakest / unsolved topics</span>
            </div>

            {dash.recommendedProblems?.length ? (
              <div className="d-flex flex-column gap-2">
                {dash.recommendedProblems.map((p) => {
                  const dc = getDiffColor(p.difficulty);
                  return (
                    <Link
                      key={p.id}
                      to={`/problem-solving/problems/${p.slug}`}
                      className="d-flex justify-content-between align-items-center p-2.5 border rounded-2 text-decoration-none"
                      style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}
                    >
                      <div>
                        <div className="fw-semibold small" style={{ color: 'var(--text-primary)' }}>{p.title}</div>
                        <div className="text-secondary" style={{ fontSize: '0.74rem' }}>
                          {p.categoryName} • {p.status === 'ATTEMPTED' ? 'Continue Attempt' : 'Unsolved'}
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded fw-bold" style={{ fontSize: '0.72rem', backgroundColor: dc.bg, color: dc.color }}>
                        {p.difficulty}
                      </span>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className="small text-secondary">You have solved every active problem!</div>
            )}
          </div>
        </div>

        <div className="col-lg-6">
          <div className="p-4 border rounded-3 h-100 shadow-sm" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0" style={{ color: 'var(--text-primary)' }}>Recently Solved Problems</h5>
              <span className="small text-secondary">{dash.totalSubmissions} total submissions</span>
            </div>

            {dash.recentlySolved?.length ? (
              <div className="d-flex flex-column gap-2">
                {dash.recentlySolved.map((p) => {
                  const dc = getDiffColor(p.difficulty);
                  return (
                    <Link
                      key={p.id}
                      to={`/problem-solving/problems/${p.slug}`}
                      className="d-flex justify-content-between align-items-center p-2.5 border rounded-2 text-decoration-none"
                      style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}
                    >
                      <div className="d-flex align-items-center gap-2">
                        <CheckCircle2 size={16} color="#16A34A" />
                        <div>
                          <div className="fw-semibold small" style={{ color: 'var(--text-primary)' }}>{p.title}</div>
                          <div className="text-secondary" style={{ fontSize: '0.74rem' }}>{p.categoryName}</div>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded fw-bold" style={{ fontSize: '0.72rem', backgroundColor: dc.bg, color: dc.color }}>
                        {p.difficulty}
                      </span>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className="small text-secondary py-3">
                No solved problems yet. Start with Today&apos;s Daily Challenge or a Basics problem!
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Submission Activity + Recent Submission Log */}
      <div className="row g-4">
        <div className="col-lg-5">
          <div className="p-4 border rounded-3 h-100 shadow-sm" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-bold mb-0" style={{ color: 'var(--text-primary)' }}>Coding Activity</h6>
              <div className="btn-group btn-group-sm">
                <button
                  type="button"
                  className={`btn ${activityRange === 'WEEK' ? 'btn-dark' : 'btn-outline-secondary'}`}
                  onClick={() => setActivityRange('WEEK')}
                >
                  7 Days
                </button>
                <button
                  type="button"
                  className={`btn ${activityRange === 'MONTH' ? 'btn-dark' : 'btn-outline-secondary'}`}
                  onClick={() => setActivityRange('MONTH')}
                >
                  30 Days
                </button>
              </div>
            </div>

            <div className="d-flex align-items-end gap-1" style={{ height: '120px' }}>
              {activityBars.map((a) => {
                const h = Math.max(4, Math.round((a.submissions * 100) / maxSubs));
                return (
                  <div
                    key={a.date}
                    className="flex-grow-1 rounded-top"
                    title={`${a.date}: ${a.submissions} submissions (${a.accepted} accepted)`}
                    style={{
                      height: `${a.submissions === 0 ? 6 : h}%`,
                      backgroundColor: a.accepted > 0 ? '#16A34A' : a.submissions > 0 ? '#D4A017' : 'var(--border-color)',
                      minWidth: '4px'
                    }}
                  />
                );
              })}
            </div>
            <div className="d-flex justify-content-between small text-secondary mt-2" style={{ fontSize: '0.72rem' }}>
              <span>{activityBars[0]?.date}</span>
              <span>Green = Accepted • Gold = Attempted</span>
              <span>{activityBars[activityBars.length - 1]?.date}</span>
            </div>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="p-4 border rounded-3 h-100 shadow-sm" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
            <div className="d-flex align-items-center gap-2 fw-bold mb-3" style={{ color: 'var(--text-primary)' }}>
              <History size={17} color="#D4A017" />
              <span>Recent Submissions</span>
            </div>

            {recentSubs.length === 0 ? (
              <div className="small text-secondary">No submissions recorded yet.</div>
            ) : (
              <div className="table-responsive">
                <table className="table table-sm align-middle mb-0" style={{ fontSize: '0.8rem' }}>
                  <thead>
                    <tr className="text-secondary">
                      <th>Problem</th>
                      <th>Lang</th>
                      <th>Verdict</th>
                      <th>Tests</th>
                      <th>Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentSubs.map((s) => (
                      <tr key={s.id}>
                        <td>
                          <Link to={`/problem-solving/problems/${s.problemSlug}`} className="fw-semibold text-decoration-none">
                            {s.problemTitle}
                          </Link>
                        </td>
                        <td><code>{s.language}</code></td>
                        <td>
                          <span className={`badge ${s.verdict === 'ACCEPTED' ? 'bg-success' : s.verdict === 'WRONG_ANSWER' ? 'bg-warning text-dark' : 'bg-danger'}`}>
                            {s.verdict}
                          </span>
                        </td>
                        <td>{s.passedTestCases}/{s.totalTestCases}</td>
                        <td className="text-secondary">{s.executionTimeMs || 0} ms</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
