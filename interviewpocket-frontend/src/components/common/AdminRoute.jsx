import React from 'react';
import { Navigate, Link, useLocation } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function AdminRoute({ children }) {
  const { user, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="d-flex align-items-center justify-content-center py-5">
        <div className="spinner-border" role="status" style={{ color: '#14213D' }}>
          <span className="visually-hidden">Checking administrator session...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  const isAdmin =
    user?.role === 'ROLE_ADMIN' ||
    (Array.isArray(user?.roles) && user.roles.includes('ROLE_ADMIN'));

  if (!isAdmin) {
    return (
      <div className="container py-5" style={{ maxWidth: '560px' }}>
        <div
          className="p-5 border text-center shadow-sm"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-color)',
            borderRadius: '12px'
          }}
        >
          <ShieldAlert size={42} color="#DC2626" className="mb-3" />
          <h3 className="fw-bold mb-2" style={{ color: 'var(--text-primary)' }}>
            Administrator Access Required
          </h3>
          <p className="text-secondary small mb-4">
            Your signed-in account ({user?.email}) has role <code>{user?.role || 'ROLE_USER'}</code>. Only <code>ROLE_ADMIN</code> accounts can maintain curriculum content and users.
          </p>
          <Link to="/dashboard" className="btn-navy px-4 py-2 d-inline-flex align-items-center gap-2 text-decoration-none">
            <ArrowLeft size={15} /> Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return children;
}
