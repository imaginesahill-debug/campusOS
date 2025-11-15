import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Admin Pages
import AdminLogin from './pages/AdminLogin';
import AuthPage from './pages/AuthPage';
import AdminDashboard from './pages/AdminDashboard';
import AdminContests from './pages/AdminContests';
import CreateContest from './pages/CreateContest';
import AddQuestions from './pages/AddQuestions';

// User Pages
import UserLanding from './pages/UserLanding';
import RegisterContest from './pages/RegisterContest';
import ContestPage from './pages/ContestPage';
import ResultsPage from './pages/ResultsPage';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<UserLanding />} />
          <Route path="/register/:contestId" element={<RegisterContest />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/contest/:contestId/:registrationId" element={<ContestPage />} />
          <Route path="/results/:contestId" element={<ResultsPage />} />
          <Route path="/results" element={<ResultsPage />} />

          {/* Admin Auth Routes */}
          <Route path="/admin/login" element={<AdminLogin />} />

          {/* Admin Protected Routes */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/contests"
            element={
              <ProtectedRoute>
                <AdminContests />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/create-contest"
            element={
              <ProtectedRoute>
                <CreateContest />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/add-questions/:contestId"
            element={
              <ProtectedRoute>
                <AddQuestions />
              </ProtectedRoute>
            }
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
