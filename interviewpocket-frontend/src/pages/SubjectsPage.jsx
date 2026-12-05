import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getSubjectsApi } from '../services/subjectService';
import {
  BookOpen,
  Search,
  ArrowRight,
  Layers,
  Sparkles,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { FaJava, FaHtml5, FaReact } from 'react-icons/fa';
import { SiSpringboot, SiMysql, SiLeetcode, SiJavascript } from 'react-icons/si';

export default function SubjectsPage() {
  const [subjects, setSubjects] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const getSubjectMeta = (slug) => {
    switch (slug) {
      case 'core-java':
        return {
          icon: <FaJava size={28} color="#E76F00" />,
          color: '#14213D',
          badgeText: 'Active Curriculum',
          topicsText: '130 Topics • 18 Modules',
          category: 'Backend',
          isReady: true,
          buttonText: 'Explore 18 Modules'
        };
      case 'frontend':
        return {
          icon: (
            <div className="d-flex align-items-center gap-1">
              <FaHtml5 size={24} color="#E34F26" />
              <SiJavascript size={20} color="#F7DF1E" />
            </div>
          ),
          color: '#14213D',
          badgeText: 'Active Curriculum',
          topicsText: '22 Topics • 4 Modules',
          category: 'Web',
          isReady: true,
          buttonText: 'Explore 22 Topics'
        };
      case 'react':
        return {
          icon: <FaReact size={28} color="#61DAFB" />,
          color: '#14213D',
          badgeText: 'Active Curriculum',
          topicsText: '20 Topics • 5 Modules',
          category: 'Web',
          isReady: true,
          buttonText: 'Explore 5 Modules'
        };
      case 'advanced-java':
        return {
          icon: <SiSpringboot size={28} color="#6DB33F" />,
          color: '#14213D',
          badgeText: 'Active Curriculum',
          topicsText: '36 Topics • 11 Modules',
          category: 'Backend',
          isReady: true,
          buttonText: 'Explore 11 Modules'
        };
      case 'mysql':
        return {
          icon: <SiMysql size={32} color="#00758F" />,
          color: '#14213D',
          badgeText: 'Active Curriculum',
          topicsText: '24 Topics • 7 Modules',
          category: 'Database',
          isReady: true,
          buttonText: 'Explore 7 Modules'
        };
      case 'problem-solving':
        return {
          icon: <SiLeetcode size={28} color="#FFA116" />,
          color: '#14213D',
          badgeText: 'Active Curriculum',
          topicsText: '24 Problems • 12 Categories',
          category: 'Algorithms',
          isReady: true,
          buttonText: 'Open Coding Studio'
        };
      default:
        return {
          icon: <Layers size={28} />,
          color: '#14213D',
          badgeText: 'Coming Soon',
          topicsText: 'In Development',
          category: 'General',
          isReady: false,
          buttonText: 'Coming Soon'
        };
    }
  };

  useEffect(() => {
    let isMounted = true;
    const loadSubjects = async () => {
      try {
        const data = await getSubjectsApi();
        if (isMounted) {
          setSubjects(data);
          setLoading(false);
        }
      } catch (err) {
        console.error('Failed to load subjects:', err);
        if (isMounted) setLoading(false);
      }
    };
    loadSubjects();
    return () => { isMounted = false; };
  }, []);

  const filteredSubjects = subjects.filter((s) =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="container py-4 py-lg-5" style={{ maxWidth: '1100px' }}>
      {/* Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4 pb-2 border-bottom" style={{ borderColor: 'var(--border-color)' }}>
        <div>
          <div className="badge-gold mb-2">
            <Sparkles size={12} /> Technical Knowledge Bank
          </div>
          <h1 className="fw-bold mb-1 tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Subject Curriculums
          </h1>
          <p className="text-secondary small mb-0">
            Choose a subject to revise core concepts, comprehensive notes, and curated interview questions.
          </p>
        </div>

        <div className="input-group" style={{ maxWidth: '320px' }}>
          <span className="input-group-text bg-transparent border-end-0 text-muted" style={{ borderColor: 'var(--border-color)' }}>
            <Search size={15} />
          </span>
          <input
            type="text"
            className="form-control border-start-0"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-color)',
              color: 'var(--text-primary)',
              borderRadius: '0 12px 12px 0',
              fontSize: '0.88rem'
            }}
            placeholder="Search subjects..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border" style={{ color: '#14213D' }} role="status">
            <span className="visually-hidden">Loading subjects...</span>
          </div>
        </div>
      ) : (
        <div className="row g-4">
          {filteredSubjects.map((sub) => {
            const meta = getSubjectMeta(sub.slug);
            return (
              <div key={sub.id} className="col-md-6 col-lg-4">
                <div
                  className="p-4 border shadow-sm h-100 d-flex flex-column justify-content-between transition-all"
                  style={{
                    backgroundColor: 'var(--bg-card)',
                    borderColor: 'var(--border-color)',
                    borderRadius: '12px'
                  }}
                >
                  <div>
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <div
                        className="d-flex align-items-center justify-content-center shadow-sm"
                        style={{
                          width: '50px',
                          height: '50px',
                          borderRadius: '12px',
                          backgroundColor: '#14213D',
                          color: '#D4A017',
                          border: '1px solid rgba(212, 160, 23, 0.35)'
                        }}
                      >
                        {meta.icon}
                      </div>
                      <span className={meta.isReady ? 'badge-gold' : 'badge-navy'}>
                        {meta.badgeText}
                      </span>
                    </div>

                    <h4 className="fw-bold mb-1.5" style={{ color: 'var(--text-primary)' }}>
                      {sub.name}
                    </h4>
                    <div className="small fw-semibold mb-2" style={{ color: 'var(--text-secondary)', fontSize: '0.78rem' }}>
                      {meta.topicsText}
                    </div>
                    <p className="text-secondary small mb-3" style={{ lineHeight: 1.6, minHeight: '48px' }}>
                      {sub.description}
                    </p>
                  </div>

                  {meta.isReady ? (
                    <Link
                      to={`/subjects/${sub.slug}`}
                      className="btn-navy w-100 py-2.5 mt-2 text-center"
                      style={{ fontSize: '0.9rem' }}
                    >
                      <span>{meta.buttonText}</span>
                      <ArrowRight size={15} />
                    </Link>
                  ) : (
                    <button
                      disabled
                      className="btn btn-sm w-100 py-2.5 btn-outline-secondary d-flex align-items-center justify-content-center gap-2 mt-2 opacity-50"
                      style={{ cursor: 'not-allowed', borderRadius: '12px' }}
                    >
                      <span>Coming Soon</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
