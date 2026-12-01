import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getInterviewReportApi, reEvaluateInterviewApi } from '../services/mockInterviewService';
import BulletPointsRenderer from '../components/common/BulletPointsRenderer';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  AlertCircle,
  XCircle,
  BookOpen,
  Cpu,
  Database,
  RefreshCw,
  MessageSquare,
  Target,
  TrendingUp,
  ChevronRight,
  Clock
} from 'lucide-react';

export default function MockInterviewReportPage() {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reEvaluating, setReEvaluating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;
    const loadReport = async () => {
      try {
        setLoading(true);
        const data = await getInterviewReportApi(id);
        if (isMounted) setReport(data);
      } catch (err) {
        console.error('Failed to load mock interview report:', err);
        if (isMounted) {
          const isTimeout = err.code === 'ECONNABORTED' || (err.message && err.message.toLowerCase().includes('timeout'));
          setError(err.response?.data?.message
            || (isTimeout ? 'Local AI report generation took longer than expected on CPU. Refresh or click retry to load the report.' : 'Unable to load evaluation report.'));
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    loadReport();
    return () => { isMounted = false; };
  }, [id]);

  const handleReEvaluate = async () => {
    try {
      setReEvaluating(true);
      const updated = await reEvaluateInterviewApi(id);
      setReport(updated);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to re-evaluate interview.');
    } finally {
      setReEvaluating(false);
    }
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border" style={{ width: '3rem', height: '3rem', color: '#14213D' }} role="status" />
        <p className="text-secondary small mt-3">Analyzing transcript & compiling evaluation report (Ollama AI takes ~45–75s on CPU)...</p>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="container py-5 text-center">
        <div className="p-5 mx-auto border shadow-sm" style={{ maxWidth: '540px', backgroundColor: 'var(--bg-card)', borderRadius: '12px' }}>
          <AlertCircle size={40} className="text-danger mb-3" />
          <h4 className="fw-bold mb-2" style={{ color: 'var(--text-primary)' }}>Report Unavailable</h4>
          <p className="text-secondary small mb-4">{error || 'Evaluation could not be retrieved.'}</p>
          <Link to="/mock-interview" className="btn btn-navy px-4 py-2" style={{ borderRadius: '12px' }}>
            Back to Mock Interviews
          </Link>
        </div>
      </div>
    );
  }

  const isAiEvaluated = report.evaluationMode === 'OLLAMA_AI';
  const technicalDimensions = [
    { label: 'Technical Knowledge', score: report.technicalKnowledgeScore || 0 },
    { label: 'Concept Clarity', score: report.conceptClarityScore || 0 },
    { label: 'Answer Relevance', score: report.answerRelevanceScore || 0 },
    { label: 'Problem-Solving Ability', score: report.problemSolvingScore || 0 }
  ];

  const getStatusBadge = (status) => {
    switch (status) {
      case 'CORRECT':
        return { label: 'Correct', bg: 'rgba(46, 139, 87, 0.14)', color: '#2E8B57', icon: <CheckCircle2 size={14} /> };
      case 'PARTIALLY_CORRECT':
        return { label: 'Partially Correct', bg: 'rgba(212, 160, 23, 0.16)', color: '#B4820C', icon: <AlertCircle size={14} /> };
      case 'INCOMPLETE':
        return { label: 'Incomplete', bg: 'rgba(100, 116, 139, 0.16)', color: '#64748B', icon: <Clock size={14} /> };
      default:
        return { label: 'Incorrect', bg: 'rgba(220, 83, 83, 0.15)', color: '#DC5353', icon: <XCircle size={14} /> };
    }
  };

  return (
    <div className="container py-4 py-lg-5" style={{ maxWidth: '1140px' }}>
      {/* Top Toolbar */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <Link
          to="/mock-interview"
          className="btn btn-sm btn-outline-secondary px-3 py-2 d-inline-flex align-items-center gap-2 text-decoration-none fw-medium"
          style={{ borderRadius: '12px', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
        >
          <ArrowLeft size={16} />
          <span>Back to Mock Interview Hub</span>
        </Link>

        <button
          type="button"
          onClick={handleReEvaluate}
          disabled={reEvaluating}
          className="btn btn-sm btn-royal text-white px-3 py-2 d-inline-flex align-items-center gap-2 fw-semibold"
          style={{ borderRadius: '12px' }}
        >
          <RefreshCw size={14} className={reEvaluating ? 'spin' : ''} />
          <span>{reEvaluating ? 'Re-evaluating...' : 'Re-run Evaluation'}</span>
        </button>
      </div>

      {/* Executive Summary Banner */}
      <div
        className="p-4 p-md-5 mb-4 text-white position-relative overflow-hidden"
        style={{
          borderRadius: '16px',
          background: 'linear-gradient(135deg, #14213D 0%, #1D3557 100%)',
          boxShadow: '0 10px 28px rgba(20, 33, 61, 0.15)'
        }}
      >
        <div className="row align-items-center g-4">
          <div className="col-12 col-md-8">
            <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
              <span className="badge-gold">
                <Award size={13} /> INTERVIEW EVALUATION REPORT
              </span>
              <span
                className="badge rounded-pill px-2.5 py-1 d-inline-flex align-items-center gap-1"
                style={{
                  backgroundColor: isAiEvaluated ? 'rgba(46, 139, 87, 0.3)' : 'rgba(212, 160, 23, 0.22)',
                  color: isAiEvaluated ? '#34D399' : '#FBBF24',
                  border: `1px solid ${isAiEvaluated ? 'rgba(52, 211, 153, 0.4)' : 'rgba(212, 160, 23, 0.4)'}`,
                  fontSize: '0.75rem'
                }}
              >
                {isAiEvaluated ? <Cpu size={12} /> : <Database size={12} />}
                <span>{isAiEvaluated ? `Ollama Local AI (${report.aiModelName || 'llama3.2'})` : 'Verified Reference Rubric'}</span>
              </span>
            </div>

            <h1 className="fw-extrabold mb-2 text-white" style={{ fontSize: 'clamp(1.6rem, 3vw, 2.2rem)' }}>
              {report.jobRole} — {report.technology}
            </h1>
            <p className="mb-3" style={{ color: '#E2E8F0', fontSize: '0.95rem', lineHeight: 1.6 }}>
              {report.summary}
            </p>
            <div className="d-flex flex-wrap gap-3 small" style={{ color: '#CBD5E1' }}>
              <span>Experience: <strong className="text-white">{report.experienceLevel}</strong></span>
              <span>•</span>
              <span>Format: <strong className="text-white">{report.interviewType}</strong></span>
              <span>•</span>
              <span>Difficulty: <strong className="text-white">{report.difficulty}</strong></span>
              <span>•</span>
              <span>Answered: <strong className="text-white">{report.answeredQuestions}/{report.totalQuestions}</strong></span>
            </div>
          </div>

          <div className="col-12 col-md-4 text-center text-md-end">
            <div
              className="d-inline-flex flex-column align-items-center justify-content-center p-4 rounded-4"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.08)',
                border: '2px solid rgba(212, 160, 23, 0.55)',
                minWidth: '175px'
              }}
            >
              <div className="small text-uppercase fw-bold mb-1" style={{ color: '#D4A017', letterSpacing: '0.06em' }}>
                Overall Score
              </div>
              <div className="display-4 fw-extrabold text-white mb-0">
                {report.overallScore}%
              </div>
              <div className="small mt-1" style={{ color: '#CBD5E1' }}>
                {report.overallScore >= 75 ? 'Interview Ready' : report.overallScore >= 50 ? 'Developing Readiness' : 'Needs Focused Revision'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Transparency / Scope Notice */}
      <div
        className="p-3 px-4 mb-4 border small d-flex align-items-start gap-2.5"
        style={{
          backgroundColor: 'var(--bg-secondary)',
          borderColor: 'var(--border-color)',
          borderRadius: '12px',
          color: 'var(--text-secondary)'
        }}
      >
        <AlertCircle size={17} className="flex-shrink-0 mt-0.5 text-accent" />
        <div>{report.evaluationDisclaimer}</div>
      </div>

      {/* Dimension Breakdown: Technical Correctness vs Communication Clarity */}
      <div className="row g-4 mb-4">
        <div className="col-12 col-lg-7">
          <div
            className="p-4 border shadow-sm h-100"
            style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)', borderRadius: '12px' }}
          >
            <h5 className="fw-bold mb-3 d-flex align-items-center gap-2" style={{ color: 'var(--text-primary)' }}>
              <Target size={19} className="text-accent" />
              <span>Technical Performance Metrics</span>
            </h5>
            <div className="d-flex flex-column gap-3">
              {technicalDimensions.map((dim) => (
                <div key={dim.label}>
                  <div className="d-flex justify-content-between small fw-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
                    <span>{dim.label}</span>
                    <span className="font-monospace">{dim.score}%</span>
                  </div>
                  <div className="progress" style={{ height: '9px', borderRadius: '6px', backgroundColor: 'var(--bg-secondary)' }}>
                    <div
                      className="progress-bar"
                      style={{
                        width: `${dim.score}%`,
                        backgroundColor: dim.score >= 70 ? '#2E8B57' : dim.score >= 45 ? '#1D3557' : '#DC5353',
                        borderRadius: '6px'
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Distinct Communication & Response Accuracy Breakdown */}
        <div className="col-12 col-lg-5">
          <div
            className="p-4 border shadow-sm h-100 d-flex flex-column justify-content-between"
            style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)', borderRadius: '12px' }}
          >
            <div>
              <h5 className="fw-bold mb-3 d-flex align-items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                <MessageSquare size={19} className="text-accent" />
                <span>Communication Assessment</span>
              </h5>
              <div className="p-3 rounded-3 border mb-3" style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}>
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <span className="small fw-semibold" style={{ color: 'var(--text-primary)' }}>Communication Clarity</span>
                  <span className="fs-5 fw-extrabold font-monospace" style={{ color: '#1D3557' }}>
                    {report.communicationClarityScore || 0}%
                  </span>
                </div>
                <div className="progress mb-2" style={{ height: '8px', borderRadius: '6px' }}>
                  <div
                    className="progress-bar"
                    style={{ width: `${report.communicationClarityScore || 0}%`, backgroundColor: '#D4A017', borderRadius: '6px' }}
                  />
                </div>
                <div className="small text-secondary" style={{ fontSize: '0.77rem' }}>
                  Evaluated separately from technical correctness based on transcript structure, precision, and explanation completeness.
                </div>
              </div>
            </div>

            {/* Question Counts Grid */}
            <div className="row g-2 text-center">
              <div className="col-3">
                <div className="p-2 rounded-3 border" style={{ backgroundColor: 'rgba(46, 139, 87, 0.08)', borderColor: 'rgba(46, 139, 87, 0.25)' }}>
                  <div className="fw-extrabold fs-5 text-success">{report.correctCount}</div>
                  <div className="text-secondary" style={{ fontSize: '0.7rem' }}>Correct</div>
                </div>
              </div>
              <div className="col-3">
                <div className="p-2 rounded-3 border" style={{ backgroundColor: 'rgba(212, 160, 23, 0.1)', borderColor: 'rgba(212, 160, 23, 0.3)' }}>
                  <div className="fw-extrabold fs-5" style={{ color: '#B4820C' }}>{report.partiallyCorrectCount}</div>
                  <div className="text-secondary" style={{ fontSize: '0.7rem' }}>Partial</div>
                </div>
              </div>
              <div className="col-3">
                <div className="p-2 rounded-3 border" style={{ backgroundColor: 'rgba(100, 116, 139, 0.1)', borderColor: 'var(--border-color)' }}>
                  <div className="fw-extrabold fs-5 text-secondary">{report.incompleteCount}</div>
                  <div className="text-secondary" style={{ fontSize: '0.7rem' }}>Incomplete</div>
                </div>
              </div>
              <div className="col-3">
                <div className="p-2 rounded-3 border" style={{ backgroundColor: 'rgba(220, 83, 83, 0.1)', borderColor: 'rgba(220, 83, 83, 0.3)' }}>
                  <div className="fw-extrabold fs-5 text-danger">{report.incorrectCount}</div>
                  <div className="text-secondary" style={{ fontSize: '0.7rem' }}>Incorrect</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Strengths, Improvement Areas & Recommended Revision Topics */}
      <div className="row g-4 mb-4">
        <div className="col-12 col-md-4">
          <div className="p-4 border shadow-sm h-100" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)', borderRadius: '12px' }}>
            <h6 className="fw-bold mb-3 d-flex align-items-center gap-2 text-success">
              <CheckCircle2 size={17} /> Key Strengths
            </h6>
            {(!report.keyStrengths || report.keyStrengths.length === 0) ? (
              <p className="small text-secondary mb-0">Keep building consistent examples and core definitions across turns.</p>
            ) : (
              <ul className="small text-secondary ps-3 mb-0" style={{ lineHeight: 1.65 }}>
                {report.keyStrengths.map((item, idx) => (
                  <li key={idx} className="mb-1">{item}</li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="col-12 col-md-4">
          <div className="p-4 border shadow-sm h-100" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)', borderRadius: '12px' }}>
            <h6 className="fw-bold mb-3 d-flex align-items-center gap-2" style={{ color: '#B4820C' }}>
              <TrendingUp size={17} /> Areas Requiring Improvement
            </h6>
            {(!report.areasForImprovement || report.areasForImprovement.length === 0) ? (
              <p className="small text-secondary mb-0">No major gaps detected in the recorded responses; keep refining edge-case explanations.</p>
            ) : (
              <ul className="small text-secondary ps-3 mb-0" style={{ lineHeight: 1.65 }}>
                {report.areasForImprovement.map((item, idx) => (
                  <li key={idx} className="mb-1">{item}</li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="col-12 col-md-4">
          <div className="p-4 border shadow-sm h-100" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)', borderRadius: '12px' }}>
            <h6 className="fw-bold mb-3 d-flex align-items-center gap-2" style={{ color: 'var(--text-primary)' }}>
              <BookOpen size={17} className="text-accent" /> Recommended Revision Topics
            </h6>
            {(!report.recommendedRevisionTopics || report.recommendedRevisionTopics.length === 0) ? (
              <p className="small text-secondary mb-0">No urgent gaps flagged—continue practicing advanced scenarios.</p>
            ) : (
              <div className="d-flex flex-column gap-2">
                {report.recommendedRevisionTopics.map((topic, idx) => (
                  topic.subjectSlug && topic.topicSlug ? (
                    <Link
                      key={idx}
                      to={`/subjects/${topic.subjectSlug}/topics/${topic.topicSlug}/notes`}
                      className="p-2 px-3 rounded-3 border text-decoration-none d-flex align-items-center justify-content-between small fw-semibold"
                      style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
                    >
                      <span className="text-truncate">{topic.title}</span>
                      <ChevronRight size={14} className="flex-shrink-0 text-accent" />
                    </Link>
                  ) : (
                    <div key={idx} className="p-2 px-3 rounded-3 border small text-secondary" style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}>
                      {topic.title}
                    </div>
                  )
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Question-by-Question Detailed Breakdown */}
      <div
        className="p-4 p-md-5 border shadow-sm"
        style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)', borderRadius: '16px' }}
      >
        <h4 className="fw-bold mb-4" style={{ color: 'var(--text-primary)' }}>
          Question-by-Question Evaluation & Suggested Improved Answers
        </h4>

        <div className="d-flex flex-column gap-4">
          {(report.feedbacks || []).map((fb, idx) => {
            const st = getStatusBadge(fb.evaluationStatus);
            return (
              <div
                key={fb.id || idx}
                className="p-4 border rounded-3"
                style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', borderRadius: '12px' }}
              >
                <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
                  <span className="badge rounded-pill px-3 py-1 text-white fw-bold small" style={{ backgroundColor: '#14213D' }}>
                    Question {idx + 1} {fb.questionType ? `• ${fb.questionType.replace('_', ' ')}` : ''}
                  </span>
                  <span
                    className="badge rounded-pill px-2.5 py-1 d-inline-flex align-items-center gap-1 fw-bold small"
                    style={{ backgroundColor: st.bg, color: st.color }}
                  >
                    {st.icon}
                    <span>{st.label}</span>
                  </span>
                </div>

                <h6 className="fw-bold mb-3" style={{ color: 'var(--text-primary)', lineHeight: 1.5 }}>
                  {fb.questionText}
                </h6>

                <div className="row g-3">
                  <div className="col-12 col-lg-6">
                    <div className="p-3 rounded-3 border h-100" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
                      <div className="small fw-bold text-secondary mb-1">Your Recorded Answer</div>
                      <p className="small mb-2" style={{ color: 'var(--text-primary)', whiteSpace: 'pre-wrap' }}>
                        {fb.studentAnswer}
                      </p>
                      <div className="small text-secondary border-top pt-2 mt-2" style={{ borderColor: 'var(--border-color)' }}>
                        <strong>Technical Critique:</strong> {fb.critique}
                      </div>
                      {fb.communicationNote && (
                        <div className="small text-secondary mt-1">
                          <strong>Clarity Note:</strong> {fb.communicationNote}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="col-12 col-lg-6">
                    <div
                      className="p-3 rounded-3 border h-100"
                      style={{ backgroundColor: 'rgba(46, 139, 87, 0.05)', borderColor: 'rgba(46, 139, 87, 0.25)' }}
                    >
                      <div className="small fw-bold text-success mb-1">Suggested Improved / Reference Answer</div>
                      <div className="small" style={{ color: 'var(--text-primary)' }}>
                        <BulletPointsRenderer content={fb.suggestedImprovedAnswer} bulletColor="#2E8B57" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
