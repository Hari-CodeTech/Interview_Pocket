import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getSubjectBySlugApi, getTopicsBySubjectIdApi, recordTopicVisitApi } from '../services/subjectService';
import TopicNotesReader from '../components/topic/TopicNotesReader';
import TopicInterviewQuestions from '../components/topic/TopicInterviewQuestions';
import TopicQuizSystem from '../components/topic/TopicQuizSystem';
import {
  ArrowLeft,
  BookOpen,
  HelpCircle,
  Award,
  ArrowRight,
  Layers,
  Sparkles
} from 'lucide-react';
import { FaJava, FaHtml5, FaReact, FaDatabase, FaBrain } from 'react-icons/fa';
import { SiSpringboot } from 'react-icons/si';

export default function TopicDetailPage() {
  const { slug, topicSlug, section } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [subject, setSubject] = useState(null);
  const [topic, setTopic] = useState(null);
  const [allTopics, setAllTopics] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const loadTopicData = async () => {
      try {
        setLoading(true);
        // Load Subject Details
        const subData = await getSubjectBySlugApi(slug);
        if (!isMounted || !subData) return;
        setSubject(subData);

        // Load Topic Details from Subject
        const topics = await getTopicsBySubjectIdApi(subData.id);
        if (!isMounted) return;
        setAllTopics(topics || []);

        const currentTopic = topics.find((t) => t.slug === topicSlug || t.id?.toString() === topicSlug);
        if (!currentTopic) return;
        setTopic(currentTopic);
        if (user?.id && currentTopic.id) {
          recordTopicVisitApi(user.id, currentTopic.id);
        }
      } catch (err) {
        console.error('Failed to load topic details:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadTopicData();
    return () => { isMounted = false; };
  }, [slug, topicSlug, user?.id]);

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border" style={{ color: '#14213D' }} role="status">
          <span className="visually-hidden">Loading topic...</span>
        </div>
      </div>
    );
  }

  if (!topic) {
    return (
      <div className="container py-5 text-center">
        <div className="p-5 mx-auto border shadow-sm" style={{ maxWidth: '540px', backgroundColor: 'var(--bg-card)', borderRadius: '12px', borderColor: 'var(--border-color)' }}>
          <h3 className="fw-bold mb-2" style={{ color: 'var(--text-primary)' }}>Topic Not Found</h3>
          <p className="text-secondary small mb-4">The requested topic could not be found for this subject.</p>
          <Link to={`/subjects/${slug}`} className="btn-navy px-4 py-2">
            Back to {subject?.name || 'Subject'}
          </Link>
        </div>
      </div>
    );
  }

  const subjectName = subject?.name || 'Core Java';
  const backSubjectUrl = `/subjects/${slug}`;
  const topicBaseUrl = `/subjects/${slug}/topics/${topicSlug}`;

  // If a dedicated section is selected (notes, questions, or quiz)
  if (section === 'notes') {
    return <TopicNotesReader topic={topic} subject={subject} allTopics={allTopics} />;
  }

  if (section === 'questions') {
    return <TopicInterviewQuestions topic={topic} subject={subject} allTopics={allTopics} />;
  }

  if (section === 'quiz') {
    return <TopicQuizSystem topic={topic} subject={subject} allTopics={allTopics} />;
  }

  // --- DEDICATED TOPIC LANDING PAGE ---
  return (
    <div className="container py-4 py-lg-5" style={{ maxWidth: '1140px' }}>
      {/* Top Navigation & Back Button */}
      <div className="mb-3">
        <Link
          to={backSubjectUrl}
          className="btn-outline-navy py-1.5 px-3"
          style={{ fontSize: '0.85rem' }}
        >
          <ArrowLeft size={15} />
          <span>Back to {subjectName}</span>
        </Link>
      </div>

      {/* Top Header Card (Executive Deep Navy + Royal Gold) */}
      <div
        className="p-4 p-md-5 border shadow-sm mb-5 position-relative overflow-hidden text-white"
        style={{
          backgroundColor: '#14213D',
          borderColor: 'rgba(212, 160, 23, 0.35)',
          borderRadius: '12px'
        }}
      >
        {/* Subject Name Badge */}
        <div className="badge-gold mb-3">
          {slug === 'frontend' || subject?.slug === 'frontend'
            ? <FaHtml5 size={13} />
            : slug === 'react' || subject?.slug === 'react'
              ? <FaReact size={13} />
              : slug === 'advanced-java' || subject?.slug === 'advanced-java'
                ? <SiSpringboot size={13} />
                : slug === 'mysql' || subject?.slug === 'mysql'
                  ? <FaDatabase size={13} />
                  : <FaJava size={13} />}
          <span>{subjectName}</span>
        </div>

        {/* Topic Title */}
        <h1
          className="fw-extrabold mb-2 tracking-tight text-white"
          style={{
            fontSize: 'clamp(1.75rem, 4vw, 2.5rem)',
            letterSpacing: '-0.02em'
          }}
        >
          {topic.title}
        </h1>

        {/* Short Topic Description */}
        <p
          className="lead fs-6 mb-0"
          style={{
            color: '#94A3B8',
            maxWidth: '750px',
            lineHeight: 1.6
          }}
        >
          {topic.summary || 'Master fundamental concepts, theoretical insights, and interview readiness for this core topic.'}
        </p>
      </div>

      {/* Three Large Interactive Cards */}
      <div className="row g-4">
        {/* Card 1: NOTES */}
        <div className="col-12 col-md-4">
          <div
            className="p-4 p-lg-5 border shadow-sm h-100 d-flex flex-column justify-content-between transition-all"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-color)',
              borderRadius: '12px',
              minHeight: '360px'
            }}
          >
            <div>
              {/* Card Icon */}
              <div
                className="d-inline-flex align-items-center justify-content-center p-3 mb-4 shadow-sm"
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '12px',
                  backgroundColor: '#14213D',
                  color: '#D4A017',
                  border: '1px solid rgba(212, 160, 23, 0.35)'
                }}
              >
                <BookOpen size={26} />
              </div>

              {/* Title */}
              <h4
                className="fw-bold mb-2 tracking-tight"
                style={{
                  color: 'var(--text-primary)',
                  letterSpacing: '0.02em'
                }}
              >
                Comprehensive Notes
              </h4>

              {/* Description */}
              <p
                className="text-secondary mb-4 small"
                style={{
                  lineHeight: 1.65,
                  fontSize: '0.9rem'
                }}
              >
                Master the topic through official definitions, execution flow, syntax, internal architecture, and code samples.
              </p>
            </div>

            {/* Button */}
            <div>
              <Link
                to={`${topicBaseUrl}/notes`}
                className="btn-navy w-100 py-2.5 text-center"
                style={{ fontSize: '0.92rem' }}
              >
                <span>Explore Notes</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>

        {/* Card 2: INTERVIEW QUESTIONS */}
        <div className="col-12 col-md-4">
          <div
            className="p-4 p-lg-5 border shadow-sm h-100 d-flex flex-column justify-content-between transition-all"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-color)',
              borderRadius: '12px',
              minHeight: '360px'
            }}
          >
            <div>
              {/* Card Icon */}
              <div
                className="d-inline-flex align-items-center justify-content-center p-3 mb-4 shadow-sm"
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '12px',
                  backgroundColor: '#1D3557',
                  color: '#D4A017',
                  border: '1px solid rgba(212, 160, 23, 0.35)'
                }}
              >
                <HelpCircle size={26} />
              </div>

              {/* Title */}
              <h4
                className="fw-bold mb-2 tracking-tight"
                style={{
                  color: 'var(--text-primary)',
                  letterSpacing: '0.02em'
                }}
              >
                Curated Interview Q&As
              </h4>

              {/* Description */}
              <p
                className="text-secondary mb-4 small"
                style={{
                  lineHeight: 1.65,
                  fontSize: '0.9rem'
                }}
              >
                Prepare with structured beginner, intermediate, advanced, and tricky questions with senior-level answers.
              </p>
            </div>

            {/* Button */}
            <div>
              <Link
                to={`${topicBaseUrl}/questions`}
                className="btn-royal w-100 py-2.5 text-center"
                style={{ fontSize: '0.92rem' }}
              >
                <span>Practice Questions</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>

        {/* Card 3: QUIZ */}
        <div className="col-12 col-md-4">
          <div
            className="p-4 p-lg-5 border shadow-sm h-100 d-flex flex-column justify-content-between transition-all"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-color)',
              borderRadius: '12px',
              minHeight: '360px'
            }}
          >
            <div>
              {/* Card Icon */}
              <div
                className="d-inline-flex align-items-center justify-content-center p-3 mb-4 shadow-sm"
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '12px',
                  backgroundColor: '#14213D',
                  color: '#D4A017',
                  border: '1.5px solid rgba(212, 160, 23, 0.5)'
                }}
              >
                <Award size={26} />
              </div>

              {/* Title */}
              <div className="d-flex align-items-center justify-content-between mb-2">
                <h4
                  className="fw-bold mb-0 tracking-tight"
                  style={{
                    color: 'var(--text-primary)',
                    letterSpacing: '0.02em'
                  }}
                >
                  Interactive Quiz
                </h4>
                <span className="badge-gold" style={{ fontSize: '0.7rem', padding: '3px 8px' }}>
                  <Sparkles size={11} /> AI Ready
                </span>
              </div>

              {/* Description */}
              <p
                className="text-secondary mb-4 small"
                style={{
                  lineHeight: 1.65,
                  fontSize: '0.9rem'
                }}
              >
                Test your conceptual depth with Google Gemini AI or 10–15 verified database questions with instant explanations.
              </p>
            </div>

            {/* Button */}
            <div>
              <Link
                to={`${topicBaseUrl}/quiz`}
                className="btn-gold w-100 py-2.5 text-center"
                style={{ fontSize: '0.92rem' }}
              >
                <span>Start Quiz Challenge</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
