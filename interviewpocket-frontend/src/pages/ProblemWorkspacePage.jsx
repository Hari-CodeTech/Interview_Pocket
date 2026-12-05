import React, { useState, useEffect, useRef } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import {
  ArrowLeft,
  Play,
  Send,
  RotateCcw,
  Copy,
  Check,
  Wand2,
  Lightbulb,
  BookOpen,
  History,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Bookmark,
  Lock,
  Timer
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import {
  getPsProblemDetailApi,
  getPsHintsApi,
  getPsSolutionApi,
  runPsCodeApi,
  submitPsCodeApi,
  getPsProblemSubmissionsApi,
  addPsBookmarkApi,
  removePsBookmarkApi,
  getPsAssessmentDetailApi
} from '../services/problemSolvingService';

const LANG_OPTIONS = [
  { id: 'JAVA', label: 'Java 21', monacoLang: 'java' },
  { id: 'PYTHON', label: 'Python 3', monacoLang: 'python' },
  { id: 'JAVASCRIPT', label: 'JavaScript (Node.js)', monacoLang: 'javascript' }
];

export default function ProblemWorkspacePage() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const assessmentId = searchParams.get('assessmentId') ? Number(searchParams.get('assessmentId')) : null;

  const { isDark } = useTheme();
  const editorRef = useRef(null);

  const [problem, setProblem] = useState(null);
  const [assessment, setAssessment] = useState(null);
  const [remainingSeconds, setRemainingSeconds] = useState(null);
  const [leftTab, setLeftTab] = useState('DESCRIPTION'); // DESCRIPTION | HINTS | SOLUTION | SUBMISSIONS
  const [language, setLanguage] = useState('JAVA');
  const [codeByLang, setCodeByLang] = useState({ JAVA: '', PYTHON: '', JAVASCRIPT: '' });
  const [editorThemeOverride, setEditorThemeOverride] = useState(null);

  const [hints, setHints] = useState([]);
  const [hintLevel, setHintLevel] = useState(0);
  const [solution, setSolution] = useState(null);
  const [solLangTab, setSolLangTab] = useState('JAVA');
  const [submissions, setSubmissions] = useState([]);

  const [useCustomInput, setUseCustomInput] = useState(false);
  const [customInput, setCustomInput] = useState('');
  const [runningMode, setRunningMode] = useState(null); // RUN | SUBMIT | null
  const [execResult, setExecResult] = useState(null);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(true);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => {
    let mounted = true;
    const loadAll = async () => {
      try {
        setLoading(true);
        setExecResult(null);
        setSolution(null);
        setLeftTab('DESCRIPTION');
        const detail = await getPsProblemDetailApi(slug);
        if (!mounted) return;
        setProblem(detail);

        const initialCodes = {
          JAVA: detail.starterCodeJava || '// Write Java 21 Main class here\n',
          PYTHON: detail.starterCodePython || '# Write Python 3 code here\n',
          JAVASCRIPT: detail.starterCodeJs || '// Write Node.js code here\n'
        };
        setCodeByLang(initialCodes);

        const supported = (detail.supportedLanguages || 'JAVA,PYTHON,JAVASCRIPT').split(',').map((s) => s.trim());
        const defLang = supported.includes('JAVA') ? 'JAVA' : supported[0] || 'JAVA';
        setLanguage(defLang);
        setCustomInput(detail.sampleTestCases?.[0]?.inputData || '');

        if (detail.hintsUnlocked > 0) {
          setHintLevel(detail.hintsUnlocked);
          getPsHintsApi(slug, detail.hintsUnlocked).then((h) => mounted && setHints(h)).catch(() => {});
        } else {
          setHintLevel(0);
          setHints([]);
        }

        getPsProblemSubmissionsApi(slug).then((s) => mounted && setSubmissions(s)).catch(() => {});

        if (assessmentId) {
          getPsAssessmentDetailApi(assessmentId)
            .then((a) => {
              if (!mounted) return;
              setAssessment(a);
              if (a.expiresAt && a.status === 'IN_PROGRESS') {
                const secs = Math.max(0, Math.floor((new Date(a.expiresAt) - Date.now()) / 1000));
                setRemainingSeconds(secs);
              }
            })
            .catch(() => {});
        }
      } catch (err) {
        showToast('danger', err.response?.data?.message || 'Failed to load problem details.');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    loadAll();
    return () => { mounted = false; };
  }, [slug, assessmentId]);

  useEffect(() => {
    if (remainingSeconds === null || remainingSeconds <= 0) return;
    const t = setInterval(() => {
      setRemainingSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [remainingSeconds]);

  const hintsBlockedByInterview = Boolean(assessment && assessment.hintsDisabled);
  const currentCode = codeByLang[language] ?? '';
  const activeTheme = editorThemeOverride || (isDark ? 'vs-dark' : 'light');

  const handleToggleBookmark = async () => {
    if (!problem) return;
    try {
      if (problem.bookmarked) {
        await removePsBookmarkApi(problem.id);
        setProblem({ ...problem, bookmarked: false });
        showToast('info', 'Removed from bookmarks.');
      } else {
        await addPsBookmarkApi(problem.id);
        setProblem({ ...problem, bookmarked: true });
        showToast('success', 'Problem bookmarked.');
      }
    } catch (err) {
      showToast('danger', err.response?.data?.message || 'Unable to update bookmark.');
    }
  };

  const handleUnlockHint = async (targetLevel) => {
    if (hintsBlockedByInterview) return;
    try {
      const data = await getPsHintsApi(slug, targetLevel);
      setHints(data);
      setHintLevel(targetLevel);
    } catch (err) {
      showToast('danger', err.response?.data?.message || 'Unable to unlock hint.');
    }
  };

  const handleRevealSolution = async () => {
    if (hintsBlockedByInterview) return;
    try {
      const sol = await getPsSolutionApi(slug);
      setSolution(sol);
    } catch (err) {
      showToast('danger', err.response?.data?.message || 'Official solution unavailable.');
    }
  };

  const handleRun = async () => {
    if (runningMode) return;
    setRunningMode('RUN');
    try {
      const res = await runPsCodeApi(slug, {
        language,
        code: currentCode,
        customInput: useCustomInput ? customInput : ''
      });
      setExecResult(res);
    } catch (err) {
      showToast('danger', err.response?.data?.message || err.message || 'Execution failed.');
    } finally {
      setRunningMode(null);
    }
  };

  const handleSubmit = async () => {
    if (runningMode) return;
    setRunningMode('SUBMIT');
    try {
      const res = await submitPsCodeApi(slug, {
        language,
        code: currentCode,
        assessmentId
      });
      setExecResult(res);
      if (res.verdict === 'ACCEPTED') {
        setProblem((prev) => (prev ? { ...prev, userStatus: 'SOLVED' } : prev));
        showToast('success', 'Accepted! All sample & hidden test cases passed.');
      } else {
        setProblem((prev) => (prev && prev.userStatus !== 'SOLVED' ? { ...prev, userStatus: 'ATTEMPTED' } : prev));
        showToast('warning', `Verdict: ${res.verdict} (${res.passedTestCases}/${res.totalTestCases} passed)`);
      }
      const subs = await getPsProblemSubmissionsApi(slug).catch(() => []);
      setSubmissions(subs);
      if (assessmentId) {
        getPsAssessmentDetailApi(assessmentId).then(setAssessment).catch(() => {});
      }
    } catch (err) {
      showToast('danger', err.response?.data?.message || err.message || 'Submission failed.');
    } finally {
      setRunningMode(null);
    }
  };

  const handleFormat = () => {
    if (editorRef.current) {
      editorRef.current.getAction('editor.action.formatDocument')?.run();
    }
  };

  const handleResetStarter = () => {
    if (!problem) return;
    const starter = language === 'PYTHON'
      ? problem.starterCodePython
      : language === 'JAVASCRIPT'
        ? problem.starterCodeJs
        : problem.starterCodeJava;
    setCodeByLang((prev) => ({ ...prev, [language]: starter || '' }));
    showToast('info', `Reset ${language} code to starter template.`);
  };

  const handleCopyCode = () => {
    navigator.clipboard?.writeText(currentCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const formatTimer = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const getDiffColor = (d) => {
    if (d === 'Hard') return { bg: 'rgba(220, 38, 38, 0.14)', color: '#DC2626' };
    if (d === 'Medium') return { bg: 'rgba(212, 160, 23, 0.18)', color: '#B4820C' };
    return { bg: 'rgba(22, 163, 74, 0.14)', color: '#16A34A' };
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border" style={{ color: '#14213D' }} role="status" />
      </div>
    );
  }

  if (!problem) {
    return (
      <div className="container py-5 text-center">
        <h4>Problem not found</h4>
        <Link to="/problem-solving/problems" className="btn-navy px-4 py-2 mt-2 d-inline-block text-decoration-none">Back to Catalog</Link>
      </div>
    );
  }

  const supportedSet = (problem.supportedLanguages || 'JAVA,PYTHON,JAVASCRIPT')
    .split(',')
    .map((s) => s.trim().toUpperCase());

  const diffStyle = getDiffColor(problem.difficulty);

  return (
    <div className="container-fluid px-3 px-lg-4 py-3" style={{ maxWidth: '1480px' }}>
      {/* Top Breadcrumb + Interview Banner */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div className="d-flex align-items-center gap-3">
          <Link
            to={assessmentId ? '/problem-solving/assessments' : '/problem-solving/problems'}
            className="text-decoration-none small fw-semibold d-inline-flex align-items-center gap-1.5 text-secondary"
          >
            <ArrowLeft size={15} /> {assessmentId ? 'Back to Assessment' : 'All Problems'}
          </Link>
          <span className="text-secondary">/</span>
          <span className="small fw-bold" style={{ color: 'var(--text-primary)' }}>{problem.title}</span>
        </div>

        {assessment && (
          <div
            className="px-3 py-1.5 rounded-pill d-inline-flex align-items-center gap-3 small fw-bold"
            style={{ backgroundColor: '#14213D', color: '#D4A017', border: '1px solid rgba(212,160,23,0.45)' }}
          >
            <span className="d-inline-flex align-items-center gap-1"><Lock size={13} /> Interview Mode</span>
            <span>Solved: {assessment.solvedQuestions}/{assessment.totalQuestions}</span>
            {remainingSeconds !== null && (
              <span className="d-inline-flex align-items-center gap-1 text-white">
                <Timer size={14} color="#38BDF8" /> {formatTimer(remainingSeconds)}
              </span>
            )}
          </div>
        )}
      </div>

      {toast && (
        <div className={`alert alert-${toast.type} py-2 px-3 small fw-semibold mb-3`}>
          {toast.message}
        </div>
      )}

      <div className="row g-3">
        {/* LEFT PANE: DETAILS / HINTS / SOLUTION / SUBMISSIONS */}
        <div className="col-lg-5">
          <div className="border rounded-3 overflow-hidden shadow-sm h-100 d-flex flex-column" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
            {/* Tabs */}
            <div className="d-flex flex-wrap border-bottom px-2 pt-2 gap-1" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
              {[
                { id: 'DESCRIPTION', label: 'Description', icon: BookOpen },
                { id: 'HINTS', label: `Hints (${problem.totalHintsCount})`, icon: Lightbulb },
                { id: 'SOLUTION', label: 'Solution', icon: Wand2 },
                { id: 'SUBMISSIONS', label: `Submissions (${submissions.length})`, icon: History }
              ].map((t) => {
                const Icon = t.icon;
                const active = leftTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setLeftTab(t.id)}
                    className="btn btn-sm px-3 py-2 fw-semibold d-inline-flex align-items-center gap-1.5 border-0"
                    style={{
                      borderBottom: active ? '2px solid #D4A017' : '2px solid transparent',
                      borderRadius: '6px 6px 0 0',
                      color: active ? '#D4A017' : 'var(--text-secondary)',
                      backgroundColor: active ? 'var(--bg-card)' : 'transparent',
                      fontSize: '0.82rem'
                    }}
                  >
                    <Icon size={14} /> {t.label}
                  </button>
                );
              })}
            </div>

            <div className="p-4 flex-grow-1" style={{ overflowY: 'auto', maxHeight: '78vh' }}>
              {leftTab === 'DESCRIPTION' && (
                <>
                  <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
                    <div>
                      <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                        <span className="px-2.5 py-0.5 rounded fw-bold" style={{ fontSize: '0.75rem', backgroundColor: diffStyle.bg, color: diffStyle.color }}>
                          {problem.difficulty}
                        </span>
                        <span className="badge bg-secondary-subtle text-secondary-emphasis">{problem.categoryName}</span>
                        {problem.userStatus === 'SOLVED' && (
                          <span className="badge bg-success d-inline-flex align-items-center gap-1">
                            <CheckCircle2 size={12} /> Solved
                          </span>
                        )}
                      </div>
                      <h2 className="h4 fw-bold mb-0" style={{ color: 'var(--text-primary)' }}>{problem.title}</h2>
                    </div>

                    <button
                      type="button"
                      onClick={handleToggleBookmark}
                      className="btn btn-sm border d-inline-flex align-items-center gap-1"
                      style={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
                    >
                      <Bookmark size={14} fill={problem.bookmarked ? '#D4A017' : 'none'} color={problem.bookmarked ? '#D4A017' : 'currentColor'} />
                      <span>{problem.bookmarked ? 'Saved' : 'Bookmark'}</span>
                    </button>
                  </div>

                  <p className="small mb-4" style={{ color: 'var(--text-primary)', lineHeight: 1.65, whiteSpace: 'pre-line' }}>
                    {problem.description}
                  </p>

                  <div className="row g-2 mb-4">
                    <div className="col-sm-6">
                      <div className="p-2.5 border rounded-2 small" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
                        <div className="fw-bold text-secondary mb-1" style={{ fontSize: '0.72rem' }}>INPUT FORMAT</div>
                        <div style={{ whiteSpace: 'pre-line' }}>{problem.inputFormat}</div>
                      </div>
                    </div>
                    <div className="col-sm-6">
                      <div className="p-2.5 border rounded-2 small" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
                        <div className="fw-bold text-secondary mb-1" style={{ fontSize: '0.72rem' }}>OUTPUT FORMAT</div>
                        <div style={{ whiteSpace: 'pre-line' }}>{problem.outputFormat}</div>
                      </div>
                    </div>
                    <div className="col-12">
                      <div className="p-2.5 border rounded-2 small" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
                        <div className="fw-bold text-secondary mb-1" style={{ fontSize: '0.72rem' }}>CONSTRAINTS</div>
                        <code>{problem.constraints}</code>
                      </div>
                    </div>
                    <div className="col-6">
                      <div className="p-2 border rounded-2 small" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
                        <span className="text-secondary">Expected Time:</span> <strong>{problem.expectedTimeComplexity || 'Optimal'}</strong>
                      </div>
                    </div>
                    <div className="col-6">
                      <div className="p-2 border rounded-2 small" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
                        <span className="text-secondary">Expected Space:</span> <strong>{problem.expectedSpaceComplexity || 'Optimal'}</strong>
                      </div>
                    </div>
                  </div>

                  <h6 className="fw-bold small mb-2" style={{ color: 'var(--text-primary)' }}>
                    Sample Examples ({problem.sampleTestCases?.length || 0} of {problem.totalTestCasesCount} total test cases)
                  </h6>
                  <div className="d-flex flex-column gap-2.5">
                    {(problem.sampleTestCases || []).map((tc, idx) => (
                      <div key={tc.id || idx} className="p-3 border rounded-2 small" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
                        <div className="fw-bold mb-1.5" style={{ color: '#D4A017' }}>Example {idx + 1}</div>
                        <div className="mb-1">
                          <span className="text-secondary fw-semibold">Input:</span>
                          <pre className="p-2 rounded mt-1 mb-1" style={{ backgroundColor: 'var(--bg-card)', fontSize: '0.8rem' }}>{tc.inputData}</pre>
                        </div>
                        <div className="mb-1">
                          <span className="text-secondary fw-semibold">Expected Output:</span>
                          <pre className="p-2 rounded mt-1 mb-1" style={{ backgroundColor: 'var(--bg-card)', fontSize: '0.8rem' }}>{tc.expectedOutput}</pre>
                        </div>
                        {tc.explanation && (
                          <div className="text-secondary mt-1"><strong>Explanation:</strong> {tc.explanation}</div>
                        )}
                      </div>
                    ))}
                  </div>
                </>
              )}

              {leftTab === 'HINTS' && (
                <div>
                  {hintsBlockedByInterview ? (
                    <div className="p-4 border rounded-3 text-center" style={{ backgroundColor: 'var(--bg-main)' }}>
                      <Lock size={28} color="#D4A017" className="mb-2" />
                      <h6 className="fw-bold">Hints Disabled in Interview Mode</h6>
                      <p className="small text-secondary mb-0">Complete or finish the timed interview assessment to unlock hints.</p>
                    </div>
                  ) : (
                    <>
                      <h6 className="fw-bold mb-2">Progressive Hint System</h6>
                      <p className="small text-secondary mb-3">Unlock hints step-by-step only when you need a nudge.</p>
                      <div className="d-flex flex-wrap gap-2 mb-3">
                        {[1, 2, 3].map((lvl) => (
                          <button
                            key={lvl}
                            type="button"
                            disabled={hintLevel >= lvl}
                            onClick={() => handleUnlockHint(lvl)}
                            className="btn btn-sm fw-semibold"
                            style={{
                              backgroundColor: hintLevel >= lvl ? '#14213D' : 'var(--bg-main)',
                              color: hintLevel >= lvl ? '#D4A017' : 'var(--text-primary)',
                              border: '1px solid var(--border-color)',
                              borderRadius: '8px'
                            }}
                          >
                            {hintLevel >= lvl ? `Hint ${lvl} Unlocked` : `Reveal Hint ${lvl}`}
                          </button>
                        ))}
                      </div>
                      <div className="d-flex flex-column gap-2">
                        {hints.map((h) => (
                          <div key={h.hintLevel} className="p-3 border rounded-2 small" style={{ backgroundColor: 'rgba(212, 160, 23, 0.08)', borderColor: 'rgba(212, 160, 23, 0.35)' }}>
                            <div className="fw-bold mb-1" style={{ color: '#B4820C' }}>Hint {h.hintLevel}: {h.title}</div>
                            <div style={{ color: 'var(--text-primary)' }}>{h.content}</div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}

              {leftTab === 'SOLUTION' && (
                <div>
                  {hintsBlockedByInterview ? (
                    <div className="p-4 border rounded-3 text-center" style={{ backgroundColor: 'var(--bg-main)' }}>
                      <Lock size={28} color="#DC2626" className="mb-2" />
                      <h6 className="fw-bold">Official Solution Locked During Timed Interview</h6>
                      <p className="small text-secondary mb-0">Solutions become visible once the timed assessment ends.</p>
                    </div>
                  ) : !solution ? (
                    <div className="p-4 border rounded-3 text-center" style={{ backgroundColor: 'var(--bg-main)' }}>
                      <Wand2 size={28} color="#D4A017" className="mb-2" />
                      <h6 className="fw-bold">Ready to View Official Solution?</h6>
                      <p className="small text-secondary mb-3">
                        Try solving or unlocking hints first. Click below to reveal the Brute Force approach, Optimized algorithm, Java/Python/JS code, and step-by-step Dry Run.
                      </p>
                      <button
                        type="button"
                        onClick={handleRevealSolution}
                        className="btn btn-sm px-4 py-2 fw-bold"
                        style={{ backgroundColor: '#14213D', color: '#D4A017', borderRadius: '8px' }}
                      >
                        Reveal Official Solution &amp; Explanation
                      </button>
                    </div>
                  ) : (
                    <div className="d-flex flex-column gap-3 small">
                      <div className="p-3 border rounded-2" style={{ backgroundColor: 'var(--bg-main)' }}>
                        <div className="fw-bold text-secondary mb-1">1. Brute Force Approach</div>
                        <div>{solution.bruteForceApproach}</div>
                      </div>
                      <div className="p-3 border rounded-2" style={{ backgroundColor: 'var(--bg-main)' }}>
                        <div className="fw-bold text-success mb-1">2. Optimized Approach</div>
                        <div>{solution.optimizedApproach}</div>
                      </div>
                      <div className="row g-2">
                        <div className="col-6">
                          <div className="p-2 border rounded-2"><strong>Time:</strong> {solution.timeComplexity}</div>
                        </div>
                        <div className="col-6">
                          <div className="p-2 border rounded-2"><strong>Space:</strong> {solution.spaceComplexity}</div>
                        </div>
                      </div>
                      <div className="p-3 border rounded-2" style={{ backgroundColor: 'var(--bg-main)' }}>
                        <div className="fw-bold mb-1" style={{ color: '#D4A017' }}>Step-by-Step Dry Run</div>
                        <div>{solution.dryRun}</div>
                      </div>
                      <div>
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <div className="btn-group btn-group-sm">
                            {['JAVA', 'PYTHON', 'JAVASCRIPT'].map((sl) => (
                              <button
                                key={sl}
                                type="button"
                                className={`btn ${solLangTab === sl ? 'btn-dark' : 'btn-outline-secondary'}`}
                                onClick={() => setSolLangTab(sl)}
                              >
                                {sl}
                              </button>
                            ))}
                          </div>
                          <button
                            type="button"
                            className="btn btn-sm fw-semibold"
                            style={{ backgroundColor: '#D4A017', color: '#14213D' }}
                            onClick={() => {
                              const code = solLangTab === 'PYTHON'
                                ? solution.pythonSolution
                                : solLangTab === 'JAVASCRIPT'
                                  ? solution.javascriptSolution
                                  : solution.javaSolution;
                              setLanguage(solLangTab);
                              setCodeByLang((prev) => ({ ...prev, [solLangTab]: code }));
                              showToast('info', `Loaded ${solLangTab} reference solution into editor.`);
                            }}
                          >
                            Load into Editor
                          </button>
                        </div>
                        <pre className="p-3 rounded" style={{ backgroundColor: '#0B1120', color: '#E2E8F0', fontSize: '0.78rem', whiteSpace: 'pre-wrap' }}>
                          {solLangTab === 'PYTHON'
                            ? solution.pythonSolution
                            : solLangTab === 'JAVASCRIPT'
                              ? solution.javascriptSolution
                              : solution.javaSolution}
                        </pre>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {leftTab === 'SUBMISSIONS' && (
                <div>
                  <h6 className="fw-bold mb-3">Your Submission History</h6>
                  {submissions.length === 0 ? (
                    <div className="small text-secondary">No submissions yet for this problem.</div>
                  ) : (
                    <div className="d-flex flex-column gap-2">
                      {submissions.map((s) => (
                        <div key={s.id} className="p-2.5 border rounded-2 small" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
                          <div className="d-flex justify-content-between align-items-center mb-1">
                            <span className={`badge ${s.verdict === 'ACCEPTED' ? 'bg-success' : s.verdict === 'WRONG_ANSWER' ? 'bg-warning text-dark' : 'bg-danger'}`}>
                              {s.verdict}
                            </span>
                            <span className="text-secondary">{s.language} • {s.passedTestCases}/{s.totalTestCases} tests • {s.executionTimeMs || 0} ms</span>
                          </div>
                          <div className="d-flex justify-content-between align-items-center">
                            <span className="text-secondary" style={{ fontSize: '0.72rem' }}>
                              {s.submittedAt ? new Date(s.submittedAt).toLocaleString() : ''} • {Math.round((s.memoryUsageKb || 16384) / 1024)} MB
                            </span>
                            <button
                              type="button"
                              className="btn btn-sm btn-link p-0 text-decoration-none fw-semibold"
                              onClick={() => {
                                setLanguage(s.language);
                                setCodeByLang((prev) => ({ ...prev, [s.language]: s.submittedCode }));
                                showToast('info', 'Restored submitted code into editor.');
                              }}
                            >
                              Load Code
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT PANE: MONACO EDITOR + SANDBOX EXECUTION CONSOLE */}
        <div className="col-lg-7 d-flex flex-column gap-3">
          <div className="border rounded-3 overflow-hidden shadow-sm" style={{ borderColor: 'rgba(212, 160, 23, 0.35)', backgroundColor: '#0F172A' }}>
            {/* Editor Toolbar */}
            <div className="px-3 py-2 d-flex flex-wrap justify-content-between align-items-center gap-2" style={{ backgroundColor: '#14213D', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
              <div className="d-flex align-items-center gap-2">
                <select
                  aria-label="Select Programming Language"
                  className="form-select form-select-sm fw-semibold"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  style={{ width: '185px', backgroundColor: '#0F172A', color: '#E2E8F0', borderColor: '#334155' }}
                >
                  {LANG_OPTIONS.filter((l) => supportedSet.includes(l.id)).map((l) => (
                    <option key={l.id} value={l.id}>{l.label}</option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => setEditorThemeOverride(activeTheme === 'vs-dark' ? 'light' : 'vs-dark')}
                  className="btn btn-sm py-1 px-2 text-light border border-secondary"
                  style={{ fontSize: '0.74rem' }}
                >
                  {activeTheme === 'vs-dark' ? 'Light IDE' : 'Dark IDE'}
                </button>
              </div>

              <div className="d-flex flex-wrap align-items-center gap-1.5">
                <button type="button" onClick={handleFormat} className="btn btn-sm py-1 px-2 text-light border border-secondary d-inline-flex align-items-center gap-1" style={{ fontSize: '0.75rem' }}>
                  <Wand2 size={13} /> Format
                </button>
                <button type="button" onClick={handleCopyCode} className="btn btn-sm py-1 px-2 text-light border border-secondary d-inline-flex align-items-center gap-1" style={{ fontSize: '0.75rem' }}>
                  {copied ? <Check size={13} /> : <Copy size={13} />} {copied ? 'Copied' : 'Copy'}
                </button>
                <button type="button" onClick={handleResetStarter} className="btn btn-sm py-1 px-2 text-light border border-secondary d-inline-flex align-items-center gap-1" style={{ fontSize: '0.75rem' }}>
                  <RotateCcw size={13} /> Reset
                </button>
                <button
                  type="button"
                  disabled={Boolean(runningMode)}
                  onClick={handleRun}
                  className="btn btn-sm py-1 px-3 fw-semibold d-inline-flex align-items-center gap-1"
                  style={{ backgroundColor: '#1E293B', color: '#38BDF8', border: '1px solid rgba(56,189,248,0.5)', borderRadius: '8px' }}
                >
                  <Play size={13} /> {runningMode === 'RUN' ? 'Running...' : 'Run Code'}
                </button>
                <button
                  type="button"
                  disabled={Boolean(runningMode)}
                  onClick={handleSubmit}
                  className="btn btn-sm py-1 px-3 fw-bold d-inline-flex align-items-center gap-1"
                  style={{ backgroundColor: '#D4A017', color: '#14213D', border: 'none', borderRadius: '8px' }}
                >
                  <Send size={13} /> {runningMode === 'SUBMIT' ? 'Grading...' : 'Submit'}
                </button>
              </div>
            </div>

            <Editor
              height="390px"
              language={LANG_OPTIONS.find((l) => l.id === language)?.monacoLang || 'java'}
              theme={activeTheme}
              value={currentCode}
              onChange={(val) => setCodeByLang((prev) => ({ ...prev, [language]: val || '' }))}
              onMount={(editor) => { editorRef.current = editor; }}
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                automaticLayout: true,
                autoIndent: 'full',
                scrollBeyondLastLine: false,
                tabSize: 4
              }}
            />
          </div>

          {/* Custom Input + Execution Results Console */}
          <div className="p-3 border rounded-3 shadow-sm" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
              <div className="form-check form-switch mb-0">
                <input
                  id="customInputSwitch"
                  type="checkbox"
                  className="form-check-input"
                  checked={useCustomInput}
                  onChange={(e) => setUseCustomInput(e.target.checked)}
                />
                <label htmlFor="customInputSwitch" className="form-check-label small fw-semibold">
                  Run with Custom Input (stdin)
                </label>
              </div>
              <span className="small text-secondary" style={{ fontSize: '0.73rem' }}>
                Executed in isolated remote container sandbox
              </span>
            </div>

            {useCustomInput && (
              <textarea
                className="form-control form-control-sm mb-3"
                rows={3}
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                placeholder="Enter custom stdin..."
                style={{ fontFamily: 'Consolas, monospace', fontSize: '0.82rem' }}
              />
            )}

            {runningMode ? (
              <div className="py-4 text-center small text-secondary">
                <div className="spinner-border spinner-border-sm me-2" role="status" />
                Compiling and running inside isolated {language} sandbox container...
              </div>
            ) : !execResult ? (
              <div className="small text-secondary py-2">
                Click <strong>Run Code</strong> to test sample cases, or <strong>Submit</strong> to grade against all sample + hidden test cases.
              </div>
            ) : (
              <div>
                <div
                  className="p-2.5 rounded mb-3 d-flex flex-wrap justify-content-between align-items-center gap-2"
                  style={{
                    backgroundColor: execResult.verdict === 'ACCEPTED' ? 'rgba(22, 163, 74, 0.12)' : execResult.verdict === 'WRONG_ANSWER' ? 'rgba(217, 119, 6, 0.14)' : 'rgba(220, 38, 38, 0.12)',
                    border: `1px solid ${execResult.verdict === 'ACCEPTED' ? '#16A34A' : execResult.verdict === 'WRONG_ANSWER' ? '#D97706' : '#DC2626'}`
                  }}
                >
                  <div className="d-flex align-items-center gap-2">
                    {execResult.verdict === 'ACCEPTED' ? <CheckCircle2 size={18} color="#16A34A" /> : execResult.verdict === 'WRONG_ANSWER' ? <AlertTriangle size={18} color="#D97706" /> : <XCircle size={18} color="#DC2626" />}
                    <div>
                      <span className="fw-bold small me-2">{execResult.verdict}</span>
                      <span className="small">{execResult.passedTestCases}/{execResult.totalTestCases} Passed</span>
                    </div>
                  </div>
                  <span className="small text-secondary fw-semibold">
                    {execResult.executionTimeMs} ms • {Math.round((execResult.memoryUsageKb || 16384) / 1024)} MB
                  </span>
                </div>

                {execResult.diagnosticMessage && execResult.verdict !== 'ACCEPTED' && (
                  <pre className="p-2.5 rounded small mb-3" style={{ backgroundColor: '#0B1120', color: '#FCA5A5', fontSize: '0.78rem', whiteSpace: 'pre-wrap' }}>
                    {execResult.diagnosticMessage}
                  </pre>
                )}

                <div className="row g-2">
                  {(execResult.testResults || []).map((tr) => (
                    <div key={tr.testNumber} className="col-md-6">
                      <div className="p-2.5 border rounded-2 small" style={{ backgroundColor: 'var(--bg-main)', borderColor: tr.passed ? 'rgba(22,163,74,0.4)' : 'rgba(220,38,38,0.4)' }}>
                        <div className="d-flex justify-content-between fw-bold mb-1">
                          <span>
                            Test #{tr.testNumber} {!tr.isSample && '(Hidden)'}
                          </span>
                          <span className={tr.passed ? 'text-success' : 'text-danger'}>
                            {tr.passed ? 'Passed' : 'Failed'} ({tr.executionTimeMs}ms)
                          </span>
                        </div>
                        {tr.isSample ? (
                          <>
                            <div className="text-secondary"><strong>Input:</strong> <code>{tr.input}</code></div>
                            {tr.expectedOutput !== null && (
                              <div className="text-secondary"><strong>Expected:</strong> <code>{tr.expectedOutput}</code></div>
                            )}
                            <div className="text-secondary"><strong>Output:</strong> <code>{tr.actualOutput || tr.errorMessage}</code></div>
                          </>
                        ) : (
                          <div className="text-secondary fst-italic">
                            Hidden test case validated server-side ({tr.passed ? 'Output matched' : tr.errorMessage || 'Mismatch'}).
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
