import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getSubjectBySlugApi, getTopicsBySubjectIdApi } from '../services/subjectService';
import {
  ArrowLeft,
  BookOpen,
  ChevronRight,
  Layers,
  Sparkles,
  Award
} from 'lucide-react';
import { FaJava, FaHtml5, FaReact, FaDatabase, FaBrain } from 'react-icons/fa';
import { SiSpringboot } from 'react-icons/si';

export default function SubjectDetailPage() {
  const { slug } = useParams();
  const [subject, setSubject] = useState(null);
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);

  const getSubjectMeta = (sSlug) => {
    switch (sSlug) {
      case 'core-java':
        return { icon: <FaJava size={32} />, color: '#14213D', badgeColor: '#D4A017' };
      case 'frontend':
        return { icon: <FaHtml5 size={32} />, color: '#14213D', badgeColor: '#D4A017' };
      case 'react':
        return { icon: <FaReact size={32} />, color: '#1D3557', badgeColor: '#64748B' };
      case 'advanced-java':
        return { icon: <SiSpringboot size={32} />, color: '#1D3557', badgeColor: '#64748B' };
      case 'mysql':
        return { icon: <FaDatabase size={32} />, color: '#1D3557', badgeColor: '#64748B' };
      case 'problem-solving':
        return { icon: <FaBrain size={32} />, color: '#1D3557', badgeColor: '#64748B' };
      default:
        return { icon: <Layers size={32} />, color: '#14213D', badgeColor: '#64748B' };
    }
  };

  useEffect(() => {
    let isMounted = true;
    const loadDetails = async () => {
      try {
        setLoading(true);
        const subData = await getSubjectBySlugApi(slug);
        if (isMounted && subData) {
          setSubject(subData);
          const topicsData = await getTopicsBySubjectIdApi(subData.id);
          if (isMounted) {
            setTopics(topicsData);
          }
        }
      } catch (err) {
        console.error('Failed to load subject details:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadDetails();
    return () => { isMounted = false; };
  }, [slug]);

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border" style={{ color: '#14213D' }} role="status">
          <span className="visually-hidden">Loading topic details...</span>
        </div>
      </div>
    );
  }

  if (!subject) {
    return (
      <div className="container py-5 text-center">
        <div className="p-5 mx-auto border shadow-sm" style={{ maxWidth: '540px', backgroundColor: 'var(--bg-card)', borderRadius: '12px', borderColor: 'var(--border-color)' }}>
          <h3 className="fw-bold mb-2" style={{ color: 'var(--text-primary)' }}>Subject Not Found</h3>
          <p className="text-secondary small mb-4">The requested subject could not be located in the database.</p>
          <Link to="/subjects" className="btn-navy px-4 py-2">
            Back to Subjects
          </Link>
        </div>
      </div>
    );
  }

  const meta = getSubjectMeta(subject.slug);

  return (
    <div className="container py-4 py-lg-5" style={{ maxWidth: '960px' }}>
      {/* Back link */}
      <Link to="/subjects" className="text-decoration-none small fw-semibold d-inline-flex align-items-center gap-1.5 mb-3 text-secondary">
        <ArrowLeft size={15} /> Back to Subjects
      </Link>

      {/* Subject Header Banner (Deep Navy + Royal Gold) */}
      <div
        className="p-4 p-md-5 border shadow-sm mb-4 text-white"
        style={{
          backgroundColor: '#14213D',
          borderColor: 'rgba(212, 160, 23, 0.35)',
          borderRadius: '12px'
        }}
      >
        <div className="d-flex align-items-start gap-3">
          <div
            className="d-flex align-items-center justify-content-center flex-shrink-0 shadow-sm"
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '12px',
              backgroundColor: 'rgba(212, 160, 23, 0.15)',
              border: '1px solid rgba(212, 160, 23, 0.4)',
              color: '#D4A017'
            }}
          >
            {meta.icon}
          </div>
          <div>
            <div className="badge-gold mb-2">
              <Sparkles size={12} /> {topics.length} Technical Topics
            </div>
            <h1 className="fw-bold mb-2 tracking-tight text-white">
              {subject.name}
            </h1>
            <p className="mb-0" style={{ color: '#94A3B8', lineHeight: 1.6, maxWidth: '720px', fontSize: '0.94rem' }}>
              {subject.description}
            </p>
          </div>
        </div>
      </div>

      {/* Topic List */}
      <div className="mb-4">
        <h4 className="fw-bold mb-3 tracking-tight" style={{ color: 'var(--text-primary)' }}>
          Curriculum Study Guides
        </h4>
        {topics.length === 0 ? (
          <div
            className="p-4 p-md-5 border text-center shadow-sm"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-color)',
              borderRadius: '12px'
            }}
          >
            <div className="fs-1 mb-2">📚</div>
            <h5 className="fw-bold mb-2" style={{ color: 'var(--text-primary)' }}>Curriculum Authoring in Progress</h5>
            <p className="text-secondary small mb-4 mx-auto" style={{ maxWidth: '500px' }}>
              The curriculum, comprehensive notes, and interview Q&As for {subject.name} are currently being authored. In the meantime, explore our complete 18-module Core Java curriculum!
            </p>
            <Link to="/subjects/core-java" className="btn-navy px-4 py-2">
              Explore Core Java (18 Modules)
            </Link>
          </div>
        ) : (
          <div className="d-flex flex-column gap-3">
            {topics.map((topic, idx) => (
              <div
                key={topic.id}
                className="p-3 p-md-4 border shadow-sm d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 transition-all"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderColor: 'var(--border-color)',
                  borderRadius: '12px'
                }}
              >
                <div className="d-flex align-items-center gap-3">
                  <div
                    className="d-flex align-items-center justify-content-center text-white fw-bold flex-shrink-0"
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '10px',
                      backgroundColor: '#14213D',
                      border: '1px solid rgba(212, 160, 23, 0.35)',
                      color: '#D4A017',
                      fontSize: '0.85rem'
                    }}
                  >
                    {idx + 1}
                  </div>
                  <div>
                    <h6 className="fw-bold mb-1" style={{ color: 'var(--text-primary)', fontSize: '1rem' }}>
                      {topic.title}
                    </h6>
                    <div className="d-flex align-items-center gap-2 text-muted small" style={{ fontSize: '0.78rem' }}>
                      {topic.module?.title && <span>{topic.module.title} •</span>}
                      <span>Slug: <code>{topic.slug}</code></span>
                    </div>
                  </div>
                </div>

                <div className="d-flex align-items-center gap-2">
                  <Link
                    to={`/subjects/${subject.slug}/topics/${topic.slug}`}
                    className="btn-navy py-1.5 px-3"
                    style={{ fontSize: '0.85rem' }}
                  >
                    <BookOpen size={14} />
                    <span>Notes & Q&A</span>
                    <ChevronRight size={14} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
