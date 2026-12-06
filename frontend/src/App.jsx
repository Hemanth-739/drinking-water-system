import React from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

import PublicHomePage from './pages/PublicHomePage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import SampleLookupPage from './pages/SampleLookupPage';

import UserDashboardPage from './pages/user/UserDashboardPage';
import SubmitComplaintPage from './pages/user/SubmitComplaintPage';
import MyComplaintsPage from './pages/user/MyComplaintsPage';
import UserNotificationsPage from './pages/user/UserNotificationsPage';

import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminComplaintsPage from './pages/admin/AdminComplaintsPage';
import AdminSourcesPage from './pages/admin/AdminSourcesPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';

function AppLayout() {
  const { pathname } = useLocation();
  const isLanding = pathname === '/';

  return (
    <div
      className={`min-h-screen flex flex-col ${
        isLanding
          ? 'bg-gradient-to-br from-slate-900 via-sky-950 to-teal-900 text-white'
          : 'bg-slate-50 text-slate-900'
      }`}
    >
      <Navbar />
      <main className={isLanding ? 'flex-1 flex flex-col' : 'flex-1'}>
        <Routes>
          <Route path="/" element={<PublicHomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/lookup" element={<SampleLookupPage />} />

          {/* Citizen / User Portal */}
          <Route
            path="/user/dashboard"
            element={
              <ProtectedRoute allowedRoles={['user']}>
                <UserDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/user/submit"
            element={
              <ProtectedRoute allowedRoles={['user']}>
                <SubmitComplaintPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/user/complaints"
            element={
              <ProtectedRoute allowedRoles={['user']}>
                <MyComplaintsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/user/notifications"
            element={
              <ProtectedRoute allowedRoles={['user']}>
                <UserNotificationsPage />
              </ProtectedRoute>
            }
          />

          {/* Admin Portal */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/complaints"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminComplaintsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/sources"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminSourcesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminUsersPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <footer
        className={`border-t border-white/10 py-4 text-center text-xs ${
          isLanding
            ? 'bg-slate-950/20 text-sky-100/75'
            : 'bg-gradient-to-r from-slate-900 via-sky-950 to-teal-900 text-sky-100/80'
        }`}
      >
        Drinking Water Quality Improvement System • Community Service Project (VVIT) • Educational
        Monitoring &amp; Complaint Management Portal
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </AuthProvider>
  );
}
