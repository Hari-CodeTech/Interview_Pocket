import React, { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, CheckCircle2, XCircle, X } from 'lucide-react';
import {
  getAdminSubjectsApi,
  getAdminTopicsApi,
  getAdminQuestionsApi,
  createAdminQuestionApi,
  updateAdminQuestionApi,
  updateAdminQuestionStatusApi,
  deleteAdminQuestionApi
} from '../../services/adminService';

export default function AdminQuestionsTab({ initialSubjectId, initialTopicId, onNotify }) {
  const [subjects, setSubjects] = useState([]);
  const [topics, setTopics] = useState([]);
  const [subjectId, setSubjectId] = useState(initialSubjectId || '');
  const [topicId, setTopicId] = useState(initialTopicId || '');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [questions, setQuestions] = useState([]);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getAdminSubjectsApi().then(setSubjects).catch((e) => onNotify('danger', e.message));
  }, []);

  useEffect(() => {
    if (initialSubjectId !== undefined && initialSubjectId !== null) setSubjectId(initialSubjectId);
    if (initialTopicId !== undefined && initialTopicId !== null) setTopicId(initialTopicId);
  }, [initialSubjectId, initialTopicId]);

  useEffect(() => {
    if (!subjectId) {
      setTopics([]);
      return;
    }
    getAdminTopicsApi({ subjectId })
      .then((list) => {
        setTopics(list);
        if (topicId && !list.some((t) => String(t.id) === String(topicId))) {
          setTopicId('');
        }
      })
      .catch((e) => onNotify('danger', e.message));
  }, [subjectId]);

  const loadQuestions = async () => {
    try {
      const list = await getAdminQuestionsApi({
        subjectId: subjectId || undefined,
        topicId: topicId || undefined,
        status: statusFilter
      });
      setQuestions(list);
    } catch (err) {
      onNotify('danger', err.response?.data?.message || err.message);
    }
  };

  useEffect(() => {
    loadQuestions();
  }, [subjectId, topicId, statusFilter]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (form.id) {
        await updateAdminQuestionApi(form.id, form);
        onNotify('success', `Updated question #${form.id}.`);
      } else {
        await createAdminQuestionApi(form);
        onNotify('success', 'Created new interview question.');
      }
      setForm(null);
      await loadQuestions();
    } catch (err) {
      onNotify('danger', err.response?.data?.message || err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleStatus = async (q, nextStatus) => {
    const reason = nextStatus === 'REJECTED' ? window.prompt('Rejection reason (optional):', '') || '' : '';
    try {
      await updateAdminQuestionStatusApi(q.id, nextStatus, reason);
      onNotify('success', `Question #${q.id} marked ${nextStatus}.`);
      await loadQuestions();
    } catch (err) {
      onNotify('danger', err.response?.data?.message || err.message);
    }
  };

  const handleDelete = async (q) => {
    if (!window.confirm(`Delete interview question #${q.id}?`)) return;
    try {
      await deleteAdminQuestionApi(q.id);
      onNotify('success', `Deleted question #${q.id}.`);
      await loadQuestions();
    } catch (err) {
      onNotify('danger', err.response?.data?.message || err.message);
    }
  };

  return (
    <div className="p-4 border rounded-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
      <div className="row g-2 align-items-end mb-4">
        <div className="col-md-3">
          <label className="form-label small fw-bold">Subject</label>
          <select className="form-select form-select-sm" value={subjectId} onChange={(e) => setSubjectId(e.target.value ? Number(e.target.value) : '')}>
            <option value="">All Subjects</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>
        <div className="col-md-4">
          <label className="form-label small fw-bold">Topic</label>
          <select className="form-select form-select-sm" value={topicId} onChange={(e) => setTopicId(e.target.value ? Number(e.target.value) : '')} disabled={!subjectId}>
            <option value="">All Topics</option>
            {topics.map((t) => (
              <option key={t.id} value={t.id}>#{t.id} — {t.title}</option>
            ))}
          </select>
        </div>
        <div className="col-md-2">
          <label className="form-label small fw-bold">Approval Status</label>
          <select className="form-select form-select-sm" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="ALL">All Statuses</option>
            <option value="APPROVED">Approved</option>
            <option value="PENDING_REVIEW">Pending Review</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
        <div className="col-md-3 d-flex justify-content-md-end">
          <button
            type="button"
            className="btn btn-sm px-3 fw-bold d-inline-flex align-items-center gap-1.5"
            style={{ backgroundColor: '#14213D', color: '#D4A017', borderRadius: '8px' }}
            onClick={() =>
              setForm({
                subjectId: subjectId || '',
                topicId: topicId || (topics[0]?.id || ''),
                question: '',
                simpleAnswer: '',
                detailedExplanation: '',
                realWorldExample: '',
                memoryTrick: '',
                interviewAnswer: '',
                difficulty: 'INTERMEDIATE',
                displayOrder: questions.length + 1,
                isFrequentlyAsked: true,
                isImportant: true,
                approvalStatus: 'APPROVED'
              })
            }
          >
            <Plus size={14} /> Add Question
          </button>
        </div>
      </div>

      {form && (
        <form onSubmit={handleSave} className="p-4 border rounded-3 mb-4" style={{ backgroundColor: 'var(--bg-main)', borderColor: '#D4A017' }}>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h6 className="fw-bold mb-0">{form.id ? `Edit Question #${form.id}` : 'Add Interview Question'}</h6>
            <button type="button" className="btn btn-sm text-secondary" onClick={() => setForm(null)}><X size={16} /></button>
          </div>
          <div className="row g-3">
            <div className="col-md-5">
              <label className="form-label small fw-semibold">Topic *</label>
              <select
                className="form-select form-select-sm"
                required
                value={form.topicId}
                onChange={(e) => setForm({ ...form, topicId: Number(e.target.value) })}
              >
                <option value="">Select Topic...</option>
                {topics.map((t) => (
                  <option key={t.id} value={t.id}>#{t.id} — {t.title}</option>
                ))}
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold">Difficulty</label>
              <select className="form-select form-select-sm" value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })}>
                <option value="BEGINNER">BEGINNER</option>
                <option value="INTERMEDIATE">INTERMEDIATE</option>
                <option value="ADVANCED">ADVANCED</option>
                <option value="TRICKY">TRICKY</option>
              </select>
            </div>
            <div className="col-md-2">
              <label className="form-label small fw-semibold">Order</label>
              <input type="number" className="form-control form-control-sm" value={form.displayOrder ?? 1} onChange={(e) => setForm({ ...form, displayOrder: Number(e.target.value) })} />
            </div>
            <div className="col-md-2">
              <label className="form-label small fw-semibold">Status</label>
              <select className="form-select form-select-sm" value={form.approvalStatus || 'APPROVED'} onChange={(e) => setForm({ ...form, approvalStatus: e.target.value })}>
                <option value="APPROVED">APPROVED</option>
                <option value="PENDING_REVIEW">PENDING_REVIEW</option>
                <option value="REJECTED">REJECTED</option>
              </select>
            </div>
            <div className="col-12">
              <label className="form-label small fw-semibold">Question *</label>
              <textarea className="form-control form-control-sm" rows={2} required value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Simple Answer *</label>
              <textarea className="form-control form-control-sm" rows={3} required value={form.simpleAnswer} onChange={(e) => setForm({ ...form, simpleAnswer: e.target.value })} />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Interview-Ready Spoken Answer</label>
              <textarea className="form-control form-control-sm" rows={3} value={form.interviewAnswer || ''} onChange={(e) => setForm({ ...form, interviewAnswer: e.target.value })} />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Detailed Explanation</label>
              <textarea className="form-control form-control-sm" rows={2} value={form.detailedExplanation || ''} onChange={(e) => setForm({ ...form, detailedExplanation: e.target.value })} />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Real World Example</label>
              <textarea className="form-control form-control-sm" rows={2} value={form.realWorldExample || ''} onChange={(e) => setForm({ ...form, realWorldExample: e.target.value })} />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Memory Trick</label>
              <input className="form-control form-control-sm" value={form.memoryTrick || ''} onChange={(e) => setForm({ ...form, memoryTrick: e.target.value })} />
            </div>
            <div className="col-md-6 d-flex align-items-end gap-4">
              <div className="form-check">
                <input id="qFreqChk" type="checkbox" className="form-check-input" checked={Boolean(form.isFrequentlyAsked)} onChange={(e) => setForm({ ...form, isFrequentlyAsked: e.target.checked })} />
                <label htmlFor="qFreqChk" className="form-check-label small fw-semibold">Frequently Asked</label>
              </div>
              <div className="form-check">
                <input id="qImpChk" type="checkbox" className="form-check-input" checked={Boolean(form.isImportant)} onChange={(e) => setForm({ ...form, isImportant: e.target.checked })} />
                <label htmlFor="qImpChk" className="form-check-label small fw-semibold">Important</label>
              </div>
            </div>
            <div className="col-12 d-flex justify-content-end gap-2">
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setForm(null)}>Cancel</button>
              <button type="submit" disabled={saving} className="btn btn-sm px-3 fw-bold" style={{ backgroundColor: '#14213D', color: '#D4A017' }}>
                {saving ? 'Saving...' : 'Save Question'}
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="small text-secondary mb-2">Showing {questions.length} question(s)</div>
      <div className="d-flex flex-column gap-2">
        {questions.map((q) => (
          <div key={q.id} className="p-3 border rounded-2" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
            <div className="d-flex flex-wrap justify-content-between align-items-start gap-2">
              <div style={{ maxWidth: '75%' }}>
                <div className="d-flex flex-wrap gap-1.5 mb-1">
                  <span className="badge bg-secondary-subtle text-secondary-emphasis">{q.difficulty}</span>
                  <span className="badge" style={{ backgroundColor: q.approvalStatus === 'APPROVED' ? '#16A34A' : q.approvalStatus === 'REJECTED' ? '#DC2626' : '#D97706', color: '#FFFFFF' }}>
                    {q.approvalStatus}
                  </span>
                  <span className="small text-secondary">{q.subjectName} → {q.topicTitle}</span>
                </div>
                <div className="fw-semibold small" style={{ color: 'var(--text-primary)' }}>#{q.id}: {q.question}</div>
                <div className="small text-secondary mt-1">{q.simpleAnswer}</div>
              </div>
              <div className="d-flex gap-1">
                {q.approvalStatus !== 'APPROVED' && (
                  <button type="button" className="btn btn-sm py-1 px-2 text-success border" title="Approve" onClick={() => handleStatus(q, 'APPROVED')}>
                    <CheckCircle2 size={14} />
                  </button>
                )}
                {q.approvalStatus !== 'REJECTED' && (
                  <button type="button" className="btn btn-sm py-1 px-2 text-warning border" title="Reject" onClick={() => handleStatus(q, 'REJECTED')}>
                    <XCircle size={14} />
                  </button>
                )}
                <button type="button" className="btn btn-sm py-1 px-2 text-secondary border" title="Edit" onClick={() => setForm({ ...q })}>
                  <Pencil size={14} />
                </button>
                <button type="button" className="btn btn-sm py-1 px-2 text-danger border" title="Delete" onClick={() => handleDelete(q)}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
