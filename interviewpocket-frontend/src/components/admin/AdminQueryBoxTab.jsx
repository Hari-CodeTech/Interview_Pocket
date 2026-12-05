import React, { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, Play, CheckCircle2, XCircle, X } from 'lucide-react';
import {
  getAdminQueryChallengesApi,
  createAdminQueryChallengeApi,
  updateAdminQueryChallengeApi,
  deleteAdminQueryChallengeApi
} from '../../services/adminService';
import { executeMysqlQueryApi } from '../../services/mysqlSandboxService';

export default function AdminQueryBoxTab({ onNotify }) {
  const [challenges, setChallenges] = useState([]);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [testing, setTesting] = useState(false);

  const loadChallenges = async () => {
    try {
      const list = await getAdminQueryChallengesApi();
      setChallenges(list);
    } catch (err) {
      onNotify('danger', err.response?.data?.message || err.message);
    }
  };

  useEffect(() => {
    loadChallenges();
  }, []);

  const handleTestReferenceSql = async () => {
    if (!form?.referenceSql?.trim()) return;
    setTesting(true);
    try {
      const res = await executeMysqlQueryApi({
        challengeId: form.id || null,
        sql: form.referenceSql,
        mode: 'RUN'
      });
      setTestResult(res);
    } catch (err) {
      setTestResult({
        success: false,
        verdict: 'SQL_ERROR',
        message: err.response?.data?.message || err.message
      });
    } finally {
      setTesting(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (form.id) {
        await updateAdminQueryChallengeApi(form.id, form);
        onNotify('success', `Updated Query Box challenge "${form.title}".`);
      } else {
        await createAdminQueryChallengeApi(form);
        onNotify('success', `Created Query Box challenge "${form.title}".`);
      }
      setForm(null);
      setTestResult(null);
      await loadChallenges();
    } catch (err) {
      onNotify('danger', err.response?.data?.message || err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (ch) => {
    if (!window.confirm(`Delete Query Box challenge "${ch.title}"?`)) return;
    try {
      await deleteAdminQueryChallengeApi(ch.id);
      onNotify('success', `Deleted challenge "${ch.title}".`);
      await loadChallenges();
    } catch (err) {
      onNotify('danger', err.response?.data?.message || err.message);
    }
  };

  return (
    <div className="p-4 border rounded-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h6 className="fw-bold mb-1" style={{ color: 'var(--text-primary)' }}>
            MySQL Query Box Challenges ({challenges.length})
          </h6>
          <div className="small text-secondary">
            Stored in MySQL table <code>mysql_query_challenges</code> and verified against <code>interviewpocket_sandbox</code> (tables: <code>employees</code>, <code>departments</code>, <code>customers</code>, <code>orders</code>, <code>login_logs</code>).
          </div>
        </div>
        <button
          type="button"
          className="btn btn-sm px-3 fw-bold d-inline-flex align-items-center gap-1.5"
          style={{ backgroundColor: '#14213D', color: '#D4A017', borderRadius: '8px' }}
          onClick={() => {
            setTestResult(null);
            setForm({
              title: '',
              slug: '',
              category: 'Window Functions',
              difficulty: 'Intermediate',
              frequencyTag: 'Most Asked • SQL Interview',
              challengeType: 'QUERY',
              orderSensitive: true,
              involvedTables: 'employees,departments',
              expectedOutputHint: '',
              prompt: '',
              starterSql: 'SELECT \nFROM employees\nORDER BY id;',
              referenceSql: '',
              hint: '',
              explanation: '',
              displayOrder: challenges.length + 1,
              isActive: true
            });
          }}
        >
          <Plus size={14} /> Add SQL Challenge
        </button>
      </div>

      {form && (
        <form onSubmit={handleSave} className="p-4 border rounded-3 mb-4" style={{ backgroundColor: 'var(--bg-main)', borderColor: '#D4A017' }}>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h6 className="fw-bold mb-0">{form.id ? `Edit SQL Challenge #${form.id}` : 'Create Query Box SQL Challenge'}</h6>
            <button type="button" className="btn btn-sm text-secondary" onClick={() => setForm(null)}><X size={16} /></button>
          </div>
          <div className="row g-3">
            <div className="col-md-5">
              <label className="form-label small fw-semibold">Challenge Title *</label>
              <input className="form-control form-control-sm" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold">Category *</label>
              <input className="form-control form-control-sm" required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            </div>
            <div className="col-md-2">
              <label className="form-label small fw-semibold">Difficulty</label>
              <select className="form-select form-select-sm" value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })}>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="Tricky">Tricky</option>
              </select>
            </div>
            <div className="col-md-2">
              <label className="form-label small fw-semibold">SQL Type</label>
              <select className="form-select form-select-sm" value={form.challengeType} onChange={(e) => setForm({ ...form, challengeType: e.target.value })}>
                <option value="QUERY">QUERY (SELECT/WITH)</option>
                <option value="DML">DML (DELETE/UPDATE)</option>
              </select>
            </div>

            <div className="col-md-4">
              <label className="form-label small fw-semibold">Involved Sandbox Tables (comma-separated) *</label>
              <input className="form-control form-control-sm" required value={form.involvedTables} onChange={(e) => setForm({ ...form, involvedTables: e.target.value })} />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Frequency / Company Tag</label>
              <input className="form-control form-control-sm" value={form.frequencyTag || ''} onChange={(e) => setForm({ ...form, frequencyTag: e.target.value })} />
            </div>
            <div className="col-md-2">
              <label className="form-label small fw-semibold">Order</label>
              <input type="number" className="form-control form-control-sm" value={form.displayOrder ?? 1} onChange={(e) => setForm({ ...form, displayOrder: Number(e.target.value) })} />
            </div>
            <div className="col-md-2 d-flex align-items-end gap-3">
              <div className="form-check">
                <input id="qbOrderChk" type="checkbox" className="form-check-input" checked={Boolean(form.orderSensitive)} onChange={(e) => setForm({ ...form, orderSensitive: e.target.checked })} />
                <label htmlFor="qbOrderChk" className="form-check-label small fw-semibold">Order Matters</label>
              </div>
              <div className="form-check">
                <input id="qbActiveChk" type="checkbox" className="form-check-input" checked={Boolean(form.isActive)} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
                <label htmlFor="qbActiveChk" className="form-check-label small fw-semibold">Active</label>
              </div>
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold">Problem Prompt *</label>
              <textarea className="form-control form-control-sm" rows={3} required value={form.prompt} onChange={(e) => setForm({ ...form, prompt: e.target.value })} />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Expected Output Format Summary</label>
              <textarea className="form-control form-control-sm" rows={3} value={form.expectedOutputHint || ''} onChange={(e) => setForm({ ...form, expectedOutputHint: e.target.value })} />
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold">Starter SQL</label>
              <textarea className="form-control form-control-sm" rows={4} style={{ fontFamily: 'Consolas, monospace', fontSize: '0.82rem' }} value={form.starterSql || ''} onChange={(e) => setForm({ ...form, starterSql: e.target.value })} />
            </div>
            <div className="col-md-6">
              <div className="d-flex justify-content-between align-items-center mb-1">
                <label className="form-label small fw-semibold mb-0">Reference Solution SQL (Used for Grading) *</label>
                <button
                  type="button"
                  disabled={testing}
                  onClick={handleTestReferenceSql}
                  className="btn btn-sm py-0 px-2 fw-semibold d-inline-flex align-items-center gap-1"
                  style={{ fontSize: '0.73rem', backgroundColor: '#1E293B', color: '#38BDF8', borderRadius: '6px' }}
                >
                  <Play size={11} /> {testing ? 'Testing...' : 'Test on Sandbox'}
                </button>
              </div>
              <textarea className="form-control form-control-sm" rows={4} required style={{ fontFamily: 'Consolas, monospace', fontSize: '0.82rem' }} value={form.referenceSql} onChange={(e) => setForm({ ...form, referenceSql: e.target.value })} />
            </div>

            {testResult && (
              <div className="col-12">
                <div className="p-2.5 rounded border small d-flex align-items-center gap-2" style={{ backgroundColor: testResult.success ? 'rgba(22, 163, 74, 0.12)' : 'rgba(220, 38, 38, 0.12)', borderColor: testResult.success ? '#16A34A' : '#DC2626' }}>
                  {testResult.success ? <CheckCircle2 size={16} color="#16A34A" /> : <XCircle size={16} color="#DC2626" />}
                  <span>
                    <strong>{testResult.verdict}:</strong> {testResult.message}
                  </span>
                </div>
              </div>
            )}

            <div className="col-md-6">
              <label className="form-label small fw-semibold">Hint</label>
              <textarea className="form-control form-control-sm" rows={2} value={form.hint || ''} onChange={(e) => setForm({ ...form, hint: e.target.value })} />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Interview Explanation</label>
              <textarea className="form-control form-control-sm" rows={2} value={form.explanation || ''} onChange={(e) => setForm({ ...form, explanation: e.target.value })} />
            </div>

            <div className="col-12 d-flex justify-content-end gap-2">
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setForm(null)}>Cancel</button>
              <button type="submit" disabled={saving} className="btn btn-sm px-3 fw-bold" style={{ backgroundColor: '#14213D', color: '#D4A017' }}>
                {saving ? 'Saving...' : 'Save SQL Challenge'}
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="table-responsive">
        <table className="table table-sm table-bordered align-middle mb-0" style={{ fontSize: '0.84rem' }}>
          <thead style={{ backgroundColor: '#14213D', color: '#FFFFFF' }}>
            <tr>
              <th className="py-2 px-3">#</th>
              <th className="py-2 px-3">Title</th>
              <th className="py-2 px-3">Category</th>
              <th className="py-2 px-3">Difficulty</th>
              <th className="py-2 px-3">Tables</th>
              <th className="py-2 px-3">Status</th>
              <th className="py-2 px-3 text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            {challenges.map((ch) => (
              <tr key={ch.id}>
                <td className="px-3 fw-bold">{ch.displayOrder}</td>
                <td className="px-3">
                  <div className="fw-semibold" style={{ color: 'var(--text-primary)' }}>{ch.title}</div>
                  <div className="text-secondary" style={{ fontSize: '0.73rem' }}>{ch.challengeType} • <code>{ch.slug}</code></div>
                </td>
                <td className="px-3">{ch.category}</td>
                <td className="px-3">{ch.difficulty}</td>
                <td className="px-3"><code>{ch.involvedTables}</code></td>
                <td className="px-3">{ch.isActive ? 'Active' : 'Hidden'}</td>
                <td className="px-3 text-end">
                  <div className="d-inline-flex gap-1">
                    <button
                      type="button"
                      className="btn btn-sm p-1 text-secondary border"
                      onClick={() => {
                        setTestResult(null);
                        setForm({ ...ch });
                      }}
                    >
                      <Pencil size={13} />
                    </button>
                    <button type="button" className="btn btn-sm p-1 text-danger border" onClick={() => handleDelete(ch)}>
                      <Trash2 size={13} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
