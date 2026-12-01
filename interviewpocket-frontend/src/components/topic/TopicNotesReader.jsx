import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getNoteByTopicSlugApi, updateCardProgressApi } from '../../services/subjectService';
import BulletPointsRenderer from '../common/BulletPointsRenderer';
import api from '../../services/api';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Bookmark,
  List,
  Code2,
  Award,
  Edit3,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Layers,
  HelpCircle,
  BookOpen,
  Check
} from 'lucide-react';

export default function TopicNotesReader({ topic, subject, allTopics = [], onToggleComplete, isCompletedInitially }) {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN' || user?.email === 'admin@interviewpocket.com';
  const navigate = useNavigate();

  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isCompleted, setIsCompleted] = useState(isCompletedInitially || false);
  const [readingProgress, setReadingProgress] = useState(15);

  // Admin edit modal state
  const [showEditModal, setShowEditModal] = useState(false);
  const [editFormData, setEditFormData] = useState({});
  const [adminSaving, setAdminSaving] = useState(false);

  const subjectSlug = subject?.slug || 'core-java';

  // Topic navigation
  const currentIndex = allTopics.findIndex((t) => t.id === topic.id || t.slug === topic.slug);
  const prevTopic = currentIndex > 0 ? allTopics[currentIndex - 1] : null;
  const nextTopic = currentIndex >= 0 && currentIndex < allTopics.length - 1 ? allTopics[currentIndex + 1] : null;

  // Fetch note dynamically from backend
  useEffect(() => {
    let isMounted = true;
    const fetchNote = async () => {
      try {
        setLoading(true);
        const data = await getNoteByTopicSlugApi(topic.slug);
        if (isMounted) {
          if (data && data.id) {
            setNote(data);
            setEditFormData(data);
          } else {
            // Fallback: try fetching by topic id
            const res = await api.get(`/notes/topic/${topic.id}`);
            if (isMounted && res.data) {
              setNote(res.data);
              setEditFormData(res.data);
            }
          }
        }
      } catch (err) {
        console.warn('Note fetch error:', err.message);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchNote();
    return () => { isMounted = false; };
  }, [topic]);

  // Track scroll progress
  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        const currentProgress = Math.min(100, Math.max(10, Math.round((window.scrollY / totalHeight) * 100)));
        setReadingProgress(currentProgress);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleToggleComplete = async () => {
    const nextState = !isCompleted;
    setIsCompleted(nextState);
    if (onToggleComplete) onToggleComplete(nextState);

    try {
      if (user?.id) {
        await updateCardProgressApi(user.id, topic.id, 'NOTES', nextState);
      }
    } catch (err) {
      console.warn('Progress update failed:', err.message);
    }
  };

  const handleAdminSave = async (e) => {
    e.preventDefault();
    try {
      setAdminSaving(true);
      const res = await api.put(`/notes/${note?.id || topic.id}`, editFormData);
      setNote(res.data);
      setShowEditModal(false);
      alert('Notes updated successfully!');
    } catch (err) {
      alert('Failed to save notes: ' + err.message);
    } finally {
      setAdminSaving(false);
    }
  };

  const sections = [
    { key: 'definition', title: '1. Definition & Core Meaning', content: note?.definition || note?.whatIsIt, icon: <Bookmark size={18} className="text-accent" /> },
    { key: 'simple_explanation', title: '2. Simple Explanation (Real-world Analogy)', content: note?.simpleExplanation || note?.simpleMeaning, icon: <BookOpen size={18} className="text-accent" /> },
    { key: 'why_needed', title: '3. Why is it Needed?', content: note?.whyNeeded || note?.whyUseIt, icon: <HelpCircle size={18} className="text-accent" /> },
    { key: 'how_it_works', title: '4. How Does it Work? (Execution Pipeline)', content: note?.howItWorks, icon: <Layers size={18} className="text-accent" /> },
    { key: 'important_concepts', title: '5. Key Concepts & Architecture', content: note?.importantConcepts || note?.importantPoints, icon: <Bookmark size={18} className="text-accent" /> },
    { key: 'real_world_examples', title: '6. Real-World Applications', content: note?.realWorldExamples || note?.realWorldExample, icon: <BookOpen size={18} className="text-accent" /> },
    { key: 'java_code_examples', title: '7. Code Examples & Implementations', content: note?.javaCodeExamples || note?.practicalCode, icon: <Code2 size={18} className="text-accent" /> },
    { key: 'internal_working', title: '8. Internal Mechanics & Architecture', content: note?.internalWorking, icon: <Layers size={18} className="text-accent" /> },
    { key: 'advantages_disadvantages', title: '9. Advantages & Trade-offs', content: note?.advantagesDisadvantages, icon: <CheckCircle2 size={18} className="text-accent" /> },
    { key: 'important_differences', title: '10. Key Differences & Comparisons', content: note?.importantDifferences || note?.comparisonTable, icon: <List size={18} className="text-accent" /> },
    { key: 'common_tricky_questions', title: '11. Common Interview Tricky Questions', content: note?.commonTrickyQuestions, icon: <AlertCircle size={18} className="text-accent" /> },
    { key: 'interview_ready_answer', title: '12. Interview-Ready Answer (60-sec Summary)', content: note?.interviewReadyAnswer || note?.interviewAnswer, icon: <Award size={18} className="text-accent" /> },
    { key: 'quick_revision_points', title: '13. Quick Revision Points', content: note?.quickRevisionPoints, icon: <CheckCircle2 size={18} className="text-accent" /> }
  ];

  const visibleSections = sections.filter((s) => Boolean(s.content));

  return (
    <div className="container py-4 py-lg-5" style={{ maxWidth: '1040px' }}>
      {/* Sticky Reading Progress Bar (Royal Blue with Royal Gold Fill) */}
      <div
        className="fixed-top"
        style={{
          top: '64px',
          height: '4px',
          backgroundColor: 'rgba(29, 53, 87, 0.2)',
          zIndex: 1020
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${readingProgress}%`,
            background: 'linear-gradient(90deg, #1D3557 0%, #D4A017 100%)',
            transition: 'width 0.15s ease'
          }}
        ></div>
      </div>

      {/* Top Header & Navigation */}
      <div className="d-flex align-items-center justify-content-between mb-4 flex-wrap gap-2">
        <Link
          to={`/subjects/${subjectSlug}/topics/${topic.slug}`}
          className="btn btn-sm btn-outline-secondary px-3 py-2 d-inline-flex align-items-center gap-2 text-decoration-none fw-medium"
          style={{ borderRadius: '12px', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
        >
          <ArrowLeft size={16} />
          <span>Back to {topic.title} Overview</span>
        </Link>

        {/* Action Buttons: Mark Complete & Admin Edit */}
        <div className="d-flex align-items-center gap-2">
          {allTopics.length > 0 && (
            <select
              className="form-select form-select-sm text-secondary"
              style={{ maxWidth: '240px', fontSize: '0.85rem', borderRadius: '12px', borderColor: 'var(--border-color)' }}
              value={topic.slug}
              onChange={(e) => navigate(`/subjects/${subjectSlug}/topics/${e.target.value}/notes`)}
            >
              {allTopics.map((t, idx) => (
                <option key={t.id || idx} value={t.slug}>
                  {idx + 1}. {t.title}
                </option>
              ))}
            </select>
          )}

          {isAdmin && (
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary px-3 py-2 d-inline-flex align-items-center gap-2 fw-semibold"
              style={{ borderRadius: '12px', borderColor: 'var(--border-color)', color: 'var(--color-primary)' }}
              onClick={() => setShowEditModal(true)}
            >
              <Edit3 size={15} />
              <span>Edit Notes</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleToggleComplete}
            className={`btn btn-sm px-3 py-2 d-inline-flex align-items-center gap-2 fw-semibold shadow-sm ${
              isCompleted ? 'badge-completed text-white' : 'btn-outline-secondary'
            }`}
            style={{ borderRadius: '12px', borderColor: isCompleted ? 'transparent' : 'var(--border-color)' }}
          >
            {isCompleted ? <CheckCircle2 size={16} /> : <Circle size={16} />}
            <span>{isCompleted ? 'Completed' : 'Mark as Completed'}</span>
          </button>
        </div>
      </div>

      {/* Topic Title Banner: Executive Deep Navy with Royal Gold Badges */}
      <div
        className="p-4 p-md-5 mb-4 position-relative"
        style={{
          borderRadius: '12px',
          background: 'linear-gradient(135deg, #14213D 0%, #1D3557 100%)',
          color: '#FFFFFF',
          boxShadow: '0 8px 24px rgba(20, 33, 61, 0.12)'
        }}
      >
        <div className="d-flex align-items-center gap-2 mb-3">
          <span className="badge-gold">
            {(subject?.name || 'CORE JAVA').toUpperCase()} • COMPLETE CURRICULUM NOTES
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
            {readingProgress}% Read
          </span>
        </div>

        <h1 className="fw-extrabold mb-2 text-white" style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.4rem)', letterSpacing: '-0.02em' }}>
          {topic.title}
        </h1>
        <p className="lead fs-6 mb-0" style={{ color: '#E2E8F0', maxWidth: '800px' }}>
          {topic.summary || 'In-depth conceptual framework, real-world examples, execution mechanics, and recruiter-ready answers.'}
        </p>
      </div>

      {/* Table of Contents / Jump Navigation Pills */}
      {visibleSections.length > 0 && (
        <div
          className="p-3 mb-4"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderRadius: '12px',
            border: '1px solid var(--border-color)',
            boxShadow: 'var(--shadow-subtle)'
          }}
        >
          <div className="d-flex align-items-center justify-content-between mb-2">
            <span
              className="small fw-bold text-uppercase d-flex align-items-center gap-2"
              style={{ color: 'var(--color-primary)', fontSize: '0.78rem', letterSpacing: '0.04em' }}
            >
              <List size={14} className="text-accent" /> Table of Contents
            </span>
            <span className="badge rounded-pill bg-light text-muted small">{visibleSections.length} Sections</span>
          </div>
          <div className="d-flex flex-wrap gap-2">
            {visibleSections.map((sec, idx) => (
              <a
                key={idx}
                href={`#section-${sec.key}`}
                className="badge text-decoration-none py-2 px-3 transition"
                style={{
                  borderRadius: '12px',
                  backgroundColor: 'rgba(29, 53, 87, 0.08)',
                  color: 'var(--color-secondary)',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  border: '1px solid rgba(29, 53, 87, 0.15)'
                }}
              >
                {sec.title.split('(')[0]}
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Structured Sections Reader */}
      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border" role="status" style={{ width: '3rem', height: '3rem', color: 'var(--color-primary)' }}>
            <span className="visually-hidden">Loading notes...</span>
          </div>
          <p className="text-secondary small mt-3">Fetching verified curriculum notes...</p>
        </div>
      ) : visibleSections.length === 0 ? (
        <div
          className="p-5 text-center my-4"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderRadius: '12px',
            border: '1px solid var(--border-color)',
            boxShadow: 'var(--shadow-subtle)'
          }}
        >
          <AlertCircle size={36} className="text-accent mb-2" />
          <h5 className="fw-bold" style={{ color: 'var(--text-primary)' }}>Notes Being Prepared</h5>
          <p className="text-secondary small mb-3">Structured notes for this topic are currently being populated.</p>
          <Link to={`/subjects/${subjectSlug}/topics/${topic.slug}/questions`} className="btn btn-navy btn-sm px-4">
            Practice Interview Questions Instead
          </Link>
        </div>
      ) : (
        <div className="d-flex flex-column gap-4">
          {visibleSections.map((sec) => {
            const isTricky = sec.key === 'common_tricky_questions';
            const isInterviewAnswer = sec.key === 'interview_ready_answer';
            const isCodeSection = sec.key === 'java_code_examples';

            return (
              <div
                key={sec.key}
                id={`section-${sec.key}`}
                className="p-4 p-md-5"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderRadius: '12px',
                  border: isTricky
                    ? '1px solid rgba(212, 160, 23, 0.35)'
                    : isInterviewAnswer
                    ? '1px solid rgba(20, 33, 61, 0.3)'
                    : '1px solid var(--border-color)',
                  boxShadow: 'var(--shadow-subtle)',
                  scrollMarginTop: '90px'
                }}
              >
                {/* Section Header */}
                <div
                  className="d-flex align-items-center justify-content-between pb-3 mb-3 border-bottom"
                  style={{ borderColor: 'var(--border-color)' }}
                >
                  <h3
                    className="fw-bold mb-0 d-flex align-items-center gap-2"
                    style={{ color: 'var(--text-primary)', fontSize: '1.25rem', letterSpacing: '-0.01em' }}
                  >
                    {sec.icon}
                    <span>{sec.title}</span>
                  </h3>
                  <span
                    className="badge rounded-pill small px-2.5 py-1"
                    style={{
                      backgroundColor: 'rgba(20, 33, 61, 0.06)',
                      color: 'var(--text-secondary)',
                      fontSize: '0.72rem',
                      fontWeight: 600
                    }}
                  >
                    Section {sec.key.replace(/_/g, ' ')}
                  </span>
                </div>

                {/* Section Content with Highlight Callouts */}
                {isInterviewAnswer ? (
                  <div className="callout-navy p-4">
                    <div className="d-flex align-items-center gap-2 mb-3">
                      <span className="badge-gold">Senior Interview Formula</span>
                      <span className="text-secondary small">Direct recruiter-ready pitch</span>
                    </div>
                    <BulletPointsRenderer content={sec.content} bulletColor="#D4A017" />
                  </div>
                ) : isTricky ? (
                  <div className="callout-gold p-4">
                    <div className="d-flex align-items-center gap-2 mb-3">
                      <span className="badge-gold">Edge Case Alert</span>
                      <span className="text-secondary small">Top tricky trap points</span>
                    </div>
                    <BulletPointsRenderer content={sec.content} bulletColor="#D4A017" />
                  </div>
                ) : (
                  <BulletPointsRenderer content={sec.content} bulletColor="#1D3557" />
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Completion & Next / Previous Navigation Footer */}
      <div
        className="p-4 p-md-5 mt-5"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderRadius: '12px',
          border: '1px solid var(--border-color)',
          boxShadow: 'var(--shadow-subtle)'
        }}
      >
        <div className="text-center mb-4">
          <div
            className="rounded-circle d-inline-flex align-items-center justify-content-center p-3 mb-3 text-white shadow-sm"
            style={{ backgroundColor: '#2E8B57', width: '56px', height: '56px' }}
          >
            <CheckCircle2 size={28} />
          </div>
          <h4 className="fw-bold mb-2" style={{ color: 'var(--text-primary)' }}>Topic Learning Progress</h4>
          <p className="text-secondary small mx-auto mb-3" style={{ maxWidth: '480px' }}>
            {isCompleted
              ? 'Great work! You completed these notes. Continue forward to practice curated Interview Questions or take the Quiz.'
              : 'Mark these notes as completed to update your syllabus mastery and track curriculum progress.'}
          </p>

          <button
            type="button"
            onClick={handleToggleComplete}
            className={`btn px-4 py-2 fw-semibold d-inline-flex align-items-center gap-2 shadow-sm ${
              isCompleted ? 'btn-outline-secondary' : 'badge-completed text-white'
            }`}
            style={{ borderRadius: '12px' }}
          >
            <CheckCircle2 size={16} />
            <span>{isCompleted ? 'Mark as Incomplete' : 'Mark Notes as Completed'}</span>
          </button>
        </div>

        {/* Previous / Next Topic Links */}
        <div className="border-top pt-4 d-flex flex-wrap align-items-center justify-content-between gap-3" style={{ borderColor: 'var(--border-color)' }}>
          {prevTopic ? (
            <Link
              to={`/subjects/${subjectSlug}/topics/${prevTopic.slug}/notes`}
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
            to={`/subjects/${subjectSlug}/topics/${topic.slug}/questions`}
            className="btn btn-navy px-4 py-2 fw-semibold d-inline-flex align-items-center gap-2 shadow-sm"
            style={{ borderRadius: '12px' }}
          >
            <span>Practice Interview Questions</span>
            <ArrowRight size={16} />
          </Link>

          {nextTopic ? (
            <Link
              to={`/subjects/${subjectSlug}/topics/${nextTopic.slug}/notes`}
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
      </div>

      {/* Admin Notes Editor Modal */}
      {showEditModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(20, 33, 61, 0.6)', zIndex: 1060 }} tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered modal-xl modal-dialog-scrollable">
            <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '12px', backgroundColor: 'var(--bg-card)' }}>
              <div className="modal-header border-bottom px-4 py-3" style={{ borderColor: 'var(--border-color)' }}>
                <h5 className="modal-title fw-bold d-flex align-items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                  <Edit3 className="text-accent" size={18} /> Admin Notes Editor: {topic.title}
                </h5>
                <button type="button" className="btn-close" onClick={() => setShowEditModal(false)}></button>
              </div>
              <form onSubmit={handleAdminSave}>
                <div className="modal-body px-4 py-3">
                  <div className="row g-3">
                    <div className="col-12">
                      <label className="form-label small fw-semibold" style={{ color: 'var(--text-primary)' }}>1. Definition (Use bullet points: - Point)</label>
                      <textarea
                        rows={3}
                        className="form-control font-monospace small"
                        style={{ borderRadius: '12px', borderColor: 'var(--border-color)' }}
                        value={editFormData.definition || ''}
                        onChange={(e) => setEditFormData({ ...editFormData, definition: e.target.value })}
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label small fw-semibold" style={{ color: 'var(--text-primary)' }}>2. Simple Explanation (Real-world Analogy)</label>
                      <textarea
                        rows={3}
                        className="form-control font-monospace small"
                        style={{ borderRadius: '12px', borderColor: 'var(--border-color)' }}
                        value={editFormData.simpleExplanation || ''}
                        onChange={(e) => setEditFormData({ ...editFormData, simpleExplanation: e.target.value })}
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label small fw-semibold" style={{ color: 'var(--text-primary)' }}>3. Why is it Needed?</label>
                      <textarea
                        rows={3}
                        className="form-control font-monospace small"
                        style={{ borderRadius: '12px', borderColor: 'var(--border-color)' }}
                        value={editFormData.whyNeeded || ''}
                        onChange={(e) => setEditFormData({ ...editFormData, whyNeeded: e.target.value })}
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label small fw-semibold" style={{ color: 'var(--text-primary)' }}>4. How Does it Work?</label>
                      <textarea
                        rows={3}
                        className="form-control font-monospace small"
                        style={{ borderRadius: '12px', borderColor: 'var(--border-color)' }}
                        value={editFormData.howItWorks || ''}
                        onChange={(e) => setEditFormData({ ...editFormData, howItWorks: e.target.value })}
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label small fw-semibold" style={{ color: 'var(--text-primary)' }}>5. Key Concepts & Rules</label>
                      <textarea
                        rows={3}
                        className="form-control font-monospace small"
                        style={{ borderRadius: '12px', borderColor: 'var(--border-color)' }}
                        value={editFormData.importantConcepts || ''}
                        onChange={(e) => setEditFormData({ ...editFormData, importantConcepts: e.target.value })}
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label small fw-semibold" style={{ color: 'var(--text-primary)' }}>6. Real-World Applications</label>
                      <textarea
                        rows={3}
                        className="form-control font-monospace small"
                        style={{ borderRadius: '12px', borderColor: 'var(--border-color)' }}
                        value={editFormData.realWorldExamples || ''}
                        onChange={(e) => setEditFormData({ ...editFormData, realWorldExamples: e.target.value })}
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label small fw-semibold" style={{ color: 'var(--text-primary)' }}>7. Code Examples</label>
                      <textarea
                        rows={4}
                        className="form-control font-monospace small"
                        style={{ borderRadius: '12px', borderColor: 'var(--border-color)' }}
                        value={editFormData.javaCodeExamples || ''}
                        onChange={(e) => setEditFormData({ ...editFormData, javaCodeExamples: e.target.value })}
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label small fw-semibold" style={{ color: 'var(--text-primary)' }}>8. Internal Mechanics</label>
                      <textarea
                        rows={3}
                        className="form-control font-monospace small"
                        style={{ borderRadius: '12px', borderColor: 'var(--border-color)' }}
                        value={editFormData.internalWorking || ''}
                        onChange={(e) => setEditFormData({ ...editFormData, internalWorking: e.target.value })}
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label small fw-semibold" style={{ color: 'var(--text-primary)' }}>9. Advantages & Trade-offs</label>
                      <textarea
                        rows={3}
                        className="form-control font-monospace small"
                        style={{ borderRadius: '12px', borderColor: 'var(--border-color)' }}
                        value={editFormData.advantagesDisadvantages || ''}
                        onChange={(e) => setEditFormData({ ...editFormData, advantagesDisadvantages: e.target.value })}
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label small fw-semibold" style={{ color: 'var(--text-primary)' }}>10. Important Differences</label>
                      <textarea
                        rows={3}
                        className="form-control font-monospace small"
                        style={{ borderRadius: '12px', borderColor: 'var(--border-color)' }}
                        value={editFormData.importantDifferences || ''}
                        onChange={(e) => setEditFormData({ ...editFormData, importantDifferences: e.target.value })}
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label small fw-semibold" style={{ color: 'var(--text-primary)' }}>11. Tricky Questions</label>
                      <textarea
                        rows={3}
                        className="form-control font-monospace small"
                        style={{ borderRadius: '12px', borderColor: 'var(--border-color)' }}
                        value={editFormData.commonTrickyQuestions || ''}
                        onChange={(e) => setEditFormData({ ...editFormData, commonTrickyQuestions: e.target.value })}
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label small fw-semibold" style={{ color: 'var(--text-primary)' }}>12. Interview-Ready Answer</label>
                      <textarea
                        rows={3}
                        className="form-control font-monospace small"
                        style={{ borderRadius: '12px', borderColor: 'var(--border-color)' }}
                        value={editFormData.interviewReadyAnswer || ''}
                        onChange={(e) => setEditFormData({ ...editFormData, interviewReadyAnswer: e.target.value })}
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label small fw-semibold" style={{ color: 'var(--text-primary)' }}>13. Quick Revision Points</label>
                      <textarea
                        rows={3}
                        className="form-control font-monospace small"
                        style={{ borderRadius: '12px', borderColor: 'var(--border-color)' }}
                        value={editFormData.quickRevisionPoints || ''}
                        onChange={(e) => setEditFormData({ ...editFormData, quickRevisionPoints: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
                <div className="modal-footer border-top px-4 py-3" style={{ borderColor: 'var(--border-color)' }}>
                  <button type="button" className="btn btn-outline-secondary" style={{ borderRadius: '12px' }} onClick={() => setShowEditModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" disabled={adminSaving} className="btn btn-navy px-4 shadow-sm" style={{ borderRadius: '12px' }}>
                    {adminSaving ? 'Saving...' : 'Update Notes in Database'}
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
