import React, { useState, useEffect } from 'react';
import { Save, Database } from 'lucide-react';
import {
  getAdminSubjectsApi,
  getAdminTopicsApi,
  getAdminNoteByTopicApi,
  saveAdminNoteByTopicApi,
  ingestAdminTopicRagApi
} from '../../services/adminService';

const EMPTY_NOTE = {
  title: '',
  definition: '',
  simpleExplanation: '',
  whyNeeded: '',
  howItWorks: '',
  importantConcepts: '',
  realWorldExamples: '',
  javaCodeExamples: '',
  internalWorking: '',
  advantagesDisadvantages: '',
  importantDifferences: '',
  commonTrickyQuestions: '',
  interviewReadyAnswer: '',
  quickRevisionPoints: '',
  isApproved: true
};

const NOTE_FIELDS = [
  { key: 'definition', label: '1. Definition', rows: 2 },
  { key: 'simpleExplanation', label: '2. Simple Explanation', rows: 2 },
  { key: 'whyNeeded', label: '3. Why Needed / Purpose', rows: 2 },
  { key: 'howItWorks', label: '4. How It Works', rows: 3 },
  { key: 'importantConcepts', label: '5. Important Concepts / Rules', rows: 3 },
  { key: 'realWorldExamples', label: '6. Real-World Examples', rows: 2 },
  { key: 'javaCodeExamples', label: '7. Code / SQL Examples', rows: 5, mono: true },
  { key: 'internalWorking', label: '8. Internal Engine Mechanics', rows: 2 },
  { key: 'advantagesDisadvantages', label: '9. Pros & Trade-offs', rows: 2 },
  { key: 'importantDifferences', label: '10. Key Comparisons / Differences', rows: 2 },
  { key: 'commonTrickyQuestions', label: '11. Common Tricky Questions', rows: 3 },
  { key: 'interviewReadyAnswer', label: '12. Interview-Ready Spoken Answer', rows: 3 },
  { key: 'quickRevisionPoints', label: '13. Quick Revision Bullets', rows: 3 }
];

export default function AdminNotesTab({ initialSubjectId, initialTopicId, onNotify }) {
  const [subjects, setSubjects] = useState([]);
  const [subjectId, setSubjectId] = useState(initialSubjectId || '');
  const [topics, setTopics] = useState([]);
  const [topicId, setTopicId] = useState(initialTopicId || '');
  const [noteForm, setNoteForm] = useState(EMPTY_NOTE);
  const [noteExists, setNoteExists] = useState(false);
  const [saving, setSaving] = useState(false);
  const [indexing, setIndexing] = useState(false);

  useEffect(() => {
    getAdminSubjectsApi()
      .then((list) => {
        setSubjects(list);
        if (!subjectId && list[0]) setSubjectId(list[0].id);
      })
      .catch((e) => onNotify('danger', e.message));
  }, []);

  useEffect(() => {
    if (initialSubjectId) setSubjectId(initialSubjectId);
  }, [initialSubjectId]);

  useEffect(() => {
    if (initialTopicId) setTopicId(initialTopicId);
  }, [initialTopicId]);

  useEffect(() => {
    if (!subjectId) {
      setTopics([]);
      return;
    }
    getAdminTopicsApi({ subjectId })
      .then((list) => {
        setTopics(list);
        if (!list.some((t) => String(t.id) === String(topicId))) {
          setTopicId(list[0] ? list[0].id : '');
        }
      })
      .catch((e) => onNotify('danger', e.message));
  }, [subjectId]);

  useEffect(() => {
    if (!topicId) {
      setNoteForm(EMPTY_NOTE);
      setNoteExists(false);
      return;
    }
    getAdminNoteByTopicApi(topicId)
      .then((data) => {
        if (data && data.id) {
          setNoteExists(true);
          setNoteForm({
            title: data.title || '',
            definition: data.definition || '',
            simpleExplanation: data.simpleExplanation || '',
            whyNeeded: data.whyNeeded || '',
            howItWorks: data.howItWorks || '',
            importantConcepts: data.importantConcepts || '',
            realWorldExamples: data.realWorldExamples || '',
            javaCodeExamples: data.javaCodeExamples || '',
            internalWorking: data.internalWorking || '',
            advantagesDisadvantages: data.advantagesDisadvantages || '',
            importantDifferences: data.importantDifferences || '',
            commonTrickyQuestions: data.commonTrickyQuestions || '',
            interviewReadyAnswer: data.interviewReadyAnswer || '',
            quickRevisionPoints: data.quickRevisionPoints || '',
            isApproved: data.isApproved !== false
          });
        } else {
          setNoteExists(false);
          const t = topics.find((item) => String(item.id) === String(topicId));
          setNoteForm({ ...EMPTY_NOTE, title: t ? `${t.title} Notes` : '' });
        }
      })
      .catch((e) => onNotify('danger', e.response?.data?.message || e.message));
  }, [topicId]);

  const handleSaveNote = async (e) => {
    e.preventDefault();
    if (!topicId) return;
    setSaving(true);
    try {
      await saveAdminNoteByTopicApi(topicId, noteForm);
      setNoteExists(true);
      onNotify('success', `Saved 13-section study note for topic #${topicId}.`);
    } catch (err) {
      onNotify('danger', err.response?.data?.message || err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleReindexRag = async () => {
    if (!topicId) return;
    setIndexing(true);
    try {
      const res = await ingestAdminTopicRagApi(topicId);
      onNotify('success', `Re-indexed ${res.chunksIngested} RAG vector chunks for topic #${topicId}.`);
    } catch (err) {
      onNotify('danger', err.response?.data?.message || err.message);
    } finally {
      setIndexing(false);
    }
  };

  return (
    <div className="p-4 border rounded-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
      {/* Selector Row */}
      <div className="row g-3 align-items-end mb-4 pb-3 border-bottom" style={{ borderColor: 'var(--border-color)' }}>
        <div className="col-md-4">
          <label className="form-label small fw-bold">Subject</label>
          <select className="form-select form-select-sm" value={subjectId} onChange={(e) => setSubjectId(Number(e.target.value))}>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>
        <div className="col-md-5">
          <label className="form-label small fw-bold">Topic ({topics.length})</label>
          <select className="form-select form-select-sm" value={topicId} onChange={(e) => setTopicId(Number(e.target.value))}>
            {topics.map((t) => (
              <option key={t.id} value={t.id}>#{t.id} — {t.title}</option>
            ))}
          </select>
        </div>
        <div className="col-md-3 d-flex justify-content-md-end gap-2">
          <button
            type="button"
            disabled={!topicId || !noteExists || indexing}
            onClick={handleReindexRag}
            className="btn btn-sm fw-semibold d-inline-flex align-items-center gap-1.5"
            style={{ backgroundColor: '#1E293B', color: '#38BDF8', borderRadius: '8px' }}
          >
            <Database size={14} /> {indexing ? 'Indexing...' : 'Re-Index RAG'}
          </button>
        </div>
      </div>

      {!topicId ? (
        <div className="text-secondary small text-center py-4">Select a subject and topic to edit its notes.</div>
      ) : (
        <form onSubmit={handleSaveNote}>
          <div className="row g-3 mb-3">
            <div className="col-md-8">
              <label className="form-label small fw-bold">Note Heading Title</label>
              <input
                className="form-control form-control-sm"
                required
                value={noteForm.title}
                onChange={(e) => setNoteForm({ ...noteForm, title: e.target.value })}
              />
            </div>
            <div className="col-md-4 d-flex align-items-end">
              <div className="form-check">
                <input
                  id="noteApprovedChk"
                  type="checkbox"
                  className="form-check-input"
                  checked={Boolean(noteForm.isApproved)}
                  onChange={(e) => setNoteForm({ ...noteForm, isApproved: e.target.checked })}
                />
                <label htmlFor="noteApprovedChk" className="form-check-label small fw-bold">
                  Approved &amp; Visible to Students
                </label>
              </div>
            </div>
          </div>

          <div className="row g-3">
            {NOTE_FIELDS.map((f) => (
              <div key={f.key} className="col-lg-6">
                <label className="form-label small fw-semibold">{f.label}</label>
                <textarea
                  className="form-control form-control-sm"
                  rows={f.rows}
                  value={noteForm[f.key] || ''}
                  onChange={(e) => setNoteForm({ ...noteForm, [f.key]: e.target.value })}
                  style={f.mono ? { fontFamily: 'Consolas, monospace', fontSize: '0.82rem' } : undefined}
                />
              </div>
            ))}
          </div>

          <div className="d-flex justify-content-end mt-4 pt-3 border-top" style={{ borderColor: 'var(--border-color)' }}>
            <button
              type="submit"
              disabled={saving}
              className="btn btn-sm px-4 py-2 fw-bold d-inline-flex align-items-center gap-2"
              style={{ backgroundColor: '#14213D', color: '#D4A017', borderRadius: '8px' }}
            >
              <Save size={15} /> {saving ? 'Saving Note...' : noteExists ? 'Update Study Note' : 'Create Study Note'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
