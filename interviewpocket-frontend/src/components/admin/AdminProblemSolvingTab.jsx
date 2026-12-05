import React, { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import {
  getAdminPsAnalyticsApi,
  getAdminPsCategoriesApi,
  createAdminPsCategoryApi,
  updateAdminPsCategoryApi,
  deleteAdminPsCategoryApi,
  getAdminPsProblemsApi,
  getAdminPsProblemDetailApi,
  createAdminPsProblemApi,
  updateAdminPsProblemApi,
  deleteAdminPsProblemApi
} from '../../services/problemSolvingService';

const emptyProblem = (catId) => ({
  categoryId: catId || '',
  title: '',
  slug: '',
  difficulty: 'Easy',
  description: '',
  inputFormat: '',
  outputFormat: '',
  constraints: '',
  expectedTimeComplexity: 'O(N)',
  expectedSpaceComplexity: 'O(1)',
  supportedLanguages: 'JAVA,PYTHON,JAVASCRIPT',
  starterCodeJava: 'import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n    }\n}',
  starterCodePython: '# Read stdin\n',
  starterCodeJs: "const fs = require('fs');\n",
  displayOrder: 1,
  isActive: true,
  testCases: [
    { inputData: '', expectedOutput: '', isSample: true, explanation: '', displayOrder: 1 },
    { inputData: '', expectedOutput: '', isSample: false, explanation: '', displayOrder: 2 }
  ],
  hints: [
    { hintLevel: 1, title: 'Understand the Problem', content: '' },
    { hintLevel: 2, title: 'Identify the Approach', content: '' },
    { hintLevel: 3, title: 'Algorithm / Data Structure', content: '' }
  ],
  solution: {
    bruteForceApproach: '',
    optimizedApproach: '',
    javaSolution: '',
    pythonSolution: '',
    javascriptSolution: '',
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(1)',
    dryRun: ''
  }
});

export default function AdminProblemSolvingTab({ onNotify }) {
  const [analytics, setAnalytics] = useState(null);
  const [categories, setCategories] = useState([]);
  const [problems, setProblems] = useState([]);
  const [catForm, setCatForm] = useState(null);
  const [probForm, setProbForm] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadAll = async () => {
    try {
      const [an, cats, probs] = await Promise.all([
        getAdminPsAnalyticsApi(),
        getAdminPsCategoriesApi(),
        getAdminPsProblemsApi()
      ]);
      setAnalytics(an);
      setCategories(cats);
      setProblems(probs);
    } catch (err) {
      onNotify('danger', err.response?.data?.message || err.message);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (catForm.id) {
        await updateAdminPsCategoryApi(catForm.id, catForm);
        onNotify('success', `Updated category "${catForm.name}".`);
      } else {
        await createAdminPsCategoryApi(catForm);
        onNotify('success', `Created category "${catForm.name}".`);
      }
      setCatForm(null);
      await loadAll();
    } catch (err) {
      onNotify('danger', err.response?.data?.message || err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCategory = async (c) => {
    if (!window.confirm(`Delete category "${c.name}"?`)) return;
    try {
      await deleteAdminPsCategoryApi(c.id);
      onNotify('success', `Deleted category "${c.name}".`);
      await loadAll();
    } catch (err) {
      onNotify('danger', err.response?.data?.message || err.message);
    }
  };

  const openEditProblem = async (id) => {
    try {
      const detail = await getAdminPsProblemDetailApi(id);
      const hints = [1, 2, 3].map((lvl) => {
        const found = detail.hints?.find((h) => h.hintLevel === lvl);
        return found || { hintLevel: lvl, title: `Hint ${lvl}`, content: '' };
      });
      setProbForm({
        ...detail,
        hints,
        testCases: detail.testCases?.length ? detail.testCases : [],
        solution: detail.solution || emptyProblem().solution
      });
    } catch (err) {
      onNotify('danger', err.response?.data?.message || err.message);
    }
  };

  const handleSaveProblem = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (probForm.id) {
        await updateAdminPsProblemApi(probForm.id, probForm);
        onNotify('success', `Updated coding problem "${probForm.title}".`);
      } else {
        await createAdminPsProblemApi(probForm);
        onNotify('success', `Created coding problem "${probForm.title}".`);
      }
      setProbForm(null);
      await loadAll();
    } catch (err) {
      onNotify('danger', err.response?.data?.message || err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProblem = async (p) => {
    if (!window.confirm(`Delete coding problem "${p.title}" and all its submissions/test cases?`)) return;
    try {
      await deleteAdminPsProblemApi(p.id);
      onNotify('success', `Deleted problem "${p.title}".`);
      await loadAll();
    } catch (err) {
      onNotify('danger', err.response?.data?.message || err.message);
    }
  };

  return (
    <div className="d-flex flex-column gap-4">
      {/* ADMIN PROBLEM SOLVING ANALYTICS */}
      {analytics && (
        <div className="p-4 border rounded-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
          <h6 className="fw-bold mb-3" style={{ color: 'var(--text-primary)' }}>Problem Solving Platform Analytics</h6>
          <div className="row g-3 mb-3">
            {[
              { label: 'Registered Students', val: analytics.totalStudents },
              { label: 'Coding Problems', val: analytics.totalProblems },
              { label: 'Total Submissions', val: analytics.totalSubmissions },
              { label: 'Accepted Submissions', val: `${analytics.acceptedSubmissions} (${analytics.acceptanceRate}%)` }
            ].map((k) => (
              <div key={k.label} className="col-6 col-md-3">
                <div className="p-3 border rounded-2" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
                  <div className="small text-secondary">{k.label}</div>
                  <div className="h5 fw-bold mb-0">{k.val}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="row g-3 small">
            <div className="col-md-6">
              <div className="fw-bold mb-1">Most Attempted Problems</div>
              {analytics.mostAttemptedProblems?.length ? (
                analytics.mostAttemptedProblems.map((r) => (
                  <div key={r.problemId} className="d-flex justify-content-between py-1 border-bottom">
                    <span>{r.title}</span>
                    <span className="text-secondary">{r.totalAttempts} attempts ({r.acceptanceRate}%)</span>
                  </div>
                ))
              ) : <div className="text-secondary">No submission telemetry yet.</div>}
            </div>
            <div className="col-md-6">
              <div className="fw-bold mb-1">Most Difficult (Lowest Acceptance)</div>
              {analytics.mostDifficultProblems?.length ? (
                analytics.mostDifficultProblems.map((r) => (
                  <div key={r.problemId} className="d-flex justify-content-between py-1 border-bottom">
                    <span>{r.title} ({r.difficulty})</span>
                    <span className="text-danger fw-semibold">{r.acceptanceRate}%</span>
                  </div>
                ))
              ) : <div className="text-secondary">No submission telemetry yet.</div>}
            </div>
          </div>
        </div>
      )}

      {/* CATEGORIES MANAGEMENT */}
      <div className="p-4 border rounded-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h6 className="fw-bold mb-0">Problem Categories ({categories.length})</h6>
          <button
            type="button"
            className="btn btn-sm px-3 fw-bold d-inline-flex align-items-center gap-1"
            style={{ backgroundColor: '#14213D', color: '#D4A017', borderRadius: '8px' }}
            onClick={() => setCatForm({ name: '', slug: '', description: '', displayOrder: categories.length + 1, isActive: true })}
          >
            <Plus size={14} /> Add Category
          </button>
        </div>

        {catForm && (
          <form onSubmit={handleSaveCategory} className="p-3 border rounded-2 mb-3" style={{ backgroundColor: 'var(--bg-main)', borderColor: '#D4A017' }}>
            <div className="row g-2">
              <div className="col-md-3">
                <input className="form-control form-control-sm" required placeholder="Category Name *" value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} />
              </div>
              <div className="col-md-2">
                <input className="form-control form-control-sm" placeholder="Slug (auto)" value={catForm.slug || ''} onChange={(e) => setCatForm({ ...catForm, slug: e.target.value })} />
              </div>
              <div className="col-md-4">
                <input className="form-control form-control-sm" placeholder="Description" value={catForm.description || ''} onChange={(e) => setCatForm({ ...catForm, description: e.target.value })} />
              </div>
              <div className="col-md-1">
                <input type="number" className="form-control form-control-sm" value={catForm.displayOrder ?? 1} onChange={(e) => setCatForm({ ...catForm, displayOrder: Number(e.target.value) })} />
              </div>
              <div className="col-md-2 d-flex gap-1">
                <button type="submit" disabled={saving} className="btn btn-sm fw-bold" style={{ backgroundColor: '#14213D', color: '#D4A017' }}>Save</button>
                <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setCatForm(null)}>Cancel</button>
              </div>
            </div>
          </form>
        )}

        <div className="d-flex flex-wrap gap-2">
          {categories.map((c) => (
            <div key={c.id} className="px-3 py-1.5 border rounded-2 small d-inline-flex align-items-center gap-2" style={{ backgroundColor: 'var(--bg-main)' }}>
              <strong>{c.name}</strong> <span className="text-secondary">({c.problemCount})</span>
              <button type="button" className="btn btn-sm p-0 text-secondary" onClick={() => setCatForm({ ...c })}><Pencil size={12} /></button>
              <button type="button" className="btn btn-sm p-0 text-danger" onClick={() => handleDeleteCategory(c)}><Trash2 size={12} /></button>
            </div>
          ))}
        </div>
      </div>

      {/* CODING PROBLEMS CRUD */}
      <div className="p-4 border rounded-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h6 className="fw-bold mb-0">Coding Problems ({problems.length})</h6>
          <button
            type="button"
            className="btn btn-sm px-3 fw-bold d-inline-flex align-items-center gap-1"
            style={{ backgroundColor: '#D4A017', color: '#14213D', borderRadius: '8px' }}
            onClick={() => setProbForm(emptyProblem(categories[0]?.id))}
          >
            <Plus size={14} /> Add Coding Problem
          </button>
        </div>

        {probForm && (
          <form onSubmit={handleSaveProblem} className="p-4 border rounded-3 mb-4" style={{ backgroundColor: 'var(--bg-main)', borderColor: '#D4A017' }}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-bold mb-0">{probForm.id ? `Edit Problem #${probForm.id}: ${probForm.title}` : 'Create Coding Problem'}</h6>
              <button type="button" className="btn btn-sm text-secondary" onClick={() => setProbForm(null)}><X size={16} /></button>
            </div>

            <div className="row g-3">
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Title *</label>
                <input className="form-control form-control-sm" required value={probForm.title} onChange={(e) => setProbForm({ ...probForm, title: e.target.value })} />
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">Category *</label>
                <select className="form-select form-select-sm" required value={probForm.categoryId} onChange={(e) => setProbForm({ ...probForm, categoryId: Number(e.target.value) })}>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="col-md-2">
                <label className="form-label small fw-semibold">Difficulty</label>
                <select className="form-select form-select-sm" value={probForm.difficulty} onChange={(e) => setProbForm({ ...probForm, difficulty: e.target.value })}>
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">Supported Languages</label>
                <input className="form-control form-control-sm" value={probForm.supportedLanguages} onChange={(e) => setProbForm({ ...probForm, supportedLanguages: e.target.value })} />
              </div>

              <div className="col-12">
                <label className="form-label small fw-semibold">Description *</label>
                <textarea className="form-control form-control-sm" rows={3} required value={probForm.description} onChange={(e) => setProbForm({ ...probForm, description: e.target.value })} />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Input Format *</label>
                <textarea className="form-control form-control-sm" rows={2} required value={probForm.inputFormat} onChange={(e) => setProbForm({ ...probForm, inputFormat: e.target.value })} />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Output Format *</label>
                <textarea className="form-control form-control-sm" rows={2} required value={probForm.outputFormat} onChange={(e) => setProbForm({ ...probForm, outputFormat: e.target.value })} />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Constraints *</label>
                <textarea className="form-control form-control-sm" rows={2} required value={probForm.constraints} onChange={(e) => setProbForm({ ...probForm, constraints: e.target.value })} />
              </div>

              <div className="col-md-3">
                <label className="form-label small fw-semibold">Expected Time</label>
                <input className="form-control form-control-sm" value={probForm.expectedTimeComplexity || ''} onChange={(e) => setProbForm({ ...probForm, expectedTimeComplexity: e.target.value })} />
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">Expected Space</label>
                <input className="form-control form-control-sm" value={probForm.expectedSpaceComplexity || ''} onChange={(e) => setProbForm({ ...probForm, expectedSpaceComplexity: e.target.value })} />
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">Display Order</label>
                <input type="number" className="form-control form-control-sm" value={probForm.displayOrder ?? 1} onChange={(e) => setProbForm({ ...probForm, displayOrder: Number(e.target.value) })} />
              </div>
              <div className="col-md-3 d-flex align-items-end">
                <div className="form-check">
                  <input id="probActiveChk" type="checkbox" className="form-check-input" checked={Boolean(probForm.isActive)} onChange={(e) => setProbForm({ ...probForm, isActive: e.target.checked })} />
                  <label htmlFor="probActiveChk" className="form-check-label small fw-semibold">Active</label>
                </div>
              </div>

              {/* Starter Code */}
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Starter Code (Java)</label>
                <textarea className="form-control form-control-sm" rows={3} style={{ fontFamily: 'Consolas, monospace', fontSize: '0.78rem' }} value={probForm.starterCodeJava || ''} onChange={(e) => setProbForm({ ...probForm, starterCodeJava: e.target.value })} />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Starter Code (Python)</label>
                <textarea className="form-control form-control-sm" rows={3} style={{ fontFamily: 'Consolas, monospace', fontSize: '0.78rem' }} value={probForm.starterCodePython || ''} onChange={(e) => setProbForm({ ...probForm, starterCodePython: e.target.value })} />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Starter Code (JavaScript)</label>
                <textarea className="form-control form-control-sm" rows={3} style={{ fontFamily: 'Consolas, monospace', fontSize: '0.78rem' }} value={probForm.starterCodeJs || ''} onChange={(e) => setProbForm({ ...probForm, starterCodeJs: e.target.value })} />
              </div>

              {/* Test Cases (Sample + Hidden) */}
              <div className="col-12">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <label className="form-label small fw-bold mb-0">Test Cases ({probForm.testCases.length}) — Sample vs Hidden</label>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary"
                    onClick={() => setProbForm({
                      ...probForm,
                      testCases: [...probForm.testCases, { inputData: '', expectedOutput: '', isSample: false, explanation: '', displayOrder: probForm.testCases.length + 1 }]
                    })}
                  >
                    + Add Test Case
                  </button>
                </div>
                <div className="d-flex flex-column gap-2">
                  {probForm.testCases.map((tc, idx) => (
                    <div key={idx} className="p-2 border rounded-2 row g-2 align-items-center mx-0" style={{ backgroundColor: 'var(--bg-card)' }}>
                      <div className="col-md-4">
                        <textarea className="form-control form-control-sm" rows={2} placeholder="stdin input" value={tc.inputData} onChange={(e) => {
                          const next = [...probForm.testCases];
                          next[idx] = { ...tc, inputData: e.target.value };
                          setProbForm({ ...probForm, testCases: next });
                        }} />
                      </div>
                      <div className="col-md-4">
                        <textarea className="form-control form-control-sm" rows={2} placeholder="expected stdout" value={tc.expectedOutput} onChange={(e) => {
                          const next = [...probForm.testCases];
                          next[idx] = { ...tc, expectedOutput: e.target.value };
                          setProbForm({ ...probForm, testCases: next });
                        }} />
                      </div>
                      <div className="col-md-2">
                        <div className="form-check">
                          <input type="checkbox" className="form-check-input" checked={Boolean(tc.isSample)} onChange={(e) => {
                            const next = [...probForm.testCases];
                            next[idx] = { ...tc, isSample: e.target.checked };
                            setProbForm({ ...probForm, testCases: next });
                          }} />
                          <label className="form-check-label small">{tc.isSample ? 'Sample' : 'Hidden'}</label>
                        </div>
                      </div>
                      <div className="col-md-2 text-end">
                        <button type="button" className="btn btn-sm text-danger" onClick={() => {
                          setProbForm({ ...probForm, testCases: probForm.testCases.filter((_, i) => i !== idx) });
                        }}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 3 Progressive Hints */}
              <div className="col-12">
                <label className="form-label small fw-bold">Progressive Hints (Levels 1–3)</label>
                <div className="row g-2">
                  {probForm.hints.map((h, idx) => (
                    <div key={h.hintLevel} className="col-md-4">
                      <input className="form-control form-control-sm mb-1" placeholder={`Hint ${h.hintLevel} Title`} value={h.title} onChange={(e) => {
                        const next = [...probForm.hints];
                        next[idx] = { ...h, title: e.target.value };
                        setProbForm({ ...probForm, hints: next });
                      }} />
                      <textarea className="form-control form-control-sm" rows={2} placeholder={`Hint ${h.hintLevel} Content`} value={h.content} onChange={(e) => {
                        const next = [...probForm.hints];
                        next[idx] = { ...h, content: e.target.value };
                        setProbForm({ ...probForm, hints: next });
                      }} />
                    </div>
                  ))}
                </div>
              </div>

              {/* Official Solutions */}
              <div className="col-12">
                <label className="form-label small fw-bold">Official Solution &amp; Explanations</label>
                <div className="row g-2">
                  <div className="col-md-6">
                    <textarea className="form-control form-control-sm" rows={2} placeholder="Brute Force Approach" value={probForm.solution?.bruteForceApproach || ''} onChange={(e) => setProbForm({ ...probForm, solution: { ...probForm.solution, bruteForceApproach: e.target.value } })} />
                  </div>
                  <div className="col-md-6">
                    <textarea className="form-control form-control-sm" rows={2} placeholder="Optimized Approach" value={probForm.solution?.optimizedApproach || ''} onChange={(e) => setProbForm({ ...probForm, solution: { ...probForm.solution, optimizedApproach: e.target.value } })} />
                  </div>
                  <div className="col-md-4">
                    <textarea className="form-control form-control-sm" rows={3} placeholder="Official Java Solution" style={{ fontFamily: 'Consolas, monospace', fontSize: '0.76rem' }} value={probForm.solution?.javaSolution || ''} onChange={(e) => setProbForm({ ...probForm, solution: { ...probForm.solution, javaSolution: e.target.value } })} />
                  </div>
                  <div className="col-md-4">
                    <textarea className="form-control form-control-sm" rows={3} placeholder="Official Python Solution" style={{ fontFamily: 'Consolas, monospace', fontSize: '0.76rem' }} value={probForm.solution?.pythonSolution || ''} onChange={(e) => setProbForm({ ...probForm, solution: { ...probForm.solution, pythonSolution: e.target.value } })} />
                  </div>
                  <div className="col-md-4">
                    <textarea className="form-control form-control-sm" rows={3} placeholder="Official JavaScript Solution" style={{ fontFamily: 'Consolas, monospace', fontSize: '0.76rem' }} value={probForm.solution?.javascriptSolution || ''} onChange={(e) => setProbForm({ ...probForm, solution: { ...probForm.solution, javascriptSolution: e.target.value } })} />
                  </div>
                  <div className="col-12">
                    <textarea className="form-control form-control-sm" rows={2} placeholder="Step-by-Step Dry Run" value={probForm.solution?.dryRun || ''} onChange={(e) => setProbForm({ ...probForm, solution: { ...probForm.solution, dryRun: e.target.value } })} />
                  </div>
                </div>
              </div>

              <div className="col-12 d-flex justify-content-end gap-2">
                <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setProbForm(null)}>Cancel</button>
                <button type="submit" disabled={saving} className="btn btn-sm px-4 fw-bold" style={{ backgroundColor: '#14213D', color: '#D4A017' }}>
                  {saving ? 'Saving...' : 'Save Coding Problem'}
                </button>
              </div>
            </div>
          </form>
        )}

        <div className="table-responsive" style={{ maxHeight: '420px' }}>
          <table className="table table-sm table-bordered align-middle mb-0" style={{ fontSize: '0.84rem' }}>
            <thead style={{ backgroundColor: '#14213D', color: '#FFFFFF', position: 'sticky', top: 0 }}>
              <tr>
                <th className="py-2 px-3">#</th>
                <th className="py-2 px-3">Problem Title</th>
                <th className="py-2 px-3">Category</th>
                <th className="py-2 px-3">Difficulty</th>
                <th className="py-2 px-3">Status</th>
                <th className="py-2 px-3 text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {problems.map((p) => (
                <tr key={p.id}>
                  <td className="px-3">{p.displayOrder}</td>
                  <td className="px-3 fw-semibold">{p.title}</td>
                  <td className="px-3">{p.categoryName}</td>
                  <td className="px-3">{p.difficulty}</td>
                  <td className="px-3">{p.isActive ? 'Active' : 'Hidden'}</td>
                  <td className="px-3 text-end">
                    <button type="button" className="btn btn-sm p-1 text-secondary border me-1" onClick={() => openEditProblem(p.id)}><Pencil size={13} /></button>
                    <button type="button" className="btn btn-sm p-1 text-danger border" onClick={() => handleDeleteProblem(p)}><Trash2 size={13} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
