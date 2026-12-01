import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  getMockInterviewApi,
  submitAnswerApi,
  updateInterviewStatusApi
} from '../services/mockInterviewService';
import InterviewerAvatar2D from '../components/mockinterview/InterviewerAvatar2D';
import {
  Video,
  VideoOff,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Play,
  Pause,
  StopCircle,
  Clock,
  ArrowRight,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Send,
  Sparkles,
  ShieldCheck,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Award,
  Layers,
  HelpCircle,
  Cpu,
  Database,
  MessageSquare
} from 'lucide-react';

export default function VirtualInterviewRoomPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Session data
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [interviewerReply, setInterviewerReply] = useState('');
  const [lastAnswerFeedback, setLastAnswerFeedback] = useState('');
  const [aiWarning, setAiWarning] = useState('');
  const [showTranscript, setShowTranscript] = useState(false);

  // Active question state
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [answerText, setAnswerText] = useState('');
  const [submittingAnswer, setSubmittingAnswer] = useState(false);
  const [inputMethod, setInputMethod] = useState('TEXT'); // 'TEXT' or 'VOICE'
  const [questionSeconds, setQuestionSeconds] = useState(0);

  // Timer states
  const [timeRemainingSeconds, setTimeRemainingSeconds] = useState(null);
  const [isPaused, setIsPaused] = useState(false);

  // Student Media stream & controls (camera OFF by default; only opens hardware when user enables it)
  const videoRef = useRef(null);
  const videoStreamRef = useRef(null);
  const audioStreamRef = useRef(null);
  const [mediaStream, setMediaStream] = useState(null);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [isMicOn, setIsMicOn] = useState(true);
  const [mediaError, setMediaError] = useState('');
  const mediaMountedRef = useRef(true);

  // Speech Recognition (Web Speech API)
  const [isListening, setIsListening] = useState(false);
  const [speechNotice, setSpeechNotice] = useState('');
  const recognitionRef = useRef(null);
  const speechBaseTextRef = useRef('');
  const activeQuestionIdRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const speechSupported = Boolean(typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition));

  // Interviewer Speech Synthesis (Web Speech API)
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [speechRate, setSpeechRate] = useState(0.95);

  // Modal / Confirm state
  const [showEndModal, setShowEndModal] = useState(false);

  // Load session from navigation state or backend
  useEffect(() => {
    let isMounted = true;
    const loadSession = async () => {
      try {
        setLoading(true);
        const navSession = location.state?.initialSession;
        const data = (navSession && String(navSession.id) === String(id))
          ? navSession
          : await getMockInterviewApi(id);
        if (!isMounted) return;
        setSession(data);
        setCurrentQIndex(data.currentQuestionIndex || 0);
        if (data.interviewerReply) setInterviewerReply(data.interviewerReply);
        if (data.lastAnswerFeedback) setLastAnswerFeedback(data.lastAnswerFeedback);
        if (data.aiWarning) setAiWarning(data.aiWarning);

        // Compute remaining seconds
        const totalSecs = (data.durationMinutes || 15) * 60;
        setTimeRemainingSeconds(totalSecs);
      } catch (err) {
        console.error('Failed to load mock interview session:', err);
        if (isMounted) {
          setErrorMessage(err.response?.data?.message || 'Interview session not found or unauthorized.');
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadSession();
    return () => { isMounted = false; };
  }, [id]);

  // Helper: Stop only webcam video hardware tracks immediately so camera LED turns off
  const stopCameraHardware = () => {
    if (videoStreamRef.current) {
      videoStreamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch (e) {}
      });
      videoStreamRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getVideoTracks().forEach((track) => {
        try {
          track.stop();
          mediaStreamRef.current.removeTrack(track);
        } catch (e) {}
      });
    }
    if (videoRef.current && videoRef.current.srcObject) {
      const attached = videoRef.current.srcObject;
      if (attached && typeof attached.getVideoTracks === 'function') {
        attached.getVideoTracks().forEach((track) => {
          try { track.stop(); } catch (e) {}
        });
      }
      videoRef.current.srcObject = null;
    }
    setIsCameraOn(false);
  };

  // Helper: Stop audio mic hardware tracks cleanly
  const stopAudioHardware = () => {
    if (audioStreamRef.current) {
      audioStreamRef.current.getTracks().forEach((track) => {
        try { track.stop(); } catch (e) {}
      });
      audioStreamRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getAudioTracks().forEach((track) => {
        try {
          track.stop();
          mediaStreamRef.current.removeTrack(track);
        } catch (e) {}
      });
    }
    setIsMicOn(false);
  };

  // Helper: Completely shut down webcam, mic, speech synthesis, and speech recognition
  const shutdownAllMedia = () => {
    if (recognitionRef.current) {
      const rec = recognitionRef.current;
      recognitionRef.current = null;
      rec.onresult = null;
      rec.onerror = null;
      rec.onend = null;
      try {
        rec.abort();
      } catch (e) {
        // ignore abort errors
      }
    }
    speechBaseTextRef.current = '';
    setIsListening(false);

    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);

    stopCameraHardware();
    stopAudioHardware();

    const streamToStop = mediaStreamRef.current || mediaStream;
    if (streamToStop) {
      streamToStop.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch (e) {}
      });
      mediaStreamRef.current = null;
      setMediaStream(null);
    }
  };

  // On mount, initialize microphone audio ONLY (keep hardware webcam strictly OFF until user clicks Camera ON)
  useEffect(() => {
    mediaMountedRef.current = true;
    let cancelled = false;

    const initMicOnly = async () => {
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          setMediaError('Microphone access is not supported by your browser. Text input remains active.');
          setIsMicOn(false);
          return;
        }

        const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (cancelled || !mediaMountedRef.current) {
          audioStream.getTracks().forEach((t) => t.stop());
          return;
        }
        audioStreamRef.current = audioStream;
        mediaStreamRef.current = audioStream;
        setMediaStream(audioStream);
        setIsMicOn(true);
      } catch (err) {
        console.warn('Microphone initialization warning:', err);
        setMediaError('Microphone blocked or unavailable. You can use text input at any time.');
        setIsMicOn(false);
      }
    };

    initMicOnly();

    return () => {
      cancelled = true;
      mediaMountedRef.current = false;
      shutdownAllMedia();
    };
  }, []);

  // Automatically shut down camera, mic, and audio the moment the interview finishes
  useEffect(() => {
    if (session && (session.status === 'COMPLETED' || session.status === 'TERMINATED')) {
      shutdownAllMedia();
    }
  }, [session?.status]);

  // Attach videoStreamRef to <video> whenever webcam is turned ON
  useEffect(() => {
    if (videoRef.current && videoStreamRef.current && isCameraOn) {
      videoRef.current.srcObject = videoStreamRef.current;
    }
  }, [isCameraOn]);

  // Toggle Camera: acquire hardware stream ONLY when turning ON, immediately stop hardware tracks when turning OFF
  const toggleCamera = async () => {
    if (isCameraOn) {
      stopCameraHardware();
      return;
    }

    setMediaError('');
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setMediaError('Camera access is not supported by your browser.');
        return;
      }
      const vidStream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 } }
      });

      if (!mediaMountedRef.current || (session && (session.status === 'COMPLETED' || session.status === 'TERMINATED'))) {
        vidStream.getTracks().forEach((t) => t.stop());
        return;
      }

      videoStreamRef.current = vidStream;
      setIsCameraOn(true);
      if (videoRef.current) {
        videoRef.current.srcObject = vidStream;
      }
    } catch (err) {
      console.warn('Unable to turn on webcam:', err);
      setMediaError('Unable to access webcam. Check browser camera permissions.');
      stopCameraHardware();
    }
  };

  // Toggle Microphone: stops physical mic track when muted, re-acquires when unmuted
  const toggleMic = async () => {
    if (isMicOn) {
      if (isListening) {
        stopListening(true);
      }
      stopAudioHardware();
      return;
    }

    setMediaError('');
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setMediaError('Microphone is not supported by your browser.');
        return;
      }
      const audStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mediaMountedRef.current) {
        audStream.getTracks().forEach((t) => t.stop());
        return;
      }
      audioStreamRef.current = audStream;
      setMediaStream(audStream);
      setIsMicOn(true);
    } catch (err) {
      console.warn('Unable to turn on microphone:', err);
      setMediaError('Microphone blocked. Use the text answer box below.');
      stopAudioHardware();
    }
  };

  // Interview timer countdown (stable 1s interval without recreating on each tick)
  useEffect(() => {
    if (!session || session.status !== 'IN_PROGRESS' || isPaused || timeRemainingSeconds === null) return;
    const timer = setInterval(() => {
      setTimeRemainingSeconds((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
      setQuestionSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [session?.id, session?.status, isPaused, timeRemainingSeconds === null]);

  // Trigger clean completion once timer reaches 00:00 after initialization
  useEffect(() => {
    if (session && session.status === 'IN_PROGRESS' && !isPaused && timeRemainingSeconds === 0 && !loading) {
      handleCompleteInterview();
    }
  }, [timeRemainingSeconds, session?.status, isPaused, loading]);

  // Web Speech API: Interviewer Speech Synthesis (Speak Question)
  const speakQuestion = (text) => {
    if (!('speechSynthesis' in window) || isMuted || !text) return;
    if (session && (session.status === 'COMPLETED' || session.status === 'TERMINATED')) return;

    window.speechSynthesis.cancel(); // Stop prior utterance

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = speechRate;
    utterance.pitch = 1.0;

    // Pick an English voice if available
    const voices = window.speechSynthesis.getVoices();
    const naturalVoice = voices.find(
      (v) => v.lang.startsWith('en') && (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Samantha'))
    );
    if (naturalVoice) {
      utterance.voice = naturalVoice;
    }

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  // Speak current question (plus interviewer transition) whenever active question changes
  useEffect(() => {
    if (!session || session.status === 'COMPLETED' || session.status === 'TERMINATED') {
      return;
    }
    if (session.questions && session.questions[currentQIndex]) {
      const q = session.questions[currentQIndex];
      activeQuestionIdRef.current = q.id;
      speechBaseTextRef.current = q.studentAnswer ? q.studentAnswer : '';
      setAnswerText(q.studentAnswer || '');
      setInputMethod('TEXT');
      setQuestionSeconds(0);

      const textToSpeak = interviewerReply && currentQIndex === (session.currentQuestionIndex || 0)
        ? `${interviewerReply} ${q.questionText}`
        : q.questionText;
      speakQuestion(textToSpeak);
    }
  }, [currentQIndex, session?.id, session?.status, session?.questions?.length]);

  const stopListening = (abortImmediate = false) => {
    if (recognitionRef.current) {
      const rec = recognitionRef.current;
      recognitionRef.current = null;
      rec.onresult = null;
      rec.onerror = null;
      rec.onend = null;
      try {
        if (abortImmediate) {
          rec.abort();
        } else {
          rec.stop();
        }
      } catch (e) {}
    }
    setIsListening(false);
  };

  // Web Speech API: Student Speech Recognition (Voice Input)
  const startListening = () => {
    if (session && (session.status === 'COMPLETED' || session.status === 'TERMINATED')) return;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechNotice('Speech recognition is unavailable in this browser (supported in Chrome/Edge when online). Please use the text box below.');
      return;
    }

    // Abort any stale recognition instance before starting fresh
    stopListening(true);

    setSpeechNotice('');
    speechBaseTextRef.current = answerText ? answerText.trim() + ' ' : '';
    const capturedQuestionId = activeQuestionIdRef.current;

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        if (recognitionRef.current !== recognition) return;
        setIsListening(true);
        setInputMethod('VOICE');
      };

      recognition.onresult = (event) => {
        // Ignore stale transcript callbacks from a previous question or aborted session
        if (recognitionRef.current !== recognition || activeQuestionIdRef.current !== capturedQuestionId) {
          return;
        }
        let sessionTranscript = '';
        for (let i = 0; i < event.results.length; i++) {
          sessionTranscript += event.results[i][0].transcript + ' ';
        }
        setAnswerText((speechBaseTextRef.current + sessionTranscript).trim());
      };

      recognition.onerror = (event) => {
        console.warn('Speech recognition error:', event.error);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setSpeechNotice('Microphone permission or browser speech service was denied. You can continue typing your answer below.');
        } else if (event.error === 'network') {
          setSpeechNotice('Browser speech recognition requires an active internet connection in Chromium. Please use text input.');
        }
        if (recognitionRef.current === recognition) {
          setIsListening(false);
        }
      };

      recognition.onend = () => {
        if (recognitionRef.current === recognition) {
          recognitionRef.current = null;
          setIsListening(false);
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error('Error starting speech recognition:', err);
      setSpeechNotice('Unable to start speech recognition. Please type your answer.');
      setIsListening(false);
    }
  };

  // Submit Answer
  const handleSubmitAnswer = async () => {
    if (!session || !session.questions[currentQIndex] || submittingAnswer) return;

    if (!answerText.trim()) {
      alert('Please provide an answer (via speech or typing) before submitting.');
      return;
    }

    try {
      setSubmittingAnswer(true);
      // Immediately abort speech recognition and clear buffers so Question 1 audio never leaks into Question 2
      stopListening(true);
      speechBaseTextRef.current = '';
      if (window.speechSynthesis) window.speechSynthesis.cancel();

      const currentQ = session.questions[currentQIndex];
      const payload = {
        questionId: currentQ.id,
        studentAnswerText: answerText.trim(),
        inputMethod: inputMethod,
        timeTakenSeconds: questionSeconds
      };

      const updatedSession = await submitAnswerApi(session.id, payload);
      setSession(updatedSession);
      setInterviewerReply(updatedSession.interviewerReply || '');
      setLastAnswerFeedback(updatedSession.lastAnswerFeedback || '');
      if (updatedSession.aiWarning) {
        setAiWarning(updatedSession.aiWarning);
      }

      if (updatedSession.status === 'COMPLETED' || updatedSession.status === 'TERMINATED') {
        shutdownAllMedia();
        setAnswerText('');
        return;
      }

      // Advance to the next unanswered question (or newly generated AI follow-up) and clear answer box cleanly
      setAnswerText('');
      speechBaseTextRef.current = '';
      setInputMethod('TEXT');

      if (typeof updatedSession.currentQuestionIndex === 'number') {
        setCurrentQIndex(updatedSession.currentQuestionIndex);
      } else if (currentQIndex < updatedSession.questions.length - 1) {
        setCurrentQIndex((prev) => prev + 1);
      }
    } catch (err) {
      console.error('Failed to submit answer:', err);
      alert('Failed to submit answer: ' + (err.response?.data?.message || err.message));
    } finally {
      setSubmittingAnswer(false);
    }
  };

  // Pause / Resume Session
  const togglePauseSession = async () => {
    if (!session) return;
    const targetStatus = isPaused ? 'IN_PROGRESS' : 'PAUSED';
    try {
      const updated = await updateInterviewStatusApi(session.id, targetStatus);
      setSession(updated);
      setIsPaused(!isPaused);
      if (!isPaused) {
        stopListening();
        if (window.speechSynthesis) window.speechSynthesis.cancel();
      }
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  // Complete / End Interview
  const handleCompleteInterview = async () => {
    if (!session) return;
    try {
      shutdownAllMedia();
      const updated = await updateInterviewStatusApi(session.id, 'COMPLETED');
      setSession(updated);
      setShowEndModal(false);
    } catch (err) {
      console.error('Failed to complete interview:', err);
      alert('Error completing interview session.');
    }
  };

  const formatTimer = (totalSeconds) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border" role="status" style={{ width: '3rem', height: '3rem', color: '#14213D' }}>
          <span className="visually-hidden">Entering room...</span>
        </div>
        <p className="text-secondary small mt-3">Connecting to Virtual Interview Room...</p>
      </div>
    );
  }

  if (errorMessage || !session) {
    return (
      <div className="container py-5 text-center">
        <div className="p-5 mx-auto border shadow-sm" style={{ maxWidth: '540px', backgroundColor: 'var(--bg-card)', borderRadius: '12px' }}>
          <AlertCircle size={40} className="text-danger mb-3" />
          <h4 className="fw-bold mb-2" style={{ color: 'var(--text-primary)' }}>Interview Room Error</h4>
          <p className="text-secondary small mb-4">{errorMessage || 'Session could not be loaded.'}</p>
          <Link to="/mock-interview" className="btn btn-navy px-4 py-2" style={{ borderRadius: '12px' }}>
            Back to Interview Configuration
          </Link>
        </div>
      </div>
    );
  }

  const currentQ = session.questions?.[currentQIndex];
  const isFinished = session.status === 'COMPLETED' || session.status === 'TERMINATED';
  const isFlowMode = !session.targetQuestionCount || session.targetQuestionCount === 0;
  const totalDurationSecs = Math.max(60, (session.durationMinutes || 15) * 60);
  const progressPct = isFlowMode
    ? Math.min(100, Math.max(0, Math.round(((totalDurationSecs - (timeRemainingSeconds ?? totalDurationSecs)) / totalDurationSecs) * 100)))
    : Math.min(100, Math.round((session.answeredQuestions / session.targetQuestionCount) * 100));
  const isOllamaAiActive = session.aiEngineMode === 'OLLAMA_RAG' || session.aiEngineMode === 'OLLAMA_DIRECT';
  const isRagGrounded = session.aiEngineMode === 'OLLAMA_RAG' || Boolean(session.ragGrounded);
  const engineBadgeLabel = isOllamaAiActive
    ? `${isRagGrounded ? 'Ollama AI + RAG' : 'Ollama AI (No Tech Notes)'} (${session.aiModelName || 'llama3.2:3b'})`
    : 'Verified Question Bank';

  // Render Completion Summary Screen when finished
  if (isFinished) {
    return (
      <div className="container py-5" style={{ maxWidth: '880px' }}>
        <div
          className="p-5 text-center border shadow-sm"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-color)',
            borderRadius: '16px'
          }}
        >
          <div
            className="rounded-circle d-inline-flex align-items-center justify-content-center p-3 mb-3 text-white shadow-sm"
            style={{ width: '64px', height: '64px', backgroundColor: '#2E8B57' }}
          >
            <CheckCircle2 size={36} />
          </div>

          <h2 className="fw-extrabold mb-1" style={{ color: 'var(--text-primary)' }}>
            Interview Session Completed!
          </h2>
          <p className="text-secondary small mb-4">
            You completed your {session.jobRole} ({session.technology}) virtual interview session
            {isOllamaAiActive && session.aiModelName
              ? ` powered by local Ollama (${session.aiModelName})${isRagGrounded ? ' + RAG Study Notes' : ''}.`
              : ' in Verified Question Bank mode.'}
          </p>

          <div className="row g-3 justify-content-center mb-4">
            <div className="col-6 col-sm-3">
              <div className="p-3 rounded-3 border" style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}>
                <div className="small text-secondary fw-semibold">Questions</div>
                <div className="fs-4 fw-extrabold" style={{ color: 'var(--color-primary)' }}>
                  {session.answeredQuestions}/{session.totalQuestions}
                </div>
              </div>
            </div>
            <div className="col-6 col-sm-3">
              <div className="p-3 rounded-3 border" style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}>
                <div className="small text-secondary fw-semibold">Overall Score</div>
                <div className="fs-4 fw-extrabold" style={{ color: session.overallScore != null ? '#2E8B57' : 'var(--text-secondary)' }}>
                  {session.overallScore != null ? `${session.overallScore}%` : 'N/A'}
                </div>
              </div>
            </div>
            <div className="col-6 col-sm-3">
              <div className="p-3 rounded-3 border" style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}>
                <div className="small text-secondary fw-semibold">Technology</div>
                <div className="fs-6 fw-bold text-truncate" style={{ color: 'var(--text-primary)' }}>
                  {session.technology}
                </div>
              </div>
            </div>
            <div className="col-6 col-sm-3">
              <div className="p-3 rounded-3 border" style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}>
                <div className="small text-secondary fw-semibold">Engine Mode</div>
                <div className="fs-6 fw-bold" style={{ color: isOllamaAiActive ? '#2E8B57' : '#D4A017' }}>
                  {isOllamaAiActive ? (isRagGrounded ? 'Ollama AI + RAG' : 'Ollama AI (Direct)') : 'Question Bank'}
                </div>
              </div>
            </div>
          </div>

          {/* Answered Q&A Summary List */}
          {session.questions && session.questions.some((q) => q.answered) && (
            <div className="text-start mb-4">
              <h6 className="fw-bold mb-3" style={{ color: 'var(--text-primary)' }}>Recorded Session Transcript</h6>
              <div className="d-flex flex-column gap-3">
                {session.questions.filter((q) => q.answered).map((q) => (
                  <div key={q.id} className="p-3 rounded-3 border" style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}>
                    <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-1">
                      <span className="small fw-bold" style={{ color: 'var(--color-primary)' }}>
                        Q{q.questionOrder} ({q.questionType})
                      </span>
                      {q.technicalAccuracyScore != null && (
                        <span className="badge rounded-pill bg-success-subtle text-success small">
                          Accuracy: {q.technicalAccuracyScore}% • Relevance: {q.relevanceScore}%
                        </span>
                      )}
                    </div>
                    <div className="fw-semibold small mb-2" style={{ color: 'var(--text-primary)' }}>{q.questionText}</div>
                    <div className="small text-secondary mb-2">
                      <strong>Your Answer:</strong> {q.studentAnswer}
                    </div>
                    {q.feedback && (
                      <div className="small p-2 rounded border" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}>
                        <strong>AI Feedback:</strong> {q.feedback}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="d-flex flex-wrap justify-content-center gap-3">
            <Link to={`/mock-interview/report/${session.id}`} className="btn btn-gold px-4 py-2.5 fw-bold d-inline-flex align-items-center gap-2 shadow-sm" style={{ borderRadius: '12px' }}>
              <Award size={18} />
              <span>View Detailed Performance Report</span>
            </Link>
            <Link to="/mock-interview" className="btn btn-navy px-4 py-2.5 fw-bold" style={{ borderRadius: '12px' }}>
              Configure Another Interview
            </Link>
            <Link to="/dashboard" className="btn btn-outline-secondary px-4 py-2.5 fw-semibold" style={{ borderRadius: '12px' }}>
              Return to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid px-3 px-lg-5 py-3 py-lg-4" style={{ maxWidth: '1440px' }}>
      {/* Top Header Bar */}
      <div
        className="p-3 px-md-4 mb-3 border shadow-sm d-flex flex-wrap align-items-center justify-content-between gap-3"
        style={{
          backgroundColor: '#14213D',
          borderColor: 'rgba(212, 160, 23, 0.3)',
          borderRadius: '12px',
          color: '#FFFFFF'
        }}
      >
        <div className="d-flex align-items-center gap-3 flex-wrap">
          <div className="d-flex align-items-center gap-2">
            <span className="badge-gold">
              <Video size={13} /> {session.jobRole.toUpperCase()}
            </span>
            <span
              className="badge rounded-pill px-2.5 py-1"
              style={{ backgroundColor: 'rgba(255, 255, 255, 0.12)', fontSize: '0.75rem' }}
            >
              {session.technology} • {session.difficulty}
            </span>
          </div>

          {/* AI Engine Mode Badge */}
          <span
            className="badge rounded-pill px-2.5 py-1 d-inline-flex align-items-center gap-1"
            style={{
              backgroundColor: isOllamaAiActive ? 'rgba(46, 139, 87, 0.25)' : 'rgba(212, 160, 23, 0.2)',
              color: isOllamaAiActive ? '#34D399' : '#FBBF24',
              border: `1px solid ${isOllamaAiActive ? 'rgba(52, 211, 153, 0.4)' : 'rgba(212, 160, 23, 0.4)'}`,
              fontSize: '0.73rem'
            }}
          >
            {isOllamaAiActive ? <Cpu size={12} /> : <Database size={12} />}
            <span>{engineBadgeLabel}</span>
          </span>

          {/* Live indicator */}
          <div className="d-flex align-items-center gap-1.5 small">
            <span
              className="rounded-circle d-inline-block"
              style={{
                width: '10px',
                height: '10px',
                backgroundColor: isPaused ? '#D4A017' : '#2E8B57',
                boxShadow: isPaused ? '0 0 8px #D4A017' : '0 0 8px #2E8B57'
              }}
            />
            <span className="fw-bold" style={{ fontSize: '0.8rem', color: isPaused ? '#FBBF24' : '#34D399' }}>
              {isPaused ? 'SESSION PAUSED' : 'LIVE INTERVIEW'}
            </span>
          </div>
        </div>

        {/* Progress & Timer & Controls */}
        <div className="d-flex align-items-center gap-3 flex-wrap">
          {/* Question Counter */}
          <div className="small fw-semibold" style={{ color: '#E2E8F0' }}>
            Question <span className="text-white fw-bold">{currentQIndex + 1}</span>
            {isFlowMode ? ' • Flow Mode' : ` of ${session.targetQuestionCount || session.totalQuestions}`}
          </div>

          {/* Timer Display */}
          <div
            className="d-flex align-items-center gap-1.5 px-3 py-1 rounded-pill"
            style={{ backgroundColor: 'rgba(255, 255, 255, 0.12)', border: '1px solid rgba(255, 255, 255, 0.2)' }}
          >
            <Clock size={14} style={{ color: '#D4A017' }} />
            <span className="font-monospace fw-bold small">{formatTimer(timeRemainingSeconds ?? 0)}</span>
          </div>

          {/* Pause / Resume Button */}
          <button
            type="button"
            onClick={togglePauseSession}
            className="btn btn-sm btn-outline-light px-2.5 py-1 d-inline-flex align-items-center gap-1 small"
            style={{ borderRadius: '8px' }}
            title={isPaused ? 'Resume Interview' : 'Pause Interview'}
          >
            {isPaused ? <Play size={14} /> : <Pause size={14} />}
            <span>{isPaused ? 'Resume' : 'Pause'}</span>
          </button>

          {/* End Interview Button */}
          <button
            type="button"
            onClick={() => setShowEndModal(true)}
            className="btn btn-sm btn-danger px-3 py-1 d-inline-flex align-items-center gap-1 fw-bold shadow-sm"
            style={{ borderRadius: '8px' }}
          >
            <StopCircle size={14} />
            <span>End Interview</span>
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="progress mb-3" style={{ height: '6px', borderRadius: '4px', backgroundColor: 'var(--border-color)' }}>
        <div
          className="progress-bar"
          role="progressbar"
          style={{ width: `${progressPct}%`, backgroundColor: '#D4A017', transition: 'width 0.3s ease' }}
          aria-valuenow={progressPct}
          aria-valuemin="0"
          aria-valuemax="100"
        />
      </div>

      {/* Honest AI Status / Warning Notice */}
      {aiWarning && (
        <div
          className="alert alert-warning d-flex align-items-center justify-content-between py-2.5 px-3 mb-3 small shadow-sm"
          style={{ borderRadius: '10px', border: '1px solid rgba(212, 160, 23, 0.4)' }}
        >
          <div className="d-flex align-items-center gap-2">
            <AlertCircle size={16} className="flex-shrink-0 text-warning" />
            <span>{aiWarning}</span>
          </div>
          <button type="button" className="btn-close" onClick={() => setAiWarning('')} />
        </div>
      )}

      {/* Main Video Call Area (2 Feeds Side-by-Side) */}
      <div className="row g-4 mb-4">
        {/* Feed 1: AI Interviewer */}
        <div className="col-12 col-lg-6">
          <div
            className="p-3 border shadow-sm position-relative overflow-hidden d-flex flex-column justify-content-between"
            style={{
              backgroundColor: '#0F172A',
              borderColor: '#1E293B',
              borderRadius: '16px',
              minHeight: '360px'
            }}
          >
            {/* Top Bar on Feed */}
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span
                className="badge rounded-pill px-2.5 py-1 d-inline-flex align-items-center gap-1.5"
                style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', color: '#FFFFFF', fontSize: '0.75rem' }}
              >
                <span>Sarah Jenkins</span>
                <span className="opacity-75">• Senior Technical Bar-Raiser</span>
              </span>

              {/* Speaking / Listening Status */}
              <div className="d-flex align-items-center gap-1.5">
                {isSpeaking ? (
                  <span className="badge rounded-pill px-2 py-1 small fw-bold bg-success text-white d-inline-flex align-items-center gap-1">
                    <Volume2 size={13} /> Speaking...
                  </span>
                ) : (
                  <span className="badge rounded-pill px-2 py-1 small fw-semibold bg-secondary text-white d-inline-flex align-items-center gap-1">
                    👂 Listening to you
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    const nextMute = !isMuted;
                    setIsMuted(nextMute);
                    if (nextMute && window.speechSynthesis) {
                      window.speechSynthesis.cancel();
                      setIsSpeaking(false);
                    }
                  }}
                  className="btn btn-sm btn-link p-1 text-white opacity-75"
                  title={isMuted ? 'Unmute Interviewer Voice' : 'Mute Interviewer Voice'}
                >
                  {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                </button>
              </div>
            </div>

            {/* Enhanced 2D Animated Interviewer Avatar */}
            <InterviewerAvatar2D
              isSpeaking={isSpeaking}
              isListening={isListening}
              isPaused={isPaused}
            />

            {/* Replay Audio & Speech Rate Controls */}
            <div className="d-flex align-items-center justify-content-center gap-2 pt-2 flex-wrap">
              <button
                type="button"
                onClick={() => speakQuestion(currentQ?.questionText)}
                disabled={isMuted}
                className="btn btn-sm btn-outline-light px-3 py-1 d-inline-flex align-items-center gap-1.5 small opacity-90"
                style={{ borderRadius: '8px', fontSize: '0.8rem' }}
              >
                <RotateCcw size={13} />
                <span>Replay Audio</span>
              </button>
              <div className="btn-group btn-group-sm" role="group" aria-label="Voice speed">
                {[0.9, 1.0, 1.15].map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => setSpeechRate(rate)}
                    className={`btn btn-sm ${Math.abs(speechRate - rate) < 0.06 ? 'btn-gold fw-bold' : 'btn-outline-light opacity-75'}`}
                    style={{ fontSize: '0.72rem', padding: '3px 8px' }}
                    title={`Interviewer speech speed ${rate}x`}
                  >
                    {rate}x
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Feed 2: Student Webcam Feed */}
        <div className="col-12 col-lg-6">
          <div
            className="p-3 border shadow-sm position-relative overflow-hidden d-flex flex-column justify-content-between"
            style={{
              backgroundColor: '#0F172A',
              borderColor: '#1E293B',
              borderRadius: '16px',
              minHeight: '360px'
            }}
          >
            {/* Top Bar on Feed */}
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span
                className="badge rounded-pill px-2.5 py-1 d-inline-flex align-items-center gap-1.5"
                style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', color: '#FFFFFF', fontSize: '0.75rem' }}
              >
                <span>{user?.fullName || 'Student'}</span>
                <span className="opacity-75">• Candidate Feed</span>
              </span>

              {/* Mic Status */}
              <div className="d-flex align-items-center gap-1">
                {isMicOn ? (
                  <span className="badge rounded-pill bg-success-subtle text-success small px-2 py-0.5">Mic Active</span>
                ) : (
                  <span className="badge rounded-pill bg-danger-subtle text-danger small px-2 py-0.5">Mic Muted</span>
                )}
              </div>
            </div>

            {/* Video Preview or Camera Off Placeholder */}
            <div className="position-relative flex-grow-1 d-flex align-items-center justify-content-center overflow-hidden rounded-3 my-1" style={{ minHeight: '230px', backgroundColor: '#020617' }}>
              {isCameraOn ? (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-100 h-100 object-fit-cover position-absolute top-0 start-0"
                  style={{ transform: 'scaleX(-1)' }}
                />
              ) : (
                <div className="text-center py-4 text-secondary">
                  <div
                    className="rounded-circle d-inline-flex align-items-center justify-content-center p-3 mb-2"
                    style={{ backgroundColor: '#1E293B', width: '70px', height: '70px', color: '#94A3B8' }}
                  >
                    <VideoOff size={32} />
                  </div>
                  <div className="fw-semibold small text-white">Camera is Turned Off</div>
                  <div className="small text-muted" style={{ fontSize: '0.75rem' }}>Audio and text inputs remain fully active.</div>
                </div>
              )}

              {/* Media Error Notification if camera blocked */}
              {mediaError && (
                <div
                  className="position-absolute bottom-0 start-0 end-0 m-2 p-2 rounded small text-center text-white"
                  style={{ backgroundColor: 'rgba(0,0,0,0.7)', fontSize: '0.75rem' }}
                >
                  {mediaError}
                </div>
              )}
            </div>

            {/* Bottom Controls Bar on Student Feed */}
            <div className="d-flex align-items-center justify-content-center gap-3 pt-2">
              <button
                type="button"
                onClick={toggleCamera}
                className={`btn btn-sm d-inline-flex align-items-center gap-1.5 px-3 py-1.5 rounded-pill fw-semibold ${isCameraOn ? 'btn-outline-light' : 'btn-danger'}`}
                style={{ fontSize: '0.8rem' }}
              >
                {isCameraOn ? <Video size={14} /> : <VideoOff size={14} />}
                <span>{isCameraOn ? 'Camera ON' : 'Camera OFF'}</span>
              </button>

              <button
                type="button"
                onClick={toggleMic}
                className={`btn btn-sm d-inline-flex align-items-center gap-1.5 px-3 py-1.5 rounded-pill fw-semibold ${isMicOn ? 'btn-outline-light' : 'btn-danger'}`}
                style={{ fontSize: '0.8rem' }}
              >
                {isMicOn ? <Mic size={14} /> : <MicOff size={14} />}
                <span>{isMicOn ? 'Mic ON' : 'Mic MUTED'}</span>
              </button>

              {/* Voice Speech-to-Text Button */}
              {isListening ? (
                <button
                  type="button"
                  onClick={() => stopListening(false)}
                  className="btn btn-sm btn-danger d-inline-flex align-items-center gap-1.5 px-3 py-1.5 rounded-pill fw-semibold shadow-sm animate-pulse"
                  style={{ fontSize: '0.8rem' }}
                >
                  <span className="spinner-grow spinner-grow-sm" role="status" aria-hidden="true" />
                  <span>Recording Speech... (Click to Pause)</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startListening}
                  className="btn btn-sm btn-gold d-inline-flex align-items-center gap-1.5 px-3 py-1.5 rounded-pill fw-bold shadow-sm"
                  style={{ fontSize: '0.8rem' }}
                >
                  <Mic size={14} />
                  <span>Answer with Voice (Speech-to-Text)</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* AI Interviewer Live Response & Feedback */}
      {(interviewerReply || lastAnswerFeedback) && (
        <div
          className="p-3 px-4 mb-3 border shadow-sm"
          style={{
            backgroundColor: 'rgba(20, 33, 61, 0.05)',
            borderColor: 'rgba(212, 160, 23, 0.4)',
            borderRadius: '12px'
          }}
        >
          {interviewerReply && (
            <div className="d-flex align-items-start gap-2 small fw-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
              <MessageSquare size={16} className="mt-0.5 flex-shrink-0" style={{ color: '#D4A017' }} />
              <span><strong>Sarah Jenkins:</strong> "{interviewerReply}"</span>
            </div>
          )}
          {lastAnswerFeedback && (
            <div className="small text-secondary ps-4" style={{ fontSize: '0.82rem' }}>
              <strong>Prior Answer Evaluation:</strong> {lastAnswerFeedback}
            </div>
          )}
        </div>
      )}

      {/* Question Card & Answer Submission Area */}
      {currentQ && (
        <div
          className="p-4 p-md-5 border shadow-sm mb-4"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-color)',
            borderRadius: '16px'
          }}
        >
          {/* Question Header */}
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
            <div className="d-flex align-items-center gap-2">
              <span
                className="badge rounded-pill px-3 py-1 text-white fw-bold small"
                style={{ backgroundColor: '#14213D' }}
              >
                Question {currentQIndex + 1}{isFlowMode ? ' • Flow Mode' : ` of ${session.targetQuestionCount || session.totalQuestions}`}
              </span>
              {currentQ.questionType && (
                <span
                  className="badge rounded-pill px-2.5 py-1 small fw-semibold"
                  style={{
                    backgroundColor: currentQ.questionType === 'FOLLOW_UP' || currentQ.questionType === 'CLARIFICATION'
                      ? 'rgba(212, 160, 23, 0.16)'
                      : 'rgba(46, 139, 87, 0.12)',
                    color: currentQ.questionType === 'FOLLOW_UP' || currentQ.questionType === 'CLARIFICATION'
                      ? '#B4820C'
                      : '#2E8B57',
                    border: '1px solid rgba(212, 160, 23, 0.35)'
                  }}
                >
                  {currentQ.questionType.replace('_', ' ')}
                </span>
              )}
            </div>
            <span
              className="badge rounded-pill px-2.5 py-1 small fw-semibold"
              style={{
                backgroundColor: 'rgba(29, 53, 87, 0.1)',
                color: 'var(--color-secondary)',
                border: '1px solid rgba(29, 53, 87, 0.2)'
              }}
            >
              {currentQ.difficulty || 'Intermediate'} • {currentQ.category || 'Technical'}
            </span>
          </div>

          {/* Question Text */}
          <h4 className="fw-bold mb-4" style={{ color: 'var(--text-primary)', lineHeight: 1.5, fontSize: '1.3rem' }}>
            {currentQ.questionText}
          </h4>

          {/* Web Speech API Browser Notice */}
          {(speechNotice || !speechSupported) && (
            <div className="alert alert-secondary py-2 px-3 small mb-3" style={{ borderRadius: '10px' }}>
              {speechNotice || 'Browser SpeechRecognition API is not supported in this browser. Please type your answer below.'}
            </div>
          )}

          {/* Student Answer Input (Voice Transcript + Text Fallback) */}
          <div className="mb-3">
            <div className="d-flex align-items-center justify-content-between mb-1.5">
              <label className="form-label small fw-bold mb-0" style={{ color: 'var(--text-primary)' }}>
                Your Answer (Voice Speech-to-Text or Type Manually)
              </label>
              {isListening && (
                <span className="small text-danger fw-bold d-flex align-items-center gap-1">
                  <span className="spinner-grow spinner-grow-sm" /> Live listening...
                </span>
              )}
            </div>

            <textarea
              key={currentQ.id}
              className="form-control"
              rows="5"
              value={answerText}
              onChange={(e) => {
                setAnswerText(e.target.value);
                setInputMethod('TEXT');
              }}
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && answerText.trim() && !submittingAnswer) {
                  e.preventDefault();
                  handleSubmitAnswer();
                }
              }}
              placeholder="Speak using your microphone or type your complete technical response here... (Ctrl+Enter to submit)"
              style={{
                borderRadius: '12px',
                borderColor: isListening ? '#DC5353' : 'var(--border-color)',
                backgroundColor: 'var(--bg-secondary)',
                color: 'var(--text-primary)',
                fontSize: '0.94rem',
                lineHeight: 1.6
              }}
            />
          </div>

          {/* Submit and Next Controls */}
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 pt-2">
            <div className="small text-secondary d-flex align-items-center gap-3 flex-wrap" style={{ fontSize: '0.8rem' }}>
              <span>Time on question: <span className="font-monospace fw-bold">{formatTimer(questionSeconds)}</span></span>
              {session.questions?.some((q) => q.answered) && (
                <button
                  type="button"
                  onClick={() => setShowTranscript((prev) => !prev)}
                  className="btn btn-sm btn-link p-0 text-decoration-none d-inline-flex align-items-center gap-1 fw-semibold"
                  style={{ color: 'var(--color-secondary)' }}
                >
                  <MessageSquare size={14} />
                  <span>{showTranscript ? 'Hide Transcript' : `View Conversation (${session.answeredQuestions})`}</span>
                  {showTranscript ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </button>
              )}
            </div>

            <div className="d-flex align-items-center gap-2">
              {currentQIndex > 0 && (
                <button
                  type="button"
                  onClick={() => setCurrentQIndex((prev) => prev - 1)}
                  className="btn btn-sm btn-outline-secondary px-3 py-2 fw-semibold"
                  style={{ borderRadius: '10px' }}
                >
                  Previous Question
                </button>
              )}

              <button
                type="button"
                onClick={handleSubmitAnswer}
                disabled={submittingAnswer || !answerText.trim()}
                className="btn btn-navy px-4 py-2 fw-bold d-inline-flex align-items-center gap-2 shadow-sm text-white"
                style={{ borderRadius: '10px' }}
              >
                {submittingAnswer ? (
                  <>
                    <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
                    <span>{isOllamaAiActive ? 'AI Evaluating & Drafting Follow-Up...' : 'Recording Answer...'}</span>
                  </>
                ) : (
                  <>
                    <span>Submit & Proceed</span>
                    <Send size={15} style={{ color: '#D4A017' }} />
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Collapsible Live Conversation Transcript */}
          {showTranscript && session.questions?.some((q) => q.answered) && (
            <div className="mt-4 pt-3 border-top" style={{ borderColor: 'var(--border-color)' }}>
              <h6 className="fw-bold small mb-3" style={{ color: 'var(--text-primary)' }}>Prior Questions & Evaluations</h6>
              <div className="d-flex flex-column gap-2">
                {session.questions.filter((q) => q.answered).map((q) => (
                  <div key={q.id} className="p-3 rounded-3 border small" style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}>
                    <div className="fw-bold mb-1" style={{ color: 'var(--text-primary)' }}>
                      Q{q.questionOrder} ({q.questionType}): {q.questionText}
                    </div>
                    <div className="text-secondary mb-1">
                      <strong>Your Answer:</strong> {q.studentAnswer}
                    </div>
                    {q.feedback && (
                      <div style={{ color: '#2E8B57' }}>
                        <strong>Feedback:</strong> {q.feedback}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Confirmation Modal to End Interview */}
      {showEndModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(20, 33, 61, 0.7)', zIndex: 1060 }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '16px', backgroundColor: 'var(--bg-card)' }}>
              <div className="modal-header border-bottom px-4 py-3" style={{ borderColor: 'var(--border-color)' }}>
                <h5 className="modal-title fw-bold" style={{ color: 'var(--text-primary)' }}>End Interview Session?</h5>
                <button type="button" className="btn-close" onClick={() => setShowEndModal(false)} />
              </div>
              <div className="modal-body px-4 py-3">
                <p className="text-secondary small mb-3">
                  Are you sure you want to conclude this interview? All recorded answers will be persisted in MySQL.
                </p>
                <div className="p-3 rounded-3 border" style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}>
                  <div className="small text-secondary">Questions Answered:</div>
                  <div className="fw-bold" style={{ color: 'var(--text-primary)' }}>
                    {session.answeredQuestions} question{session.answeredQuestions === 1 ? '' : 's'} answered in this session
                  </div>
                </div>
              </div>
              <div className="modal-footer border-top px-4 py-3" style={{ borderColor: 'var(--border-color)' }}>
                <button type="button" className="btn btn-outline-secondary px-3" style={{ borderRadius: '10px' }} onClick={() => setShowEndModal(false)}>
                  Cancel
                </button>
                <button type="button" className="btn btn-danger px-4 fw-bold" style={{ borderRadius: '10px' }} onClick={handleCompleteInterview}>
                  Yes, Complete Interview
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
