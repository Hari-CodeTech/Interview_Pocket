import React, { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, CheckCircle2, XCircle, X } from 'lucide-react';
import {
  getAdminSubjectsApi,
  getAdminTopicsApi,
  getAdminMcqsApi,
  createAdminMcqApi,
  updateAdminMcqApi,
  updateAdminMcqStatusApi,
  deleteAdminMcqApi
} from '../../services/adminService';

const defaultOptions = () => [
  { optionLabel: 'A', optionText: '', isCorrect: true },
  { optionLabel: 'B', optionText: '', isCorrect: false },
  { optionLabel: 'C', optionText: '', isCorrect: false },
  { optionLabel: 'D', optionText: '', isCorrect: false }
];

export default function AdminMcqsTab({ initialSubjectId, initialTopicId, onNotify }) {
  const [subjects, setSubjects] = useState([]);
  const [topics, setTopics] = useState([]);
  const [subjectId, setSubjectId] = useState(initialSubjectId || '');
  const [topicId, setTopicId] = useState(initialTopicId || '');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [mcqs, setMcqs] = useState([]);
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

  const loadMcqs = async () => {
    try {
      const list = await getAdminMcqsApi({
        subjectId: subjectId || undefined,
        topicId: topicId || undefined,
        status: statusFilter
      });
      setMcqs(list);
    } catch (err) {
      onNotify('danger', err.response?.data?.message || err.message);
    }
  };

  useEffect(() => {
    loadMcqs();
  }, [subjectId, topicId, statusFilter]);

  const openEditForm = (m) => {
    const opts = m.options && m.options.length === 4
      ? ['A', 'B', 'C', 'D'].map((lbl, idx) => {
          const found = m.options.find((o) => o.optionLabel === lbl) || m.options[idx];
          return {
            optionLabel: lbl,
            optionText: found?.optionText || '',
            isCorrect: Boolean(found?.isCorrect)
          };
        })
      : defaultOptions();
    setForm({ ...m, options: opts });
  };

  const setOptionField = (idx, field, val) => {
    setForm((prev) => {
      const next = prev.options.map((opt, i) => {
        if (field === 'isCorrect') {
          return { ...opt, isCorrect: i === idx };
        }
        return i === idx ? { ...opt, [field]: val } : opt;
      });
      return { ...prev, options: next };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (form.id) {
        await updateAdminMcqApi(form.id, form);
        onNotify('success', `Updated MCQ #${form.id}.`);
      } else {
        await createAdminMcqApi(form);
        onNotify('success', 'Created new 4-option Quiz MCQ.');
      }
      setForm(null);
      await loadMcqs();
    } catch (err) {
      onNotify('danger', err.response?.data?.message || err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleStatus = async (m, nextStatus) => {
    const reason = nextStatus === 'REJECTED' ? window.prompt('Rejection reason (optional):', '') || '' : '';
    try {
      await updateAdminMcqStatusApi(m.id, nextStatus, reason);
      onNotify('success', `MCQ #${m.id} marked ${nextStatus}.`);
      await loadMcqs();
    } catch (err) {
      onNotify('danger', err.response?.data?.message || err.message);
    }
  };

  const handleDelete = async (m) => {
    if (!window.confirm(`Delete MCQ #${m.id}?`)) return;
    try {
      await deleteAdminMcqApi(m.id);
      onNotify('success', `Deleted MCQ #${m.id}.`);
      await loadMcqs();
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
                topicId: topicId || (topics[0]?.id || ''),
                questionText: '',
                codeSnippet: '',
                explanation: '',
                hint: '',
                category: 'CONCEPTUAL',
                difficulty: 'INTERMEDIATE',
                approvalStatus: 'APPROVED',
                options: defaultOptions()
              })
            }
          >
            <Plus size={14} /> Add MCQ
          </button>
        </div>
      </div>

      {form && (
        <form onSubmit={handleSave} className="p-4 border rounded-3 mb-4" style={{ backgroundColor: 'var(--bg-main)', borderColor: '#D4A017' }}>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h6 className="fw-bold mb-0">{form.id ? `Edit Quiz MCQ #${form.id}` : 'Create 4-Option Quiz MCQ'}</h6>
            <button type="button" className="btn btn-sm text-secondary" onClick={() => setForm(null)}><X size={16} /></button>
          </div>
          <div className="row g-3">
            <div className="col-md-5">
              <label className="form-label small fw-semibold">Topic *</label>
              <select className="form-select form-select-sm" required value={form.topicId} onChange={(e) => setForm({ ...form, topicId: Number(e.target.value) })}>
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
              <label className="form-label small fw-semibold">Category</label>
              <select className="form-select form-select-sm" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                <option value="CONCEPTUAL">CONCEPTUAL</option>
                <option value="MOST_ASKED">MOST_ASKED</option>
                <option value="SCENARIO_BASED">SCENARIO_BASED</option>
                <option value="OUTPUT_BASED">OUTPUT_BASED</option>
                <option value="TRICKY">TRICKY</option>
              </select>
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
              <label className="form-label small fw-semibold">Question Text *</label>
              <textarea className="form-control form-control-sm" rows={2} required value={form.questionText} onChange={(e) => setForm({ ...form, questionText: e.target.value })} />
            </div>

            <div className="col-12">
              <label className="form-label small fw-bold">Options (Select the single correct radio button) *</label>
              <div className="row g-2">
                {form.options.map((opt, idx) => (
                  <div key={opt.optionLabel} className="col-md-6">
                    <div className="input-group input-group-sm">
                      <span className="input-group-text fw-bold">
                        <input
                          type="radio"
                          name="correctMcqOption"
                          checked={Boolean(opt.isCorrect)}
                          onChange={() => setOptionField(idx, 'isCorrect', true)}
                          className="form-check-input me-1.5"
                          title={`Mark Option ${opt.optionLabel} as correct`}
                        />
                        {opt.optionLabel}
                      </span>
                      <input
                        className="form-control"
                        required
                        placeholder={`Option ${opt.optionLabel} text...`}
                        value={opt.optionText}
                        onChange={(e) => setOptionField(idx, 'optionText', e.target.value)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold">Explanation *</label>
              <textarea className="form-control form-control-sm" rows={2} required value={form.explanation} onChange={(e) => setForm({ ...form, explanation: e.target.value })} />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Code Snippet (Optional)</label>
              <textarea className="form-control form-control-sm" rows={2} style={{ fontFamily: 'Consolas, monospace', fontSize: '0.8rem' }} value={form.codeSnippet || ''} onChange={(e) => setForm({ ...form, codeSnippet: e.target.value })} />
            </div>
            <div className="col-12 d-flex justify-content-end gap-2">
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setForm(null)}>Cancel</button>
              <button type="submit" disabled={saving} className="btn btn-sm px-3 fw-bold" style={{ backgroundColor: '#14213D', color: '#D4A017' }}>
                {saving ? 'Saving...' : 'Save MCQ'}
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="small text-secondary mb-2">Showing {mcqs.length} MCQ(s)</div>
      <div className="d-flex flex-column gap-2">
        {mcqs.map((m) => (
          <div key={m.id} className="p-3 border rounded-2" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
            <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
              <div style={{ maxWidth: '75%' }}>
                <div className="d-flex flex-wrap gap-1.5 mb-1">
                  <span className="badge bg-secondary-subtle text-secondary-emphasis">{m.difficulty}</span>
                  <span className="badge" style={{ backgroundColor: m.approvalStatus === 'APPROVED' ? '#16A34A' : m.approvalStatus === 'REJECTED' ? '#DC2626' : '#D97706', color: '#FFFFFF' }}>
                    {m.approvalStatus}
                  </span>
                  <span className="small text-secondary">{m.subjectName} → {m.topicTitle}</span>
                </div>
                <div className="fw-semibold small" style={{ color: 'var(--text-primary)' }}>#{m.id}: {m.questionText}</div>
              </div>
              <div className="d-flex gap-1">
                {m.approvalStatus !== 'APPROVED' && (
                  <button type="button" className="btn btn-sm py-1 px-2 text-success border" title="Approve" onClick={() => handleStatus(m, 'APPROVED')}>
                    <CheckCircle2 size={14} />
                  </button>
                )}
                {m.approvalStatus !== 'REJECTED' && (
                  <button type="button" className="btn btn-sm py-1 px-2 text-warning border" title="Reject" onClick={() => handleStatus(m, 'REJECTED')}>
                    <XCircle size={14} />
                  </button>
                )}
                <button type="button" className="btn btn-sm py-1 px-2 text-secondary border" title="Edit" onClick={() => openEditForm(m)}>
                  <Pencil size={14} />
                </button>
                <button type="button" className="btn btn-sm py-1 px-2 text-danger border" title="Delete" onClick={() => handleDelete(m)}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            <div className="row g-1.5">
              {(m.options || []).map((o) => (
                <div key={o.optionLabel} className="col-md-6">
                  <div
                    className="px-2 py-1 rounded small"
                    style={{
                      fontSize: '0.76rem',
                      backgroundColor: o.isCorrect ? 'rgba(22, 163, 74, 0.14)' : 'var(--bg-card)',
                      border: o.isCorrect ? '1px solid rgba(22, 163, 74, 0.45)' : '1px solid var(--border-color)',
                      color: 'var(--text-primary)'
                    }}
                  >
                    <strong>{o.optionLabel}.</strong> {o.optionText}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
