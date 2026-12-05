import React, { useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import { getAdminUsersApi, updateAdminUserRoleApi } from '../../services/adminService';

export default function AdminUsersTab({ currentUserEmail, onNotify }) {
  const [users, setUsers] = useState([]);
  const [query, setQuery] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const loadUsers = async () => {
    try {
      const list = await getAdminUsersApi();
      setUsers(list);
    } catch (err) {
      onNotify('danger', err.response?.data?.message || err.message);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleRoleChange = async (u, nextRole) => {
    if (nextRole === u.role) return;
    setUpdatingId(u.id);
    try {
      await updateAdminUserRoleApi(u.id, nextRole);
      onNotify('success', `Updated role for ${u.email} to ${nextRole}.`);
      await loadUsers();
    } catch (err) {
      onNotify('danger', err.response?.data?.message || err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered = users.filter((u) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (u.fullName || '').toLowerCase().includes(q) || (u.email || '').toLowerCase().includes(q);
  });

  return (
    <div className="p-4 border rounded-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h6 className="fw-bold mb-0" style={{ color: 'var(--text-primary)' }}>
          Registered Accounts ({users.length})
        </h6>
        <div className="input-group input-group-sm" style={{ maxWidth: '280px' }}>
          <span className="input-group-text"><Search size={14} /></span>
          <input
            type="text"
            className="form-control"
            placeholder="Filter by name or email..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="table-responsive">
        <table className="table table-sm table-bordered align-middle mb-0" style={{ fontSize: '0.84rem' }}>
          <thead style={{ backgroundColor: '#14213D', color: '#FFFFFF' }}>
            <tr>
              <th className="py-2 px-3">ID</th>
              <th className="py-2 px-3">Full Name</th>
              <th className="py-2 px-3">Email</th>
              <th className="py-2 px-3">Level</th>
              <th className="py-2 px-3">Role</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((u) => {
              const isSelf = currentUserEmail && u.email?.toLowerCase() === currentUserEmail.toLowerCase();
              return (
                <tr key={u.id}>
                  <td className="px-3">{u.id}</td>
                  <td className="px-3 fw-semibold" style={{ color: 'var(--text-primary)' }}>
                    {u.fullName} {isSelf && <span className="badge bg-warning text-dark ms-1">You</span>}
                  </td>
                  <td className="px-3 text-secondary">{u.email}</td>
                  <td className="px-3">{u.learningLevel || 'BEGINNER'}</td>
                  <td className="px-3" style={{ width: '170px' }}>
                    <select
                      className="form-select form-select-sm"
                      disabled={isSelf || updatingId === u.id}
                      value={u.role || 'ROLE_USER'}
                      onChange={(e) => handleRoleChange(u, e.target.value)}
                    >
                      <option value="ROLE_USER">ROLE_USER</option>
                      <option value="ROLE_ADMIN">ROLE_ADMIN</option>
                    </select>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
