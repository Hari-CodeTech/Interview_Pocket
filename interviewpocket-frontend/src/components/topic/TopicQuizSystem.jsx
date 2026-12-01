import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  generateQuizSessionApi,
  checkQuizAnswerApi,
  submitQuizAttemptApi,
  getUserQuizAttemptsApi,
  updateCardProgressApi
} from '../../services/subjectService';
import BulletPointsRenderer from '../common/BulletPointsRenderer';
import api from '../../services/api';
import ConnectGeminiModal from './ConnectGeminiModal';
import { getStoredGeminiKey, generateGeminiQuiz } from '../../services/geminiQuizService';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Clock,
  RotateCcw,
  BarChart2,
  Layers,
  AlertCircle,
  Zap,
  Check,
  X,
  Plus,
  Eye,
  ChevronLeft,
  ChevronRight,
  Key,
  Sparkles,
  Database,
  Cpu,
  Settings
} from 'lucide-react';

export default function TopicQuizSystem({ topic, subject, allTopics = [] }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Navigation
  const subjectSlug = subject?.slug || 'core-java';
  const topicIdx = allTopics.findIndex((t) => t.id === topic.id || t.slug === topic.slug);
  const prevTopic = topicIdx > 0 ? allTopics[topicIdx - 1] : null;
  const nextTopic = topicIdx >= 0 && topicIdx < allTopics.length - 1 ? allTopics[topicIdx + 1] : null;

  // Quiz session state
  const [session, setSession] = useState(null);
  const [loadingSession, setLoadingSession] = useState(true);
  const [sessionError, setSessionError] = useState(null);
  const [quizSource, setQuizSource] = useState('BACKEND_DB'); // 'AI_GEMINI' | 'BACKEND_DB'
  const [showGeminiModal, setShowGeminiModal] = useState(false);
  const [hasGeminiKey, setHasGeminiKey] = useState(() => Boolean(getStoredGeminiKey()));
  const [fallbackNotice, setFallbackNotice] = useState(null);
  const [generatingAi, setGeneratingAi] = useState(false);

  // Active quiz gameplay state
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({}); // questionId -> selectedOptionId
  const [checkedAnswers, setCheckedAnswers] = useState({}); // questionId -> { isCorrect, correctOptionId, correctOptionLabel, explanation }
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Timer
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [timerActive, setTimerActive] = useState(false);

  // Result summary
  const [attemptResult, setAttemptResult] = useState(null);

  // Past Attempts History
  const [showHistory, setShowHistory] = useState(false);
  const [pastAttempts, setPastAttempts] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Mode: Instant Check vs Exam Mode
  const [instantCheckMode, setInstantCheckMode] = useState(true);

  // Admin state
  const isAdmin = user?.role === 'ADMIN' || user?.email === 'admin@interviewpocket.com';
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminSaving, setAdminSaving] = useState(false);
  const [newQuestionData, setNewQuestionData] = useState({
    questionText: '',
    codeSnippet: '',
    difficulty: 'BEGINNER',
    hint: '',
    explanation: '',
    options: [
      { text: '', isCorrect: true },
      { text: '', isCorrect: false },
      { text: '', isCorrect: false },
      { text: '', isCorrect: false }
    ]
  });

  // Load a brand new randomized quiz session (AI Gemini or Backend 10-15 DB)
  const startNewQuiz = async (preferredSource = null) => {
    try {
      setLoadingSession(true);
      setSessionError(null);
      setFallbackNotice(null);
      setIsSubmitted(false);
      setAttemptResult(null);
      setSelectedAnswers({});
      setCheckedAnswers({});
      setCurrentIndex(0);
      setSecondsElapsed(0);

      const storedKey = getStoredGeminiKey();
      setHasGeminiKey(Boolean(storedKey));

      const shouldUseAi = preferredSource === 'AI_GEMINI' || (!preferredSource && Boolean(storedKey));

      // Attempt AI generation if key is present and not explicitly asking for DB
      if (shouldUseAi && storedKey) {
        try {
          setGeneratingAi(true);
          const aiSession = await generateGeminiQuiz({
            topicTitle: topic.title,
            subjectTitle: subject?.name || 'Software Engineering',
            count: 10
          });
          setSession(aiSession);
          setQuizSource('AI_GEMINI');
          setTimerActive(true);
          setLoadingSession(false);
          setGeneratingAi(false);
          return;
        } catch (geminiErr) {
          console.warn('Gemini AI generation failed, falling back to database questions:', geminiErr);
          setFallbackNotice(
            `Google Gemini: ${geminiErr.message || 'Service unreachable'}. Seamlessly loaded 10-15 verified questions from database.`
          );
        } finally {
          setGeneratingAi(false);
        }
      }

      // Backend Database Mode (10-15 verified questions)
      let sessionData = await generateQuizSessionApi({
        topicSlug: topic.slug,
        subjectSlug: subjectSlug,
        limit: 12
      });

      // If no questions specific to this topic, fallback to subject-level pool
      if (!sessionData || !sessionData.questions || sessionData.questions.length === 0) {
        sessionData = await generateQuizSessionApi({
          subjectSlug: subjectSlug,
          limit: 12
        });
      }

      if (!sessionData || !sessionData.questions || sessionData.questions.length === 0) {
        setSessionError('No quiz questions currently available in database. Please check backend connection.');
      } else {
        setSession(sessionData);
        setQuizSource('BACKEND_DB');
        setTimerActive(true);
      }
    } catch (err) {
      console.error('Failed to load quiz session:', err);
      setSessionError('Failed to generate randomized quiz. Please verify backend connection.');
    } finally {
      setLoadingSession(false);
      setGeneratingAi(false);
    }
  };

  useEffect(() => {
    if (topic) {
      startNewQuiz();
    }
  }, [topic]);

  // Timer interval
  useEffect(() => {
    let timer;
    if (timerActive && !isSubmitted) {
      timer = setInterval(() => {
        setSecondsElapsed((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [timerActive, isSubmitted]);

  // Load past attempts
  const loadPastAttempts = async () => {
    if (!user?.id) return;
    try {
      setLoadingHistory(true);
      const attempts = await getUserQuizAttemptsApi(user.id);
      const topicAttempts = (attempts || []).filter(
        (a) => a.topicId === topic.id || a.topicSlug === topic.slug
      );
      setPastAttempts(topicAttempts);
    } catch (err) {
      console.error('Failed to load past attempts:', err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleToggleHistory = () => {
    if (!showHistory) {
      loadPastAttempts();
    }
    setShowHistory((prev) => !prev);
  };

  // Option selection
  const handleSelectOption = async (optionId) => {
    if (isSubmitted) return;

    const currentQ = session?.questions[currentIndex];
    if (!currentQ) return;

    const newSelections = { ...selectedAnswers, [currentQ.id]: optionId };
    setSelectedAnswers(newSelections);

    // Instant verification
    if (instantCheckMode && !checkedAnswers[currentQ.id]) {
      if (quizSource === 'AI_GEMINI') {
        const selectedOpt = currentQ.options?.find((o) => o.id === optionId);
        const correctOpt = currentQ.options?.find((o) => o.isCorrect);
        const checkRes = {
          isCorrect: Boolean(selectedOpt?.isCorrect),
          correctOptionId: correctOpt?.id,
          correctOptionLabel: correctOpt?.label || correctOpt?.optionLabel || 'A',
          explanation: currentQ.explanation || 'Detailed explanation provided by Google Gemini AI.'
        };
        setCheckedAnswers((prev) => ({
          ...prev,
          [currentQ.id]: checkRes
        }));
      } else {
        try {
          const checkRes = await checkQuizAnswerApi(currentQ.id, optionId);
          setCheckedAnswers((prev) => ({
            ...prev,
            [currentQ.id]: checkRes
          }));
        } catch (err) {
          console.error('Failed to check answer:', err);
        }
      }
    }
  };

  // Submit full quiz
  const handleSubmitQuiz = async () => {
    if (!session || isSubmitted) return;

    try {
      setSubmitting(true);
      setTimerActive(false);

      const checks = { ...checkedAnswers };
      for (const q of session.questions) {
        if (!checks[q.id] && selectedAnswers[q.id]) {
          if (quizSource === 'AI_GEMINI') {
            const selectedOpt = q.options?.find((o) => o.id === selectedAnswers[q.id]);
            const correctOpt = q.options?.find((o) => o.isCorrect);
            checks[q.id] = {
              isCorrect: Boolean(selectedOpt?.isCorrect),
              correctOptionId: correctOpt?.id,
              correctOptionLabel: correctOpt?.label || correctOpt?.optionLabel || 'A',
              explanation: q.explanation || 'Detailed explanation provided by Google Gemini AI.'
            };
          } else {
            try {
              const checkRes = await checkQuizAnswerApi(q.id, selectedAnswers[q.id]);
              checks[q.id] = checkRes;
            } catch (e) {
              console.error('Error checking question:', q.id, e);
            }
          }
        }
      }
      setCheckedAnswers(checks);

      let correctCount = 0;
      let incorrectCount = 0;
      session.questions.forEach((q) => {
        const res = checks[q.id];
        if (res?.isCorrect) {
          correctCount++;
        } else {
          incorrectCount++;
        }
      });

      const total = session.questions.length;
      const scorePct = total > 0 ? Math.round((correctCount / total) * 100) : 0;

      const attemptPayload = {
        userId: user?.id || 1,
        quizId: session.quizId || 99999,
        subjectSlug: subject?.slug || 'core-java',
        topicId: topic.id,
        topicSlug: topic.slug,
        category: `${subject?.name || 'Technical'}${quizSource === 'AI_GEMINI' ? ' (AI Gemini)' : ' (Question Bank)'}`,
        difficulty: session.difficulty || 'GENERAL',
        userAnswersJson: JSON.stringify(selectedAnswers),
        totalQuestions: total,
        correctAnswers: correctCount,
        incorrectAnswers: incorrectCount,
        scorePercentage: scorePct,
        timeTakenSeconds: secondsElapsed
      };

      try {
        const savedAttempt = await submitQuizAttemptApi(attemptPayload);
        await updateCardProgressApi(
          user?.id || 1,
          topic.id,
          'QUIZ',
          scorePct >= 60,
          scorePct
        );
        setAttemptResult({
          total,
          correct: correctCount,
          incorrect: incorrectCount,
          scorePercentage: scorePct,
          timeTaken: secondsElapsed,
          attemptId: savedAttempt?.id
        });
      } catch (saveErr) {
        console.warn('Attempt could not be persisted in backend, using local result:', saveErr);
        setAttemptResult({
          total,
          correct: correctCount,
          incorrect: incorrectCount,
          scorePercentage: scorePct,
          timeTaken: secondsElapsed
        });
      }

      setIsSubmitted(true);
    } catch (err) {
      console.error('Failed to submit quiz attempt:', err);
      alert('Failed to submit quiz attempt.');
    } finally {
      setSubmitting(false);
    }
  };

  // Admin: Save New Question
  const handleAdminSaveQuestion = async (e) => {
    e.preventDefault();
    try {
      setAdminSaving(true);
      const payload = {
        quiz: { id: session?.quizId || 14 },
        topic: { id: topic.id },
        questionText: newQuestionData.questionText,
        codeSnippet: newQuestionData.codeSnippet,
        difficulty: newQuestionData.difficulty,
        hint: newQuestionData.hint,
        explanation: newQuestionData.explanation,
        options: newQuestionData.options.map((opt, idx) => ({
          optionText: opt.text,
          optionLabel: ['A', 'B', 'C', 'D'][idx],
          isCorrect: opt.isCorrect,
          displayOrder: idx + 1
        }))
      };

      await api.post('/quizzes/questions', payload);
      alert('Question added successfully to question pool!');
      setShowAdminModal(false);
      startNewQuiz();
    } catch (err) {
      console.error('Failed to save quiz question:', err);
      alert('Failed to save question.');
    } finally {
      setAdminSaving(false);
    }
  };

  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const remSecs = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remSecs.toString().padStart(2, '0')}`;
  };

  const currentQ = session?.questions[currentIndex];
  const isCurrentChecked = currentQ && checkedAnswers[currentQ.id];

  if (loadingSession) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border" role="status" style={{ width: '3rem', height: '3rem', color: 'var(--color-primary)' }}>
          <span className="visually-hidden">Loading quiz...</span>
        </div>
        <p className="text-secondary small mt-3 fw-medium">
          {generatingAi
            ? 'Connecting to Google Gemini AI to draft 10 customized interview questions...'
            : 'Loading 10-15 randomized questions from verified question bank...'}
        </p>
      </div>
    );
  }

  return (
    <div className="container py-4 py-lg-5" style={{ maxWidth: '1080px' }}>
      {/* Top Breadcrumb & Toolbar */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <Link
          to={`/subjects/${subjectSlug}/topics/${topic.slug}`}
          className="btn btn-sm btn-outline-secondary px-3 py-2 d-inline-flex align-items-center gap-2 text-decoration-none fw-medium"
          style={{ borderRadius: '12px', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
        >
          <ArrowLeft size={16} />
          <span>Back to {topic.title} Overview</span>
        </Link>

        <div className="d-flex align-items-center gap-2 flex-wrap">
          {/* Gemini API Key Trigger Button */}
          {hasGeminiKey ? (
            <button
              type="button"
              onClick={() => setShowGeminiModal(true)}
              className="btn btn-sm px-3 py-2 d-inline-flex align-items-center gap-1.5 fw-semibold"
              style={{
                borderRadius: '12px',
                border: '1px solid rgba(46, 139, 87, 0.4)',
                backgroundColor: 'rgba(46, 139, 87, 0.12)',
                color: '#2E8B57'
              }}
              title="Manage your stored Gemini API Key"
            >
              <Sparkles size={14} />
              <span>Gemini AI Connected</span>
              <Settings size={13} className="ms-1 opacity-75" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowGeminiModal(true)}
              className="btn btn-sm btn-gold px-3 py-2 d-inline-flex align-items-center gap-1.5 fw-bold shadow-sm"
              style={{ borderRadius: '12px' }}
              title="Connect your free Google Gemini API Key for dynamic AI quizzes"
            >
              <Key size={14} />
              <span>Connect Gemini Key (AI Quiz)</span>
            </button>
          )}

          {/* Retake AI vs Retake DB buttons */}
          {hasGeminiKey ? (
            <div className="btn-group" role="group">
              <button
                type="button"
                onClick={() => startNewQuiz('AI_GEMINI')}
                className={`btn btn-sm px-3 py-2 d-inline-flex align-items-center gap-1.5 fw-semibold ${quizSource === 'AI_GEMINI' ? 'btn-navy text-white' : 'btn-outline-secondary'}`}
                style={{ borderRadius: '12px 0 0 12px' }}
                title="Generate fresh AI questions from Gemini"
              >
                <Sparkles size={13} color={quizSource === 'AI_GEMINI' ? '#D4A017' : 'currentColor'} />
                <span>AI Quiz</span>
              </button>
              <button
                type="button"
                onClick={() => startNewQuiz('BACKEND_DB')}
                className={`btn btn-sm px-3 py-2 d-inline-flex align-items-center gap-1.5 fw-semibold ${quizSource === 'BACKEND_DB' ? 'btn-royal text-white' : 'btn-outline-secondary'}`}
                style={{ borderRadius: '0 12px 12px 0' }}
                title="Load 10-15 verified questions from database"
              >
                <Database size={13} />
                <span>DB Bank (10-15 Qs)</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => startNewQuiz('BACKEND_DB')}
              className="btn btn-sm btn-royal text-white px-3 py-2 d-inline-flex align-items-center gap-2 fw-semibold"
              style={{ borderRadius: '12px' }}
            >
              <RotateCcw size={15} />
              <span>New DB Questions (10-15)</span>
            </button>
          )}

          {/* History Button */}
          <button
            type="button"
            onClick={handleToggleHistory}
            className="btn btn-sm btn-outline-secondary px-3 py-2 d-inline-flex align-items-center gap-2 fw-medium"
            style={{ borderRadius: '12px', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
          >
            <BarChart2 size={15} />
            <span>{showHistory ? 'Hide Attempts' : 'Attempts'}</span>
          </button>

          {isAdmin && (
            <button
              onClick={() => setShowAdminModal(true)}
              className="btn btn-sm btn-navy px-3 py-2 d-inline-flex align-items-center gap-2 fw-semibold shadow-sm"
              style={{ borderRadius: '12px' }}
            >
              <Plus size={15} />
              <span>Add MCQ</span>
            </button>
          )}
        </div>
      </div>

      {/* Fallback Notice if Gemini fails */}
      {fallbackNotice && (
        <div
          className="alert alert-warning d-flex align-items-center justify-content-between p-3 mb-4 shadow-sm"
          style={{
            borderRadius: '12px',
            border: '1px solid rgba(212, 160, 23, 0.4)',
            backgroundColor: 'rgba(212, 160, 23, 0.12)'
          }}
        >
          <div className="d-flex align-items-center gap-2 small fw-medium" style={{ color: 'var(--text-primary)' }}>
            <AlertCircle size={18} className="text-warning flex-shrink-0" />
            <span>{fallbackNotice}</span>
          </div>
          <button
            type="button"
            className="btn-close"
            style={{ fontSize: '0.8rem' }}
            onClick={() => setFallbackNotice(null)}
          />
        </div>
      )}

      {/* Main Header Banner: Executive Deep Navy with Royal Gold Accents */}
      <div
        className="p-4 p-md-5 mb-4 position-relative overflow-hidden"
        style={{
          borderRadius: '12px',
          background: 'linear-gradient(135deg, #14213D 0%, #1D3557 100%)',
          color: '#FFFFFF',
          boxShadow: '0 8px 24px rgba(20, 33, 61, 0.12)'
        }}
      >
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3">
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <span className="badge-gold">
              {(subject?.name || 'CORE JAVA').toUpperCase()} • {quizSource === 'AI_GEMINI' ? '✨ GEMINI AI INTERVIEW QUIZ' : '📚 VERIFIED QUESTION BANK'}
            </span>
            <span
              className="badge rounded-pill px-2.5 py-1"
              style={{
                backgroundColor: quizSource === 'AI_GEMINI' ? 'rgba(46, 139, 87, 0.3)' : 'rgba(255, 255, 255, 0.15)',
                color: '#FFFFFF',
                fontSize: '0.75rem',
                fontWeight: 500,
                border: quizSource === 'AI_GEMINI' ? '1px solid rgba(52, 211, 153, 0.4)' : 'none'
              }}
            >
              {session?.questions?.length || 10} Questions / Session
            </span>
            {quizSource === 'AI_GEMINI' && (
              <span
                className="badge rounded-pill px-2 py-0.5"
                style={{
                  backgroundColor: 'rgba(212, 160, 23, 0.25)',
                  color: '#FBBF24',
                  border: '1px solid rgba(212, 160, 23, 0.4)',
                  fontSize: '0.72rem'
                }}
              >
                Model: gemini-1.5-flash
              </span>
            )}
          </div>

          {/* Timer Display */}
          <div
            className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.15)',
              border: '1px solid rgba(255, 255, 255, 0.25)',
              color: '#FFFFFF'
            }}
          >
            <Clock className="text-accent" size={15} />
            <span className="font-monospace fw-bold small">{formatTime(secondsElapsed)}</span>
          </div>
        </div>

        <h1 className="fw-extrabold mb-2 text-white" style={{ fontSize: 'clamp(1.6rem, 3.2vw, 2.3rem)', letterSpacing: '-0.02em' }}>
          {topic.title} — Knowledge Check
        </h1>
        <p className="lead fs-6 mb-3" style={{ color: '#E2E8F0', maxWidth: '750px' }}>
          {quizSource === 'AI_GEMINI'
            ? 'Dynamic questions generated on-the-fly by Google Gemini AI based on your topic. Every attempt challenges your technical depth with fresh interview scenarios.'
            : 'Test your conceptual depth and code-tracing readiness with verified technical questions. Every attempt loads 10-15 randomized questions with shuffled options.'}
        </p>

        {/* Feedback Mode Switch */}
        <div className="d-flex align-items-center gap-3">
          <div className="form-check form-switch mb-0">
            <input
              className="form-check-input"
              type="checkbox"
              id="instantCheckSwitch"
              checked={instantCheckMode}
              disabled={isSubmitted}
              onChange={(e) => setInstantCheckMode(e.target.checked)}
            />
            <label className="form-check-label small text-white opacity-90 fw-semibold" htmlFor="instantCheckSwitch">
              Instant feedback & explanation on answer select
            </label>
          </div>
        </div>
      </div>

      {/* Attempt History Card (Collapsible) */}
      {showHistory && (
        <div
          className="p-4 mb-4"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderRadius: '12px',
            border: '1px solid var(--border-color)',
            boxShadow: 'var(--shadow-subtle)'
          }}
        >
          <h5 className="fw-bold mb-3 d-flex align-items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <BarChart2 className="text-accent" /> Your Past Attempts for this Topic
          </h5>
          {loadingHistory ? (
            <p className="text-secondary small">Loading history...</p>
          ) : pastAttempts.length === 0 ? (
            <p className="text-secondary small mb-0">No recorded attempts yet. Complete this quiz to track your history!</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-sm table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th className="small">Date</th>
                    <th className="small">Score</th>
                    <th className="small">Result</th>
                    <th className="small">Time Taken</th>
                  </tr>
                </thead>
                <tbody>
                  {pastAttempts.map((att, i) => (
                    <tr key={att.id || i}>
                      <td className="small text-secondary">
                        {att.attemptDate ? new Date(att.attemptDate).toLocaleDateString() : 'Recent'}
                      </td>
                      <td className="small fw-bold">
                        {att.correctAnswers}/{att.totalQuestions} ({Math.round(att.scorePercentage || 0)}%)
                      </td>
                      <td>
                        <span
                          className={`badge rounded-pill px-2.5 py-1 small fw-semibold ${
                            att.scorePercentage >= 60 ? 'badge-completed text-white' : 'badge-gold'
                          }`}
                        >
                          {att.scorePercentage >= 60 ? 'PASSED' : 'NEEDS PRACTICE'}
                        </span>
                      </td>
                      <td className="small font-monospace text-secondary">
                        {formatTime(att.timeTakenSeconds || 0)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Final Results Summary Card (After Submission) */}
      {isSubmitted && attemptResult && (
        <div
          className="p-4 p-md-5 mb-4 text-center animate__animated animate__fadeIn"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderRadius: '12px',
            border: `2px solid ${attemptResult.scorePercentage >= 60 ? '#2E8B57' : '#D4A017'}`,
            boxShadow: 'var(--shadow-subtle)'
          }}
        >
          <div
            className="rounded-circle d-inline-flex align-items-center justify-content-center p-3 mb-3 text-white shadow-sm"
            style={{
              backgroundColor: attemptResult.scorePercentage >= 60 ? '#2E8B57' : '#D4A017',
              width: '64px',
              height: '64px'
            }}
          >
            <Award size={32} />
          </div>

          <h3 className="fw-extrabold mb-1" style={{ color: 'var(--text-primary)' }}>
            {attemptResult.scorePercentage >= 60 ? 'Quiz Completed Successfully!' : 'Quiz Completed — Keep Practicing!'}
          </h3>
          <p className="text-secondary small mb-4">
            You scored <strong>{attemptResult.scorePercentage}%</strong> ({attemptResult.correct} of {attemptResult.total} questions correct) in {formatTime(attemptResult.timeTaken)}.
          </p>

          <div className="d-flex justify-content-center gap-3 flex-wrap mb-4">
            <div className="p-3 px-4 rounded-3 text-center" style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', minWidth: '120px', borderRadius: '12px' }}>
              <div className="text-secondary small fw-semibold">Score</div>
              <div className="fs-4 fw-extrabold" style={{ color: 'var(--color-primary)' }}>{attemptResult.scorePercentage}%</div>
            </div>
            <div className="p-3 px-4 rounded-3 text-center" style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', minWidth: '120px', borderRadius: '12px' }}>
              <div className="text-secondary small fw-semibold">Correct</div>
              <div className="fs-4 fw-extrabold text-success">{attemptResult.correct}</div>
            </div>
            <div className="p-3 px-4 rounded-3 text-center" style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', minWidth: '120px', borderRadius: '12px' }}>
              <div className="text-secondary small fw-semibold">Incorrect</div>
              <div className="fs-4 fw-extrabold text-danger">{attemptResult.incorrect}</div>
            </div>
            <div className="p-3 px-4 rounded-3 text-center" style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', minWidth: '120px', borderRadius: '12px' }}>
              <div className="text-secondary small fw-semibold">Time</div>
              <div className="fs-4 fw-extrabold font-monospace" style={{ color: 'var(--text-primary)' }}>{formatTime(attemptResult.timeTaken)}</div>
            </div>
          </div>

          <div className="d-flex justify-content-center gap-2">
            <button
              onClick={startNewQuiz}
              className="btn btn-navy px-4 py-2.5 d-inline-flex align-items-center gap-2 shadow-sm fw-bold"
              style={{ borderRadius: '12px' }}
            >
              <RotateCcw size={16} />
              <span>Retake Quiz (Randomized)</span>
            </button>
          </div>
        </div>
      )}

      {/* Error or Empty State */}
      {sessionError && (
        <div
          className="p-5 text-center my-4"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderRadius: '12px',
            border: '1px solid var(--border-color)',
            boxShadow: 'var(--shadow-subtle)'
          }}
        >
          <AlertCircle size={40} className="text-accent mb-3" />
          <h5 className="fw-bold" style={{ color: 'var(--text-primary)' }}>{sessionError}</h5>
          <p className="text-secondary small mb-3">Please check back soon or try regenerating.</p>
          <button onClick={startNewQuiz} className="btn btn-navy btn-sm px-4 py-2" style={{ borderRadius: '12px' }}>
            Try Again
          </button>
        </div>
      )}

      {/* Main MCQ Question Card */}
      {!sessionError && session && currentQ && (
        <div
          className="mb-4 overflow-hidden"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderRadius: '12px',
            border: '1px solid var(--border-color)',
            boxShadow: 'var(--shadow-subtle)'
          }}
        >
          {/* Header Bar */}
          <div
            className="p-3 px-md-4 border-bottom d-flex align-items-center justify-content-between"
            style={{
              backgroundColor: 'var(--bg-secondary)',
              borderColor: 'var(--border-color)'
            }}
          >
            <div className="d-flex align-items-center gap-2">
              <span
                className="badge rounded-pill px-3 py-1 fw-bold small text-white"
                style={{ backgroundColor: '#14213D' }}
              >
                Question {currentIndex + 1} of {session.questions.length}
              </span>
              <span
                className="badge rounded-pill px-2.5 py-1 small fw-semibold"
                style={{
                  backgroundColor: 'rgba(29, 53, 87, 0.1)',
                  color: 'var(--color-secondary)',
                  border: '1px solid rgba(29, 53, 87, 0.2)'
                }}
              >
                {currentQ.difficulty || 'Beginner'}
              </span>
              {currentQ.sourceReference && (
                <span
                  className="badge rounded-pill px-2.5 py-1 small fw-normal"
                  style={{
                    backgroundColor: 'rgba(20, 33, 61, 0.05)',
                    color: 'var(--text-secondary)',
                    border: '1px solid var(--border-color)'
                  }}
                >
                  Source: {currentQ.sourceReference}
                </span>
              )}
            </div>

            <div className="small text-secondary">
              Answered: <strong style={{ color: 'var(--text-primary)' }}>{Object.keys(selectedAnswers).length}</strong>/{session.questions.length}
            </div>
          </div>

          {/* Question Body */}
          <div className="p-4 p-md-5">
            <h4 className="fw-bold mb-3" style={{ color: 'var(--text-primary)', fontSize: '1.25rem', lineHeight: 1.6 }}>
              {currentQ.questionText}
            </h4>

            {/* Code Snippet if present */}
            {currentQ.codeSnippet && (
              <div
                className="rounded-3 overflow-hidden border mb-4 shadow-sm"
                style={{
                  backgroundColor: '#0F172A',
                  borderColor: '#1E293B',
                  borderRadius: '12px'
                }}
              >
                <div
                  className="px-3 py-1.5 border-bottom small font-monospace d-flex align-items-center gap-2"
                  style={{ backgroundColor: '#14213D', borderColor: 'rgba(255, 255, 255, 0.1)', color: '#D4A017' }}
                >
                  <span className="badge-gold">Code Snippet</span>
                </div>
                <pre className="p-3 mb-0 text-white font-monospace small overflow-x-auto">
                  <code>{currentQ.codeSnippet}</code>
                </pre>
              </div>
            )}

            {/* 4 Shuffled Options */}
            <div className="d-flex flex-column gap-2.5 my-4">
              {currentQ.options.map((option, optIdx) => {
                const isSelected = selectedAnswers[currentQ.id] === option.id;
                const checkInfo = checkedAnswers[currentQ.id];
                const displayLabel = option.label || option.optionLabel || ['A', 'B', 'C', 'D'][optIdx];
                const displayText = option.text || option.optionText || option.choice || option.value || '';

                let optionStyle = {
                  borderColor: 'var(--border-color)',
                  backgroundColor: 'var(--bg-card)',
                  color: 'var(--text-primary)',
                  borderRadius: '12px'
                };

                let iconComponent = (
                  <span
                    className="rounded-circle border d-inline-flex align-items-center justify-content-center fw-bold small flex-shrink-0"
                    style={{
                      width: '32px',
                      height: '32px',
                      backgroundColor: isSelected ? '#1D3557' : 'rgba(20, 33, 61, 0.05)',
                      color: isSelected ? '#FFFFFF' : 'var(--text-secondary)',
                      borderColor: isSelected ? '#14213D' : 'var(--border-color)'
                    }}
                  >
                    {displayLabel}
                  </span>
                );

                if (checkInfo) {
                  const isCorrectOption = checkInfo.correctOptionId === option.id;
                  if (isCorrectOption) {
                    optionStyle = {
                      borderColor: '#2E8B57',
                      backgroundColor: 'rgba(46, 139, 87, 0.1)',
                      color: '#2E8B57',
                      borderRadius: '12px'
                    };
                    iconComponent = (
                      <span className="rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0 text-white" style={{ width: '32px', height: '32px', backgroundColor: '#2E8B57' }}>
                        <Check size={18} />
                      </span>
                    );
                  } else if (isSelected && !checkInfo.isCorrect) {
                    optionStyle = {
                      borderColor: '#DC5353',
                      backgroundColor: 'rgba(220, 83, 83, 0.1)',
                      color: '#DC5353',
                      borderRadius: '12px'
                    };
                    iconComponent = (
                      <span className="rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0 text-white" style={{ width: '32px', height: '32px', backgroundColor: '#DC5353' }}>
                        <X size={18} />
                      </span>
                    );
                  }
                } else if (isSelected) {
                  optionStyle = {
                    borderColor: '#1D3557',
                    backgroundColor: 'rgba(29, 53, 87, 0.08)',
                    color: 'var(--text-primary)',
                    borderRadius: '12px'
                  };
                }

                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => handleSelectOption(option.id)}
                    disabled={isSubmitted || !!checkInfo}
                    className="p-3 px-4 border text-start d-flex align-items-center gap-3 transition-all"
                    style={{
                      ...optionStyle,
                      cursor: (isSubmitted || !!checkInfo) ? 'default' : 'pointer'
                    }}
                  >
                    {iconComponent}
                    <span className="fs-6 fw-medium flex-grow-1" style={{ lineHeight: 1.5 }}>
                      {displayText}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Explanation / Verification Box */}
            {isCurrentChecked && (
              <div
                className="p-4 mt-4 animate__animated animate__fadeIn"
                style={{
                  backgroundColor: 'var(--bg-secondary)',
                  border: `1px solid ${isCurrentChecked.isCorrect ? '#2E8B57' : '#DC5353'}`,
                  borderRadius: '12px'
                }}
              >
                <div className="d-flex align-items-center gap-2 mb-2">
                  {isCurrentChecked.isCorrect ? (
                    <span className="badge rounded-pill px-2.5 py-1 text-white fw-bold d-inline-flex align-items-center gap-1" style={{ backgroundColor: '#2E8B57' }}>
                      <CheckCircle2 size={14} /> Correct Answer!
                    </span>
                  ) : (
                    <span className="badge rounded-pill px-2.5 py-1 text-white fw-bold d-inline-flex align-items-center gap-1" style={{ backgroundColor: '#DC5353' }}>
                      <XCircle size={14} /> Incorrect
                    </span>
                  )}
                  <span className="small fw-semibold text-secondary">
                    Correct Option: <strong style={{ color: 'var(--text-primary)' }}>Option {isCurrentChecked.correctOptionLabel}</strong>
                  </span>
                </div>
                <div className="small" style={{ color: 'var(--text-secondary)' }}>
                  <BulletPointsRenderer content={isCurrentChecked.explanation} bulletColor="#1D3557" />
                </div>
              </div>
            )}
          </div>

          {/* Navigation Bar */}
          <div
            className="p-3 px-md-4 border-top d-flex align-items-center justify-content-between gap-3"
            style={{
              backgroundColor: 'var(--bg-secondary)',
              borderColor: 'var(--border-color)'
            }}
          >
            <button
              type="button"
              onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
              disabled={currentIndex === 0}
              className="btn btn-sm btn-outline-secondary px-3 py-2 d-inline-flex align-items-center gap-2 fw-semibold"
              style={{ borderRadius: '12px', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
            >
              <ArrowLeft size={16} />
              <span>Previous</span>
            </button>

            {/* Jump Dots */}
            <div className="d-flex align-items-center gap-2">
              {session.questions.map((q, idx) => {
                const isCurrent = idx === currentIndex;
                const isAns = selectedAnswers[q.id];
                const res = checkedAnswers[q.id];

                let dotStyle = {
                  backgroundColor: 'var(--bg-card)',
                  color: 'var(--text-secondary)',
                  borderColor: 'var(--border-color)'
                };

                if (res) {
                  dotStyle = {
                    backgroundColor: res.isCorrect ? '#2E8B57' : '#DC5353',
                    color: '#FFFFFF',
                    borderColor: 'transparent'
                  };
                } else if (isAns) {
                  dotStyle = {
                    backgroundColor: '#1D3557',
                    color: '#FFFFFF',
                    borderColor: 'transparent'
                  };
                } else if (isCurrent) {
                  dotStyle = {
                    backgroundColor: '#14213D',
                    color: '#FFFFFF',
                    borderColor: 'transparent'
                  };
                }

                return (
                  <button
                    key={q.id}
                    onClick={() => setCurrentIndex(idx)}
                    className="btn btn-sm p-0 rounded-circle border fw-bold"
                    style={{
                      width: '30px',
                      height: '30px',
                      fontSize: '0.8rem',
                      ...dotStyle
                    }}
                    title={`Question ${idx + 1}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            {currentIndex < session.questions.length - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIndex((prev) => Math.min(session.questions.length - 1, prev + 1))}
                className="btn btn-sm btn-royal text-white px-4 py-2 d-inline-flex align-items-center gap-2 fw-bold shadow-sm"
                style={{ borderRadius: '12px' }}
              >
                <span>Next</span>
                <ArrowRight size={16} />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmitQuiz}
                disabled={submitting || isSubmitted}
                className="btn btn-sm btn-navy text-white px-4 py-2 d-inline-flex align-items-center gap-2 fw-bold shadow-sm"
                style={{ borderRadius: '12px' }}
              >
                <CheckCircle2 size={16} />
                <span>{submitting ? 'Submitting...' : isSubmitted ? 'Submitted' : 'Submit Quiz'}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Topic Previous / Next Footer Navigation */}
      <div
        className="p-4 mt-4 d-flex flex-wrap align-items-center justify-content-between gap-3"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderRadius: '12px',
          border: '1px solid var(--border-color)',
          boxShadow: 'var(--shadow-subtle)'
        }}
      >
        {prevTopic ? (
          <Link
            to={`/subjects/${subjectSlug}/topics/${prevTopic.slug}/quiz`}
            className="btn btn-outline-secondary px-3 py-2 d-inline-flex align-items-center gap-2 text-decoration-none fw-semibold small"
            style={{ borderRadius: '12px', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
          >
            <ChevronLeft size={16} />
            <span>Previous: {prevTopic.title}</span>
          </Link>
        ) : (
          <div></div>
        )}

        <Link
          to={`/subjects/${subjectSlug}/topics/${topic.slug}/notes`}
          className="btn btn-navy px-4 py-2 fw-bold d-inline-flex align-items-center gap-2 shadow-sm"
          style={{ borderRadius: '12px' }}
        >
          <span>Review Topic Notes</span>
          <ArrowRight size={16} />
        </Link>

        {nextTopic ? (
          <Link
            to={`/subjects/${subjectSlug}/topics/${nextTopic.slug}/quiz`}
            className="btn btn-outline-secondary px-3 py-2 d-inline-flex align-items-center gap-2 text-decoration-none fw-semibold small"
            style={{ borderRadius: '12px', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
          >
            <span>Next: {nextTopic.title}</span>
            <ChevronRight size={16} />
          </Link>
        ) : (
          <div></div>
        )}
      </div>

      {/* Admin Add MCQ Modal */}
      {showAdminModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(20, 33, 61, 0.6)', zIndex: 1060 }}>
          <div className="modal-dialog modal-lg modal-dialog-scrollable">
            <div className="modal-content border-0 shadow" style={{ borderRadius: '12px', backgroundColor: 'var(--bg-card)' }}>
              <div className="modal-header border-bottom px-4 py-3" style={{ borderColor: 'var(--border-color)' }}>
                <h5 className="modal-title fw-bold" style={{ color: 'var(--text-primary)' }}>Add MCQ Question to Bank</h5>
                <button type="button" className="btn-close" onClick={() => setShowAdminModal(false)} />
              </div>
              <form onSubmit={handleAdminSaveQuestion}>
                <div className="modal-body px-4 py-3">
                  <div className="row g-3">
                    <div className="col-12 col-md-8">
                      <label className="form-label small fw-bold" style={{ color: 'var(--text-primary)' }}>Question Text *</label>
                      <input
                        type="text"
                        className="form-control"
                        style={{ borderRadius: '12px', borderColor: 'var(--border-color)' }}
                        required
                        value={newQuestionData.questionText}
                        onChange={(e) => setNewQuestionData({ ...newQuestionData, questionText: e.target.value })}
                        placeholder="e.g. Which component converts Java bytecode into native machine instructions?"
                      />
                    </div>
                    <div className="col-12 col-md-4">
                      <label className="form-label small fw-bold" style={{ color: 'var(--text-primary)' }}>Difficulty</label>
                      <select
                        className="form-select"
                        style={{ borderRadius: '12px', borderColor: 'var(--border-color)' }}
                        value={newQuestionData.difficulty}
                        onChange={(e) => setNewQuestionData({ ...newQuestionData, difficulty: e.target.value })}
                      >
                        <option value="BEGINNER">Beginner</option>
                        <option value="INTERMEDIATE">Intermediate</option>
                        <option value="ADVANCED">Advanced</option>
                      </select>
                    </div>

                    <div className="col-12">
                      <label className="form-label small fw-bold" style={{ color: 'var(--text-primary)' }}>Optional Code Snippet</label>
                      <textarea
                        className="form-control font-monospace small"
                        style={{ borderRadius: '12px', borderColor: 'var(--border-color)' }}
                        rows="2"
                        value={newQuestionData.codeSnippet}
                        onChange={(e) => setNewQuestionData({ ...newQuestionData, codeSnippet: e.target.value })}
                        placeholder="class Test { ... }"
                      />
                    </div>

                    {/* 4 Options */}
                    <div className="col-12">
                      <label className="form-label small fw-bold mb-2" style={{ color: 'var(--text-primary)' }}>Options (Select the correct one) *</label>
                      {newQuestionData.options.map((opt, idx) => (
                        <div key={idx} className="input-group mb-2">
                          <span className="input-group-text bg-light fw-bold" style={{ borderRadius: '12px 0 0 12px' }}>
                            {['A', 'B', 'C', 'D'][idx]}
                          </span>
                          <input
                            type="text"
                            className="form-control"
                            required
                            placeholder={`Option ${['A', 'B', 'C', 'D'][idx]} text`}
                            value={opt.text}
                            onChange={(e) => {
                              const updated = [...newQuestionData.options];
                              updated[idx].text = e.target.value;
                              setNewQuestionData({ ...newQuestionData, options: updated });
                            }}
                          />
                          <div className="input-group-text bg-white" style={{ borderRadius: '0 12px 12px 0' }}>
                            <input
                              className="form-check-input mt-0 me-1"
                              type="radio"
                              name="correctOptionRadio"
                              checked={opt.isCorrect}
                              onChange={() => {
                                const updated = newQuestionData.options.map((o, i) => ({
                                  ...o,
                                  isCorrect: i === idx
                                }));
                                setNewQuestionData({ ...newQuestionData, options: updated });
                              }}
                            />
                            <span className="small text-secondary">Correct</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="col-12">
                      <label className="form-label small fw-bold" style={{ color: 'var(--text-primary)' }}>Explanation (Shown after answering) *</label>
                      <textarea
                        className="form-control"
                        style={{ borderRadius: '12px', borderColor: 'var(--border-color)' }}
                        rows="3"
                        required
                        value={newQuestionData.explanation}
                        onChange={(e) => setNewQuestionData({ ...newQuestionData, explanation: e.target.value })}
                        placeholder="Detailed reason why the option is correct..."
                      />
                    </div>
                  </div>
                </div>
                <div className="modal-footer border-top px-4 py-3" style={{ borderColor: 'var(--border-color)' }}>
                  <button type="button" className="btn btn-outline-secondary" style={{ borderRadius: '12px' }} onClick={() => setShowAdminModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" disabled={adminSaving} className="btn btn-navy px-4 shadow-sm" style={{ borderRadius: '12px' }}>
                    {adminSaving ? 'Saving...' : 'Save MCQ to Bank'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
      {/* Connect Google Gemini API Key Modal */}
      <ConnectGeminiModal
        isOpen={showGeminiModal}
        onClose={() => setShowGeminiModal(false)}
        onKeyUpdated={(newKey) => {
          const keyExists = Boolean(newKey && newKey.trim());
          setHasGeminiKey(keyExists);
          if (keyExists) {
            startNewQuiz('AI_GEMINI');
          } else {
            startNewQuiz('BACKEND_DB');
          }
        }}
      />
    </div>
  );
}
