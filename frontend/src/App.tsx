import { BrowserRouter, Routes, Route, Navigate, Outlet, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/auth-context';
import { ToastProvider } from './components/toast';

function PrivateRoute({ roles }: { roles?: string[] }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="app-loading" role="status"><span aria-hidden="true" />Checking your campus session…</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/unauthorized" replace />;
  return <Outlet />;
}

export function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/unauthorized" element={<main className="auth-screen"><section className="auth-card"><p className="eyebrow-label">ACCESS CONTROL</p><h1>Not authorized</h1><p>Your account does not have permission to view this page.</p><Link to="/login" className="return-link">Return to sign in</Link></section></main>} />

            <Route element={<PrivateRoute />}>
              <Route path="/student" element={<StudentDashboardPage />} />
              <Route path="/student/resources" element={<ResourceListPage />} />
              <Route path="/student/resources/:id" element={<ResourceDetailPage />} />
              <Route path="/student/bookings" element={<MyBookingsPage />} />
              <Route path="/student/profile" element={<ProfilePage />} />
            </Route>

            <Route element={<PrivateRoute roles={['admin', 'superadmin']} />}>
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="/admin/resources" element={<AdminResourcesPage />} />
              <Route path="/admin/bookings" element={<AdminBookingsPage />} />
              <Route path="/admin/users" element={<AdminUsersPage />} />
              <Route path="/admin/audit" element={<AdminAuditPage />} />
            <Route path="/admin/settings" element={<AdminSettingsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}

import { LoginPage } from './pages/auth/login';
import { RegisterPage } from './pages/auth/register';
import { AdminLoginPage } from './pages/auth/admin-login';
import { StudentDashboardPage } from './pages/student/dashboard';
import { ResourceListPage } from './pages/student/resource-list';
import { ResourceDetailPage } from './pages/student/resource-detail';
import { MyBookingsPage } from './pages/student/my-bookings';
import { ProfilePage } from './pages/student/profile';
import { AdminDashboardPage } from './pages/admin/dashboard';
import { AdminResourcesPage } from './pages/admin/resources';
import { AdminBookingsPage } from './pages/admin/bookings';
import { AdminUsersPage } from './pages/admin/users';
import { AdminAuditPage } from './pages/admin/audit';
import { AdminSettingsPage } from './pages/admin/settings';

export default App;
