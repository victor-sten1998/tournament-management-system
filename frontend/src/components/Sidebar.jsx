import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Trophy, Users, Activity, BarChart2,
  ShieldAlert, LogOut, ChevronRight, User, Bell, Settings,
  Zap, Target, Star
} from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path) =>
    location.pathname === path || location.pathname.startsWith(path + '/');

  const baseLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Tournaments', path: '/tournaments', icon: Trophy },
    { name: 'Teams', path: '/teams', icon: Users },
    { name: 'Players', path: '/players', icon: Star },
    { name: 'Match Center', path: '/matches', icon: Activity },
    { name: 'Analytics', path: '/analytics', icon: BarChart2 },
  ];

  const adminLinks = [
    { name: 'Admin Panel', path: '/admin', icon: ShieldAlert },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  const managerLinks = [
    { name: 'My Tournaments', path: '/my-tournaments', icon: Target },
  ];

  const links = [
    ...baseLinks,
    ...(user?.role === 'Admin' ? adminLinks : []),
    ...(user?.role === 'Tournament Manager' ? managerLinks : []),
  ];

  const roleColor = {
    Admin: 'badge-red',
    'Tournament Manager': 'badge-cyan',
    'Team Manager': 'badge-violet',
    User: 'badge-green',
  };

  const roleLabel = {
    Admin: '⚡ Admin',
    'Tournament Manager': '🏆 Manager',
    'Team Manager': '🛡️ Team Mgr',
    User: '👤 User',
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="sidebar w-64 h-screen fixed left-0 top-0 flex flex-col z-40 overflow-hidden">
      {/* Logo */}
      <div className="p-5 border-b border-white/[0.06]">
        <Link to="/dashboard" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: 'linear-gradient(135deg, #00e7ff, #7c3aed)' }}>
            <Zap size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-base font-black tracking-tight text-white font-heading">NEXUS<span className="text-cyan-400">.</span>SPORTS</h1>
            <p className="text-[9px] text-white/30 font-mono uppercase tracking-widest">Platform v2.0</p>
          </div>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        <p className="text-[10px] font-bold text-white/25 uppercase tracking-widest px-3 py-2 font-mono">Navigation</p>
        {links.map(({ name, path, icon: Icon }) => (
          <Link key={path} to={path}>
            <div className={`sidebar-link group ${isActive(path) ? 'active' : ''}`}>
              <Icon size={16} className="shrink-0 transition-colors" />
              <span className="flex-1">{name}</span>
              {isActive(path) && <ChevronRight size={14} className="text-cyan-400 opacity-70" />}
            </div>
          </Link>
        ))}
      </nav>

      {/* User */}
      <div className="p-3 border-t border-white/[0.06]">
        <Link to="/profile">
          <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/05 transition-all mb-2 cursor-pointer group">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm text-white font-heading shrink-0"
              style={{ background: 'linear-gradient(135deg, #00e7ff40, #7c3aed40)', border: '1px solid rgba(0,231,255,0.2)' }}>
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate leading-tight">{user?.name}</p>
              <span className={`${roleColor[user?.role] || 'badge-gray'} badge text-[10px] mt-0.5`}>
                {roleLabel[user?.role] || user?.role}
              </span>
            </div>
            <User size={14} className="text-white/20 group-hover:text-white/50 transition-colors" />
          </div>
        </Link>
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 text-red-400 hover:bg-red-500/10 hover:text-red-300"
        >
          <LogOut size={15} />
          Sign Out
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
