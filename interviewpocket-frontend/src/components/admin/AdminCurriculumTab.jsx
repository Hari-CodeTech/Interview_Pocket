import React, { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, BookOpen, HelpCircle, Award, X } from 'lucide-react';
import {
  getAdminSubjectsApi,
  createAdminSubjectApi,
  updateAdminSubjectApi,
  deleteAdminSubjectApi,
  getAdminModulesApi,
  createAdminModuleApi,
  updateAdminModuleApi,
  deleteAdminModuleApi,
  getAdminTopicsApi,
  createAdminTopicApi,
  updateAdminTopicApi,
  deleteAdminTopicApi
} from '../../services/adminService';

export default function AdminCurriculumTab({ onNotify, onJumpToTopic }) {
  const [subjects, setSubjects] = useState([]);
  const [modules, setModules] = useState([]);
  const [topics, setTopics] = useState([]);

  const [selectedSubjectId, setSelectedSubjectId] = useState(null);
  const [selectedModuleId, setSelectedModuleId] = useState(null);

  const [subjectForm, setSubjectForm] = useState(null);
  const [moduleForm, setModuleForm] = useState(null);
  const [topicForm, setTopicForm] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadSubjects = async (preferredSubjectId = null) => {
    const list = await getAdminSubjectsApi();
    setSubjects(list);
    const nextSub = preferredSubjectId
      ? list.find((s) => s.id === preferredSubjectId)
      : list.find((s) => s.id === selectedSubjectId) || list[0];
    setSelectedSubjectId(nextSub ? nextSub.id : null);
    return nextSub ? nextSub.id : null;
  };

  const loadModulesAndTopics = async (subjectId, preferredModuleId = null) => {
    if (!subjectId) {
      setModules([]);
      setTopics([]);
      setSelectedModuleId(null);
      return;
    }
    const [modList, topList] = await Promise.all([
      getAdminModulesApi(subjectId),
      getAdminTopicsApi({ subjectId })
    ]);
    setModules(modList);
    setTopics(topList);
    const nextMod = preferredModuleId
      ? modList.find((m) => m.id === preferredModuleId)
      : modList.find((m) => m.id === selectedModuleId) || modList[0];
    setSelectedModuleId(nextMod ? nextMod.id : null);
  };

  useEffect(() => {
    loadSubjects().catch((e) => onNotify('danger', e.response?.data?.message || e.message));
  }, []);

  useEffect(() => {
    loadModulesAndTopics(selectedSubjectId).catch((e) =>
      onNotify('danger', e.response?.data?.message || e.message)
    );
  }, [selectedSubjectId]);

  const visibleTopics = selectedModuleId
    ? topics.filter((t) => t.moduleId === selectedModuleId)
    : topics;

  const saveSubject = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      let saved;
      if (subjectForm.id) {
        saved = await updateAdminSubjectApi(subjectForm.id, subjectForm);
        onNotify('success', `Updated subject "${saved.name}".`);
      } else {
        saved = await createAdminSubjectApi(subjectForm);
        onNotify('success', `Created subject "${saved.name}".`);
      }
      setSubjectForm(null);
      await loadSubjects(saved.id);
    } catch (err) {
      onNotify('danger', err.response?.data?.message || err.message);
    } finally {
      setSaving(false);
    }
  };

  const removeSubject = async (sub) => {
    if (!window.confirm(`Delete subject "${sub.name}" and all its topics? This cannot be undone.`)) return;
    try {
      await deleteAdminSubjectApi(sub.id);
      onNotify('success', `Deleted subject "${sub.name}".`);
      await loadSubjects(null);
    } catch (err) {
      onNotify('danger', err.response?.data?.message || err.message);
    }
  };

  const saveModule = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      let saved;
      if (moduleForm.id) {
        saved = await updateAdminModuleApi(moduleForm.id, moduleForm);
        onNotify('success', `Updated module "${saved.title}".`);
      } else {
        saved = await createAdminModuleApi({ ...moduleForm, subjectId: selectedSubjectId });
        onNotify('success', `Created module "${saved.title}".`);
      }
      setModuleForm(null);
      await loadModulesAndTopics(selectedSubjectId, saved.id);
    } catch (err) {
      onNotify('danger', err.response?.data?.message || err.message);
    } finally {
      setSaving(false);
    }
  };

  const removeModule = async (mod) => {
    if (!window.confirm(`Delete module "${mod.title}"?`)) return;
    try {
      await deleteAdminModuleApi(mod.id);
      onNotify('success', `Deleted module "${mod.title}".`);
      await loadModulesAndTopics(selectedSubjectId, null);
    } catch (err) {
      onNotify('danger', err.response?.data?.message || err.message);
    }
  };

  const saveTopic = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      let saved;
      const payload = {
        ...topicForm,
        subjectId: selectedSubjectId,
        moduleId: topicForm.moduleId || selectedModuleId || null
      };
      if (topicForm.id) {
        saved = await updateAdminTopicApi(topicForm.id, payload);
        onNotify('success', `Updated topic "${saved.title}".`);
      } else {
        saved = await createAdminTopicApi(payload);
        onNotify('success', `Created topic "${saved.title}".`);
      }
      setTopicForm(null);
      await loadModulesAndTopics(selectedSubjectId, selectedModuleId);
    } catch (err) {
      onNotify('danger', err.response?.data?.message || err.message);
    } finally {
      setSaving(false);
    }
  };

  const removeTopic = async (topic) => {
    if (!window.confirm(`Delete topic "${topic.title}" and its notes/questions/quizzes?`)) return;
    try {
      await deleteAdminTopicApi(topic.id);
      onNotify('success', `Deleted topic "${topic.title}".`);
      await loadModulesAndTopics(selectedSubjectId, selectedModuleId);
    } catch (err) {
      onNotify('danger', err.response?.data?.message || err.message);
    }
  };

  return (
    <div className="row g-3">
      {/* COLUMN 1: SUBJECTS */}
      <div className="col-lg-3">
        <div className="p-3 border rounded-3 h-100" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
          <div className="d-flex align-items-center justify-content-between mb-3">
            <h6 className="fw-bold mb-0" style={{ color: 'var(--text-primary)' }}>1. Subjects ({subjects.length})</h6>
            <button
              type="button"
              className="btn btn-sm py-1 px-2 fw-semibold d-inline-flex align-items-center gap-1"
              style={{ backgroundColor: '#14213D', color: '#D4A017', borderRadius: '8px', fontSize: '0.75rem' }}
              onClick={() =>
                setSubjectForm({
                  name: '',
                  slug: '',
                  description: '',
                  icon: 'FaCode',
                  color: '#14213D',
                  displayOrder: subjects.length + 1,
                  isActive: true
                })
              }
            >
              <Plus size={13} /> Add
            </button>
          </div>

          <div className="d-flex flex-column gap-2">
            {subjects.map((sub) => {
              const active = sub.id === selectedSubjectId;
              return (
                <div
                  key={sub.id}
                  onClick={() => setSelectedSubjectId(sub.id)}
                  className="p-2.5 border rounded-2"
                  style={{
                    cursor: 'pointer',
                    backgroundColor: active ? 'rgba(20, 33, 61, 0.08)' : 'var(--bg-main)',
                    borderColor: active ? '#D4A017' : 'var(--border-color)'
                  }}
                >
                  <div className="d-flex align-items-start justify-content-between gap-2">
                    <div>
                      <div className="fw-bold small" style={{ color: 'var(--text-primary)' }}>{sub.name}</div>
                      <div className="text-secondary" style={{ fontSize: '0.72rem' }}>
                        /{sub.slug} • #{sub.displayOrder} • {sub.isActive ? 'Active' : 'Hidden'}
                      </div>
                    </div>
                    <div className="d-flex gap-1" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        className="btn btn-sm p-1 text-secondary"
                        title="Edit Subject"
                        onClick={() => setSubjectForm({ ...sub })}
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm p-1 text-danger"
                        title="Delete Subject"
                        onClick={() => removeSubject(sub)}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* COLUMN 2: MODULES */}
      <div className="col-lg-4">
        <div className="p-3 border rounded-3 h-100" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
          <div className="d-flex align-items-center justify-content-between mb-3">
            <h6 className="fw-bold mb-0" style={{ color: 'var(--text-primary)' }}>2. Modules ({modules.length})</h6>
            <div className="d-flex gap-1.5">
              {selectedModuleId && (
                <button
                  type="button"
                  className="btn btn-sm py-1 px-2 border text-secondary"
                  style={{ borderRadius: '8px', fontSize: '0.74rem' }}
                  onClick={() => setSelectedModuleId(null)}
                >
                  Show All Topics
                </button>
              )}
              <button
                type="button"
                disabled={!selectedSubjectId}
                className="btn btn-sm py-1 px-2 fw-semibold d-inline-flex align-items-center gap-1"
                style={{ backgroundColor: '#14213D', color: '#D4A017', borderRadius: '8px', fontSize: '0.75rem' }}
                onClick={() =>
                  setModuleForm({
                    subjectId: selectedSubjectId,
                    title: '',
                    slug: '',
                    description: '',
                    priority: 'High',
                    displayOrder: modules.length + 1
                  })
                }
              >
                <Plus size={13} /> Add Module
              </button>
            </div>
          </div>

          {modules.length === 0 ? (
            <div className="small text-secondary py-4 text-center">
              No modules found for this subject yet.
            </div>
          ) : (
            <div className="d-flex flex-column gap-2" style={{ maxHeight: '560px', overflowY: 'auto' }}>
              {modules.map((mod) => {
                const active = mod.id === selectedModuleId;
                const count = topics.filter((t) => t.moduleId === mod.id).length;
                return (
                  <div
                    key={mod.id}
                    onClick={() => setSelectedModuleId(mod.id)}
                    className="p-2.5 border rounded-2"
                    style={{
                      cursor: 'pointer',
                      backgroundColor: active ? 'rgba(20, 33, 61, 0.08)' : 'var(--bg-main)',
                      borderColor: active ? '#D4A017' : 'var(--border-color)'
                    }}
                  >
                    <div className="d-flex align-items-start justify-content-between gap-2">
                      <div>
                        <div className="fw-semibold small" style={{ color: 'var(--text-primary)' }}>{mod.title}</div>
                        <div className="text-secondary" style={{ fontSize: '0.72rem' }}>
                          Order #{mod.displayOrder} • {count} topic(s) • {mod.priority}
                        </div>
                      </div>
                      <div className="d-flex gap-1" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          className="btn btn-sm p-1 text-secondary"
                          title="Edit Module"
                          onClick={() => setModuleForm({ ...mod })}
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm p-1 text-danger"
                          title="Delete Module"
                          onClick={() => removeModule(mod)}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* COLUMN 3: TOPICS */}
      <div className="col-lg-5">
        <div className="p-3 border rounded-3 h-100" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
          <div className="d-flex align-items-center justify-content-between mb-3">
            <h6 className="fw-bold mb-0" style={{ color: 'var(--text-primary)' }}>
              3. Topics ({visibleTopics.length})
            </h6>
            <button
              type="button"
              disabled={!selectedSubjectId}
              className="btn btn-sm py-1 px-2.5 fw-semibold d-inline-flex align-items-center gap-1"
              style={{ backgroundColor: '#D4A017', color: '#14213D', borderRadius: '8px', fontSize: '0.75rem' }}
              onClick={() =>
                setTopicForm({
                  subjectId: selectedSubjectId,
                  moduleId: selectedModuleId || '',
                  title: '',
                  slug: '',
                  summary: '',
                  difficultyLevel: 'Beginner',
                  priority: 'High',
                  displayOrder: visibleTopics.length + 1
                })
              }
            >
              <Plus size={13} /> Add Topic
            </button>
          </div>

          {visibleTopics.length === 0 ? (
            <div className="small text-secondary py-4 text-center">No topics in this selection.</div>
          ) : (
            <div className="d-flex flex-column gap-2" style={{ maxHeight: '560px', overflowY: 'auto' }}>
              {visibleTopics.map((t) => (
                <div
                  key={t.id}
                  className="p-2.5 border rounded-2"
                  style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}
                >
                  <div className="d-flex align-items-start justify-content-between gap-2">
                    <div>
                      <div className="fw-semibold small" style={{ color: 'var(--text-primary)' }}>
                        #{t.id} — {t.title}
                      </div>
                      <div className="text-secondary mb-2" style={{ fontSize: '0.72rem' }}>
                        {t.difficultyLevel} • Order #{t.displayOrder} • <code>{t.slug}</code>
                      </div>
                    </div>
                    <div className="d-flex gap-1">
                      <button
                        type="button"
                        className="btn btn-sm p-1 text-secondary"
                        title="Edit Topic"
                        onClick={() => setTopicForm({ ...t, moduleId: t.moduleId || '' })}
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm p-1 text-danger"
                        title="Delete Topic"
                        onClick={() => removeTopic(t)}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  <div className="d-flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      className="btn btn-sm py-0.5 px-2 border d-inline-flex align-items-center gap-1"
                      style={{ fontSize: '0.72rem', backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }}
                      onClick={() => onJumpToTopic('notes', selectedSubjectId, t.id)}
                    >
                      <BookOpen size={12} color="#D4A017" /> Edit Note
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm py-0.5 px-2 border d-inline-flex align-items-center gap-1"
                      style={{ fontSize: '0.72rem', backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }}
                      onClick={() => onJumpToTopic('questions', selectedSubjectId, t.id)}
                    >
                      <HelpCircle size={12} color="#38BDF8" /> Q&amp;As
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm py-0.5 px-2 border d-inline-flex align-items-center gap-1"
                      style={{ fontSize: '0.72rem', backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }}
                      onClick={() => onJumpToTopic('mcqs', selectedSubjectId, t.id)}
                    >
                      <Award size={12} color="#16A34A" /> MCQs
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* INLINE FORM PANELS FOR SUBJECT / MODULE / TOPIC */}
      {subjectForm && (
        <div className="col-12">
          <form onSubmit={saveSubject} className="p-4 border rounded-3 shadow-sm" style={{ backgroundColor: 'var(--bg-card)', borderColor: '#D4A017' }}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-bold mb-0">{subjectForm.id ? `Edit Subject: ${subjectForm.name}` : 'Create New Subject'}</h6>
              <button type="button" className="btn btn-sm text-secondary" onClick={() => setSubjectForm(null)}><X size={16} /></button>
            </div>
            <div className="row g-3">
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Subject Name *</label>
                <input className="form-control form-control-sm" required value={subjectForm.name} onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })} />
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">Slug (auto if blank)</label>
                <input className="form-control form-control-sm" value={subjectForm.slug || ''} onChange={(e) => setSubjectForm({ ...subjectForm, slug: e.target.value })} />
              </div>
              <div className="col-md-2">
                <label className="form-label small fw-semibold">Display Order</label>
                <input type="number" className="form-control form-control-sm" value={subjectForm.displayOrder ?? 1} onChange={(e) => setSubjectForm({ ...subjectForm, displayOrder: Number(e.target.value) })} />
              </div>
              <div className="col-md-3 d-flex align-items-end">
                <div className="form-check">
                  <input id="subActiveChk" type="checkbox" className="form-check-input" checked={Boolean(subjectForm.isActive)} onChange={(e) => setSubjectForm({ ...subjectForm, isActive: e.target.checked })} />
                  <label htmlFor="subActiveChk" className="form-check-label small fw-semibold">Active in Curriculum</label>
                </div>
              </div>
              <div className="col-12">
                <label className="form-label small fw-semibold">Description</label>
                <textarea className="form-control form-control-sm" rows={2} value={subjectForm.description || ''} onChange={(e) => setSubjectForm({ ...subjectForm, description: e.target.value })} />
              </div>
              <div className="col-12 d-flex justify-content-end gap-2">
                <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setSubjectForm(null)}>Cancel</button>
                <button type="submit" disabled={saving} className="btn btn-sm fw-bold" style={{ backgroundColor: '#14213D', color: '#D4A017' }}>
                  {saving ? 'Saving...' : 'Save Subject'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {moduleForm && (
        <div className="col-12">
          <form onSubmit={saveModule} className="p-4 border rounded-3 shadow-sm" style={{ backgroundColor: 'var(--bg-card)', borderColor: '#D4A017' }}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-bold mb-0">{moduleForm.id ? `Edit Module: ${moduleForm.title}` : 'Create New Module'}</h6>
              <button type="button" className="btn btn-sm text-secondary" onClick={() => setModuleForm(null)}><X size={16} /></button>
            </div>
            <div className="row g-3">
              <div className="col-md-5">
                <label className="form-label small fw-semibold">Module Title *</label>
                <input className="form-control form-control-sm" required value={moduleForm.title} onChange={(e) => setModuleForm({ ...moduleForm, title: e.target.value })} />
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">Slug (auto if blank)</label>
                <input className="form-control form-control-sm" value={moduleForm.slug || ''} onChange={(e) => setModuleForm({ ...moduleForm, slug: e.target.value })} />
              </div>
              <div className="col-md-2">
                <label className="form-label small fw-semibold">Priority</label>
                <select className="form-select form-select-sm" value={moduleForm.priority || 'High'} onChange={(e) => setModuleForm({ ...moduleForm, priority: e.target.value })}>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>
              <div className="col-md-2">
                <label className="form-label small fw-semibold">Order</label>
                <input type="number" className="form-control form-control-sm" value={moduleForm.displayOrder ?? 1} onChange={(e) => setModuleForm({ ...moduleForm, displayOrder: Number(e.target.value) })} />
              </div>
              <div className="col-12">
                <label className="form-label small fw-semibold">Description</label>
                <textarea className="form-control form-control-sm" rows={2} value={moduleForm.description || ''} onChange={(e) => setModuleForm({ ...moduleForm, description: e.target.value })} />
              </div>
              <div className="col-12 d-flex justify-content-end gap-2">
                <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setModuleForm(null)}>Cancel</button>
                <button type="submit" disabled={saving} className="btn btn-sm fw-bold" style={{ backgroundColor: '#14213D', color: '#D4A017' }}>
                  {saving ? 'Saving...' : 'Save Module'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {topicForm && (
        <div className="col-12">
          <form onSubmit={saveTopic} className="p-4 border rounded-3 shadow-sm" style={{ backgroundColor: 'var(--bg-card)', borderColor: '#D4A017' }}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-bold mb-0">{topicForm.id ? `Edit Topic: ${topicForm.title}` : 'Create New Topic'}</h6>
              <button type="button" className="btn btn-sm text-secondary" onClick={() => setTopicForm(null)}><X size={16} /></button>
            </div>
            <div className="row g-3">
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Topic Title *</label>
                <input className="form-control form-control-sm" required value={topicForm.title} onChange={(e) => setTopicForm({ ...topicForm, title: e.target.value })} />
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">Module</label>
                <select className="form-select form-select-sm" value={topicForm.moduleId || ''} onChange={(e) => setTopicForm({ ...topicForm, moduleId: e.target.value ? Number(e.target.value) : null })}>
                  <option value="">(Unassigned)</option>
                  {modules.map((m) => (
                    <option key={m.id} value={m.id}>{m.title}</option>
                  ))}
                </select>
              </div>
              <div className="col-md-2">
                <label className="form-label small fw-semibold">Difficulty</label>
                <select className="form-select form-select-sm" value={topicForm.difficultyLevel || 'Beginner'} onChange={(e) => setTopicForm({ ...topicForm, difficultyLevel: e.target.value })}>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
              <div className="col-md-2">
                <label className="form-label small fw-semibold">Order</label>
                <input type="number" className="form-control form-control-sm" value={topicForm.displayOrder ?? 1} onChange={(e) => setTopicForm({ ...topicForm, displayOrder: Number(e.target.value) })} />
              </div>
              <div className="col-md-1">
                <label className="form-label small fw-semibold">Priority</label>
                <select className="form-select form-select-sm" value={topicForm.priority || 'High'} onChange={(e) => setTopicForm({ ...topicForm, priority: e.target.value })}>
                  <option value="High">High</option>
                  <option value="Medium">Med</option>
                  <option value="Low">Low</option>
                </select>
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Slug (auto if blank)</label>
                <input className="form-control form-control-sm" value={topicForm.slug || ''} onChange={(e) => setTopicForm({ ...topicForm, slug: e.target.value })} />
              </div>
              <div className="col-md-8">
                <label className="form-label small fw-semibold">Summary</label>
                <input className="form-control form-control-sm" value={topicForm.summary || ''} onChange={(e) => setTopicForm({ ...topicForm, summary: e.target.value })} />
              </div>
              <div className="col-12 d-flex justify-content-end gap-2">
                <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setTopicForm(null)}>Cancel</button>
                <button type="submit" disabled={saving} className="btn btn-sm fw-bold" style={{ backgroundColor: '#14213D', color: '#D4A017' }}>
                  {saving ? 'Saving...' : 'Save Topic'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
