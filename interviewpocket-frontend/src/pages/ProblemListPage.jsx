import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Search,
  CheckCircle2,
  Clock,
  Circle,
  Bookmark,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import {
  getPsCategoriesApi,
  getPsProblemsApi,
  addPsBookmarkApi,
  removePsBookmarkApi
} from '../services/problemSolvingService';

export default function ProblemListPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState(searchParams.get('category') || 'ALL');
  const [difficulty, setDifficulty] = useState(searchParams.get('difficulty') || 'ALL');
  const [status, setStatus] = useState(searchParams.get('status') || 'ALL');
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [sort, setSort] = useState('order_asc');
  const [page, setPage] = useState(0);
  const [pageData, setPageData] = useState({ items: [], totalItems: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPsCategoriesApi().then(setCategories).catch(() => setCategories([]));
  }, []);

  const loadProblems = async (targetPage = page) => {
    try {
      setLoading(true);
      const data = await getPsProblemsApi({
        category: category !== 'ALL' ? category : undefined,
        difficulty: difficulty !== 'ALL' ? difficulty : undefined,
        status: status !== 'ALL' ? status : undefined,
        search: search.trim() || undefined,
        sort,
        page: targetPage,
        size: 10
      });
      setPageData(data);
    } catch (err) {
      console.error('Failed to load problems:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(0);
    loadProblems(0);
    const next = {};
    if (category !== 'ALL') next.category = category;
    if (difficulty !== 'ALL') next.difficulty = difficulty;
    if (status !== 'ALL') next.status = status;
    if (search.trim()) next.search = search.trim();
    setSearchParams(next, { replace: true });
  }, [category, difficulty, status, sort]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(0);
    loadProblems(0);
  };

  const handleToggleBookmark = async (p) => {
    try {
      if (p.bookmarked) {
        await removePsBookmarkApi(p.id);
      } else {
        await addPsBookmarkApi(p.id);
      }
      setPageData((prev) => ({
        ...prev,
        items: prev.items.map((item) =>
          item.id === p.id ? { ...item, bookmarked: !item.bookmarked } : item
        )
      }));
    } catch (err) {
      console.error('Bookmark error:', err);
    }
  };

  const getDiffBadge = (d) => {
    if (d === 'Hard') return { bg: 'rgba(220, 38, 38, 0.14)', color: '#DC2626' };
    if (d === 'Medium') return { bg: 'rgba(212, 160, 23, 0.18)', color: '#B4820C' };
    return { bg: 'rgba(22, 163, 74, 0.14)', color: '#16A34A' };
  };

  return (
    <div className="container py-4 py-lg-5" style={{ maxWidth: '1220px' }}>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
        <Link to="/problem-solving" className="text-decoration-none small fw-semibold d-inline-flex align-items-center gap-1.5 text-secondary">
          <ArrowLeft size={15} /> Back to Problem Solving Dashboard
        </Link>
        <span className="small text-secondary fw-semibold">{pageData.totalItems} Matching Problems</span>
      </div>

      {/* Category Pill Bar */}
      <div className="d-flex flex-wrap gap-1.5 mb-3">
        <button
          type="button"
          onClick={() => setCategory('ALL')}
          className="btn btn-sm fw-semibold px-3 py-1"
          style={{
            borderRadius: '999px',
            backgroundColor: category === 'ALL' ? '#14213D' : 'var(--bg-card)',
            color: category === 'ALL' ? '#D4A017' : 'var(--text-primary)',
            border: '1px solid var(--border-color)'
          }}
        >
          All Categories
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCategory(c.slug)}
            className="btn btn-sm fw-semibold px-3 py-1"
            style={{
              borderRadius: '999px',
              backgroundColor: category === c.slug ? '#14213D' : 'var(--bg-card)',
              color: category === c.slug ? '#D4A017' : 'var(--text-primary)',
              border: '1px solid var(--border-color)'
            }}
          >
            {c.name} ({c.problemCount})
          </button>
        ))}
      </div>

      {/* Filter & Search Bar */}
      <div className="p-3 border rounded-3 mb-4 shadow-sm" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
        <form onSubmit={handleSearchSubmit} className="row g-2 align-items-center">
          <div className="col-md-4">
            <div className="input-group input-group-sm">
              <span className="input-group-text"><Search size={14} /></span>
              <input
                type="text"
                className="form-control"
                placeholder="Search problem title..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button type="submit" className="btn fw-semibold" style={{ backgroundColor: '#14213D', color: '#D4A017' }}>
                Search
              </button>
            </div>
          </div>

          <div className="col-6 col-md-2">
            <select className="form-select form-select-sm" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
              <option value="ALL">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>

          <div className="col-6 col-md-3">
            <select className="form-select form-select-sm" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="ALL">All Statuses</option>
              <option value="SOLVED">Solved</option>
              <option value="ATTEMPTED">Attempted</option>
              <option value="UNSOLVED">Unsolved</option>
              <option value="BOOKMARKED">Bookmarked Only</option>
            </select>
          </div>

          <div className="col-md-3">
            <select className="form-select form-select-sm" value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="order_asc">Sort: Curriculum Order</option>
              <option value="title_asc">Sort: Title (A-Z)</option>
              <option value="difficulty_asc">Sort: Difficulty (Easy → Hard)</option>
              <option value="difficulty_desc">Sort: Difficulty (Hard → Easy)</option>
              <option value="acceptance_desc">Sort: Acceptance Rate</option>
            </select>
          </div>
        </form>
      </div>

      {/* Problems Table */}
      <div className="border rounded-3 overflow-hidden shadow-sm" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border" style={{ color: '#14213D' }} role="status" />
          </div>
        ) : pageData.items.length === 0 ? (
          <div className="text-center py-5 text-secondary">
            No problems match the current filter criteria.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead style={{ backgroundColor: '#14213D', color: '#FFFFFF', fontSize: '0.84rem' }}>
                <tr>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Title</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Difficulty</th>
                  <th className="py-2.5 px-3">Acceptance</th>
                  <th className="py-2.5 px-3 text-center">Save</th>
                  <th className="py-2.5 px-3 text-end">Action</th>
                </tr>
              </thead>
              <tbody>
                {pageData.items.map((p) => {
                  const db = getDiffBadge(p.difficulty);
                  return (
                    <tr key={p.id}>
                      <td className="px-3">
                        {p.status === 'SOLVED' ? (
                          <CheckCircle2 size={18} color="#16A34A" title="Solved" />
                        ) : p.status === 'ATTEMPTED' ? (
                          <Clock size={18} color="#D97706" title="Attempted" />
                        ) : (
                          <Circle size={17} className="text-secondary opacity-50" title="Unsolved" />
                        )}
                      </td>
                      <td className="px-3">
                        <Link to={`/problem-solving/problems/${p.slug}`} className="fw-semibold text-decoration-none" style={{ color: 'var(--text-primary)' }}>
                          {p.title}
                        </Link>
                      </td>
                      <td className="px-3 small text-secondary">{p.categoryName}</td>
                      <td className="px-3">
                        <span className="px-2 py-0.5 rounded fw-bold" style={{ fontSize: '0.74rem', backgroundColor: db.bg, color: db.color }}>
                          {p.difficulty}
                        </span>
                      </td>
                      <td className="px-3 small text-secondary">{p.acceptanceRate}%</td>
                      <td className="px-3 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleBookmark(p)}
                          className="btn btn-sm p-1 border-0"
                          title={p.bookmarked ? 'Remove Bookmark' : 'Bookmark Problem'}
                        >
                          <Bookmark size={16} fill={p.bookmarked ? '#D4A017' : 'none'} color={p.bookmarked ? '#D4A017' : '#94A3B8'} />
                        </button>
                      </td>
                      <td className="px-3 text-end">
                        <Link
                          to={`/problem-solving/problems/${p.slug}`}
                          className="btn btn-sm px-3 fw-semibold text-decoration-none"
                          style={{ backgroundColor: '#14213D', color: '#D4A017', borderRadius: '8px', fontSize: '0.78rem' }}
                        >
                          Solve →
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pageData.totalPages > 1 && (
          <div className="d-flex justify-content-between align-items-center px-3 py-2.5 border-top" style={{ borderColor: 'var(--border-color)' }}>
            <span className="small text-secondary">
              Page {page + 1} of {pageData.totalPages}
            </span>
            <div className="d-flex gap-2">
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
                disabled={page <= 0}
                onClick={() => {
                  const np = page - 1;
                  setPage(np);
                  loadProblems(np);
                }}
              >
                <ChevronLeft size={14} /> Prev
              </button>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
                disabled={page >= pageData.totalPages - 1}
                onClick={() => {
                  const np = page + 1;
                  setPage(np);
                  loadProblems(np);
                }}
              >
                Next <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
