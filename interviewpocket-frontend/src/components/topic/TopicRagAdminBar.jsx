import React, { useState, useEffect } from 'react';
import {
  getTopicRagStatus,
  generateRagQuestions,
  generateRagQuiz,
  getPendingQuestions,
  getPendingQuizzes,
  approveRagQuestion,
  rejectRagQuestion,
  approveRagQuizQuestion,
  rejectRagQuizQuestion,
  bulkApproveRagTopic,
  runRagTestPipeline
} from '../../services/ragService';
import {
  Cpu,
  Zap,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Database,
  FileText,
  Award,
  RefreshCw,
  Layers,
  Check,
  X
} from 'lucide-react';

export default function TopicRagAdminBar({ topic, subject, onContentUpdated }) {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [generatingQuestions, setGeneratingQuestions] = useState(false);
  const [generatingQuiz, setGeneratingQuiz] = useState(false);
  const [runningTests, setRunningTests] = useState(false);
  const [feedback, setFeedback] = useState(null);

  // Modals
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [pendingQuestions, setPendingQuestions] = useState([]);
  const [pendingQuizzes, setPendingQuizzes] = useState([]);
  const [reviewTab, setReviewTab] = useState('questions'); // questions, quizzes
  const [reviewActionLoading, setReviewActionLoading] = useState(false);

  // Test results modal
  const [showTestModal, setShowTestModal] = useState(false);
  const [testReport, setTestReport] = useState(null);

  const fetchStatus = async () => {
    if (!topic?.id) return;
    try {
      const data = await getTopicRagStatus(topic.id);
      setStatus(data);
    } catch (e) {
      console.error('Failed to fetch RAG status:', e);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, [topic?.id]);

  const handleGenerateQuestions = async () => {
    try {
      setGeneratingQuestions(true);
      setFeedback({ type: 'info', msg: 'RAG Pipeline running: Chunking approved notes → Dense embedding retrieval → LLM generation → Anti-duplicate validation...' });
      const res = await generateRagQuestions(topic.id);
      setFeedback({
        type: 'success',
        msg: `Generated ${res.savedPendingReviewCount} interview questions! They are in PENDING_REVIEW status awaiting admin approval.`
      });
      await fetchStatus();
      if (onContentUpdated) onContentUpdated();
    } catch (e) {
      console.error(e);
      setFeedback({
        type: 'danger',
        msg: e.response?.data?.message || 'Error occurred during RAG question generation.'
      });
    } finally {
      setGeneratingQuestions(false);
    }
  };

  const handleGenerateQuiz = async () => {
    try {
      setGeneratingQuiz(true);
      setFeedback({ type: 'info', msg: 'RAG Pipeline running: Retrieving chunks → Embedding vector matching → LLM MCQ generation → Validating 4 options & 1 correct...' });
      const res = await generateRagQuiz(topic.id);
      setFeedback({
        type: 'success',
        msg: `Generated ${res.savedPendingReviewCount} MCQs! They are in PENDING_REVIEW status awaiting admin approval.`
      });
      await fetchStatus();
      if (onContentUpdated) onContentUpdated();
    } catch (e) {
      console.error(e);
      setFeedback({
        type: 'danger',
        msg: e.response?.data?.message || 'Error occurred during RAG quiz generation.'
      });
    } finally {
      setGeneratingQuiz(false);
    }
  };

  const handleOpenReview = async () => {
    try {
      setReviewActionLoading(true);
      setShowReviewModal(true);
      const [pq, pz] = await Promise.all([
        getPendingQuestions(topic.id),
        getPendingQuizzes(topic.id)
      ]);
      setPendingQuestions(pq || []);
      setPendingQuizzes(pz || []);
    } catch (e) {
      console.error('Failed to load pending items:', e);
    } finally {
      setReviewActionLoading(false);
    }
  };

  const handleApproveQuestion = async (id) => {
    try {
      setReviewActionLoading(true);
      await approveRagQuestion(id);
      setPendingQuestions((prev) => prev.filter((q) => q.id !== id));
      await fetchStatus();
      if (onContentUpdated) onContentUpdated();
    } catch (e) {
      console.error(e);
    } finally {
      setReviewActionLoading(false);
    }
  };

  const handleRejectQuestion = async (id) => {
    const reason = window.prompt('Enter reason for rejecting this question (optional):', 'Duplicate or inaccurate');
    if (reason === null) return;
    try {
      setReviewActionLoading(true);
      await rejectRagQuestion(id, reason);
      setPendingQuestions((prev) => prev.filter((q) => q.id !== id));
      await fetchStatus();
      if (onContentUpdated) onContentUpdated();
    } catch (e) {
      console.error(e);
    } finally {
      setReviewActionLoading(false);
    }
  };

  const handleApproveQuiz = async (id) => {
    try {
      setReviewActionLoading(true);
      await approveRagQuizQuestion(id);
      setPendingQuizzes((prev) => prev.filter((q) => q.id !== id));
      await fetchStatus();
      if (onContentUpdated) onContentUpdated();
    } catch (e) {
      console.error(e);
    } finally {
      setReviewActionLoading(false);
    }
  };

  const handleRejectQuiz = async (id) => {
    const reason = window.prompt('Enter reason for rejecting this quiz question (optional):', 'Inaccurate options');
    if (reason === null) return;
    try {
      setReviewActionLoading(true);
      await rejectRagQuizQuestion(id, reason);
      setPendingQuizzes((prev) => prev.filter((q) => q.id !== id));
      await fetchStatus();
      if (onContentUpdated) onContentUpdated();
    } catch (e) {
      console.error(e);
    } finally {
      setReviewActionLoading(false);
    }
  };

  const handleBulkApprove = async () => {
    if (!window.confirm(`Bulk approve all pending interview questions and quizzes for ${topic.title}?`)) return;
    try {
      setReviewActionLoading(true);
      await bulkApproveRagTopic(topic.id);
      setPendingQuestions([]);
      setPendingQuizzes([]);
      setShowReviewModal(false);
      setFeedback({ type: 'success', msg: 'All pending items successfully approved and published to students!' });
      await fetchStatus();
      if (onContentUpdated) onContentUpdated();
    } catch (e) {
      console.error(e);
    } finally {
      setReviewActionLoading(false);
    }
  };

  const handleRunTests = async () => {
    try {
      setRunningTests(true);
      setShowTestModal(true);
      setTestReport(null);
      const res = await runRagTestPipeline(topic.id);
      setTestReport(res);
      await fetchStatus();
      if (onContentUpdated) onContentUpdated();
    } catch (e) {
      console.error(e);
      alert('Error running test suite: ' + (e.response?.data?.message || e.message));
    } finally {
      setRunningTests(false);
    }
  };

  const totalPending = (status?.pendingQuestionsCount || 0) + (status?.pendingQuizzesCount || 0);

  return (
    <div className="mb-4">
      {/* Pilot Scope Card: Deep Navy + Royal Gold */}
      <div
        className="p-4 shadow-sm"
        style={{
          borderRadius: '12px',
          background: 'linear-gradient(135deg, #14213D 0%, #1D3557 100%)',
          color: '#FFFFFF',
          border: '1px solid rgba(212, 160, 23, 0.25)',
          boxShadow: '0 8px 24px rgba(20, 33, 61, 0.14)'
        }}
      >
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-3 border-bottom border-secondary border-opacity-25 pb-3">
          <div className="d-flex align-items-center gap-3">
            <span
              className="rounded-3 p-2 text-white d-inline-flex align-items-center justify-content-center shadow-sm"
              style={{
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #1D3557 0%, #D4A017 100%)',
                width: '42px',
                height: '42px'
              }}
            >
              <Cpu size={22} />
            </span>
            <div>
              <div className="d-flex align-items-center gap-2 flex-wrap">
                <h5 className="fw-bold mb-0 text-white">AI Content Generator (RAG Pipeline)</h5>
                <span className="badge-gold">
                  PILOT: FRONTEND ONLY
                </span>
              </div>
              <p className="small mb-0 mt-0.5" style={{ color: '#E2E8F0', fontSize: '0.82rem' }}>
                Approved Notes → Semantic Chunking → 384-D Vector Store → Similarity Retrieval → Grounded LLM → Strict Validation → MySQL
              </p>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="d-flex flex-wrap align-items-center gap-2">
            <span
              className="badge px-2.5 py-1.5 small font-monospace d-inline-flex align-items-center gap-1.5"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                color: '#FFFFFF',
                borderRadius: '12px',
                border: '1px solid rgba(255, 255, 255, 0.15)'
              }}
            >
              <Database size={13} className="text-accent" /> Chunks: <strong className="text-accent">{status?.vectorChunksCount ?? 0}</strong>
            </span>
            <span
              className="badge px-2.5 py-1.5 small font-monospace d-inline-flex align-items-center gap-1.5"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                color: '#FFFFFF',
                borderRadius: '12px',
                border: '1px solid rgba(255, 255, 255, 0.15)'
              }}
            >
              <FileText size={13} style={{ color: '#2E8B57' }} /> Approved Qs: <strong style={{ color: '#2E8B57' }}>{status?.approvedQuestionsCount ?? 0}</strong>
            </span>
            <span
              className="badge px-2.5 py-1.5 small font-monospace d-inline-flex align-items-center gap-1.5"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                color: '#FFFFFF',
                borderRadius: '12px',
                border: '1px solid rgba(255, 255, 255, 0.15)'
              }}
            >
              <Award size={13} className="text-accent" /> Approved Quizzes: <strong className="text-accent">{status?.approvedQuizzesCount ?? 0}</strong>
            </span>
          </div>
        </div>

        {/* Action Buttons Bar */}
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
          <div className="d-flex flex-wrap gap-2">
            <button
              onClick={handleGenerateQuestions}
              disabled={generatingQuestions || generatingQuiz}
              className="btn btn-sm btn-royal text-white px-3 py-2 fw-semibold d-inline-flex align-items-center gap-2 shadow-sm"
              style={{ borderRadius: '12px' }}
            >
              {generatingQuestions ? (
                <>
                  <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
                  <span>Generating 20 Questions...</span>
                </>
              ) : (
                <>
                  <Zap size={15} className="text-accent" />
                  <span>Generate Interview Questions</span>
                </>
              )}
            </button>

            <button
              onClick={handleGenerateQuiz}
              disabled={generatingQuestions || generatingQuiz}
              className="btn btn-sm btn-gold text-dark px-3 py-2 fw-semibold d-inline-flex align-items-center gap-2 shadow-sm"
              style={{ borderRadius: '12px' }}
            >
              {generatingQuiz ? (
                <>
                  <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
                  <span>Generating 10 MCQs...</span>
                </>
              ) : (
                <>
                  <Award size={15} />
                  <span>Generate Quiz</span>
                </>
              )}
            </button>

            <button
              onClick={handleOpenReview}
              className={`btn btn-sm px-3 py-2 fw-semibold d-inline-flex align-items-center gap-2 shadow-sm ${
                totalPending > 0 ? 'btn-gold text-dark' : 'btn-outline-light'
              }`}
              style={{ borderRadius: '12px' }}
            >
              <Layers size={15} />
              <span>Review & Approvals</span>
              {totalPending > 0 && (
                <span className="badge bg-danger rounded-pill px-2 py-0.5" style={{ fontSize: '0.72rem' }}>
                  {totalPending} Pending
                </span>
              )}
            </button>
          </div>

          <div>
            <button
              onClick={handleRunTests}
              disabled={runningTests}
              className="btn btn-sm btn-outline-light px-3 py-2 fw-semibold d-inline-flex align-items-center gap-2"
              style={{ borderRadius: '12px', borderColor: 'rgba(255, 255, 255, 0.3)' }}
            >
              <CheckCircle2 size={15} className="text-accent" />
              <span>{runningTests ? 'Running 10 Scenarios...' : 'Run 10-Scenario Test Suite'}</span>
            </button>
          </div>
        </div>

        {/* Dynamic Status / Progress Feedback */}
        {feedback && (
          <div
            className={`alert alert-${feedback.type} py-2.5 px-3 mt-3 mb-0 small d-flex align-items-center justify-content-between`}
            style={{ borderRadius: '12px' }}
          >
            <span>{feedback.msg}</span>
            <button onClick={() => setFeedback(null)} className="btn-close small ms-2" />
          </div>
        )}
      </div>

      {/* Admin Review Drawer / Modal */}
      {showReviewModal && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          style={{ backgroundColor: 'rgba(20, 33, 61, 0.65)', zIndex: 1055 }}
        >
          <div className="modal-dialog modal-xl modal-dialog-scrollable">
            <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '12px', backgroundColor: 'var(--bg-card)' }}>
              <div className="modal-header border-bottom px-4 py-3" style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-secondary)' }}>
                <div className="d-flex align-items-center gap-2">
                  <Layers className="text-accent" size={20} />
                  <h5 className="modal-title fw-bold" style={{ color: 'var(--text-primary)' }}>
                    Admin Content Approval Workflow: {topic.title}
                  </h5>
                </div>
                <button type="button" className="btn-close" onClick={() => setShowReviewModal(false)} />
              </div>

              <div className="modal-body p-4">
                <div className="d-flex align-items-center justify-content-between mb-4 border-bottom pb-3" style={{ borderColor: 'var(--border-color)' }}>
                  <ul className="nav nav-pills gap-2">
                    <li className="nav-item">
                      <button
                        className={`nav-link px-3 py-1.5 small fw-semibold ${reviewTab === 'questions' ? 'btn-navy text-white' : 'btn-outline-secondary'}`}
                        style={{ borderRadius: '12px' }}
                        onClick={() => setReviewTab('questions')}
                      >
                        Pending Questions ({pendingQuestions.length})
                      </button>
                    </li>
                    <li className="nav-item">
                      <button
                        className={`nav-link px-3 py-1.5 small fw-semibold ${reviewTab === 'quizzes' ? 'btn-navy text-white' : 'btn-outline-secondary'}`}
                        style={{ borderRadius: '12px' }}
                        onClick={() => setReviewTab('quizzes')}
                      >
                        Pending Quizzes ({pendingQuizzes.length})
                      </button>
                    </li>
                  </ul>

                  {(pendingQuestions.length > 0 || pendingQuizzes.length > 0) && (
                    <button
                      onClick={handleBulkApprove}
                      disabled={reviewActionLoading}
                      className="btn btn-sm btn-success px-3 py-1.5 fw-bold d-inline-flex align-items-center gap-1.5 shadow-sm text-white"
                      style={{ borderRadius: '12px', backgroundColor: '#2E8B57' }}
                    >
                      <Check size={16} /> Bulk Approve All
                    </button>
                  )}
                </div>

                {/* Tab: Questions */}
                {reviewTab === 'questions' && (
                  <div>
                    {pendingQuestions.length === 0 ? (
                      <div className="text-center py-5 text-secondary">
                        <CheckCircle2 size={40} className="text-success mb-2" />
                        <p className="fw-semibold mb-0" style={{ color: 'var(--text-primary)' }}>No questions awaiting review.</p>
                        <small>All generated questions have been approved or rejected.</small>
                      </div>
                    ) : (
                      <div className="d-flex flex-column gap-3">
                        {pendingQuestions.map((q, idx) => (
                          <div
                            key={q.id}
                            className="p-3.5 border shadow-sm"
                            style={{
                              borderRadius: '12px',
                              backgroundColor: 'var(--bg-card)',
                              borderColor: 'var(--border-color)'
                            }}
                          >
                            <div className="d-flex align-items-start justify-content-between gap-3 mb-2">
                              <div>
                                <div className="d-flex align-items-center gap-2 mb-1">
                                  <span className="badge rounded-pill bg-secondary small">{q.difficulty}</span>
                                  {q.sourceReference && (
                                    <span className="badge rounded-pill bg-light text-secondary border small">
                                      Source: {q.sourceReference}
                                    </span>
                                  )}
                                  <span className="badge-gold">PENDING_REVIEW</span>
                                </div>
                                <h6 className="fw-bold mb-1" style={{ color: 'var(--text-primary)' }}>
                                  {idx + 1}. {q.question}
                                </h6>
                              </div>
                              <div className="d-flex align-items-center gap-1.5 flex-shrink-0">
                                <button
                                  onClick={() => handleApproveQuestion(q.id)}
                                  disabled={reviewActionLoading}
                                  className="btn btn-sm btn-outline-success px-2.5 py-1 d-inline-flex align-items-center gap-1"
                                  style={{ borderRadius: '12px' }}
                                >
                                  <Check size={14} /> Approve
                                </button>
                                <button
                                  onClick={() => handleRejectQuestion(q.id)}
                                  disabled={reviewActionLoading}
                                  className="btn btn-sm btn-outline-danger px-2.5 py-1 d-inline-flex align-items-center gap-1"
                                  style={{ borderRadius: '12px' }}
                                >
                                  <X size={14} /> Reject
                                </button>
                              </div>
                            </div>
                            <div
                              className="p-2.5 border small text-secondary"
                              style={{
                                borderRadius: '12px',
                                backgroundColor: 'var(--bg-secondary)',
                                borderColor: 'var(--border-color)'
                              }}
                            >
                              <strong>Answer:</strong> {q.simpleAnswer}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Tab: Quizzes */}
                {reviewTab === 'quizzes' && (
                  <div>
                    {pendingQuizzes.length === 0 ? (
                      <div className="text-center py-5 text-secondary">
                        <CheckCircle2 size={40} className="text-success mb-2" />
                        <p className="fw-semibold mb-0" style={{ color: 'var(--text-primary)' }}>No quiz questions awaiting review.</p>
                      </div>
                    ) : (
                      <div className="d-flex flex-column gap-3">
                        {pendingQuizzes.map((qz, idx) => (
                          <div
                            key={qz.id}
                            className="p-3.5 border shadow-sm"
                            style={{
                              borderRadius: '12px',
                              backgroundColor: 'var(--bg-card)',
                              borderColor: 'var(--border-color)'
                            }}
                          >
                            <div className="d-flex align-items-start justify-content-between gap-3 mb-2">
                              <div>
                                <div className="d-flex align-items-center gap-2 mb-1">
                                  <span className="badge rounded-pill bg-secondary small">{qz.difficulty}</span>
                                  {qz.sourceReference && (
                                    <span className="badge rounded-pill bg-light text-secondary border small">
                                      Source: {qz.sourceReference}
                                    </span>
                                  )}
                                  <span className="badge-gold">PENDING_REVIEW</span>
                                </div>
                                <h6 className="fw-bold mb-2" style={{ color: 'var(--text-primary)' }}>
                                  {idx + 1}. {qz.questionText}
                                </h6>
                              </div>
                              <div className="d-flex align-items-center gap-1.5 flex-shrink-0">
                                <button
                                  onClick={() => handleApproveQuiz(qz.id)}
                                  disabled={reviewActionLoading}
                                  className="btn btn-sm btn-outline-success px-2.5 py-1 d-inline-flex align-items-center gap-1"
                                  style={{ borderRadius: '12px' }}
                                >
                                  <Check size={14} /> Approve
                                </button>
                                <button
                                  onClick={() => handleRejectQuiz(qz.id)}
                                  disabled={reviewActionLoading}
                                  className="btn btn-sm btn-outline-danger px-2.5 py-1 d-inline-flex align-items-center gap-1"
                                  style={{ borderRadius: '12px' }}
                                >
                                  <X size={14} /> Reject
                                </button>
                              </div>
                            </div>

                            <div className="row g-2 mb-2">
                              {qz.options?.map((opt) => (
                                <div key={opt.id || opt.optionLabel} className="col-12 col-md-6">
                                  <div
                                    className={`p-2 border small ${
                                      opt.isCorrect ? 'border-success fw-bold' : ''
                                    }`}
                                    style={{
                                      borderRadius: '12px',
                                      backgroundColor: opt.isCorrect ? 'rgba(46, 139, 87, 0.1)' : 'var(--bg-secondary)',
                                      color: opt.isCorrect ? '#2E8B57' : 'var(--text-primary)',
                                      borderColor: opt.isCorrect ? '#2E8B57' : 'var(--border-color)'
                                    }}
                                  >
                                    <span className="me-2 fw-bold">{opt.optionLabel}.</span>
                                    {opt.optionText}
                                    {opt.isCorrect && <span className="ms-2 badge badge-completed text-white">Correct</span>}
                                  </div>
                                </div>
                              ))}
                            </div>

                            <div
                              className="p-2 rounded-2 border small text-muted"
                              style={{
                                borderRadius: '12px',
                                backgroundColor: 'var(--bg-secondary)',
                                borderColor: 'var(--border-color)'
                              }}
                            >
                              <strong>Explanation:</strong> {qz.explanation}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="modal-footer border-top px-4 py-3" style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-secondary)' }}>
                <button type="button" className="btn btn-navy px-4" style={{ borderRadius: '12px' }} onClick={() => setShowReviewModal(false)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 10-Scenario Test Suite Audit Modal */}
      {showTestModal && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          style={{ backgroundColor: 'rgba(20, 33, 61, 0.65)', zIndex: 1060 }}
        >
          <div className="modal-dialog modal-lg modal-dialog-scrollable">
            <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '12px', backgroundColor: 'var(--bg-card)' }}>
              <div
                className="modal-header border-bottom px-4 py-3 text-white"
                style={{
                  background: 'linear-gradient(135deg, #14213D 0%, #1D3557 100%)',
                  borderColor: 'rgba(255, 255, 255, 0.1)'
                }}
              >
                <div className="d-flex align-items-center gap-2">
                  <CheckCircle2 className="text-accent" size={20} />
                  <h5 className="modal-title fw-bold text-white">RAG Pilot 10-Point Verification Suite</h5>
                </div>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowTestModal(false)} />
              </div>

              <div className="modal-body p-4">
                {runningTests ? (
                  <div className="text-center py-5">
                    <div className="spinner-border mb-3" style={{ width: '3rem', height: '3rem', color: 'var(--color-primary)' }} />
                    <h6 className="fw-bold" style={{ color: 'var(--text-primary)' }}>Executing 10 Verification Scenarios on {topic.title}...</h6>
                    <p className="text-secondary small mb-0">Testing notes retrieval, topic isolation, duplicate checks, quiz correctness, and resilience.</p>
                  </div>
                ) : testReport ? (
                  <div>
                    <div
                      className="d-flex align-items-center justify-content-between p-3 mb-4 border"
                      style={{
                        borderRadius: '12px',
                        backgroundColor: testReport.allPassed ? 'rgba(46, 139, 87, 0.1)' : 'rgba(220, 83, 83, 0.1)',
                        borderColor: testReport.allPassed ? '#2E8B57' : '#DC5353'
                      }}
                    >
                      <div className="d-flex align-items-center gap-2">
                        {testReport.allPassed ? (
                          <CheckCircle2 size={28} className="text-success" />
                        ) : (
                          <AlertTriangle size={28} className="text-danger" />
                        )}
                        <div>
                          <h6 className="fw-bold mb-0" style={{ color: 'var(--text-primary)' }}>
                            {testReport.allPassed ? 'All 10 Verification Scenarios Passed Successfully!' : 'Some Scenarios Failed'}
                          </h6>
                          <small className="text-muted">Target Topic: {testReport.topicTitle} (ID: {testReport.topicId})</small>
                        </div>
                      </div>
                      <span
                        className="badge px-3 py-2 fs-6 text-white"
                        style={{
                          borderRadius: '12px',
                          backgroundColor: testReport.allPassed ? '#2E8B57' : '#DC5353'
                        }}
                      >
                        {testReport.passedScenarios}/{testReport.totalScenarios} Passed
                      </span>
                    </div>

                    <div className="d-flex flex-column gap-2.5">
                      {testReport.results?.map((sc) => (
                        <div
                          key={sc.scenarioNumber}
                          className="p-3 border shadow-sm"
                          style={{
                            borderRadius: '12px',
                            backgroundColor: 'var(--bg-card)',
                            borderColor: 'var(--border-color)'
                          }}
                        >
                          <div className="d-flex align-items-center justify-content-between mb-1">
                            <span className="fw-bold small d-flex align-items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                              {sc.passed ? (
                                <CheckCircle2 size={16} style={{ color: '#2E8B57' }} />
                              ) : (
                                <XCircle size={16} style={{ color: '#DC5353' }} />
                              )}
                              Scenario {sc.scenarioNumber}: {sc.scenarioName}
                            </span>
                            <span
                              className="badge px-2 py-1 small text-white"
                              style={{
                                borderRadius: '12px',
                                backgroundColor: sc.passed ? '#2E8B57' : '#DC5353'
                              }}
                            >
                              {sc.passed ? 'PASSED' : 'FAILED'}
                            </span>
                          </div>
                          <p className="small text-secondary mb-0 font-monospace ps-4">
                            {sc.details}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="modal-footer border-top px-4 py-3" style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-secondary)' }}>
                <button type="button" className="btn btn-navy px-4" style={{ borderRadius: '12px' }} onClick={() => setShowTestModal(false)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
