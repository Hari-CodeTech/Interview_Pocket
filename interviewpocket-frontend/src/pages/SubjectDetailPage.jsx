import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getSubjectBySlugApi, getModulesBySubjectIdApi, getTopicsBySubjectIdApi } from '../services/subjectService';
import {
  ArrowLeft,
  BookOpen,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Layers,
  Sparkles,
  Search,
  Terminal
} from 'lucide-react';
import { FaJava, FaHtml5, FaReact, FaDatabase, FaBrain } from 'react-icons/fa';
import { SiSpringboot } from 'react-icons/si';

export default function SubjectDetailPage() {
  const { slug } = useParams();
  const [subject, setSubject] = useState(null);
  const [modules, setModules] = useState([]);
  const [topics, setTopics] = useState([]);
  const [expandedModules, setExpandedModules] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const getSubjectMeta = (sSlug) => {
    switch (sSlug) {
      case 'core-java':
        return { icon: <FaJava size={32} />, color: '#14213D', badgeColor: '#D4A017' };
      case 'frontend':
        return { icon: <FaHtml5 size={32} />, color: '#14213D', badgeColor: '#D4A017' };
      case 'react':
        return { icon: <FaReact size={32} color="#61DAFB" />, color: '#14213D', badgeColor: '#D4A017' };
      case 'advanced-java':
        return { icon: <SiSpringboot size={32} color="#6DB33F" />, color: '#14213D', badgeColor: '#D4A017' };
      case 'mysql':
        return { icon: <FaDatabase size={32} color="#38BDF8" />, color: '#14213D', badgeColor: '#D4A017' };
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
          const [modsData, topicsData] = await Promise.all([
            getModulesBySubjectIdApi(subData.id).catch(() => []),
            getTopicsBySubjectIdApi(subData.id).catch(() => [])
          ]);
          if (isMounted) {
            setModules(Array.isArray(modsData) ? modsData : []);
            setTopics(Array.isArray(topicsData) ? topicsData : []);
            const initialExpanded = {};
            (modsData || []).forEach((m, i) => {
              initialExpanded[m.id] = i === 0 || (modsData || []).length <= 5;
            });
            setExpandedModules(initialExpanded);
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

  const toggleModule = (modId) => {
    setExpandedModules((prev) => ({ ...prev, [modId]: !prev[modId] }));
  };

  const getDiffBadge = (level) => {
    const l = (level || 'Beginner').toUpperCase();
    if (l === 'ADVANCED') return { bg: 'rgba(220, 83, 83, 0.14)', color: '#DC5353' };
    if (l === 'INTERMEDIATE') return { bg: 'rgba(212, 160, 23, 0.16)', color: '#B4820C' };
    return { bg: 'rgba(46, 139, 87, 0.14)', color: '#2E8B57' };
  };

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
              <Sparkles size={12} /> {modules.length > 0 ? `${modules.length} Modules • ` : ''}{topics.length} Technical Topics
            </div>
            <h1 className="fw-bold mb-2 tracking-tight text-white">
              {subject.name}
            </h1>
            <p className="mb-0" style={{ color: '#94A3B8', lineHeight: 1.6, maxWidth: '720px', fontSize: '0.94rem' }}>
              {subject.description}
            </p>
            {subject.slug === 'mysql' && (
              <div className="mt-3">
                <Link
                  to="/subjects/mysql/query-box"
                  className="btn-gold px-3.5 py-2 d-inline-flex align-items-center gap-2 shadow-sm text-decoration-none"
                  style={{ fontSize: '0.88rem' }}
                >
                  <Terminal size={16} />
                  <span>Open MySQL Query Box (Live SQL Compiler)</span>
                  <ChevronRight size={15} />
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Dedicated MySQL Query Box Feature Card */}
      {subject.slug === 'mysql' && (
        <div
          className="p-4 border shadow-sm mb-4"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'rgba(212, 160, 23, 0.45)',
            borderRadius: '12px'
          }}
        >
          <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
            <div className="d-flex align-items-start gap-3">
              <div
                className="d-flex align-items-center justify-content-center flex-shrink-0"
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '10px',
                  backgroundColor: '#14213D',
                  color: '#D4A017'
                }}
              >
                <Terminal size={22} />
              </div>
              <div>
                <div className="d-inline-flex align-items-center gap-1.5 small fw-bold text-uppercase mb-1" style={{ color: '#B4820C', letterSpacing: '0.04em' }}>
                  <Sparkles size={13} /> Interactive SQL Interview Compiler • 16 Top Queries
                </div>
                <h5 className="fw-bold mb-1" style={{ color: 'var(--text-primary)' }}>
                  MySQL Query Box — Practice & Verify Real SQL Queries
                </h5>
                <p className="small text-secondary mb-0">
                  Write queries in an online MySQL 8 compiler against live practice tables (<code>employees</code>, <code>departments</code>, <code>customers</code>, <code>orders</code>, <code>login_logs</code>) and check your answer instantaneously for Nth salary, joins, NULL traps, streaks, and window functions.
                </p>
              </div>
            </div>

            <Link
              to="/subjects/mysql/query-box"
              className="btn-navy px-4 py-2.5 flex-shrink-0 d-inline-flex align-items-center gap-2 text-decoration-none"
              style={{ fontSize: '0.88rem' }}
            >
              <Terminal size={15} color="#D4A017" />
              <span>Launch Query Box</span>
              <ChevronRight size={15} />
            </Link>
          </div>
        </div>
      )}

      {/* Topic List / Module View */}
      <div className="mb-4">
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-3">
          <h4 className="fw-bold mb-0 tracking-tight" style={{ color: 'var(--text-primary)' }}>
            {modules.length > 0 ? 'Curriculum Modules & Study Guides' : 'Curriculum Study Guides'}
          </h4>
          {topics.length > 0 && (
            <div className="input-group" style={{ maxWidth: '300px' }}>
              <span className="input-group-text border-end-0" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
                <Search size={15} className="text-secondary" />
              </span>
              <input
                type="text"
                className="form-control form-control-sm border-start-0"
                placeholder="Filter topics..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
              />
            </div>
          )}
        </div>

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
              The curriculum, comprehensive notes, and interview Q&As for {subject.name} are currently being authored. In the meantime, explore Core Java, Frontend, or React modules!
            </p>
            <Link to="/subjects/core-java" className="btn-navy px-4 py-2">
              Explore Core Java (18 Modules)
            </Link>
          </div>
        ) : modules.length > 0 ? (
          <div className="d-flex flex-column gap-4">
            {modules.map((mod) => {
              const modTopics = (mod.topics && mod.topics.length > 0
                ? mod.topics
                : topics.filter((t) => t.module?.id === mod.id)
              ).filter((t) =>
                !searchQuery.trim() ||
                t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (t.summary || '').toLowerCase().includes(searchQuery.toLowerCase())
              );

              if (searchQuery.trim() && modTopics.length === 0) return null;
              const isOpen = searchQuery.trim() ? true : Boolean(expandedModules[mod.id]);

              return (
                <div
                  key={mod.id}
                  className="border shadow-sm overflow-hidden"
                  style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)', borderRadius: '14px' }}
                >
                  <button
                    type="button"
                    onClick={() => toggleModule(mod.id)}
                    className="w-100 p-3 p-md-4 text-start border-0 d-flex align-items-center justify-content-between gap-3"
                    style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
                  >
                    <div>
                      <div className="fw-bold fs-6 mb-1" style={{ color: 'var(--text-primary)' }}>{mod.title}</div>
                      {mod.description && (
                        <div className="small text-secondary" style={{ fontSize: '0.82rem' }}>{mod.description}</div>
                      )}
                    </div>
                    <div className="d-flex align-items-center gap-2 flex-shrink-0">
                      <span className="badge rounded-pill px-2.5 py-1 small" style={{ backgroundColor: '#14213D', color: '#D4A017' }}>
                        {modTopics.length} Topic{modTopics.length === 1 ? '' : 's'}
                      </span>
                      {isOpen ? <ChevronUp size={18} className="text-secondary" /> : <ChevronDown size={18} className="text-secondary" />}
                    </div>
                  </button>

                  {isOpen && (
                    <div className="p-3 p-md-4 d-flex flex-column gap-2.5 border-top" style={{ borderColor: 'var(--border-color)' }}>
                      {modTopics.map((topic, idx) => {
                        const diffStyle = getDiffBadge(topic.difficultyLevel);
                        return (
                          <div
                            key={topic.id}
                            className="p-3 border d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3"
                            style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', borderRadius: '12px' }}
                          >
                            <div className="d-flex align-items-center gap-3">
                              <div
                                className="d-flex align-items-center justify-content-center fw-bold flex-shrink-0"
                                style={{
                                  width: '34px',
                                  height: '34px',
                                  borderRadius: '10px',
                                  backgroundColor: '#14213D',
                                  border: '1px solid rgba(212, 160, 23, 0.35)',
                                  color: '#D4A017',
                                  fontSize: '0.82rem'
                                }}
                              >
                                {topic.displayOrder || idx + 1}
                              </div>
                              <div>
                                <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
                                  <h6 className="fw-bold mb-0" style={{ color: 'var(--text-primary)', fontSize: '0.96rem' }}>
                                    {topic.title}
                                  </h6>
                                  <span className="badge rounded-pill px-2 py-0.5" style={{ backgroundColor: diffStyle.bg, color: diffStyle.color, fontSize: '0.7rem' }}>
                                    {topic.difficultyLevel || 'Beginner'}
                                  </span>
                                </div>
                                {topic.summary && (
                                  <div className="small text-secondary" style={{ fontSize: '0.8rem' }}>{topic.summary}</div>
                                )}
                              </div>
                            </div>

                            <div className="d-flex align-items-center gap-2 flex-shrink-0">
                              <Link
                                to={`/subjects/${subject.slug}/topics/${topic.slug}`}
                                className="btn-navy py-1.5 px-3"
                                style={{ fontSize: '0.83rem' }}
                              >
                                <BookOpen size={14} />
                                <span>Notes, Q&A & Quiz</span>
                                <ChevronRight size={14} />
                              </Link>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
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
