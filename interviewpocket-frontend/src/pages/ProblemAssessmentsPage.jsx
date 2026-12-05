import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Timer, Play, CheckCircle2, Lock, Award } from 'lucide-react';
import {
  startPsAssessmentApi,
  getPsAssessmentsApi,
  finishPsAssessmentApi
} from '../services/problemSolvingService';

const TOPIC_PRESETS = [
  { title: 'Arrays Assessment', topicSlug: 'arrays', durationMinutes: 30, easyCount: 1, mediumCount: 1, hardCount: 0 },
  { title: 'Strings Assessment', topicSlug: 'strings', durationMinutes: 30, easyCount: 1, mediumCount: 1, hardCount: 0 },
  { title: 'Java Coding Assessment', topicSlug: 'java-coding', durationMinutes: 45, easyCount: 1, mediumCount: 2, hardCount: 0 },
  { title: 'Searching Assessment', topicSlug: 'searching', durationMinutes: 30, easyCount: 1, mediumCount: 1, hardCount: 0 },
  { title: 'DSA Assessment', topicSlug: 'dsa', durationMinutes: 45, easyCount: 1, mediumCount: 2, hardCount: 1 }
];

export default function ProblemAssessmentsPage() {
  const [assessments, setAssessments] = useState([]);
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [easyCount, setEasyCount] = useState(1);
  const [mediumCount, setMediumCount] = useState(2);
  const [hardCount, setHardCount] = useState(0);
  const [starting, setStarting] = useState(false);
  const [notice, setNotice] = useState(null);

  const loadList = async () => {
    try {
      const list = await getPsAssessmentsApi();
      setAssessments(list);
    } catch (err) {
      setNotice(err.response?.data?.message || err.message);
    }
  };

  useEffect(() => {
    loadList();
  }, []);

  const handleStartCustom = async (e) => {
    e.preventDefault();
    setStarting(true);
    try {
      await startPsAssessmentApi({
        assessmentType: 'INTERVIEW_MODE',
        title: `Timed Coding Interview (${durationMinutes} min)`,
        durationMinutes: Number(durationMinutes),
        easyCount: Number(easyCount),
        mediumCount: Number(mediumCount),
        hardCount: Number(hardCount)
      });
      await loadList();
    } catch (err) {
      setNotice(err.response?.data?.message || err.message);
    } finally {
      setStarting(false);
    }
  };

  const handleStartPreset = async (preset) => {
    setStarting(true);
    try {
      await startPsAssessmentApi({
        assessmentType: 'TOPIC_ASSESSMENT',
        ...preset
      });
      await loadList();
    } catch (err) {
      setNotice(err.response?.data?.message || err.message);
    } finally {
      setStarting(false);
    }
  };

  const handleFinish = async (id) => {
    try {
      await finishPsAssessmentApi(id);
      await loadList();
    } catch (err) {
      setNotice(err.response?.data?.message || err.message);
    }
  };

  return (
    <div className="container py-4 py-lg-5" style={{ maxWidth: '1220px' }}>
      <Link to="/problem-solving" className="text-decoration-none small fw-semibold d-inline-flex align-items-center gap-1.5 text-secondary mb-3">
        <ArrowLeft size={15} /> Back to Problem Solving Dashboard
      </Link>

      <div className="p-4 mb-4 text-white border rounded-3" style={{ backgroundColor: '#14213D', borderColor: 'rgba(212,160,23,0.4)' }}>
        <div className="d-flex align-items-center gap-2 small fw-bold text-uppercase mb-1" style={{ color: '#D4A017' }}>
          <Timer size={15} /> Timed Coding Assessments
        </div>
        <h2 className="h4 fw-bold text-white mb-1">Interview Mode &amp; Topic-Wise Assessments</h2>
        <p className="small mb-0" style={{ color: '#94A3B8' }}>
          Simulate real coding rounds with countdown timer enabled and hints/solutions locked until completion.
        </p>
      </div>

      {notice && <div className="alert alert-warning small">{notice}</div>}

      <div className="row g-4 mb-4">
        {/* Custom Timed Interview Builder */}
        <div className="col-lg-5">
          <form onSubmit={handleStartCustom} className="p-4 border rounded-3 h-100 shadow-sm" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
            <h5 className="fw-bold mb-3" style={{ color: 'var(--text-primary)' }}>Configure Interview Mode</h5>
            <div className="row g-3">
              <div className="col-6">
                <label className="form-label small fw-semibold">Duration (Minutes)</label>
                <select className="form-select form-select-sm" value={durationMinutes} onChange={(e) => setDurationMinutes(e.target.value)}>
                  <option value={15}>15 Minutes</option>
                  <option value={30}>30 Minutes</option>
                  <option value={45}>45 Minutes</option>
                  <option value={60}>60 Minutes</option>
                </select>
              </div>
              <div className="col-6">
                <label className="form-label small fw-semibold">Easy Questions</label>
                <input type="number" min={0} max={5} className="form-control form-control-sm" value={easyCount} onChange={(e) => setEasyCount(e.target.value)} />
              </div>
              <div className="col-6">
                <label className="form-label small fw-semibold">Medium Questions</label>
                <input type="number" min={0} max={5} className="form-control form-control-sm" value={mediumCount} onChange={(e) => setMediumCount(e.target.value)} />
              </div>
              <div className="col-6">
                <label className="form-label small fw-semibold">Hard Questions</label>
                <input type="number" min={0} max={5} className="form-control form-control-sm" value={hardCount} onChange={(e) => setHardCount(e.target.value)} />
              </div>
              <div className="col-12 small text-secondary d-flex align-items-center gap-1.5">
                <Lock size={14} color="#D4A017" /> Hints &amp; Solutions disabled • Timer active
              </div>
              <div className="col-12">
                <button type="submit" disabled={starting} className="btn btn-sm px-4 py-2 fw-bold w-100" style={{ backgroundColor: '#14213D', color: '#D4A017', borderRadius: '8px' }}>
                  <Play size={14} className="me-1" /> {starting ? 'Starting...' : 'Start Timed Interview'}
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Topic-Wise Assessments */}
        <div className="col-lg-7">
          <div className="p-4 border rounded-3 h-100 shadow-sm" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
            <h5 className="fw-bold mb-3" style={{ color: 'var(--text-primary)' }}>Topic-Wise Assessments</h5>
            <div className="row g-2.5">
              {TOPIC_PRESETS.map((preset) => (
                <div key={preset.title} className="col-md-6">
                  <div className="p-3 border rounded-2 d-flex justify-content-between align-items-center" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
                    <div>
                      <div className="fw-bold small" style={{ color: 'var(--text-primary)' }}>{preset.title}</div>
                      <div className="text-secondary" style={{ fontSize: '0.73rem' }}>
                        {preset.durationMinutes} min • {preset.easyCount + preset.mediumCount + preset.hardCount} Questions
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={starting}
                      onClick={() => handleStartPreset(preset)}
                      className="btn btn-sm px-3 fw-semibold"
                      style={{ backgroundColor: '#D4A017', color: '#14213D', borderRadius: '8px', fontSize: '0.76rem' }}
                    >
                      Start
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Assessment Sessions & Performance Reports */}
      <h5 className="fw-bold mb-3" style={{ color: 'var(--text-primary)' }}>Your Assessments &amp; Reports</h5>
      {assessments.length === 0 ? (
        <div className="p-4 border rounded-3 text-center text-secondary small" style={{ backgroundColor: 'var(--bg-card)' }}>
          No timed assessments started yet.
        </div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {assessments.map((a) => (
            <div key={a.id} className="p-4 border rounded-3 shadow-sm" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <div>
                  <span className={`badge me-2 ${a.status === 'COMPLETED' ? 'bg-success' : a.status === 'IN_PROGRESS' ? 'bg-warning text-dark' : 'bg-secondary'}`}>
                    {a.status}
                  </span>
                  <strong style={{ color: 'var(--text-primary)' }}>{a.title}</strong>
                  <div className="small text-secondary mt-1">
                    {a.durationMinutes} min • Solved {a.solvedQuestions}/{a.totalQuestions} ({a.scorePercentage}%) • Started {new Date(a.startedAt).toLocaleString()}
                  </div>
                </div>
                {a.status === 'IN_PROGRESS' ? (
                  <button type="button" onClick={() => handleFinish(a.id)} className="btn btn-sm btn-outline-danger fw-semibold">
                    Finish Assessment
                  </button>
                ) : (
                  <span className="badge bg-dark d-inline-flex align-items-center gap-1 py-2 px-3">
                    <Award size={14} color="#D4A017" /> Final Score: {a.scorePercentage}%
                  </span>
                )}
              </div>

              <div className="row g-2">
                {(a.problems || []).map((ap) => (
                  <div key={ap.problemId} className="col-md-4">
                    <div className="p-2.5 border rounded-2 d-flex justify-content-between align-items-center" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
                      <div>
                        <div className="fw-semibold small" style={{ color: 'var(--text-primary)' }}>
                          Q{ap.questionOrder}. {ap.title}
                        </div>
                        <div className="text-secondary" style={{ fontSize: '0.72rem' }}>
                          {ap.difficulty} • {ap.bestVerdict || 'Not submitted'}
                        </div>
                      </div>
                      {ap.solved ? (
                        <CheckCircle2 size={18} color="#16A34A" />
                      ) : a.status === 'IN_PROGRESS' ? (
                        <Link
                          to={`/problem-solving/problems/${ap.slug}?assessmentId=${a.id}`}
                          className="btn btn-sm px-2.5 fw-semibold text-decoration-none"
                          style={{ backgroundColor: '#14213D', color: '#D4A017', fontSize: '0.74rem' }}
                        >
                          Solve
                        </Link>
                      ) : (
                        <Link
                          to={`/problem-solving/problems/${ap.slug}`}
                          className="small text-decoration-none"
                        >
                          Practice
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
