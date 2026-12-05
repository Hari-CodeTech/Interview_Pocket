import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import ThemeToggle from './ThemeToggle';
import {
  Menu,
  X,
  User,
  LogOut,
  Home,
  Info,
  LayoutDashboard,
  LogIn,
  UserPlus,
  ChevronDown,
  BookOpen,
  Video,
  Shield,
  Code2
} from 'lucide-react';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const isAdmin = user?.role === 'ROLE_ADMIN';
  const location = useLocation();
  const navigate = useNavigate();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileDropdownRef = useRef(null);

  // Close menus on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsProfileOpen(false);
  }, [location.pathname]);

  // Handle click outside for profile dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    logout();
    setIsProfileOpen(false);
    setIsMobileMenuOpen(false);
    navigate('/login');
  };

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <header
      className="sticky-top border-bottom"
      style={{
        backgroundColor: 'var(--bg-secondary)',
        borderColor: 'var(--border-color)',
        boxShadow: 'var(--navbar-shadow)',
        backdropFilter: 'blur(10px)',
        zIndex: 1030,
        transition: 'background-color 0.25s ease, border-color 0.25s ease'
      }}
    >
      <div className="container-fluid px-3 px-lg-4">
        <div className="d-flex align-items-center justify-content-between" style={{ height: '68px' }}>
          {/* Left: Logo & InterviewPocket Branding */}
          <Link
            to={isAuthenticated ? '/dashboard' : '/'}
            className="text-decoration-none d-flex align-items-center gap-2"
          >
            <div
              className="d-flex align-items-center justify-content-center shadow-sm"
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '12px',
                backgroundColor: '#14213D',
                border: '1.5px solid rgba(212, 160, 23, 0.45)',
                color: '#D4A017'
              }}
            >
              <span className="fw-bold fs-6" style={{ letterSpacing: '0.04em' }}>IP</span>
            </div>
            <div className="d-flex flex-column">
              <span className="fw-bold fs-5 tracking-tight" style={{ color: 'var(--text-primary)', lineHeight: 1.15 }}>
                Interview<span style={{ color: '#D4A017' }}>Pocket</span>
              </span>
              <span style={{ fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.08em', color: 'var(--text-muted)' }}>
                TECHNICAL KNOWLEDGE
              </span>
            </div>
          </Link>

          {/* Right: Desktop Navigation Links & Controls */}
          <div className="d-none d-md-flex align-items-center gap-2">
            {/* Common Navigation Links */}
            <Link
              to="/"
              className="px-3 py-2 text-decoration-none d-flex align-items-center gap-1.5"
              style={{
                fontSize: '0.9rem',
                fontWeight: isActive('/') ? 600 : 500,
                color: isActive('/') ? '#14213D' : 'var(--text-secondary)',
                borderBottom: isActive('/') ? '2px solid #D4A017' : '2px solid transparent',
                borderRadius: '6px 6px 0 0',
                backgroundColor: isActive('/') ? 'rgba(212, 160, 23, 0.08)' : 'transparent',
                transition: 'all 0.15s ease'
              }}
            >
              <Home size={16} color={isActive('/') ? '#D4A017' : 'currentColor'} />
              <span>Home</span>
            </Link>

            <Link
              to="/subjects"
              className="px-3 py-2 text-decoration-none d-flex align-items-center gap-1.5"
              style={{
                fontSize: '0.9rem',
                fontWeight: isActive('/subjects') ? 600 : 500,
                color: isActive('/subjects') ? '#14213D' : 'var(--text-secondary)',
                borderBottom: isActive('/subjects') ? '2px solid #D4A017' : '2px solid transparent',
                borderRadius: '6px 6px 0 0',
                backgroundColor: isActive('/subjects') ? 'rgba(212, 160, 23, 0.08)' : 'transparent',
                transition: 'all 0.15s ease'
              }}
            >
              <BookOpen size={16} color={isActive('/subjects') ? '#D4A017' : 'currentColor'} />
              <span>Subjects</span>
            </Link>

            <Link
              to="/about"
              className="px-3 py-2 text-decoration-none d-flex align-items-center gap-1.5"
              style={{
                fontSize: '0.9rem',
                fontWeight: isActive('/about') ? 600 : 500,
                color: isActive('/about') ? '#14213D' : 'var(--text-secondary)',
                borderBottom: isActive('/about') ? '2px solid #D4A017' : '2px solid transparent',
                borderRadius: '6px 6px 0 0',
                backgroundColor: isActive('/about') ? 'rgba(212, 160, 23, 0.08)' : 'transparent',
                transition: 'all 0.15s ease'
              }}
            >
              <Info size={16} color={isActive('/about') ? '#D4A017' : 'currentColor'} />
              <span>About</span>
            </Link>

            {/* Authenticated State Links */}
            {isAuthenticated ? (
              <>
                <Link
                  to="/dashboard"
                  className="px-3 py-2 text-decoration-none d-flex align-items-center gap-1.5"
                  style={{
                    fontSize: '0.9rem',
                    fontWeight: isActive('/dashboard') ? 600 : 500,
                    color: isActive('/dashboard') ? '#14213D' : 'var(--text-secondary)',
                    borderBottom: isActive('/dashboard') ? '2px solid #D4A017' : '2px solid transparent',
                    borderRadius: '6px 6px 0 0',
                    backgroundColor: isActive('/dashboard') ? 'rgba(212, 160, 23, 0.08)' : 'transparent',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <LayoutDashboard size={16} color={isActive('/dashboard') ? '#D4A017' : 'currentColor'} />
                  <span>Dashboard</span>
                </Link>

                <Link
                  to="/mock-interview"
                  className="px-3 py-2 text-decoration-none d-flex align-items-center gap-1.5"
                  style={{
                    fontSize: '0.9rem',
                    fontWeight: isActive('/mock-interview') ? 600 : 500,
                    color: isActive('/mock-interview') ? '#14213D' : 'var(--text-secondary)',
                    borderBottom: isActive('/mock-interview') ? '2px solid #D4A017' : '2px solid transparent',
                    borderRadius: '6px 6px 0 0',
                    backgroundColor: isActive('/mock-interview') ? 'rgba(212, 160, 23, 0.08)' : 'transparent',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <Video size={16} color={isActive('/mock-interview') ? '#D4A017' : 'currentColor'} />
                  <span>Mock Interview</span>
                  <span className="badge-gold ms-1" style={{ fontSize: '0.65rem', padding: '1px 5px' }}>LIVE</span>
                </Link>

                <Link
                  to="/problem-solving"
                  className="px-3 py-2 text-decoration-none d-flex align-items-center gap-1.5"
                  style={{
                    fontSize: '0.9rem',
                    fontWeight: isActive('/problem-solving') ? 600 : 500,
                    color: isActive('/problem-solving') ? '#14213D' : 'var(--text-secondary)',
                    borderBottom: isActive('/problem-solving') ? '2px solid #D4A017' : '2px solid transparent',
                    borderRadius: '6px 6px 0 0',
                    backgroundColor: isActive('/problem-solving') ? 'rgba(212, 160, 23, 0.08)' : 'transparent',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <Code2 size={16} color={isActive('/problem-solving') ? '#D4A017' : 'currentColor'} />
                  <span>Coding</span>
                </Link>

                {isAdmin && (
                  <Link
                    to="/admin"
                    className="px-3 py-2 text-decoration-none d-flex align-items-center gap-1.5"
                    style={{
                      fontSize: '0.9rem',
                      fontWeight: isActive('/admin') ? 600 : 500,
                      color: isActive('/admin') ? '#14213D' : 'var(--text-secondary)',
                      borderBottom: isActive('/admin') ? '2px solid #D4A017' : '2px solid transparent',
                      borderRadius: '6px 6px 0 0',
                      backgroundColor: isActive('/admin') ? 'rgba(212, 160, 23, 0.08)' : 'transparent',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <Shield size={16} color="#D4A017" />
                    <span>Admin</span>
                  </Link>
                )}

                {/* User Profile Dropdown */}
                <div className="position-relative ms-2" ref={profileDropdownRef}>
                  <button
                    type="button"
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    className="btn btn-sm d-flex align-items-center gap-2 rounded-pill px-2.5 py-1.5 border"
                    style={{
                      backgroundColor: isProfileOpen ? 'rgba(20, 33, 61, 0.06)' : 'var(--bg-card)',
                      borderColor: 'var(--border-color)',
                      color: 'var(--text-primary)',
                      transition: 'all 0.15s ease'
                    }}
                    aria-expanded={isProfileOpen}
                    aria-label="User menu"
                  >
                    <div
                      className="rounded-circle d-flex align-items-center justify-content-center text-white fw-bold"
                      style={{
                        width: '28px',
                        height: '28px',
                        fontSize: '0.72rem',
                        backgroundColor: '#14213D',
                        border: '1px solid rgba(212, 160, 23, 0.5)'
                      }}
                    >
                      {getInitials(user?.fullName)}
                    </div>
                    <span className="fw-semibold small px-1 d-inline-block text-truncate" style={{ maxWidth: '140px' }}>
                      {user?.fullName || 'User'}
                    </span>
                    <ChevronDown
                      size={14}
                      className="text-muted"
                      style={{
                        transform: isProfileOpen ? 'rotate(180deg)' : 'none',
                        transition: 'transform 0.2s ease'
                      }}
                    />
                  </button>

                  {/* Dropdown Menu */}
                  {isProfileOpen && (
                    <div
                      className="shadow-lg border rounded-3 p-2 position-absolute end-0 mt-2"
                      style={{
                        backgroundColor: 'var(--bg-card)',
                        borderColor: 'var(--border-color)',
                        minWidth: '230px',
                        borderRadius: '12px',
                        zIndex: 1050,
                        animation: 'fadeIn 0.15s ease'
                      }}
                    >
                      {/* User Info Header */}
                      <div className="px-3 py-2 mb-2 border-bottom" style={{ borderColor: 'var(--border-color)' }}>
                        <div className="fw-bold small text-truncate" style={{ color: 'var(--text-primary)' }}>
                          {user?.fullName}
                        </div>
                        <div className="text-muted text-truncate" style={{ fontSize: '0.75rem' }}>
                          {user?.email}
                        </div>
                        <div className="mt-1.5">
                          <span className="badge-gold" style={{ fontSize: '0.68rem' }}>
                            {user?.role || 'ROLE_USER'}
                          </span>
                        </div>
                      </div>

                      {/* Dropdown Items: Profile, Admin (if ROLE_ADMIN) & Logout */}
                      <Link
                        to="/dashboard"
                        onClick={() => setIsProfileOpen(false)}
                        className="dropdown-item py-2 px-3 rounded-2 small d-flex align-items-center gap-2 mb-1"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        <User size={15} style={{ color: '#D4A017' }} />
                        <span>Profile & Stats</span>
                      </Link>

                      {isAdmin && (
                        <Link
                          to="/admin"
                          onClick={() => setIsProfileOpen(false)}
                          className="dropdown-item py-2 px-3 rounded-2 small d-flex align-items-center gap-2 mb-1"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          <Shield size={15} style={{ color: '#D4A017' }} />
                          <span>Admin Portal</span>
                        </Link>
                      )}

                      <button
                        type="button"
                        onClick={handleLogout}
                        className="dropdown-item py-2 px-3 rounded-2 small d-flex align-items-center gap-2 text-danger w-100 btn text-start"
                      >
                        <LogOut size={15} />
                        <span>Logout</span>
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              /* Logged Out State Links */
              <>
                <Link
                  to="/login"
                  className="px-3 py-2 text-decoration-none d-flex align-items-center gap-1.5 rounded-3 fw-medium"
                  style={{
                    fontSize: '0.9rem',
                    color: isActive('/login') ? '#14213D' : 'var(--text-secondary)'
                  }}
                >
                  <LogIn size={16} />
                  <span>Sign In</span>
                </Link>

                <Link
                  to="/register"
                  className="btn-navy ms-1"
                  style={{
                    fontSize: '0.88rem',
                    height: '38px',
                    padding: '0 1rem'
                  }}
                >
                  <UserPlus size={15} />
                  <span>Register</span>
                </Link>
              </>
            )}

            {/* Dark/Light Theme Toggle */}
            <div className="ms-2 ps-2 border-start" style={{ borderColor: 'var(--border-color)' }}>
              <ThemeToggle />
            </div>
          </div>

          {/* Mobile Menu Button */}
          <div className="d-flex d-md-none align-items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary p-2 rounded-3 border"
              style={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle navigation"
            >
              {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {isMobileMenuOpen && (
          <div
            className="d-md-none py-3 border-top"
            style={{
              borderColor: 'var(--border-color)',
              animation: 'fadeIn 0.2s ease'
            }}
          >
            <div className="d-flex flex-column gap-1">
              <Link
                to="/"
                className="px-3 py-2 rounded-3 text-decoration-none fw-medium d-flex align-items-center gap-2"
                style={{
                  color: isActive('/') ? '#14213D' : 'var(--text-primary)',
                  backgroundColor: isActive('/') ? 'rgba(212, 160, 23, 0.1)' : 'transparent'
                }}
              >
                <Home size={18} color="#D4A017" />
                <span>Home</span>
              </Link>

              <Link
                to="/subjects"
                className="px-3 py-2 rounded-3 text-decoration-none fw-medium d-flex align-items-center gap-2"
                style={{
                  color: isActive('/subjects') ? '#14213D' : 'var(--text-primary)',
                  backgroundColor: isActive('/subjects') ? 'rgba(212, 160, 23, 0.1)' : 'transparent'
                }}
              >
                <BookOpen size={18} color="#D4A017" />
                <span>Subjects</span>
              </Link>

              <Link
                to="/about"
                className="px-3 py-2 rounded-3 text-decoration-none fw-medium d-flex align-items-center gap-2"
                style={{
                  color: isActive('/about') ? '#14213D' : 'var(--text-primary)',
                  backgroundColor: isActive('/about') ? 'rgba(212, 160, 23, 0.1)' : 'transparent'
                }}
              >
                <Info size={18} color="#D4A017" />
                <span>About</span>
              </Link>

              {isAuthenticated ? (
                <>
                  <Link
                    to="/dashboard"
                    className="px-3 py-2 rounded-3 text-decoration-none fw-medium d-flex align-items-center gap-2"
                    style={{
                      color: isActive('/dashboard') ? '#14213D' : 'var(--text-primary)',
                      backgroundColor: isActive('/dashboard') ? 'rgba(212, 160, 23, 0.1)' : 'transparent'
                    }}
                  >
                    <LayoutDashboard size={18} color="#D4A017" />
                    <span>Dashboard</span>
                  </Link>

                  <Link
                    to="/mock-interview"
                    className="px-3 py-2 rounded-3 text-decoration-none fw-medium d-flex align-items-center gap-2"
                    style={{
                      color: isActive('/mock-interview') ? '#14213D' : 'var(--text-primary)',
                      backgroundColor: isActive('/mock-interview') ? 'rgba(212, 160, 23, 0.1)' : 'transparent'
                    }}
                  >
                    <Video size={18} color="#D4A017" />
                    <span>Virtual Mock Interview</span>
                  </Link>

                  <Link
                    to="/problem-solving"
                    className="px-3 py-2 rounded-3 text-decoration-none fw-medium d-flex align-items-center gap-2"
                    style={{
                      color: isActive('/problem-solving') ? '#14213D' : 'var(--text-primary)',
                      backgroundColor: isActive('/problem-solving') ? 'rgba(212, 160, 23, 0.1)' : 'transparent'
                    }}
                  >
                    <Code2 size={18} color="#D4A017" />
                    <span>Problem Solving Studio</span>
                  </Link>

                  {isAdmin && (
                    <Link
                      to="/admin"
                      className="px-3 py-2 rounded-3 text-decoration-none fw-medium d-flex align-items-center gap-2"
                      style={{
                        color: isActive('/admin') ? '#14213D' : 'var(--text-primary)',
                        backgroundColor: isActive('/admin') ? 'rgba(212, 160, 23, 0.1)' : 'transparent'
                      }}
                    >
                      <Shield size={18} color="#D4A017" />
                      <span>Admin Portal</span>
                    </Link>
                  )}

                  <div className="border-top my-2 pt-2" style={{ borderColor: 'var(--border-color)' }}>
                    <div className="px-3 py-1 small text-muted">
                      Signed in as <strong>{user?.fullName || user?.email}</strong>
                    </div>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="btn btn-sm btn-outline-danger w-100 text-start px-3 py-2 rounded-3 d-flex align-items-center gap-2 mt-2"
                    >
                      <LogOut size={16} />
                      <span>Logout</span>
                    </button>
                  </div>
                </>
              ) : (
                <div className="border-top my-2 pt-2 d-flex flex-column gap-2" style={{ borderColor: 'var(--border-color)' }}>
                  <Link
                    to="/login"
                    className="btn btn-sm btn-outline-secondary w-100 text-center py-2 rounded-3 fw-semibold"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    className="btn-navy w-100 text-center py-2"
                  >
                    Create Account
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
