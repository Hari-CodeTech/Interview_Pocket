import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Terminal,
  Play,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RotateCcw,
  Lightbulb,
  Table2,
  Sparkles,
  Eye,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  Database
} from 'lucide-react';
import { FaDatabase } from 'react-icons/fa';
import {
  getMysqlChallengesApi,
  getMysqlSchemaApi,
  executeMysqlQueryApi
} from '../services/mysqlSandboxService';
import { useAuth } from '../context/AuthContext';

function renderFormattedText(text) {
  if (!text) return null;
  return text.split('\n').map((line, lineIdx) => {
    const parts = line.split(/(\*\*.*?\*\*|`[^`]+`)/g);
    return (
      <div key={lineIdx} className={lineIdx > 0 ? 'mt-2' : ''}>
        {parts.map((part, pIdx) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return <strong key={pIdx} style={{ color: 'var(--text-primary)' }}>{part.slice(2, -2)}</strong>;
          }
          if (part.startsWith('`') && part.endsWith('`')) {
            return (
              <code
                key={pIdx}
                className="px-1.5 py-0.5 rounded"
                style={{
                  backgroundColor: 'rgba(212, 160, 23, 0.14)',
                  color: '#B4820C',
                  fontSize: '0.84em',
                  fontWeight: 600
                }}
              >
                {part.slice(1, -1)}
              </code>
            );
          }
          return <span key={pIdx}>{part}</span>;
        })}
      </div>
    );
  });
}

export default function MySQLQueryBoxPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const storageKey = useMemo(
    () => `interviewpocket_mysql_querybox_solved_${user?.email || 'guest'}`,
    [user?.email]
  );

  const [challenges, setChallenges] = useState([]);
  const [schemaTables, setSchemaTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [consoleMode, setConsoleMode] = useState('CHALLENGES'); // CHALLENGES | SCRATCHPAD
  const [difficultyFilter, setDifficultyFilter] = useState('ALL');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [activeSchemaTab, setActiveSchemaTab] = useState('employees');
  const [sqlText, setSqlText] = useState('');
  const [runningMode, setRunningMode] = useState(null); // RUN | CHECK | null
  const [result, setResult] = useState(null);
  const [outputTab, setOutputTab] = useState('USER'); // USER | EXPECTED
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [copiedSol, setCopiedSol] = useState(false);
  const [solvedIds, setSolvedIds] = useState([]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
      if (Array.isArray(saved)) setSolvedIds(saved);
    } catch {
      setSolvedIds([]);
    }
  }, [storageKey]);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        setLoading(true);
        const [chData, schData] = await Promise.all([
          getMysqlChallengesApi(),
          getMysqlSchemaApi().catch(() => [])
        ]);
        if (!mounted) return;
        const list = Array.isArray(chData) ? chData : [];
        setChallenges(list);
        setSchemaTables(Array.isArray(schData) ? schData : []);

        const slugParam = searchParams.get('challenge');
        const initialIdx = slugParam
          ? Math.max(0, list.findIndex((c) => c.slug === slugParam))
          : 0;
        setSelectedIndex(initialIdx);
        if (list[initialIdx]) {
          setSqlText(list[initialIdx].starterSql || '');
          setActiveSchemaTab(list[initialIdx].involvedTables?.[0] || 'employees');
        }
      } catch (err) {
        console.error('Failed to load MySQL Query Box:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

  const filteredChallenges = useMemo(() => {
    if (difficultyFilter === 'ALL') return challenges;
    return challenges.filter((c) => c.difficulty?.toUpperCase() === difficultyFilter);
  }, [challenges, difficultyFilter]);

  const activeChallenge = consoleMode === 'CHALLENGES' ? challenges[selectedIndex] || null : null;

  const selectChallengeById = (id) => {
    const idx = challenges.findIndex((c) => c.id === id);
    if (idx < 0) return;
    const ch = challenges[idx];
    setConsoleMode('CHALLENGES');
    setSelectedIndex(idx);
    setSqlText(ch.starterSql || '');
    setResult(null);
    setOutputTab('USER');
    setShowHint(false);
    setShowSolution(false);
    if (ch.involvedTables?.length) {
      setActiveSchemaTab(ch.involvedTables[0]);
    }
    setSearchParams({ challenge: ch.slug }, { replace: true });
  };

  const switchToScratchpad = () => {
    setConsoleMode('SCRATCHPAD');
    setResult(null);
    setShowHint(false);
    setShowSolution(false);
    setSqlText(
      '-- Free MySQL 8 Scratchpad Console (runs on interviewpocket_sandbox)\n'
      + '-- Try SELECT, CTEs (WITH), Window Functions, SHOW TABLES, DESCRIBE, or EXPLAIN!\n'
      + 'SELECT e.name, d.dept_name, e.salary,\n'
      + '       DENSE_RANK() OVER (PARTITION BY e.dept_id ORDER BY e.salary DESC) AS dept_rank\n'
      + 'FROM employees e\n'
      + 'JOIN departments d ON e.dept_id = d.id\n'
      + 'ORDER BY d.dept_name, dept_rank;'
    );
  };

  const handleRunOrCheck = async (mode) => {
    if (runningMode) return;
    setRunningMode(mode);
    try {
      const res = await executeMysqlQueryApi({
        challengeId: consoleMode === 'CHALLENGES' ? activeChallenge?.id : null,
        sql: sqlText,
        mode
      });
      setResult(res);
      setOutputTab('USER');
      if (res.correct && activeChallenge?.id) {
        setSolvedIds((prev) => {
          if (prev.includes(activeChallenge.id)) return prev;
          const updated = [...prev, activeChallenge.id];
          localStorage.setItem(storageKey, JSON.stringify(updated));
          return updated;
        });
      }
    } catch (err) {
      setResult({
        success: false,
        mode,
        verdict: 'SQL_ERROR',
        correct: false,
        message: err.response?.data?.message || err.message || 'Failed to execute query.',
        executionTimeMs: 0,
        columns: [],
        rows: []
      });
    } finally {
      setRunningMode(null);
    }
  };

  const handleEditorKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      if (e.shiftKey && consoleMode === 'CHALLENGES') {
        handleRunOrCheck('CHECK');
      } else {
        handleRunOrCheck('RUN');
      }
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.target;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = sqlText.substring(0, start) + '  ' + sqlText.substring(end);
      setSqlText(next);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      });
    }
  };

  const getDiffStyle = (diff) => {
    const d = (diff || '').toUpperCase();
    if (d === 'TRICKY') return { bg: 'rgba(139, 92, 246, 0.16)', color: '#7C3AED' };
    if (d === 'ADVANCED') return { bg: 'rgba(220, 83, 83, 0.14)', color: '#DC5353' };
    if (d === 'INTERMEDIATE') return { bg: 'rgba(212, 160, 23, 0.18)', color: '#B4820C' };
    return { bg: 'rgba(46, 139, 87, 0.14)', color: '#2E8B57' };
  };

  const activeTableInfo = schemaTables.find((t) => t.tableName === activeSchemaTab) || schemaTables[0];

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border" style={{ color: '#14213D' }} role="status">
          <span className="visually-hidden">Loading MySQL Query Box...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid px-3 px-lg-4 py-4" style={{ maxWidth: '1380px' }}>
      {/* Top Bar */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3">
        <Link
          to="/subjects/mysql"
          className="text-decoration-none small fw-semibold d-inline-flex align-items-center gap-1.5 text-secondary"
        >
          <ArrowLeft size={15} /> Back to MySQL Curriculum (7 Modules)
        </Link>

        <div className="d-flex flex-wrap align-items-center gap-2">
          <span
            className="px-3 py-1 rounded-pill small fw-bold d-inline-flex align-items-center gap-1.5"
            style={{
              backgroundColor: 'rgba(46, 139, 87, 0.14)',
              color: '#16A34A',
              border: '1px solid rgba(22, 163, 74, 0.3)'
            }}
          >
            <CheckCircle2 size={14} /> {solvedIds.length} / {challenges.length} Solved
          </span>

          <div className="btn-group btn-group-sm" role="group">
            <button
              type="button"
              className="btn fw-semibold"
              onClick={() => {
                setConsoleMode('CHALLENGES');
                if (challenges[selectedIndex]) {
                  setSqlText(challenges[selectedIndex].starterSql || '');
                }
                setResult(null);
              }}
              style={{
                backgroundColor: consoleMode === 'CHALLENGES' ? '#14213D' : 'var(--bg-card)',
                color: consoleMode === 'CHALLENGES' ? '#FFFFFF' : 'var(--text-primary)',
                borderColor: 'var(--border-color)'
              }}
            >
              Interview Challenges ({challenges.length})
            </button>
            <button
              type="button"
              className="btn fw-semibold"
              onClick={switchToScratchpad}
              style={{
                backgroundColor: consoleMode === 'SCRATCHPAD' ? '#D4A017' : 'var(--bg-card)',
                color: consoleMode === 'SCRATCHPAD' ? '#14213D' : 'var(--text-primary)',
                borderColor: 'var(--border-color)'
              }}
            >
              Free SQL Console
            </button>
          </div>
        </div>
      </div>

      {/* Header Banner */}
      <div
        className="p-3 p-md-4 mb-4 text-white border shadow-sm"
        style={{
          backgroundColor: '#14213D',
          borderColor: 'rgba(212, 160, 23, 0.35)',
          borderRadius: '12px'
        }}
      >
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
          <div className="d-flex align-items-center gap-3">
            <div
              className="d-flex align-items-center justify-content-center flex-shrink-0"
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                backgroundColor: 'rgba(212, 160, 23, 0.16)',
                border: '1px solid rgba(212, 160, 23, 0.45)',
                color: '#D4A017'
              }}
            >
              <Terminal size={24} />
            </div>
            <div>
              <div className="d-inline-flex align-items-center gap-1.5 small fw-bold text-uppercase mb-1" style={{ color: '#D4A017', letterSpacing: '0.05em' }}>
                <Sparkles size={13} /> MySQL Query Box • Real MySQL 8 Compiler Sandbox
              </div>
              <h2 className="h4 fw-bold mb-0 text-white">
                {consoleMode === 'SCRATCHPAD'
                  ? 'Free SQL Sandbox Console (interviewpocket_sandbox)'
                  : 'Top Interview Most-Asked SQL Queries'}
              </h2>
            </div>
          </div>

          {consoleMode === 'CHALLENGES' && activeChallenge && (
            <div className="d-flex align-items-center gap-2">
              <button
                type="button"
                className="btn btn-sm btn-outline-light d-inline-flex align-items-center gap-1"
                disabled={selectedIndex <= 0}
                onClick={() => selectChallengeById(challenges[selectedIndex - 1].id)}
                style={{ borderRadius: '8px' }}
              >
                <ChevronLeft size={15} /> Prev
              </button>
              <span className="small fw-semibold px-2 text-light">
                #{selectedIndex + 1} / {challenges.length}
              </span>
              <button
                type="button"
                className="btn btn-sm btn-outline-light d-inline-flex align-items-center gap-1"
                disabled={selectedIndex >= challenges.length - 1}
                onClick={() => selectChallengeById(challenges[selectedIndex + 1].id)}
                style={{ borderRadius: '8px' }}
              >
                Next <ChevronRight size={15} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Challenge Selector Strip */}
      {consoleMode === 'CHALLENGES' && (
        <div
          className="p-3 border mb-4 shadow-sm"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-color)',
            borderRadius: '12px'
          }}
        >
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
            <div className="small fw-bold" style={{ color: 'var(--text-primary)' }}>
              Pick a Top Interview Query Challenge:
            </div>
            <div className="d-flex flex-wrap gap-1.5">
              {['ALL', 'BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'TRICKY'].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setDifficultyFilter(lvl)}
                  className="btn btn-sm py-0.5 px-2.5 fw-semibold"
                  style={{
                    fontSize: '0.75rem',
                    borderRadius: '999px',
                    backgroundColor: difficultyFilter === lvl ? '#14213D' : 'transparent',
                    color: difficultyFilter === lvl ? '#D4A017' : 'var(--text-secondary)',
                    border: '1px solid var(--border-color)'
                  }}
                >
                  {lvl === 'ALL' ? 'All Levels' : lvl.charAt(0) + lvl.slice(1).toLowerCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="d-flex gap-2 overflow-auto pb-1">
            {filteredChallenges.map((ch) => {
              const isSelected = activeChallenge?.id === ch.id;
              const isSolved = solvedIds.includes(ch.id);
              const dStyle = getDiffStyle(ch.difficulty);
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => selectChallengeById(ch.id)}
                  className="text-start border px-3 py-2 flex-shrink-0"
                  style={{
                    minWidth: '230px',
                    maxWidth: '250px',
                    borderRadius: '10px',
                    backgroundColor: isSelected ? 'rgba(20, 33, 61, 0.08)' : 'var(--bg-main)',
                    borderColor: isSelected ? '#D4A017' : 'var(--border-color)',
                    boxShadow: isSelected ? '0 0 0 1px #D4A017' : 'none',
                    cursor: 'pointer'
                  }}
                >
                  <div className="d-flex align-items-center justify-content-between gap-2 mb-1">
                    <span
                      className="px-2 py-0.5 rounded fw-bold"
                      style={{ fontSize: '0.68rem', backgroundColor: dStyle.bg, color: dStyle.color }}
                    >
                      {ch.difficulty}
                    </span>
                    {isSolved ? (
                      <CheckCircle2 size={14} color="#16A34A" />
                    ) : (
                      <span className="text-secondary" style={{ fontSize: '0.7rem' }}>#{ch.id}</span>
                    )}
                  </div>
                  <div
                    className="fw-semibold text-truncate"
                    style={{ fontSize: '0.82rem', color: 'var(--text-primary)' }}
                    title={ch.title}
                  >
                    {ch.id}. {ch.title}
                  </div>
                  <div className="text-truncate text-secondary" style={{ fontSize: '0.72rem' }}>
                    {ch.category}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Main 2-Pane IDE Grid */}
      <div className="row g-4">
        {/* LEFT PANE: Prompt + Schema Explorer */}
        <div className="col-lg-5 d-flex flex-column gap-4">
          {consoleMode === 'CHALLENGES' && activeChallenge ? (
            <div
              className="p-4 border shadow-sm"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-color)',
                borderRadius: '12px'
              }}
            >
              <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                <span
                  className="px-2.5 py-1 rounded fw-bold"
                  style={{
                    fontSize: '0.74rem',
                    ...getDiffStyle(activeChallenge.difficulty),
                    backgroundColor: getDiffStyle(activeChallenge.difficulty).bg,
                    color: getDiffStyle(activeChallenge.difficulty).color
                  }}
                >
                  {activeChallenge.difficulty}
                </span>
                <span
                  className="px-2.5 py-1 rounded fw-semibold"
                  style={{
                    fontSize: '0.74rem',
                    backgroundColor: 'rgba(20, 33, 61, 0.08)',
                    color: 'var(--text-primary)'
                  }}
                >
                  {activeChallenge.frequencyTag}
                </span>
                {activeChallenge.challengeType === 'DML' && (
                  <span
                    className="px-2.5 py-1 rounded fw-bold"
                    style={{ fontSize: '0.72rem', backgroundColor: 'rgba(56, 189, 248, 0.16)', color: '#0284C7' }}
                  >
                    DML • Auto-Rollback Safe
                  </span>
                )}
              </div>

              <h3 className="h5 fw-bold mb-3" style={{ color: 'var(--text-primary)' }}>
                {activeChallenge.id}. {activeChallenge.title}
              </h3>

              <div className="small mb-3" style={{ color: 'var(--text-secondary)', lineHeight: 1.65 }}>
                {renderFormattedText(activeChallenge.prompt)}
              </div>

              <div
                className="p-3 rounded mb-3 small"
                style={{
                  backgroundColor: 'var(--bg-main)',
                  border: '1px solid var(--border-color)'
                }}
              >
                <div className="fw-bold mb-1" style={{ color: 'var(--text-primary)', fontSize: '0.78rem' }}>
                  EXPECTED OUTPUT FORMAT
                </div>
                <div style={{ color: 'var(--text-secondary)' }}>
                  {renderFormattedText(activeChallenge.expectedOutputHint)}
                </div>
              </div>

              {/* Hint & Solution Buttons */}
              <div className="d-flex flex-wrap gap-2">
                <button
                  type="button"
                  className="btn btn-sm fw-semibold d-inline-flex align-items-center gap-1.5"
                  onClick={() => setShowHint((v) => !v)}
                  style={{
                    borderRadius: '8px',
                    backgroundColor: showHint ? 'rgba(212, 160, 23, 0.16)' : 'var(--bg-main)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-color)'
                  }}
                >
                  <Lightbulb size={14} color="#D4A017" />
                  {showHint ? 'Hide Hint' : 'Show Hint'}
                </button>
                <button
                  type="button"
                  className="btn btn-sm fw-semibold d-inline-flex align-items-center gap-1.5"
                  onClick={() => setShowSolution((v) => !v)}
                  style={{
                    borderRadius: '8px',
                    backgroundColor: showSolution ? '#14213D' : 'var(--bg-main)',
                    color: showSolution ? '#D4A017' : 'var(--text-primary)',
                    border: '1px solid var(--border-color)'
                  }}
                >
                  <Eye size={14} />
                  {showSolution ? 'Hide Solution' : 'Show Solution & Explanation'}
                </button>
              </div>

              {showHint && (
                <div
                  className="mt-3 p-3 rounded small"
                  style={{
                    backgroundColor: 'rgba(212, 160, 23, 0.1)',
                    border: '1px solid rgba(212, 160, 23, 0.35)',
                    color: 'var(--text-primary)'
                  }}
                >
                  <div className="fw-bold mb-1" style={{ color: '#B4820C' }}>💡 Interview Hint</div>
                  {renderFormattedText(activeChallenge.hint)}
                </div>
              )}

              {showSolution && (
                <div
                  className="mt-3 p-3 rounded small"
                  style={{
                    backgroundColor: '#0F172A',
                    border: '1px solid rgba(212, 160, 23, 0.4)',
                    color: '#E2E8F0'
                  }}
                >
                  <div className="d-flex align-items-center justify-content-between mb-2">
                    <span className="fw-bold" style={{ color: '#D4A017' }}>Optimal MySQL Solution</span>
                    <div className="d-flex gap-1.5">
                      <button
                        type="button"
                        className="btn btn-sm py-0 px-2"
                        style={{ fontSize: '0.72rem', backgroundColor: '#1E293B', color: '#E2E8F0', border: '1px solid #334155' }}
                        onClick={() => {
                          navigator.clipboard?.writeText(activeChallenge.referenceSql);
                          setCopiedSol(true);
                          setTimeout(() => setCopiedSol(false), 1500);
                        }}
                      >
                        {copiedSol ? <Check size={12} /> : <Copy size={12} />} {copiedSol ? 'Copied' : 'Copy'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm py-0 px-2 fw-semibold"
                        style={{ fontSize: '0.72rem', backgroundColor: '#D4A017', color: '#14213D' }}
                        onClick={() => setSqlText(activeChallenge.referenceSql)}
                      >
                        Load into Editor
                      </button>
                    </div>
                  </div>
                  <pre className="mb-2 p-2 rounded" style={{ backgroundColor: '#020617', color: '#38BDF8', fontSize: '0.8rem', whiteSpace: 'pre-wrap' }}>
                    {activeChallenge.referenceSql}
                  </pre>
                  <div style={{ color: '#CBD5E1', lineHeight: 1.55 }}>
                    <strong style={{ color: '#FACC15' }}>Why Interviewers Ask This: </strong>
                    {activeChallenge.explanation}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div
              className="p-4 border shadow-sm"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-color)',
                borderRadius: '12px'
              }}
            >
              <div className="d-flex align-items-center gap-2 mb-2">
                <Database size={18} color="#D4A017" />
                <h3 className="h5 fw-bold mb-0" style={{ color: 'var(--text-primary)' }}>
                  Free MySQL 8 Scratchpad
                </h3>
              </div>
              <p className="small text-secondary mb-0">
                Write and run any custom <code>SELECT</code>, <code>WITH</code> (CTE), <code>JOIN</code>, Window Function, <code>SHOW TABLES</code>, <code>DESCRIBE</code>, or <code>EXPLAIN</code> query against the live 5-table sandbox database on the right.
              </p>
            </div>
          )}

          {/* LIVE SANDBOX SCHEMA & SAMPLE DATA EXPLORER */}
          <div
            className="p-4 border shadow-sm"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-color)',
              borderRadius: '12px'
            }}
          >
            <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
              <div className="d-flex align-items-center gap-2 fw-bold small" style={{ color: 'var(--text-primary)' }}>
                <FaDatabase color="#38BDF8" /> Sandbox Tables & Live Sample Rows
              </div>
              <span className="small text-secondary" style={{ fontSize: '0.73rem' }}>
                DB: <code>interviewpocket_sandbox</code>
              </span>
            </div>

            <div className="d-flex flex-wrap gap-1.5 mb-3">
              {schemaTables.map((tbl) => {
                const involved = activeChallenge?.involvedTables?.includes(tbl.tableName);
                const isActive = activeSchemaTab === tbl.tableName;
                return (
                  <button
                    key={tbl.tableName}
                    type="button"
                    onClick={() => setActiveSchemaTab(tbl.tableName)}
                    className="btn btn-sm py-1 px-2.5 fw-semibold d-inline-flex align-items-center gap-1"
                    style={{
                      fontSize: '0.76rem',
                      borderRadius: '8px',
                      backgroundColor: isActive ? '#14213D' : 'var(--bg-main)',
                      color: isActive ? '#D4A017' : 'var(--text-primary)',
                      border: involved ? '1px solid #D4A017' : '1px solid var(--border-color)'
                    }}
                  >
                    <Table2 size={12} /> {tbl.tableName}
                    {involved && <span style={{ fontSize: '0.65rem', color: isActive ? '#38BDF8' : '#D4A017' }}>★</span>}
                  </button>
                );
              })}
            </div>

            {activeTableInfo && (
              <>
                <div className="d-flex flex-wrap gap-1.5 mb-3">
                  {activeTableInfo.columns.map((col) => (
                    <span
                      key={col.field}
                      className="px-2 py-0.5 rounded"
                      style={{
                        fontSize: '0.72rem',
                        backgroundColor: 'var(--bg-main)',
                        border: '1px solid var(--border-color)',
                        color: 'var(--text-primary)'
                      }}
                    >
                      <strong>{col.field}</strong>{' '}
                      <span className="text-secondary">{col.type}</span>
                      {col.key ? <span className="ms-1 fw-bold" style={{ color: '#D4A017' }}>{col.key}</span> : null}
                    </span>
                  ))}
                </div>

                <div className="table-responsive" style={{ maxHeight: '240px' }}>
                  <table className="table table-sm table-bordered mb-0" style={{ fontSize: '0.75rem' }}>
                    <thead style={{ backgroundColor: '#14213D', color: '#FFFFFF', position: 'sticky', top: 0 }}>
                      <tr>
                        {activeTableInfo.sampleColumns.map((col) => (
                          <th key={col} className="py-1.5 px-2 fw-semibold border-secondary">{col}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {activeTableInfo.sampleRows.map((row, rIdx) => (
                        <tr key={rIdx}>
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className="py-1 px-2"
                              style={{ color: cell === 'NULL' ? '#94A3B8' : 'var(--text-primary)', fontStyle: cell === 'NULL' ? 'italic' : 'normal' }}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>

        {/* RIGHT PANE: SQL CONSOLE + COMPILER VERDICT & OUTPUT */}
        <div className="col-lg-7 d-flex flex-column gap-4">
          {/* SQL Editor Card */}
          <div
            className="border shadow-sm overflow-hidden"
            style={{
              backgroundColor: '#0F172A',
              borderColor: 'rgba(212, 160, 23, 0.35)',
              borderRadius: '12px'
            }}
          >
            <div
              className="px-3 py-2.5 d-flex flex-wrap align-items-center justify-content-between gap-2"
              style={{ backgroundColor: '#14213D', borderBottom: '1px solid rgba(255,255,255,0.1)' }}
            >
              <div className="d-flex align-items-center gap-2 text-white small fw-bold">
                <Terminal size={15} color="#D4A017" />
                <span>MySQL 8 Query Console</span>
                <span className="text-secondary fw-normal d-none d-sm-inline" style={{ fontSize: '0.74rem' }}>
                  (Ctrl+Enter = Run • Ctrl+Shift+Enter = Check)
                </span>
              </div>

              <div className="d-flex align-items-center gap-2">
                {consoleMode === 'CHALLENGES' && activeChallenge && (
                  <button
                    type="button"
                    className="btn btn-sm py-1 px-2.5 d-inline-flex align-items-center gap-1"
                    onClick={() => {
                      setSqlText(activeChallenge.starterSql || '');
                      setResult(null);
                    }}
                    style={{
                      fontSize: '0.76rem',
                      backgroundColor: 'rgba(255,255,255,0.08)',
                      color: '#E2E8F0',
                      border: '1px solid rgba(255,255,255,0.15)',
                      borderRadius: '8px'
                    }}
                  >
                    <RotateCcw size={13} /> Reset
                  </button>
                )}

                <button
                  type="button"
                  disabled={Boolean(runningMode)}
                  onClick={() => handleRunOrCheck('RUN')}
                  className="btn btn-sm py-1 px-3 fw-semibold d-inline-flex align-items-center gap-1.5"
                  style={{
                    fontSize: '0.8rem',
                    backgroundColor: '#1E293B',
                    color: '#38BDF8',
                    border: '1px solid rgba(56, 189, 248, 0.45)',
                    borderRadius: '8px'
                  }}
                >
                  <Play size={13} />
                  {runningMode === 'RUN' ? 'Running...' : 'Run Query'}
                </button>

                {consoleMode === 'CHALLENGES' && (
                  <button
                    type="button"
                    disabled={Boolean(runningMode)}
                    onClick={() => handleRunOrCheck('CHECK')}
                    className="btn btn-sm py-1 px-3 fw-bold d-inline-flex align-items-center gap-1.5"
                    style={{
                      fontSize: '0.8rem',
                      backgroundColor: '#D4A017',
                      color: '#14213D',
                      border: 'none',
                      borderRadius: '8px'
                    }}
                  >
                    <CheckCircle2 size={14} />
                    {runningMode === 'CHECK' ? 'Checking...' : 'Check Answer'}
                  </button>
                )}
              </div>
            </div>

            <textarea
              value={sqlText}
              onChange={(e) => setSqlText(e.target.value)}
              onKeyDown={handleEditorKeyDown}
              spellCheck={false}
              aria-label="MySQL SQL Query Editor"
              placeholder="-- Write your MySQL query here..."
              className="w-100 p-3 border-0"
              rows={11}
              style={{
                backgroundColor: '#0B1120',
                color: '#E2E8F0',
                fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
                fontSize: '0.9rem',
                lineHeight: 1.6,
                resize: 'vertical',
                outline: 'none'
              }}
            />
          </div>

          {/* Output / Verdict Console Card */}
          <div
            className="p-4 border shadow-sm"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-color)',
              borderRadius: '12px',
              minHeight: '280px'
            }}
          >
            {!result ? (
              <div className="text-center py-5 text-secondary">
                <Terminal size={32} className="mb-2 opacity-50" />
                <div className="fw-semibold" style={{ color: 'var(--text-primary)' }}>
                  Console Ready
                </div>
                <div className="small mt-1">
                  Click <strong>Run Query</strong> to preview your live MySQL result set, or <strong>Check Answer</strong> to grade your query against expected interview output.
                </div>
              </div>
            ) : (
              <>
                {/* Verdict Alert */}
                <div
                  className="p-3 rounded mb-3 d-flex flex-wrap align-items-center justify-content-between gap-2"
                  style={{
                    backgroundColor:
                      result.verdict === 'ACCEPTED'
                        ? 'rgba(22, 163, 74, 0.12)'
                        : result.verdict === 'EXECUTED'
                          ? 'rgba(56, 189, 248, 0.12)'
                          : result.verdict === 'SQL_ERROR' || result.verdict === 'BLOCKED'
                            ? 'rgba(220, 38, 38, 0.12)'
                            : 'rgba(217, 119, 6, 0.14)',
                    border:
                      result.verdict === 'ACCEPTED'
                        ? '1px solid rgba(22, 163, 74, 0.4)'
                        : result.verdict === 'EXECUTED'
                          ? '1px solid rgba(56, 189, 248, 0.4)'
                          : result.verdict === 'SQL_ERROR' || result.verdict === 'BLOCKED'
                            ? '1px solid rgba(220, 38, 38, 0.4)'
                            : '1px solid rgba(217, 119, 6, 0.45)'
                  }}
                >
                  <div className="d-flex align-items-start gap-2">
                    {result.verdict === 'ACCEPTED' ? (
                      <CheckCircle2 size={20} color="#16A34A" className="flex-shrink-0 mt-0.5" />
                    ) : result.verdict === 'EXECUTED' ? (
                      <Play size={18} color="#0284C7" className="flex-shrink-0 mt-0.5" />
                    ) : result.verdict === 'SQL_ERROR' || result.verdict === 'BLOCKED' ? (
                      <XCircle size={20} color="#DC2626" className="flex-shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle size={20} color="#D97706" className="flex-shrink-0 mt-0.5" />
                    )}
                    <div>
                      <div
                        className="fw-bold small"
                        style={{
                          color:
                            result.verdict === 'ACCEPTED'
                              ? '#16A34A'
                              : result.verdict === 'EXECUTED'
                                ? '#0284C7'
                                : result.verdict === 'SQL_ERROR' || result.verdict === 'BLOCKED'
                                  ? '#DC2626'
                                  : '#B45309'
                        }}
                      >
                        {result.verdict}
                      </div>
                      <div className="small" style={{ color: 'var(--text-primary)' }}>
                        {result.message}
                      </div>
                    </div>
                  </div>

                  <span className="small text-secondary fw-semibold">
                    {result.executionTimeMs} ms
                  </span>
                </div>

                {/* Result Set Tabs */}
                {result.success && (
                  <>
                    <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-2">
                      <div className="d-flex gap-2">
                        <button
                          type="button"
                          onClick={() => setOutputTab('USER')}
                          className="btn btn-sm py-1 px-3 fw-semibold"
                          style={{
                            fontSize: '0.78rem',
                            borderRadius: '8px',
                            backgroundColor: outputTab === 'USER' ? '#14213D' : 'var(--bg-main)',
                            color: outputTab === 'USER' ? '#FFFFFF' : 'var(--text-primary)',
                            border: '1px solid var(--border-color)'
                          }}
                        >
                          Your Output ({result.rows?.length || 0} rows)
                        </button>
                        {result.expectedColumns && (
                          <button
                            type="button"
                            onClick={() => setOutputTab('EXPECTED')}
                            className="btn btn-sm py-1 px-3 fw-semibold"
                            style={{
                              fontSize: '0.78rem',
                              borderRadius: '8px',
                              backgroundColor: outputTab === 'EXPECTED' ? '#14213D' : 'var(--bg-main)',
                              color: outputTab === 'EXPECTED' ? '#D4A017' : 'var(--text-primary)',
                              border: '1px solid var(--border-color)'
                            }}
                          >
                            Expected Output ({result.expectedRows?.length || 0} rows)
                          </button>
                        )}
                      </div>
                    </div>

                    {(() => {
                      const activeCols = outputTab === 'EXPECTED' && result.expectedColumns
                        ? result.expectedColumns
                        : result.columns || [];
                      const activeRows = outputTab === 'EXPECTED' && result.expectedRows
                        ? result.expectedRows
                        : result.rows || [];

                      if (activeCols.length === 0) {
                        return <div className="small text-secondary py-2">No columns returned.</div>;
                      }
                      return (
                        <div className="table-responsive" style={{ maxHeight: '340px' }}>
                          <table className="table table-sm table-bordered table-hover mb-0" style={{ fontSize: '0.82rem' }}>
                            <thead style={{ backgroundColor: '#14213D', color: '#FFFFFF', position: 'sticky', top: 0 }}>
                              <tr>
                                {activeCols.map((col, idx) => (
                                  <th key={`${col}-${idx}`} className="py-2 px-3 fw-semibold border-secondary">
                                    {col}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {activeRows.length === 0 ? (
                                <tr>
                                  <td colSpan={activeCols.length} className="text-center text-secondary py-3">
                                    0 rows returned
                                  </td>
                                </tr>
                              ) : (
                                activeRows.map((row, rIdx) => (
                                  <tr key={rIdx}>
                                    {row.map((cell, cIdx) => (
                                      <td
                                        key={cIdx}
                                        className="py-1.5 px-3"
                                        style={{
                                          color: cell === 'NULL' ? '#94A3B8' : 'var(--text-primary)',
                                          fontStyle: cell === 'NULL' ? 'italic' : 'normal'
                                        }}
                                      >
                                        {cell}
                                      </td>
                                    ))}
                                  </tr>
                                ))
                              )}
                            </tbody>
                          </table>
                        </div>
                      );
                    })()}
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
