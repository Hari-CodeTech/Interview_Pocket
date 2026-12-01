import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  getQuestionsByTopicSlugApi,
  getQuestionsByTopicIdApi,
  recordQuestionStatusApi,
  getUserQuestionStatusesApi,
  updateCardProgressApi
} from '../../services/subjectService';
import BulletPointsRenderer from '../common/BulletPointsRenderer';
import api from '../../services/api';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  HelpCircle,
  Zap,
  BookOpen,
  Plus,
  Edit2,
  Trash2,
  Award,
  Star,
  Clock,
  RotateCcw,
  Check,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

export default function TopicInterviewQuestions({ topic, subject, allTopics = [] }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter state
  const [activeTab, setActiveTab] = useState('ALL'); // ALL, BEGINNER, INTERMEDIATE, ADVANCED, TRICKY
  const [currentIndex, setCurrentIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);

  // Practiced tracking
  const [practicedMap, setPracticedMap] = useState({}); // questionId -> boolean
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Topic navigation
  const subjectSlug = subject?.slug || 'core-java';
  const topicIdx = allTopics.findIndex((t) => t.id === topic.id || t.slug === topic.slug);
  const prevTopic = topicIdx > 0 ? allTopics[topicIdx - 1] : null;
  const nextTopic = topicIdx >= 0 && topicIdx < allTopics.length - 1 ? allTopics[topicIdx + 1] : null;

  // Admin state
  const isAdmin = user?.role === 'ADMIN' || user?.email === 'admin@interviewpocket.com';
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [adminFormData, setAdminFormData] = useState({
    question: '',
    difficulty: 'BEGINNER',
    simpleAnswer: '',
    detailedExplanation: '',
    realWorldExample: '',
    memoryTrick: '',
    interviewAnswer: '',
    isFrequentlyAsked: true,
    isImportant: true
  });
  const [adminSaving, setAdminSaving] = useState(false);

  // Fetch questions and user practice progress
  useEffect(() => {
    let isMounted = true;

    const loadQuestionsData = async () => {
      try {
        setLoading(true);
        setError(null);

        // 1. Fetch questions for this topic
        let qData = await getQuestionsByTopicSlugApi(topic.slug);
        if (!qData || qData.length === 0) {
          qData = await getQuestionsByTopicIdApi(topic.id);
        }

        if (!isMounted) return;
        setQuestions(qData || []);

        // 2. Fetch user practiced status
        if (user?.id) {
          try {
            const statuses = await getUserQuestionStatusesApi(user.id);
            if (isMounted && statuses && Array.isArray(statuses)) {
              const map = {};
              statuses.forEach((s) => {
                const qId = s.questionId || s.question?.id;
                if (qId && s.status === 'PRACTICED') {
                  map[qId] = true;
                }
              });
              setPracticedMap(map);
            }
          } catch (err) {
            console.error('Failed to load user question statuses:', err);
          }
        }
      } catch (err) {
        console.error('Failed to load questions:', err);
        if (isMounted) setError('Failed to load interview questions. Please try again.');
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    if (topic) {
      loadQuestionsData();
    }

    return () => { isMounted = false; };
  }, [topic, user]);

  // Filtered questions based on active difficulty tab
  const filteredQuestions = questions.filter((q) => {
    if (activeTab === 'ALL') return true;
    return (q.difficulty || 'BEGINNER').toUpperCase() === activeTab;
  });

  // Keep currentIndex in bounds when tab changes
  useEffect(() => {
    setCurrentIndex(0);
    setRevealed(false);
  }, [activeTab]);

  const currentQuestion = filteredQuestions[currentIndex] || null;

  // Toggle Reveal Answer
  const handleToggleReveal = () => {
    setRevealed((prev) => !prev);
  };

  // Mark as Practiced
  const handleTogglePracticed = async () => {
    if (!currentQuestion) return;
    const qId = currentQuestion.id;
    const newStatus = practicedMap[qId] ? 'UNPRACTICED' : 'PRACTICED';

    try {
      setUpdatingStatus(true);
      const userId = user?.id || 1;
      await recordQuestionStatusApi(userId, qId, newStatus);

      setPracticedMap((prev) => ({
        ...prev,
        [qId]: newStatus === 'PRACTICED'
      }));

      // Check if all questions in this topic are practiced
      const updatedMap = { ...practicedMap, [qId]: newStatus === 'PRACTICED' };
      const totalPracticed = questions.filter((q) => updatedMap[q.id]).length;

      if (totalPracticed >= Math.ceil(questions.length * 0.8)) {
        await updateCardProgressApi(userId, topic.id, 'QUESTIONS', true);
      }
    } catch (err) {
      console.error('Failed to update question status:', err);
    } finally {
      setUpdatingStatus(false);
    }
  };

  // Navigation handlers
  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setRevealed(false);
    }
  };

  const handleNext = () => {
    if (currentIndex < filteredQuestions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setRevealed(false);
    }
  };

  // Question counts by difficulty
  const counts = {
    ALL: questions.length,
    BEGINNER: questions.filter((q) => (q.difficulty || 'BEGINNER').toUpperCase() === 'BEGINNER').length,
    INTERMEDIATE: questions.filter((q) => (q.difficulty || '').toUpperCase() === 'INTERMEDIATE').length,
    ADVANCED: questions.filter((q) => (q.difficulty || '').toUpperCase() === 'ADVANCED').length,
    TRICKY: questions.filter((q) => (q.difficulty || '').toUpperCase() === 'TRICKY').length
  };

  // Overall practiced count
  const practicedCount = questions.filter((q) => practicedMap[q.id]).length;
  const progressPercent = questions.length > 0 ? Math.round((practicedCount / questions.length) * 100) : 0;

  // Admin: Open Create Modal
  const handleOpenCreateModal = () => {
    setEditingQuestion(null);
    setAdminFormData({
      question: '',
      difficulty: activeTab === 'ALL' ? 'BEGINNER' : activeTab,
      simpleAnswer: '',
      detailedExplanation: '',
      realWorldExample: '',
      memoryTrick: '',
      interviewAnswer: '',
      isFrequentlyAsked: true,
      isImportant: true
    });
    setShowAdminModal(true);
  };

  // Admin: Open Edit Modal
  const handleOpenEditModal = (q) => {
    setEditingQuestion(q);
    setAdminFormData({
      question: q.question || '',
      difficulty: q.difficulty || 'BEGINNER',
      simpleAnswer: q.simpleAnswer || '',
      detailedExplanation: q.detailedExplanation || '',
      realWorldExample: q.realWorldExample || '',
      memoryTrick: q.memoryTrick || '',
      interviewAnswer: q.interviewAnswer || '',
      isFrequentlyAsked: !!q.isFrequentlyAsked,
      isImportant: !!q.isImportant
    });
    setShowAdminModal(true);
  };

  // Admin: Save Question
  const handleSaveQuestion = async (e) => {
    e.preventDefault();
    try {
      setAdminSaving(true);
      const payload = {
        ...adminFormData,
        subject: { id: subject?.id || 1 },
        topic: { id: topic.id },
        displayOrder: editingQuestion ? editingQuestion.displayOrder : questions.length + 1
      };

      if (editingQuestion) {
        const res = await api.put(`/questions/${editingQuestion.id}`, payload);
        setQuestions((prev) => prev.map((q) => (q.id === editingQuestion.id ? res.data : q)));
      } else {
        const res = await api.post('/questions', payload);
        setQuestions((prev) => [...prev, res.data]);
      }

      setShowAdminModal(false);
      setEditingQuestion(null);
    } catch (err) {
      console.error('Failed to save question:', err);
      alert('Failed to save question. Please check backend connection.');
    } finally {
      setAdminSaving(false);
    }
  };

  // Admin: Delete Question
  const handleDeleteQuestion = async (qId) => {
    if (!window.confirm('Are you sure you want to delete this question?')) return;
    try {
      await api.delete(`/questions/${qId}`);
      setQuestions((prev) => prev.filter((q) => q.id !== qId));
      if (currentIndex >= filteredQuestions.length - 1 && currentIndex > 0) {
        setCurrentIndex(currentIndex - 1);
      }
    } catch (err) {
      console.error('Failed to delete question:', err);
      alert('Failed to delete question.');
    }
  };

  const getDifficultyBadge = (diff) => {
    switch ((diff || '').toUpperCase()) {
      case 'BEGINNER':
        return (
          <span
            className="badge rounded-pill px-2.5 py-1"
            style={{
              backgroundColor: 'rgba(29, 53, 87, 0.12)',
              color: 'var(--color-secondary)',
              border: '1px solid rgba(29, 53, 87, 0.25)',
              fontSize: '0.72rem',
              fontWeight: 600
            }}
          >
            Beginner
          </span>
        );
      case 'INTERMEDIATE':
        return (
          <span
            className="badge rounded-pill px-2.5 py-1"
            style={{
              backgroundColor: 'rgba(20, 33, 61, 0.1)',
              color: 'var(--color-primary)',
              border: '1px solid rgba(20, 33, 61, 0.25)',
              fontSize: '0.72rem',
              fontWeight: 600
            }}
          >
            Intermediate
          </span>
        );
      case 'ADVANCED':
      case 'TRICKY':
        return (
          <span className="badge-gold">
            {diff.toUpperCase() === 'TRICKY' ? 'Tricky / Edge Case' : 'Advanced'}
          </span>
        );
      default:
        return (
          <span className="badge rounded-pill bg-secondary bg-opacity-10 text-secondary border px-2.5 py-1" style={{ fontSize: '0.72rem' }}>
            General
          </span>
        );
    }
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border" role="status" style={{ width: '3rem', height: '3rem', color: 'var(--color-primary)' }}>
          <span className="visually-hidden">Loading interview questions...</span>
        </div>
        <p className="text-secondary small mt-3">Loading verified interview questions...</p>
      </div>
    );
  }

  return (
    <div className="container py-4 py-lg-5" style={{ maxWidth: '1080px' }}>
      {/* Top Breadcrumb & Navigation */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <Link
          to={`/subjects/${subjectSlug}/topics/${topic.slug}`}
          className="btn btn-sm btn-outline-secondary px-3 py-2 d-inline-flex align-items-center gap-2 text-decoration-none fw-medium"
          style={{ borderRadius: '12px', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
        >
          <ArrowLeft size={16} />
          <span>Back to {topic.title} Overview</span>
        </Link>

        {/* Practice Progress Header Pill */}
        <div className="d-flex align-items-center gap-3">
          <div
            className="d-flex align-items-center gap-2 px-3 py-1.5 small"
            style={{
              backgroundColor: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              borderRadius: '12px',
              boxShadow: 'var(--shadow-subtle)'
            }}
          >
            <CheckCircle2 className="text-success" size={15} />
            <span className="fw-semibold text-secondary">
              Practiced: <strong style={{ color: 'var(--text-primary)' }}>{practicedCount}/{questions.length}</strong> ({progressPercent}%)
            </span>
          </div>

          {isAdmin && (
            <button
              onClick={handleOpenCreateModal}
              className="btn btn-sm btn-navy px-3 py-2 d-inline-flex align-items-center gap-2 shadow-sm"
              style={{ borderRadius: '12px' }}
            >
              <Plus size={16} />
              <span>Add Question</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Topic Header: Executive Deep Navy with Royal Gold Accent */}
      <div
        className="p-4 p-md-5 mb-4 position-relative overflow-hidden"
        style={{
          borderRadius: '12px',
          background: 'linear-gradient(135deg, #14213D 0%, #1D3557 100%)',
          color: '#FFFFFF',
          boxShadow: '0 8px 24px rgba(20, 33, 61, 0.12)'
        }}
      >
        <div className="d-flex align-items-center gap-2 mb-3">
          <span className="badge-gold">
            {(subject?.name || 'CORE JAVA').toUpperCase()} • INTERVIEW Q&A PREPARATION
          </span>
          <span
            className="badge rounded-pill px-2.5 py-1"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.12)',
              color: '#FFFFFF',
              fontSize: '0.75rem',
              fontWeight: 500
            }}
          >
            {questions.length} Curated Questions
          </span>
        </div>

        <h1 className="fw-extrabold mb-2 text-white" style={{ fontSize: 'clamp(1.6rem, 3.2vw, 2.3rem)', letterSpacing: '-0.02em' }}>
          {topic.title} — Interview Practice
        </h1>
        <p className="lead fs-6 mb-3" style={{ color: '#E2E8F0', maxWidth: '750px' }}>
          Master technical interviews with beginner, intermediate, and advanced questions accompanied by clear answers, practical examples, memory tricks, and recruiter-ready responses.
        </p>

        {/* Overall Progress Bar */}
        <div style={{ maxWidth: '420px' }}>
          <div className="progress-royal-track">
            <div className="progress-royal-fill" style={{ width: `${progressPercent}%` }} />
          </div>
        </div>
      </div>

      {/* Difficulty Filter Tabs */}
      <div className="d-flex flex-wrap gap-2 mb-4">
        {[
          { key: 'ALL', label: 'All Questions', count: counts.ALL },
          { key: 'BEGINNER', label: 'Beginner', count: counts.BEGINNER },
          { key: 'INTERMEDIATE', label: 'Intermediate', count: counts.INTERMEDIATE },
          { key: 'ADVANCED', label: 'Advanced', count: counts.ADVANCED },
          { key: 'TRICKY', label: 'Tricky & Edge Cases', count: counts.TRICKY || 0 }
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`btn btn-sm px-3 py-2 fw-semibold d-inline-flex align-items-center gap-2 transition-all ${
              activeTab === tab.key ? 'btn-navy shadow-sm' : 'btn-outline-secondary'
            }`}
            style={{
              borderRadius: '12px',
              borderColor: activeTab === tab.key ? 'transparent' : 'var(--border-color)',
              color: activeTab === tab.key ? '#FFFFFF' : 'var(--text-secondary)'
            }}
          >
            <span>{tab.label}</span>
            <span
              className={`badge rounded-pill px-2 py-0.5 small ${
                activeTab === tab.key ? 'badge-gold' : 'bg-light text-muted border'
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Question Card Box */}
      {filteredQuestions.length === 0 ? (
        <div
          className="p-5 text-center my-4"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderRadius: '12px',
            border: '1px solid var(--border-color)',
            boxShadow: 'var(--shadow-subtle)'
          }}
        >
          <HelpCircle size={40} className="text-muted mb-3" />
          <h5 className="fw-bold" style={{ color: 'var(--text-primary)' }}>No questions found</h5>
          <p className="text-secondary small mb-3">No interview questions available under this difficulty tier yet.</p>
          <button onClick={() => setActiveTab('ALL')} className="btn btn-navy btn-sm px-3 py-1" style={{ borderRadius: '12px' }}>
            View All Questions
          </button>
        </div>
      ) : (
        currentQuestion && (
          <div
            className="mb-4 overflow-hidden"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderRadius: '12px',
              border: '1px solid var(--border-color)',
              boxShadow: 'var(--shadow-subtle)'
            }}
          >
            {/* Question Top Header Bar */}
            <div
              className="p-3 px-md-4 border-bottom d-flex flex-wrap align-items-center justify-content-between gap-3"
              style={{
                backgroundColor: 'var(--bg-secondary)',
                borderColor: 'var(--border-color)'
              }}
            >
              <div className="d-flex align-items-center gap-2 flex-wrap">
                <span
                  className="badge rounded-pill px-3 py-1 fw-bold small text-white"
                  style={{ backgroundColor: '#14213D' }}
                >
                  Question {currentIndex + 1} of {filteredQuestions.length}
                </span>
                {getDifficultyBadge(currentQuestion.difficulty)}
                {currentQuestion.isFrequentlyAsked && (
                  <span className="badge-gold d-inline-flex align-items-center gap-1">
                    <Star size={12} /> Frequently Asked
                  </span>
                )}
                {currentQuestion.isImportant && (
                  <span
                    className="badge rounded-pill px-2.5 py-1 small fw-semibold"
                    style={{
                      backgroundColor: 'rgba(29, 53, 87, 0.1)',
                      color: 'var(--color-secondary)',
                      border: '1px solid rgba(29, 53, 87, 0.2)'
                    }}
                  >
                    Core Concept
                  </span>
                )}
                {currentQuestion.sourceReference && (
                  <span
                    className="badge rounded-pill px-2.5 py-1 small fw-normal d-inline-flex align-items-center gap-1"
                    style={{
                      backgroundColor: 'rgba(20, 33, 61, 0.05)',
                      color: 'var(--text-secondary)',
                      border: '1px solid var(--border-color)'
                    }}
                  >
                    <BookOpen size={11} /> Source: {currentQuestion.sourceReference}
                  </span>
                )}
              </div>

              {/* Status & Admin Actions */}
              <div className="d-flex align-items-center gap-2">
                <button
                  type="button"
                  onClick={handleTogglePracticed}
                  disabled={updatingStatus}
                  className={`btn btn-sm px-3 py-1.5 fw-semibold d-inline-flex align-items-center gap-2 border transition-all ${
                    practicedMap[currentQuestion.id]
                      ? 'badge-completed text-white'
                      : 'btn-outline-secondary'
                  }`}
                  style={{
                    borderRadius: '12px',
                    borderColor: practicedMap[currentQuestion.id] ? 'transparent' : 'var(--border-color)',
                    fontSize: '0.82rem'
                  }}
                >
                  {practicedMap[currentQuestion.id] ? (
                    <>
                      <Check size={14} />
                      <span>Practiced</span>
                    </>
                  ) : (
                    <>
                      <Circle size={14} />
                      <span>Mark as Practiced</span>
                    </>
                  )}
                </button>

                {isAdmin && (
                  <>
                    <button
                      onClick={() => handleOpenEditModal(currentQuestion)}
                      className="btn btn-sm btn-outline-secondary border-0 p-1.5 rounded-3"
                      title="Edit Question"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      onClick={() => handleDeleteQuestion(currentQuestion.id)}
                      className="btn btn-sm btn-outline-danger border-0 p-1.5 rounded-3"
                      title="Delete Question"
                    >
                      <Trash2 size={16} />
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Question Body */}
            <div className="p-4 p-md-5">
              <div className="d-flex align-items-start gap-3 mb-4">
                <div
                  className="rounded-3 p-2 d-flex align-items-center justify-content-center flex-shrink-0"
                  style={{
                    width: '42px',
                    height: '42px',
                    backgroundColor: 'rgba(20, 33, 61, 0.08)',
                    color: 'var(--color-primary)',
                    borderRadius: '12px'
                  }}
                >
                  <HelpCircle size={22} />
                </div>
                <h3
                  className="fw-bold mb-0 lh-base"
                  style={{ color: 'var(--text-primary)', fontSize: '1.25rem' }}
                >
                  {currentQuestion.question}
                </h3>
              </div>

              {/* Reveal / Conceal Toggle Button */}
              <div className="my-4 pt-2">
                <button
                  type="button"
                  onClick={handleToggleReveal}
                  className={`btn px-4 py-2.5 fw-bold d-inline-flex align-items-center gap-2 shadow-sm transition-all ${
                    revealed ? 'btn-outline-secondary' : 'btn-navy'
                  }`}
                  style={{ borderRadius: '12px', fontSize: '0.92rem' }}
                >
                  {revealed ? (
                    <>
                      <EyeOff size={18} />
                      <span>Hide Answer</span>
                    </>
                  ) : (
                    <>
                      <Eye size={18} />
                      <span>Reveal Answer</span>
                    </>
                  )}
                </button>
              </div>

              {/* Revealed Answer Content */}
              {revealed && (
                <div className="mt-4 pt-3 border-top" style={{ borderColor: 'var(--border-color)' }}>
                  {/* 1. Simple Crisp Answer */}
                  <div
                    className="mb-4 p-3 border-start border-4"
                    style={{
                      backgroundColor: 'var(--bg-secondary)',
                      borderLeftColor: '#1D3557 !important',
                      borderRadius: '0 12px 12px 0'
                    }}
                  >
                    <h6 className="fw-bold text-uppercase small mb-2 d-flex align-items-center gap-2" style={{ color: 'var(--color-secondary)' }}>
                      <Zap size={15} className="text-accent" /> Quick Answer (30-Second Summary)
                    </h6>
                    <BulletPointsRenderer content={currentQuestion.simpleAnswer} bulletColor="#1D3557" />
                  </div>

                  {/* 2. Detailed Explanation */}
                  {currentQuestion.detailedExplanation && (
                    <div className="mb-4">
                      <h6 className="fw-bold small text-uppercase mb-2" style={{ color: 'var(--text-primary)' }}>
                        Detailed Explanation
                      </h6>
                      <BulletPointsRenderer content={currentQuestion.detailedExplanation} bulletColor="#1D3557" />
                    </div>
                  )}

                  {/* 3. Real-world Analogy / Example */}
                  {currentQuestion.realWorldExample && (
                    <div className="callout-gold p-3 mb-4">
                      <h6 className="fw-bold small text-uppercase mb-2 d-flex align-items-center gap-2" style={{ color: '#D4A017' }}>
                        <BookOpen size={15} /> Real-World Analogy
                      </h6>
                      <BulletPointsRenderer content={currentQuestion.realWorldExample} bulletColor="#D4A017" />
                    </div>
                  )}

                  {/* 4. Memory Trick */}
                  {currentQuestion.memoryTrick && (
                    <div
                      className="mb-4 p-3"
                      style={{
                        backgroundColor: 'rgba(29, 53, 87, 0.08)',
                        border: '1px solid rgba(29, 53, 87, 0.2)',
                        borderRadius: '12px'
                      }}
                    >
                      <h6 className="fw-bold small text-uppercase mb-1 d-flex align-items-center gap-2" style={{ color: 'var(--color-secondary)' }}>
                        <Award size={15} className="text-accent" /> Quick Memory Hook
                      </h6>
                      <p className="mb-0 small font-monospace fw-semibold" style={{ color: 'var(--text-primary)' }}>
                        {currentQuestion.memoryTrick}
                      </p>
                    </div>
                  )}

                  {/* 5. Recruiter-Ready Interview Answer */}
                  {currentQuestion.interviewAnswer && (
                    <div className="callout-navy p-4">
                      <div className="d-flex align-items-center justify-content-between mb-3 border-bottom pb-2" style={{ borderColor: 'rgba(255, 255, 255, 0.15)' }}>
                        <span className="badge-gold">Say This in the Interview</span>
                        <span className="small text-secondary" style={{ fontSize: '0.75rem' }}>
                          Standard Senior Engineering Format
                        </span>
                      </div>
                      <BulletPointsRenderer content={currentQuestion.interviewAnswer} bulletColor="#D4A017" />
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Bottom Navigation Toolbar */}
            <div
              className="p-3 px-md-4 border-top d-flex align-items-center justify-content-between gap-3"
              style={{
                backgroundColor: 'var(--bg-secondary)',
                borderColor: 'var(--border-color)'
              }}
            >
              <button
                type="button"
                onClick={handlePrev}
                disabled={currentIndex === 0}
                className="btn btn-sm btn-outline-secondary px-3 py-2 d-inline-flex align-items-center gap-2 fw-semibold"
                style={{ borderRadius: '12px', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
              >
                <ArrowLeft size={16} />
                <span>Previous</span>
              </button>

              {/* Jump Dots / Pills for Quick Nav */}
              <div className="d-none d-md-flex align-items-center gap-1.5 overflow-x-auto px-2" style={{ maxWidth: '400px' }}>
                {filteredQuestions.map((q, idx) => (
                  <button
                    key={q.id}
                    onClick={() => {
                      setCurrentIndex(idx);
                      setRevealed(false);
                    }}
                    className={`btn btn-sm p-0 rounded-circle border transition-all ${
                      idx === currentIndex
                        ? 'btn-navy text-white shadow-sm'
                        : practicedMap[q.id]
                        ? 'badge-completed text-white'
                        : 'btn-outline-secondary text-secondary bg-white'
                    }`}
                    style={{ width: '28px', height: '28px', fontSize: '0.75rem', fontWeight: 600 }}
                    title={`Question ${idx + 1}`}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleNext}
                disabled={currentIndex === filteredQuestions.length - 1}
                className="btn btn-sm btn-navy px-4 py-2 d-inline-flex align-items-center gap-2 text-white fw-semibold shadow-sm"
                style={{ borderRadius: '12px' }}
              >
                <span>Next</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )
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
            to={`/subjects/${subjectSlug}/topics/${prevTopic.slug}/questions`}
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
          to={`/subjects/${subjectSlug}/topics/${topic.slug}/quiz`}
          className="btn btn-royal text-white px-4 py-2 fw-bold d-inline-flex align-items-center gap-2 shadow-sm"
          style={{ borderRadius: '12px' }}
        >
          <span>Take Topic Quiz</span>
          <ArrowRight size={16} />
        </Link>

        {nextTopic ? (
          <Link
            to={`/subjects/${subjectSlug}/topics/${nextTopic.slug}/questions`}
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

      {/* Admin Add/Edit Modal */}
      {showAdminModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(20, 33, 61, 0.6)', zIndex: 1060 }}>
          <div className="modal-dialog modal-lg modal-dialog-scrollable">
            <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '12px', backgroundColor: 'var(--bg-card)' }}>
              <div className="modal-header border-bottom px-4 py-3" style={{ borderColor: 'var(--border-color)' }}>
                <h5 className="modal-title fw-bold" style={{ color: 'var(--text-primary)' }}>
                  {editingQuestion ? 'Edit Interview Question' : 'Add New Interview Question'}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowAdminModal(false)}
                />
              </div>
              <form onSubmit={handleSaveQuestion}>
                <div className="modal-body px-4 py-3">
                  <div className="row g-3">
                    <div className="col-12 col-md-8">
                      <label className="form-label small fw-bold" style={{ color: 'var(--text-primary)' }}>Question *</label>
                      <input
                        type="text"
                        className="form-control"
                        style={{ borderRadius: '12px', borderColor: 'var(--border-color)' }}
                        required
                        value={adminFormData.question}
                        onChange={(e) => setAdminFormData({ ...adminFormData, question: e.target.value })}
                        placeholder="e.g. Why is Java platform independent?"
                      />
                    </div>
                    <div className="col-12 col-md-4">
                      <label className="form-label small fw-bold" style={{ color: 'var(--text-primary)' }}>Difficulty *</label>
                      <select
                        className="form-select"
                        style={{ borderRadius: '12px', borderColor: 'var(--border-color)' }}
                        value={adminFormData.difficulty}
                        onChange={(e) => setAdminFormData({ ...adminFormData, difficulty: e.target.value })}
                      >
                        <option value="BEGINNER">Beginner</option>
                        <option value="INTERMEDIATE">Intermediate</option>
                        <option value="ADVANCED">Advanced</option>
                        <option value="TRICKY">Tricky / Edge Case</option>
                      </select>
                    </div>

                    <div className="col-12">
                      <label className="form-label small fw-bold" style={{ color: 'var(--text-primary)' }}>Quick Answer (30-Sec Summary) *</label>
                      <textarea
                        className="form-control"
                        style={{ borderRadius: '12px', borderColor: 'var(--border-color)' }}
                        rows="2"
                        required
                        value={adminFormData.simpleAnswer}
                        onChange={(e) => setAdminFormData({ ...adminFormData, simpleAnswer: e.target.value })}
                        placeholder="Concise, crisp 1-2 sentence core answer..."
                      />
                    </div>

                    <div className="col-12">
                      <label className="form-label small fw-bold" style={{ color: 'var(--text-primary)' }}>Detailed Explanation</label>
                      <textarea
                        className="form-control"
                        style={{ borderRadius: '12px', borderColor: 'var(--border-color)' }}
                        rows="4"
                        value={adminFormData.detailedExplanation}
                        onChange={(e) => setAdminFormData({ ...adminFormData, detailedExplanation: e.target.value })}
                        placeholder="In-depth technical breakdown and corner cases..."
                      />
                    </div>

                    <div className="col-12 col-md-6">
                      <label className="form-label small fw-bold" style={{ color: 'var(--text-primary)' }}>Real-World Analogy</label>
                      <textarea
                        className="form-control"
                        style={{ borderRadius: '12px', borderColor: 'var(--border-color)' }}
                        rows="2"
                        value={adminFormData.realWorldExample}
                        onChange={(e) => setAdminFormData({ ...adminFormData, realWorldExample: e.target.value })}
                        placeholder="e.g. Think of bytecode as universal sheet music played by local instruments..."
                      />
                    </div>

                    <div className="col-12 col-md-6">
                      <label className="form-label small fw-bold" style={{ color: 'var(--text-primary)' }}>Memory Hook / Trick</label>
                      <textarea
                        className="form-control"
                        style={{ borderRadius: '12px', borderColor: 'var(--border-color)' }}
                        rows="2"
                        value={adminFormData.memoryTrick}
                        onChange={(e) => setAdminFormData({ ...adminFormData, memoryTrick: e.target.value })}
                        placeholder="e.g. WORA = Write Once, Run Anywhere..."
                      />
                    </div>

                    <div className="col-12">
                      <label className="form-label small fw-bold" style={{ color: 'var(--text-primary)' }}>Recruiter-Ready Answer *</label>
                      <textarea
                        className="form-control"
                        style={{ borderRadius: '12px', borderColor: 'var(--border-color)' }}
                        rows="3"
                        required
                        value={adminFormData.interviewAnswer}
                        onChange={(e) => setAdminFormData({ ...adminFormData, interviewAnswer: e.target.value })}
                        placeholder="Verbatim professional response for senior-level interviewers..."
                      />
                    </div>

                    <div className="col-12 d-flex gap-4">
                      <div className="form-check">
                        <input
                          type="checkbox"
                          className="form-check-input"
                          id="freqCheck"
                          checked={adminFormData.isFrequentlyAsked}
                          onChange={(e) => setAdminFormData({ ...adminFormData, isFrequentlyAsked: e.target.checked })}
                        />
                        <label className="form-check-label small" htmlFor="freqCheck">Frequently Asked</label>
                      </div>
                      <div className="form-check">
                        <input
                          type="checkbox"
                          className="form-check-input"
                          id="impCheck"
                          checked={adminFormData.isImportant}
                          onChange={(e) => setAdminFormData({ ...adminFormData, isImportant: e.target.checked })}
                        />
                        <label className="form-check-label small" htmlFor="impCheck">Core Concept</label>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="modal-footer border-top px-4 py-3" style={{ borderColor: 'var(--border-color)' }}>
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    style={{ borderRadius: '12px' }}
                    onClick={() => setShowAdminModal(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={adminSaving}
                    className="btn btn-navy px-4 shadow-sm"
                    style={{ borderRadius: '12px' }}
                  >
                    {adminSaving ? 'Saving...' : editingQuestion ? 'Update Question' : 'Create Question'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
