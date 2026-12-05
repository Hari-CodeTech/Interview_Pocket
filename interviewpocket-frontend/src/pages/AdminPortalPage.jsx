import React, { useState, useEffect } from 'react';
import {
  Shield,
  LayoutGrid,
  Layers,
  BookOpen,
  HelpCircle,
  Award,
  Terminal,
  Users,
  Code2,
  RefreshCw,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';
import { getAdminOverviewApi } from '../services/adminService';
import { useAuth } from '../context/AuthContext';
import AdminCurriculumTab from '../components/admin/AdminCurriculumTab';
import AdminNotesTab from '../components/admin/AdminNotesTab';
import AdminQuestionsTab from '../components/admin/AdminQuestionsTab';
import AdminMcqsTab from '../components/admin/AdminMcqsTab';
import AdminQueryBoxTab from '../components/admin/AdminQueryBoxTab';
import AdminUsersTab from '../components/admin/AdminUsersTab';
import AdminProblemSolvingTab from '../components/admin/AdminProblemSolvingTab';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'curriculum', label: 'Subjects, Modules & Topics', icon: Layers },
  { id: 'notes', label: 'Study Notes & RAG', icon: BookOpen },
  { id: 'questions', label: 'Interview Q&As', icon: HelpCircle },
  { id: 'mcqs', label: 'Quiz MCQs', icon: Award },
  { id: 'querybox', label: 'MySQL Query Box', icon: Terminal },
  { id: 'problemsolving', label: 'Problem Solving', icon: Code2 },
  { id: 'users', label: 'Users & Roles', icon: Users }
];

export default function AdminPortalPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [overview, setOverview] = useState(null);
  const [loadingOverview, setLoadingOverview] = useState(true);
  const [notice, setNotice] = useState(null); // { type: 'success' | 'danger', message: string }
  const [jumpTarget, setJumpTarget] = useState({ subjectId: null, topicId: null });

  const notify = (type, message) => {
    setNotice({ type, message });
    if (type === 'success') {
      loadOverview();
    }
  };

  const loadOverview = async () => {
    try {
      setLoadingOverview(true);
      const data = await getAdminOverviewApi();
      setOverview(data);
    } catch (err) {
      setNotice({ type: 'danger', message: err.response?.data?.message || err.message });
    } finally {
      setLoadingOverview(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, []);

  const handleJumpToTopic = (tab, subjectId, topicId) => {
    setJumpTarget({ subjectId, topicId });
    setActiveTab(tab);
  };

  return (
    <div className="container-fluid px-3 px-lg-4 py-4" style={{ maxWidth: '1420px' }}>
      {/* Header */}
      <div
        className="p-4 mb-4 border rounded-3 text-white"
        style={{ backgroundColor: '#14213D', borderColor: 'rgba(212, 160, 23, 0.4)' }}
      >
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div className="d-flex align-items-center gap-3">
            <div
              className="d-flex align-items-center justify-content-center rounded-3"
              style={{
                width: '46px',
                height: '46px',
                backgroundColor: 'rgba(212, 160, 23, 0.16)',
                border: '1px solid rgba(212, 160, 23, 0.45)',
                color: '#D4A017'
              }}
            >
              <Shield size={22} />
            </div>
            <div>
              <div className="small fw-bold text-uppercase" style={{ color: '#D4A017', letterSpacing: '0.05em' }}>
                Administrator Control Portal
              </div>
              <h1 className="h4 fw-bold mb-0 text-white">
                Maintain Curriculum, Study Notes, Q&amp;As, Quizzes, Query Box &amp; Users
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={loadOverview}
            className="btn btn-sm btn-outline-light d-inline-flex align-items-center gap-1.5"
            style={{ borderRadius: '8px' }}
          >
            <RefreshCw size={14} /> Refresh Counts
          </button>
        </div>
      </div>

      {/* Status Notice */}
      {notice && (
        <div
          className={`alert alert-${notice.type} d-flex align-items-center justify-content-between py-2 px-3 mb-3`}
          role="alert"
        >
          <div className="d-flex align-items-center gap-2 small fw-semibold">
            {notice.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            <span>{notice.message}</span>
          </div>
          <button type="button" className="btn-close btn-sm" onClick={() => setNotice(null)} aria-label="Close" />
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="d-flex flex-wrap gap-2 mb-4">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className="btn btn-sm px-3 py-2 fw-semibold d-inline-flex align-items-center gap-2 border"
              style={{
                borderRadius: '10px',
                backgroundColor: isActive ? '#14213D' : 'var(--bg-card)',
                color: isActive ? '#D4A017' : 'var(--text-primary)',
                borderColor: isActive ? '#D4A017' : 'var(--border-color)'
              }}
            >
              <Icon size={15} />
              <span>{tab.label}</span>
              {tab.id === 'questions' && overview?.interviewQuestionsPending > 0 && (
                <span className="badge bg-warning text-dark">{overview.interviewQuestionsPending}</span>
              )}
              {tab.id === 'mcqs' && overview?.quizQuestionsPending > 0 && (
                <span className="badge bg-warning text-dark">{overview.quizQuestionsPending}</span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB CONTENT */}
      {activeTab === 'overview' && (
        <div className="row g-3">
          {loadingOverview && !overview ? (
            <div className="col-12 text-center py-5">
              <div className="spinner-border" style={{ color: '#14213D' }} role="status" />
            </div>
          ) : (
            overview &&
            [
              { label: 'Subjects (Active / Total)', val: `${overview.activeSubjects} / ${overview.subjects}`, tab: 'curriculum' },
              { label: 'Curriculum Modules', val: overview.modules, tab: 'curriculum' },
              { label: 'Technical Topics', val: overview.topics, tab: 'curriculum' },
              { label: 'Study Notes (Approved)', val: `${overview.approvedNotes} / ${overview.notes}`, tab: 'notes' },
              { label: 'Interview Q&As (Approved)', val: overview.interviewQuestionsApproved, sub: `${overview.interviewQuestionsPending} pending review`, tab: 'questions' },
              { label: 'Quiz MCQs (Approved)', val: overview.quizQuestionsApproved, sub: `${overview.quizQuestionsPending} pending review`, tab: 'mcqs' },
              { label: 'MySQL Query Box Challenges', val: overview.queryChallenges, tab: 'querybox' },
              { label: 'RAG Vector Chunks Indexed', val: overview.ragChunks, tab: 'notes' },
              { label: 'Registered Users', val: overview.users, tab: 'users' },
              { label: 'Mock Interview Sessions', val: overview.mockInterviews, tab: 'overview' }
            ].map((card) => (
              <div key={card.label} className="col-sm-6 col-md-4 col-lg-3">
                <div
                  onClick={() => card.tab !== 'overview' && setActiveTab(card.tab)}
                  className="p-3 border rounded-3 h-100"
                  style={{
                    backgroundColor: 'var(--bg-card)',
                    borderColor: 'var(--border-color)',
                    cursor: card.tab !== 'overview' ? 'pointer' : 'default'
                  }}
                >
                  <div className="small text-secondary fw-semibold mb-1">{card.label}</div>
                  <div className="h4 fw-bold mb-0" style={{ color: 'var(--text-primary)' }}>{card.val}</div>
                  {card.sub && <div className="small text-warning fw-semibold mt-1">{card.sub}</div>}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'curriculum' && (
        <AdminCurriculumTab onNotify={notify} onJumpToTopic={handleJumpToTopic} />
      )}
      {activeTab === 'notes' && (
        <AdminNotesTab
          initialSubjectId={jumpTarget.subjectId}
          initialTopicId={jumpTarget.topicId}
          onNotify={notify}
        />
      )}
      {activeTab === 'questions' && (
        <AdminQuestionsTab
          initialSubjectId={jumpTarget.subjectId}
          initialTopicId={jumpTarget.topicId}
          onNotify={notify}
        />
      )}
      {activeTab === 'mcqs' && (
        <AdminMcqsTab
          initialSubjectId={jumpTarget.subjectId}
          initialTopicId={jumpTarget.topicId}
          onNotify={notify}
        />
      )}
      {activeTab === 'querybox' && <AdminQueryBoxTab onNotify={notify} />}
      {activeTab === 'problemsolving' && <AdminProblemSolvingTab onNotify={notify} />}
      {activeTab === 'users' && <AdminUsersTab currentUserEmail={user?.email} onNotify={notify} />}
    </div>
  );
}
