import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Attendance from './pages/Attendance';
import Employees from './pages/Employees';
import Tasks from './pages/Tasks';
import Leave from './pages/Leave';
import Shifts from './pages/Shifts';
import Profile from './pages/Profile';

// Protected Route Component
const ProtectedRoute = ({ children, roles }) => {
    const { user, loading } = useAuth();

    if (loading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', opacity: 0.5 }}>Loading...</div>;
    if (!user) return <Navigate to="/login" replace />;
    if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;

    return <Layout>{children}</Layout>;
};

function App() {
    return (
        <AuthProvider>
            <Router>
                <Routes>
                    {/* Public */}
                    <Route path="/login" element={<Login />} />

                    {/* All roles */}
                    <Route path="/dashboard" element={
                        <ProtectedRoute roles={['Admin', 'HR', 'Employee']}>
                            <Dashboard />
                        </ProtectedRoute>
                    } />

                    <Route path="/leave" element={
                        <ProtectedRoute roles={['Admin', 'HR', 'Employee']}>
                            <Leave />
                        </ProtectedRoute>
                    } />

                    {/* Admin only */}
                    <Route path="/employees" element={
                        <ProtectedRoute roles={['Admin']}>
                            <Employees />
                        </ProtectedRoute>
                    } />

                    {/* HR + Employee */}
                    <Route path="/tasks" element={
                        <ProtectedRoute roles={['HR', 'Employee', 'Admin']}>
                            <Tasks />
                        </ProtectedRoute>
                    } />

                    <Route path="/shifts" element={
                        <ProtectedRoute roles={['HR', 'Employee', 'Admin']}>
                            <Shifts />
                        </ProtectedRoute>
                    } />

                    <Route path="/profile" element={
                        <ProtectedRoute roles={['HR', 'Employee', 'Admin']}>
                            <Profile />
                        </ProtectedRoute>
                    } />

                    {/* Employee only */}
                    <Route path="/attendance" element={
                        <ProtectedRoute roles={['Employee']}>
                            <Attendance />
                        </ProtectedRoute>
                    } />

                    {/* Default */}
                    <Route path="/" element={<Navigate to="/dashboard" replace />} />
                    <Route path="*" element={<Navigate to="/dashboard" replace />} />
                </Routes>
            </Router>
        </AuthProvider>
    );
}

export default App;
