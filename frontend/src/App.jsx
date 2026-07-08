import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AnalyticsReport from './pages/AnalyticsReport';
import Tournaments from './pages/Tournaments';
import TournamentDashboard from './pages/TournamentDashboard';
import Teams from './pages/Teams';
import Players from './pages/Players';
import Matches from './pages/Matches';
import AdminPanel from './pages/AdminPanel';
import Notifications from './pages/Notifications';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import MyTournaments from './pages/MyTournaments';
import { useAuth } from './context/AuthContext';

const ProtectedRoute = ({ children, requiredRole }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#020617' }}>
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center animate-pulse"
            style={{ background: 'linear-gradient(135deg, #00e7ff20, #7c3aed20)' }}>
            <div className="w-5 h-5 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
          </div>
          <p className="text-white/30 text-sm font-mono">NEXUS.SPORTS initializing...</p>
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (requiredRole && user.role !== requiredRole) return <Navigate to="/dashboard" replace />;
  return children;
};

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route path="/" element={
        <ProtectedRoute><MainLayout /></ProtectedRoute>
      }>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="tournaments" element={<Tournaments />} />
        <Route path="tournaments/:slug" element={<TournamentDashboard />} />
        <Route path="teams" element={<Teams />} />
        <Route path="players" element={<Players />} />
        <Route path="matches" element={<Matches />} />
        <Route path="analytics" element={<AnalyticsReport />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="profile" element={<Profile />} />
        <Route path="settings" element={<Settings />} />
        <Route path="admin" element={<AdminPanel />} />
        <Route path="my-tournaments" element={<MyTournaments />} />
        {/* Catch-all inside layout */}
        <Route path="*" element={
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <p className="text-6xl font-black font-heading text-white/10 mb-4">404</p>
            <p className="text-white/40 text-lg">Page not found</p>
            <a href="/dashboard" className="btn-primary mt-6">Go Home</a>
          </div>
        } />
      </Route>

      {/* Global 404 */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
