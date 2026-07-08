import React, { useState, useEffect } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { Bell, Search, X, LogOut, User } from 'lucide-react';
import api from '../services/api';

const MainLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [notifCount, setNotifCount] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const fetchNotifCount = async () => {
      try {
        const { data } = await api.get('/notifications');
        setNotifCount(data.filter(n => !n.isRead).length);
      } catch {}
    };
    fetchNotifCount();
    const interval = setInterval(fetchNotifCount, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex min-h-screen bg-brand-bg">
      <Sidebar />

      {/* Main content */}
      <div className="flex-1 ml-64 min-h-screen flex flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between px-6 py-3 border-b border-white/[0.06]"
          style={{ background: 'rgba(2,6,23,0.85)', backdropFilter: 'blur(20px)' }}>
          
          <div className="flex items-center gap-3">
            {/* Search */}
            {searchOpen ? (
              <div className="flex items-center gap-2 animate-fade-up">
                <input
                  autoFocus
                  type="text"
                  placeholder="Search tournaments, teams, players..."
                  className="nexus-input w-72 h-9 text-xs"
                  onBlur={() => setSearchOpen(false)}
                />
                <button onClick={() => setSearchOpen(false)} className="btn-icon text-white/40">
                  <X size={14} />
                </button>
              </div>
            ) : (
              <button onClick={() => setSearchOpen(true)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-white/40 hover:text-white/70 transition-all"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
                <Search size={14} />
                <span className="hidden sm:block">Search...</span>
                <span className="hidden md:block text-[10px] px-1.5 py-0.5 rounded bg-white/10 font-mono">Ctrl+K</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            {/* Notification bell */}
            <Link to="/notifications" className="relative btn-icon text-white/50 hover:text-white">
              <Bell size={18} />
              {notifCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full text-[9px] flex items-center justify-center font-bold text-white"
                  style={{ background: '#ff005c' }}>
                  {notifCount > 9 ? '9+' : notifCount}
                </span>
              )}
            </Link>

            {/* Avatar */}
            <Link to="/profile" className="flex items-center gap-2 group">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm text-white font-heading"
                style={{ background: 'linear-gradient(135deg, #00e7ff, #7c3aed)' }}>
                {user?.name?.charAt(0)?.toUpperCase()}
              </div>
              <span className="hidden md:block text-sm font-medium text-white/70 group-hover:text-white transition-colors">
                {user?.name?.split(' ')[0]}
              </span>
            </Link>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
