import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import ProtectedRoute from './components/common/ProtectedRoute';
import AdminRoute from './components/common/AdminRoute';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import CoreJavaPage from './pages/CoreJavaPage';
import SubjectsPage from './pages/SubjectsPage';
import SubjectDetailPage from './pages/SubjectDetailPage';
import MySQLQueryBoxPage from './pages/MySQLQueryBoxPage';
import TopicDetailPage from './pages/TopicDetailPage';
import GoogleAuthPopupPage from './pages/GoogleAuthPopupPage';
import MockInterviewConfigPage from './pages/MockInterviewConfigPage';
import VirtualInterviewRoomPage from './pages/VirtualInterviewRoomPage';
import MockInterviewReportPage from './pages/MockInterviewReportPage';
import AdminPortalPage from './pages/AdminPortalPage';
import ProblemSolvingDashboardPage from './pages/ProblemSolvingDashboardPage';
import ProblemListPage from './pages/ProblemListPage';
import ProblemWorkspacePage from './pages/ProblemWorkspacePage';
import ProblemAssessmentsPage from './pages/ProblemAssessmentsPage';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('InterviewPocket ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="container py-5 text-center">
          <div className="p-5 mx-auto border shadow-sm" style={{ maxWidth: '600px', backgroundColor: 'var(--bg-card)', borderRadius: '12px', borderColor: 'var(--border-color)' }}>
            <div className="fs-1 text-danger mb-3">⚠️</div>
            <h3 className="fw-bold mb-2" style={{ color: 'var(--text-primary)' }}>Something went wrong</h3>
            <p className="text-secondary mb-3">{this.state.error?.message || 'An unexpected rendering error occurred.'}</p>
            <button className="btn btn-navy" style={{ borderRadius: '12px' }} onClick={() => window.location.reload()}>
              Reload InterviewPocket
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function AppContent() {
  const location = useLocation();
  const isPopup = location.pathname === '/google-auth-popup';

  if (isPopup) {
    return (
      <Routes>
        <Route path="/google-auth-popup" element={<GoogleAuthPopupPage />} />
      </Routes>
    );
  }

  return (
    <div className="d-flex flex-column min-vh-100" style={{ backgroundColor: 'var(--bg-main)' }}>
      <Navbar />
      <main className="flex-grow-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signin" element={<Navigate to="/login" replace />} />
          <Route path="/register" element={<RegisterPage />} />
                
                {/* Protected Routes */}
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <DashboardPage />
                    </ProtectedRoute>
                  }
                />
                
                {/* Dedicated Core Java Subject Module */}
                <Route
                  path="/subjects/core-java"
                  element={
                    <ProtectedRoute>
                      <CoreJavaPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/core-java"
                  element={<Navigate to="/subjects/core-java" replace />}
                />

                {/* General Subjects & Topics */}
                <Route
                  path="/subjects"
                  element={
                    <ProtectedRoute>
                      <SubjectsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/subjects/mysql/query-box"
                  element={
                    <ProtectedRoute>
                      <MySQLQueryBoxPage />
                    </ProtectedRoute>
                  }
                />
                <Route path="/subjects/problem-solving" element={<Navigate to="/problem-solving" replace />} />
                <Route
                  path="/problem-solving"
                  element={
                    <ProtectedRoute>
                      <ProblemSolvingDashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/problem-solving/problems"
                  element={
                    <ProtectedRoute>
                      <ProblemListPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/problem-solving/problems/:slug"
                  element={
                    <ProtectedRoute>
                      <ProblemWorkspacePage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/problem-solving/assessments"
                  element={
                    <ProtectedRoute>
                      <ProblemAssessmentsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/subjects/:slug"
                  element={
                    <ProtectedRoute>
                      <SubjectDetailPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/subjects/:slug/topics/:topicSlug"
                  element={
                    <ProtectedRoute>
                      <TopicDetailPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/subjects/:slug/topics/:topicSlug/:section"
                  element={
                    <ProtectedRoute>
                      <TopicDetailPage />
                    </ProtectedRoute>
                  }
                />

                {/* Virtual Mock Interview Routes */}
                <Route
                  path="/mock-interview"
                  element={
                    <ProtectedRoute>
                      <MockInterviewConfigPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/mock-interview/room/:id"
                  element={
                    <ProtectedRoute>
                      <VirtualInterviewRoomPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/mock-interview/report/:id"
                  element={
                    <ProtectedRoute>
                      <MockInterviewReportPage />
                    </ProtectedRoute>
                  }
                />

                {/* Admin Maintenance Portal */}
                <Route
                  path="/admin"
                  element={
                    <AdminRoute>
                      <AdminPortalPage />
                    </AdminRoute>
                  }
                />

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <Footer />
          </div>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
