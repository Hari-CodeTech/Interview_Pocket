import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { startMockInterviewApi, getOllamaStatusApi, getInterviewHistoryApi, getInterviewAnalyticsApi } from '../services/mockInterviewService';
import {
  Video,
  Mic,
  Camera,
  Cpu,
  Clock,
  Layers,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Play,
  RotateCcw,
  Briefcase,
  Award,
  Zap,
  Volume2
} from 'lucide-react';

const JOB_ROLES = [
  'Java Developer',
  'Full Stack Java Developer',
  'Frontend Developer',
  'React Developer',
  'Backend Developer',
  'Software Engineer'
];

const EXPERIENCE_LEVELS = [
  'Fresher',
  '0–1 Year',
  '1–2 Years'
];

const INTERVIEW_TYPES = [
  'Technical Interview',
  'HR Interview',
  'Mixed Interview',
  'Project-Based Interview'
];

const DIFFICULTIES = [
  'Beginner',
  'Intermediate',
  'Advanced'
];

const TECHNOLOGIES = [
  'Core Java',
  'Advanced Java',
  'Spring Boot',
  'Hibernate',
  'MySQL',
  'HTML',
  'CSS',
  'JavaScript',
  'React',
  'DSA'
];

const DURATIONS = [
  { minutes: 10, label: '10 Minutes', desc: 'Continuous Flow • Focused Drill' },
  { minutes: 15, label: '15 Minutes', desc: 'Continuous Flow • Balanced Practice (Recommended)' },
  { minutes: 30, label: '30 Minutes', desc: 'Continuous Flow • Deep Dive' },
  { minutes: 45, label: '45 Minutes', desc: 'Continuous Flow • Full Executive Simulation' }
];

export default function MockInterviewConfigPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Form selections
  const [jobRole, setJobRole] = useState('Java Developer');
  const [experienceLevel, setExperienceLevel] = useState('Fresher');
  const [interviewType, setInterviewType] = useState('Technical Interview');
  const [difficulty, setDifficulty] = useState('Intermediate');
  const [technology, setTechnology] = useState('Core Java');
  const [durationMinutes, setDurationMinutes] = useState(15);

  // Hardware readiness checks (browser mediaDevices)
  const [cameraStatus, setCameraStatus] = useState('CHECKING'); // CHECKING, GRANTED, DENIED, UNAVAILABLE
  const [micStatus, setMicStatus] = useState('CHECKING'); // CHECKING, GRANTED, DENIED, UNAVAILABLE
  const [testingHardware, setTestingHardware] = useState(false);

  // Ollama local AI status
  const [ollamaStatus, setOllamaStatus] = useState({
    online: false,
    message: 'Checking local inference engine...',
    configuredModel: 'llama3.2',
    availableModels: [],
    hardwareReady: false
  });
  const [selectedModel, setSelectedModel] = useState('');
  const [loadingOllama, setLoadingOllama] = useState(true);

  // Submission & History state
  const [starting, setStarting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [analytics, setAnalytics] = useState(null);

  // Probe Ollama status and load student interview history on mount
  useEffect(() => {
    let isMounted = true;
    const checkOllama = async () => {
      try {
        setLoadingOllama(true);
        const res = await getOllamaStatusApi();
        if (isMounted) {
          setOllamaStatus(res);
          const models = res.availableModels || [];
          const chatModels = models.filter((m) => !m.toLowerCase().includes('minilm') && !m.toLowerCase().includes('embed'));
          const preferred = chatModels.find((m) => m.toLowerCase().startsWith((res.configuredModel || 'llama3.2').toLowerCase())) || chatModels[0] || '';
          setSelectedModel(preferred);
        }
      } catch (err) {
        if (isMounted) {
          setOllamaStatus({
            online: false,
            message: 'Ollama is offline or unreachable.',
            configuredModel: 'llama3.2',
            availableModels: [],
            hardwareReady: false
          });
        }
      } finally {
        if (isMounted) setLoadingOllama(false);
      }
    };

    const loadHistory = async () => {
      try {
        setLoadingHistory(true);
        const [histData, analyticsData] = await Promise.all([
          getInterviewHistoryApi(),
          getInterviewAnalyticsApi().catch(() => null)
        ]);
        if (isMounted) {
          setHistory(Array.isArray(histData) ? histData : []);
          if (analyticsData) setAnalytics(analyticsData);
        }
      } catch (err) {
        console.warn('Could not load mock interview history:', err);
      } finally {
        if (isMounted) setLoadingHistory(false);
      }
    };

    checkOllama();
    loadHistory();
    return () => { isMounted = false; };
  }, []);

  // Check camera and microphone permissions with browser mediaDevices API
  const testHardwareAccess = async () => {
    setTestingHardware(true);
    setErrorMessage('');

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraStatus('UNAVAILABLE');
      setMicStatus('UNAVAILABLE');
      setTestingHardware(false);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      // Successfully accessed both
      setCameraStatus('GRANTED');
      setMicStatus('GRANTED');

      // Stop tracks immediately after testing
      stream.getTracks().forEach((track) => track.stop());
    } catch (err) {
      console.warn('Hardware permission test error:', err.name, err.message);

      // Distinguish camera vs mic denial if possible
      try {
        const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        setMicStatus('GRANTED');
        audioStream.getTracks().forEach((t) => t.stop());
      } catch (micErr) {
        setMicStatus('DENIED');
      }

      try {
        const videoStream = await navigator.mediaDevices.getUserMedia({ video: true });
        setCameraStatus('GRANTED');
        videoStream.getTracks().forEach((t) => t.stop());
      } catch (camErr) {
        setCameraStatus('DENIED');
      }
    } finally {
      setTestingHardware(false);
    }
  };

  useEffect(() => {
    testHardwareAccess();
  }, []);

  const handleStartInterview = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setStarting(true);

    try {
      const payload = {
        jobRole,
        experienceLevel,
        interviewType,
        difficulty,
        technology,
        durationMinutes,
        selectedModel: selectedModel || undefined
      };

      const session = await startMockInterviewApi(payload);
      if (session && session.id) {
        navigate(`/mock-interview/room/${session.id}`, {
          state: { initialSession: session }
        });
      } else {
        throw new Error('Interview session could not be initialized.');
      }
    } catch (err) {
      console.error('Failed to start interview:', err);
      const isTimeout = err.code === 'ECONNABORTED' || (err.message && err.message.toLowerCase().includes('timeout'));
      const msg = err.response?.data?.message
        || (isTimeout ? 'Local Ollama AI model is still warming up on CPU. Please wait a few seconds and try again.' : err.message)
        || 'Failed to start interview session.';
      setErrorMessage(msg);
      setStarting(false);
    }
  };

  return (
    <div className="container py-4 py-lg-5" style={{ maxWidth: '1140px' }}>
      {/* Top Banner: Deep Navy with Royal Gold Accent */}
      <div
        className="p-4 p-md-5 mb-5 position-relative overflow-hidden text-white"
        style={{
          borderRadius: '12px',
          background: 'linear-gradient(135deg, #14213D 0%, #1D3557 100%)',
          boxShadow: '0 10px 30px rgba(20, 33, 61, 0.15)'
        }}
      >
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3">
          <div className="d-flex align-items-center gap-2">
            <span className="badge-gold">
              <Video size={13} /> VIRTUAL MOCK INTERVIEW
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
              Face-to-Face Simulation
            </span>
          </div>

          <div
            className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              fontSize: '0.8rem',
              color: '#FFFFFF'
            }}
          >
            <ShieldCheck size={14} className="text-accent" />
            <span>Strict Authenticated Student Session</span>
          </div>
        </div>

        <h1
          className="fw-extrabold mb-2 text-white"
          style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.6rem)', letterSpacing: '-0.02em' }}
        >
          Configure Your Virtual Mock Interview
        </h1>
        <p className="lead fs-6 mb-0" style={{ color: '#E2E8F0', maxWidth: '780px', lineHeight: 1.6 }}>
          Experience a realistic technical job interview. Interact with an AI interviewer via voice and webcam, tackle technical inquiries, and receive a comprehensive performance evaluation.
        </p>
      </div>

      <div className="row g-4">
        {/* Left Column: Configuration Form */}
        <div className="col-12 col-lg-8">
          <div
            className="p-4 p-md-5 border shadow-sm"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-color)',
              borderRadius: '12px'
            }}
          >
            <h4 className="fw-bold mb-4 d-flex align-items-center gap-2" style={{ color: 'var(--text-primary)' }}>
              <Briefcase size={22} className="text-accent" />
              <span>Interview Parameters</span>
            </h4>

            {errorMessage && (
              <div
                className="alert alert-danger d-flex align-items-center gap-2 py-2.5 px-3 small mb-4"
                style={{ borderRadius: '8px' }}
              >
                <AlertCircle size={18} className="flex-shrink-0" />
                <div>{errorMessage}</div>
              </div>
            )}

            <form onSubmit={handleStartInterview}>
              {/* Job Role Selection */}
              <div className="mb-4">
                <label className="form-label small fw-bold" style={{ color: 'var(--text-primary)' }}>
                  Target Job Role *
                </label>
                <div className="row g-2">
                  {JOB_ROLES.map((role) => (
                    <div key={role} className="col-12 col-sm-6">
                      <button
                        type="button"
                        onClick={() => setJobRole(role)}
                        className={`w-100 p-3 text-start border rounded-3 transition-all d-flex align-items-center justify-content-between ${jobRole === role ? 'shadow-sm' : ''}`}
                        style={{
                          borderRadius: '12px',
                          backgroundColor: jobRole === role ? 'rgba(29, 53, 87, 0.08)' : 'var(--bg-secondary)',
                          borderColor: jobRole === role ? '#1D3557' : 'var(--border-color)',
                          color: 'var(--text-primary)',
                          fontWeight: jobRole === role ? 600 : 500,
                          fontSize: '0.9rem'
                        }}
                      >
                        <span>{role}</span>
                        {jobRole === role && <CheckCircle2 size={16} style={{ color: '#D4A017' }} />}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Technology Selection */}
              <div className="mb-4">
                <label className="form-label small fw-bold" style={{ color: 'var(--text-primary)' }}>
                  Primary Focus Technology *
                </label>
                <div className="d-flex flex-wrap gap-2">
                  {TECHNOLOGIES.map((tech) => (
                    <button
                      key={tech}
                      type="button"
                      onClick={() => setTechnology(tech)}
                      className="btn btn-sm px-3 py-1.5 fw-semibold transition-all"
                      style={{
                        borderRadius: '12px',
                        backgroundColor: technology === tech ? '#14213D' : 'var(--bg-secondary)',
                        color: technology === tech ? '#FFFFFF' : 'var(--text-secondary)',
                        border: `1px solid ${technology === tech ? '#14213D' : 'var(--border-color)'}`,
                        fontSize: '0.85rem'
                      }}
                    >
                      {tech}
                    </button>
                  ))}
                </div>
              </div>

              {/* Experience Level & Difficulty */}
              <div className="row g-3 mb-4">
                <div className="col-12 col-md-6">
                  <label className="form-label small fw-bold" style={{ color: 'var(--text-primary)' }}>
                    Experience Level *
                  </label>
                  <select
                    className="form-select py-2.5"
                    style={{ borderRadius: '12px', borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
                    value={experienceLevel}
                    onChange={(e) => setExperienceLevel(e.target.value)}
                  >
                    {EXPERIENCE_LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>{lvl}</option>
                    ))}
                  </select>
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label small fw-bold" style={{ color: 'var(--text-primary)' }}>
                    Difficulty Level *
                  </label>
                  <select
                    className="form-select py-2.5"
                    style={{ borderRadius: '12px', borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                  >
                    {DIFFICULTIES.map((diff) => (
                      <option key={diff} value={diff}>{diff}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Interview Type Selection */}
              <div className="mb-4">
                <label className="form-label small fw-bold" style={{ color: 'var(--text-primary)' }}>
                  Interview Format / Type *
                </label>
                <div className="row g-2">
                  {INTERVIEW_TYPES.map((type) => (
                    <div key={type} className="col-12 col-sm-6">
                      <button
                        type="button"
                        onClick={() => setInterviewType(type)}
                        className="w-100 p-2.5 text-start border rounded-3 transition-all d-flex align-items-center justify-content-between"
                        style={{
                          borderRadius: '12px',
                          backgroundColor: interviewType === type ? 'rgba(212, 160, 23, 0.1)' : 'var(--bg-secondary)',
                          borderColor: interviewType === type ? '#D4A017' : 'var(--border-color)',
                          color: 'var(--text-primary)',
                          fontWeight: interviewType === type ? 600 : 500,
                          fontSize: '0.88rem'
                        }}
                      >
                        <span>{type}</span>
                        {interviewType === type && <CheckCircle2 size={15} style={{ color: '#D4A017' }} />}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Duration Selection */}
              <div className="mb-5">
                <label className="form-label small fw-bold" style={{ color: 'var(--text-primary)' }}>
                  Session Duration *
                </label>
                <div className="row g-2">
                  {DURATIONS.map((dur) => (
                    <div key={dur.minutes} className="col-12 col-sm-6">
                      <button
                        type="button"
                        onClick={() => setDurationMinutes(dur.minutes)}
                        className="w-100 p-3 text-start border rounded-3 transition-all"
                        style={{
                          borderRadius: '12px',
                          backgroundColor: durationMinutes === dur.minutes ? '#14213D' : 'var(--bg-secondary)',
                          color: durationMinutes === dur.minutes ? '#FFFFFF' : 'var(--text-primary)',
                          borderColor: durationMinutes === dur.minutes ? '#14213D' : 'var(--border-color)'
                        }}
                      >
                        <div className="fw-bold d-flex align-items-center justify-content-between">
                          <span>{dur.label}</span>
                          <Clock size={15} style={{ color: durationMinutes === dur.minutes ? '#D4A017' : 'var(--text-secondary)' }} />
                        </div>
                        <div className="small mt-1 opacity-75" style={{ fontSize: '0.78rem' }}>
                          {dur.desc}
                        </div>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={starting}
                className="btn btn-navy w-100 py-3 fw-bold d-flex align-items-center justify-content-center gap-2 shadow-sm text-white"
                style={{ borderRadius: '12px', fontSize: '1rem' }}
              >
                {starting ? (
                  <>
                    <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
                    <span>Starting Local AI & Preparing Room (~15–25s)...</span>
                  </>
                ) : (
                  <>
                    <Play size={18} style={{ color: '#D4A017' }} />
                    <span>Enter Virtual Interview Room</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Pre-flight Hardware & AI Readiness Checklist */}
        <div className="col-12 col-lg-4">
          <div className="d-flex flex-column gap-4">
            {/* Hardware Readiness Card */}
            <div
              className="p-4 border shadow-sm"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-color)',
                borderRadius: '12px'
              }}
            >
              <div className="d-flex align-items-center justify-content-between mb-3">
                <h6 className="fw-bold mb-0 d-flex align-items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                  <ShieldCheck size={18} className="text-accent" />
                  <span>Device Readiness</span>
                </h6>
                <button
                  type="button"
                  onClick={testHardwareAccess}
                  disabled={testingHardware}
                  className="btn btn-sm btn-link text-decoration-none p-0 d-flex align-items-center gap-1 small text-secondary"
                  title="Re-test camera and microphone"
                >
                  <RotateCcw size={13} className={testingHardware ? 'spin' : ''} />
                  <span>Re-test</span>
                </button>
              </div>

              <p className="text-secondary small mb-3">
                Live browser checks via Web MediaDevices API:
              </p>

              {/* Camera Status */}
              <div
                className="p-3 mb-2 rounded-3 border d-flex align-items-center justify-content-between"
                style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', borderRadius: '10px' }}
              >
                <div className="d-flex align-items-center gap-2">
                  <Camera size={18} className="text-secondary" />
                  <span className="small fw-semibold" style={{ color: 'var(--text-primary)' }}>Webcam Preview</span>
                </div>
                {cameraStatus === 'GRANTED' ? (
                  <span className="badge rounded-pill bg-success-subtle text-success small px-2 py-1 fw-semibold">
                    ✓ Ready
                  </span>
                ) : cameraStatus === 'DENIED' ? (
                  <span className="badge rounded-pill bg-danger-subtle text-danger small px-2 py-1 fw-semibold">
                    ✕ Blocked
                  </span>
                ) : (
                  <span className="badge rounded-pill bg-secondary-subtle text-secondary small px-2 py-1 fw-semibold">
                    Checking...
                  </span>
                )}
              </div>

              {/* Microphone Status */}
              <div
                className="p-3 mb-3 rounded-3 border d-flex align-items-center justify-content-between"
                style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', borderRadius: '10px' }}
              >
                <div className="d-flex align-items-center gap-2">
                  <Mic size={18} className="text-secondary" />
                  <span className="small fw-semibold" style={{ color: 'var(--text-primary)' }}>Microphone (Voice)</span>
                </div>
                {micStatus === 'GRANTED' ? (
                  <span className="badge rounded-pill bg-success-subtle text-success small px-2 py-1 fw-semibold">
                    ✓ Ready
                  </span>
                ) : micStatus === 'DENIED' ? (
                  <span className="badge rounded-pill bg-danger-subtle text-danger small px-2 py-1 fw-semibold">
                    ✕ Blocked
                  </span>
                ) : (
                  <span className="badge rounded-pill bg-secondary-subtle text-secondary small px-2 py-1 fw-semibold">
                    Checking...
                  </span>
                )}
              </div>

              <div className="small text-secondary" style={{ fontSize: '0.78rem', lineHeight: 1.5 }}>
                💡 <strong>Text-Answer Fallback:</strong> If microphone or speech recognition is unavailable, you can also answer each question using text input.
              </div>
            </div>

            {/* Local AI Engine Status Card */}
            <div
              className="p-4 border shadow-sm"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-color)',
                borderRadius: '12px'
              }}
            >
              <h6 className="fw-bold mb-3 d-flex align-items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                <Cpu size={18} className="text-accent" />
                <span>Local AI Inference Engine</span>
              </h6>

              {loadingOllama ? (
                <div className="small text-secondary">Checking local inference engine status...</div>
              ) : ollamaStatus.online && ollamaStatus.hardwareReady ? (
                <div
                  className="p-3 rounded-3 border"
                  style={{
                    backgroundColor: 'rgba(46, 139, 87, 0.08)',
                    borderColor: 'rgba(46, 139, 87, 0.3)',
                    borderRadius: '10px'
                  }}
                >
                  <div className="d-flex align-items-center gap-1.5 text-success small fw-bold mb-1">
                    <CheckCircle2 size={16} />
                    <span>Ollama AI + RAG Active</span>
                  </div>
                  <div className="small text-secondary mb-2" style={{ fontSize: '0.78rem' }}>
                    {ollamaStatus.message}
                  </div>
                  {Array.isArray(ollamaStatus.availableModels) && ollamaStatus.availableModels.length > 0 && (
                    <div>
                      <label className="form-label small fw-semibold mb-1" style={{ color: 'var(--text-primary)', fontSize: '0.76rem' }}>
                        Select Local Model
                      </label>
                      <select
                        className="form-select form-select-sm"
                        style={{ borderRadius: '8px', borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }}
                        value={selectedModel}
                        onChange={(e) => setSelectedModel(e.target.value)}
                      >
                        {ollamaStatus.availableModels
                          .filter((m) => !m.toLowerCase().includes('minilm') && !m.toLowerCase().includes('embed'))
                          .map((modelName) => (
                            <option key={modelName} value={modelName}>{modelName}</option>
                          ))}
                      </select>
                    </div>
                  )}
                </div>
              ) : (
                <div
                  className="p-3 rounded-3 border"
                  style={{
                    backgroundColor: 'rgba(212, 160, 23, 0.08)',
                    borderColor: 'rgba(212, 160, 23, 0.3)',
                    borderRadius: '10px'
                  }}
                >
                  <div className="d-flex align-items-center gap-1.5 small fw-bold mb-1" style={{ color: '#D4A017' }}>
                    <AlertCircle size={16} />
                    <span>{ollamaStatus.online ? 'No Local Model Downloaded' : 'Ollama Offline (Question Bank Active)'}</span>
                  </div>
                  <div className="small text-secondary mb-2" style={{ fontSize: '0.78rem', lineHeight: 1.5 }}>
                    {ollamaStatus.message}
                  </div>
                  <code
                    className="d-block p-1.5 rounded small font-monospace"
                    style={{ backgroundColor: '#0F172A', color: '#FBBF24', fontSize: '0.75rem' }}
                  >
                    ollama run {ollamaStatus.configuredModel || 'llama3.2'}
                  </code>
                </div>
              )}
            </div>

            {/* Quick Rules */}
            <div
              className="p-4 border shadow-sm"
              style={{
                backgroundColor: 'var(--bg-secondary)',
                borderColor: 'var(--border-color)',
                borderRadius: '12px'
              }}
            >
              <h6 className="fw-bold mb-2 small" style={{ color: 'var(--text-primary)' }}>
                Interview Guidelines
              </h6>
              <ul className="small text-secondary ps-3 mb-0" style={{ fontSize: '0.8rem', lineHeight: 1.6 }}>
                <li>Speak clearly and structure answers in bullet points or steps.</li>
                <li>You can toggle camera or mute microphone anytime.</li>
                <li>Timer tracks total interview duration.</li>
                <li>Ending session submits all recorded responses for performance review.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Mock Interview Performance Analytics */}
      {analytics && analytics.totalInterviews > 0 && (
        <div
          className="mt-5 p-4 p-md-5 border shadow-sm"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-color)',
            borderRadius: '12px'
          }}
        >
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
            <h5 className="fw-bold mb-0 d-flex align-items-center gap-2" style={{ color: 'var(--text-primary)' }}>
              <Zap size={20} className="text-accent" />
              <span>Performance Analytics</span>
            </h5>
            <span className="small text-secondary">
              {analytics.completedInterviews} of {analytics.totalInterviews} interviews completed • {analytics.totalQuestionsAnswered} questions answered
            </span>
          </div>

          <div className="row g-3 mb-4">
            <div className="col-6 col-md-3">
              <div className="p-3 rounded-3 border text-center" style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}>
                <div className="small text-secondary fw-semibold">Avg Overall Score</div>
                <div className="fs-3 fw-extrabold" style={{ color: '#14213D' }}>{analytics.averageOverallScore}%</div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="p-3 rounded-3 border text-center" style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}>
                <div className="small text-secondary fw-semibold">Avg Technical</div>
                <div className="fs-3 fw-extrabold text-success">{analytics.averageTechnicalScore}%</div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="p-3 rounded-3 border text-center" style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}>
                <div className="small text-secondary fw-semibold">Avg Communication</div>
                <div className="fs-3 fw-extrabold" style={{ color: '#1D3557' }}>{analytics.averageCommunicationScore}%</div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="p-3 rounded-3 border text-center" style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}>
                <div className="small text-secondary fw-semibold">Personal Best</div>
                <div className="fs-3 fw-extrabold" style={{ color: '#D4A017' }}>{analytics.bestScore}%</div>
              </div>
            </div>
          </div>

          <div className="row g-4">
            {analytics.recentScores?.length > 0 && (
              <div className="col-12 col-lg-7">
                <h6 className="small fw-bold mb-2" style={{ color: 'var(--text-primary)' }}>Recent Evaluated Sessions</h6>
                <div className="d-flex flex-column gap-2">
                  {analytics.recentScores.map((pt) => (
                    <Link
                      key={pt.interviewId}
                      to={`/mock-interview/report/${pt.interviewId}`}
                      className="p-2.5 px-3 rounded-3 border text-decoration-none d-block"
                      style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}
                    >
                      <div className="d-flex justify-content-between small mb-1" style={{ color: 'var(--text-primary)' }}>
                        <span className="fw-semibold">{pt.jobRole} • {pt.technology}</span>
                        <span className="font-monospace fw-bold">{pt.overallScore}%</span>
                      </div>
                      <div className="progress" style={{ height: '6px', borderRadius: '4px' }}>
                        <div
                          className="progress-bar"
                          style={{
                            width: `${pt.overallScore}%`,
                            backgroundColor: pt.overallScore >= 70 ? '#2E8B57' : pt.overallScore >= 45 ? '#1D3557' : '#D4A017'
                          }}
                        />
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {analytics.technologyStats?.length > 0 && (
              <div className="col-12 col-lg-5">
                <h6 className="small fw-bold mb-2" style={{ color: 'var(--text-primary)' }}>Technology Breakdown</h6>
                <div className="d-flex flex-column gap-2">
                  {analytics.technologyStats.map((t) => (
                    <div
                      key={t.technology}
                      className="p-2.5 px-3 rounded-3 border d-flex align-items-center justify-content-between small"
                      style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}
                    >
                      <div>
                        <span className="fw-semibold" style={{ color: 'var(--text-primary)' }}>{t.technology}</span>
                        <span className="text-secondary ms-2" style={{ fontSize: '0.75rem' }}>({t.sessionCount} sessions)</span>
                      </div>
                      <span className="badge rounded-pill px-2.5 py-1 fw-bold" style={{ backgroundColor: 'rgba(29, 53, 87, 0.12)', color: '#1D3557' }}>
                        {t.averageScore > 0 ? `${t.averageScore}% avg` : 'Pending eval'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Past Mock Interview History */}
      <div
        className="mt-5 p-4 p-md-5 border shadow-sm"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-color)',
          borderRadius: '12px'
        }}
      >
        <div className="d-flex align-items-center justify-content-between mb-3">
          <h5 className="fw-bold mb-0 d-flex align-items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <Award size={20} className="text-accent" />
            <span>Your Past Mock Interviews</span>
          </h5>
          <span className="small text-secondary">{history.length} session(s)</span>
        </div>

        {loadingHistory ? (
          <p className="small text-secondary mb-0">Loading interview history...</p>
        ) : history.length === 0 ? (
          <p className="small text-secondary mb-0">No past mock interviews yet. Configure and start your first interview above!</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th className="small">Role & Tech</th>
                  <th className="small">Mode</th>
                  <th className="small">Questions</th>
                  <th className="small">Status</th>
                  <th className="small">Score</th>
                  <th className="small text-end">Action</th>
                </tr>
              </thead>
              <tbody>
                {history.slice(0, 10).map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="fw-semibold small" style={{ color: 'var(--text-primary)' }}>{item.jobRole}</div>
                      <div className="text-secondary" style={{ fontSize: '0.75rem' }}>
                        {item.technology} • {item.difficulty}
                      </div>
                    </td>
                    <td className="small text-secondary">
                      {item.aiEngineMode === 'OLLAMA_RAG' ? `Ollama (${item.aiModelName || 'AI'})` : 'Question Bank'}
                    </td>
                    <td className="small font-monospace">
                      {item.answeredQuestions}/{item.totalQuestions}
                    </td>
                    <td>
                      <span
                        className={`badge rounded-pill px-2 py-0.5 small ${
                          item.status === 'COMPLETED' ? 'bg-success-subtle text-success' : 'bg-warning-subtle text-warning'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="small fw-bold font-monospace">
                      {item.overallScore != null ? `${item.overallScore}%` : '—'}
                    </td>
                    <td className="text-end">
                      {item.status === 'COMPLETED' || item.status === 'TERMINATED' ? (
                        <Link
                          to={`/mock-interview/report/${item.id}`}
                          className="btn btn-sm btn-navy text-white px-3 py-1 fw-semibold"
                          style={{ borderRadius: '8px', fontSize: '0.78rem' }}
                        >
                          View Report
                        </Link>
                      ) : (
                        <Link
                          to={`/mock-interview/room/${item.id}`}
                          className="btn btn-sm btn-gold px-3 py-1 fw-bold"
                          style={{ borderRadius: '8px', fontSize: '0.78rem' }}
                        >
                          Resume Room
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
