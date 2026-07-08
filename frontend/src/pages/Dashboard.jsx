import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, BarChart, Bar, ResponsiveContainer, Legend
} from 'recharts';
import {
  Trophy, Users, Activity, DollarSign, Clock, CheckCircle,
  TrendingUp, Flame, AlertCircle, ChevronRight, Zap
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const COLORS = ['#00e7ff', '#7c3aed', '#ff005c', '#10b981', '#f59e0b', '#ec4899'];

const KPICard = ({ icon: Icon, label, value, sub, color, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.4 }}
    className="stat-card"
  >
    <div className="flex items-start justify-between mb-4">
      <div className="w-11 h-11 rounded-xl flex items-center justify-center"
        style={{ background: `${color}18`, border: `1px solid ${color}30` }}>
        <Icon size={20} style={{ color }} />
      </div>
      <span className="text-xs font-semibold text-emerald-400">↑ Live</span>
    </div>
    <p className="text-white/50 text-xs font-medium uppercase tracking-wider mb-1">{label}</p>
    <p className="text-3xl font-black text-white font-heading">{value ?? '—'}</p>
    {sub && <p className="text-white/30 text-xs mt-1">{sub}</p>}
  </motion.div>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card p-3 text-xs">
      <p className="text-white/60 mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>{p.name}: <strong>{p.value}</strong></p>
      ))}
    </div>
  );
};

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/stats')
      .then(r => setData(r.data))
      .catch(e => console.error('Dashboard error:', e))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="space-y-6 animate-pulse">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-36 rounded-2xl" />)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {[...Array(2)].map((_, i) => <div key={i} className="skeleton h-64 rounded-2xl" />)}
      </div>
    </div>
  );

  const { kpis = {}, liveMatches = [], pendingApprovals = [], recentMatches = [], charts = {} } = data || {};

  const isAdmin = user?.role === 'Super Admin' || user?.role === 'Admin';
  const isManager = user?.role === 'Organizer' || user?.role === 'Tournament Manager';

  return (
    <div className="space-y-6">
      {/* Hero */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-6 relative overflow-hidden">
        <div className="absolute inset-0" style={{
          background: 'radial-gradient(ellipse at 80% 50%, rgba(124,58,237,0.08) 0%, transparent 60%), radial-gradient(ellipse at 20% 50%, rgba(0,231,255,0.06) 0%, transparent 60%)'
        }} />
        <div className="relative flex items-center justify-between">
          <div>
            <p className="text-white/40 text-sm mb-1 font-mono">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
            <h1 className="text-2xl font-black font-heading text-white">
              Welcome back, <span style={{ color: '#00e7ff' }}>{user?.name?.split(' ')[0]}</span> 👋
            </h1>
            <p className="text-white/40 text-sm mt-1">
              {isAdmin ? 'Full platform overview' : isManager ? 'Your tournament command center' : 'Your sports activity feed'}
            </p>
          </div>
          <div className="hidden md:flex items-center gap-2 px-4 py-2 rounded-xl"
            style={{ background: 'rgba(0,231,255,0.06)', border: '1px solid rgba(0,231,255,0.15)' }}>
            <div className="live-dot" />
            <span className="text-xs text-cyan-400 font-semibold font-mono">
              {liveMatches.length > 0 ? `${liveMatches.length} LIVE` : 'SYSTEM ONLINE'}
            </span>
          </div>
        </div>
      </motion.div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard icon={Trophy} label="Total Tournaments" value={kpis.totalTournaments ?? 0} sub={`${kpis.activeTournaments ?? 0} active`} color="#00e7ff" delay={0.05} />
        <KPICard icon={Users} label={isAdmin ? 'Total Teams' : 'My Teams'} value={kpis.totalTeams ?? 0} sub={`${kpis.totalPlayers ?? 0} players`} color="#7c3aed" delay={0.1} />
        <KPICard icon={Activity} label="Matches Completed" value={kpis.matchesCompleted ?? 0} sub={`${kpis.upcomingMatches ?? 0} upcoming`} color="#10b981" delay={0.15} />
        {(isAdmin || isManager) ? (
          <KPICard icon={DollarSign} label="Revenue" value={`$${(kpis.revenue || 0).toLocaleString()}`} sub="Entry fees collected" color="#ff005c" delay={0.2} />
        ) : (
          <KPICard icon={TrendingUp} label="Win Rate" value={kpis.matchesCompleted ? `${Math.round((kpis.matchesWon || 0) / kpis.matchesCompleted * 100)}%` : 'N/A'} sub="Overall performance" color="#ff005c" delay={0.2} />
        )}
      </div>

      {/* Charts Row */}
      {(isAdmin || isManager) && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Registration Trend */}
          <div className="glass-card p-5 lg:col-span-2">
            <h3 className="section-title mb-4">Tournament Registrations</h3>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={charts.registrationTrend?.length ? charts.registrationTrend : [
                { month: 'Jan', tournaments: 2 }, { month: 'Feb', tournaments: 4 },
                { month: 'Mar', tournaments: 3 }, { month: 'Apr', tournaments: 6 },
                { month: 'May', tournaments: 5 }, { month: 'Jun', tournaments: 8 },
              ]}>
                <defs>
                  <linearGradient id="gradCyan" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00e7ff" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#00e7ff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="month" tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="tournaments" stroke="#00e7ff" strokeWidth={2} fill="url(#gradCyan)" name="Tournaments" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Sport Distribution */}
          <div className="glass-card p-5">
            <h3 className="section-title mb-4">Sport Distribution</h3>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={charts.sportDistribution?.length ? charts.sportDistribution : [
                    { name: 'Football', value: 5 }, { name: 'Cricket', value: 3 },
                    { name: 'Basketball', value: 2 }, { name: 'Esports', value: 4 },
                  ]}
                  cx="50%" cy="50%" innerRadius={55} outerRadius={80}
                  dataKey="value" paddingAngle={3}
                >
                  {(charts.sportDistribution || [{ name: 'Football', value: 5 }, { name: 'Cricket', value: 3 }, { name: 'Basketball', value: 2 }, { name: 'Esports', value: 4 }]).map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend iconType="circle" iconSize={8}
                  formatter={(v) => <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: 11 }}>{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Live Matches */}
        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-title flex items-center gap-2">
              <span className="live-dot" />Live Matches
            </h3>
            <button onClick={() => navigate('/matches')} className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1">
              View all <ChevronRight size={12} />
            </button>
          </div>
          {liveMatches.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <Flame size={32} className="text-white/10 mb-3" />
              <p className="text-white/30 text-sm">No live matches right now</p>
            </div>
          ) : liveMatches.map((m) => (
            <div key={m._id} className="flex items-center justify-between p-3 rounded-xl mb-2"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div className="flex-1">
                <p className="text-xs text-white/40 mb-1">{m.tournament?.name}</p>
                <p className="text-sm font-semibold text-white">{m.teamA?.name} <span className="text-cyan-400 mx-2">{m.scoreA}–{m.scoreB}</span> {m.teamB?.name}</p>
              </div>
              <span className="badge-red badge text-[10px]">● LIVE</span>
            </div>
          ))}
        </div>

        {/* Pending Approvals (Admin/Manager) or Recent Matches (User) */}
        {(isAdmin || isManager) ? (
          <div className="glass-card p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="section-title flex items-center gap-2">
                <AlertCircle size={16} className="text-yellow-400" /> Pending Approvals
              </h3>
              <button onClick={() => navigate('/teams')} className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1">
                Manage <ChevronRight size={12} />
              </button>
            </div>
            {pendingApprovals.length === 0 ? (
              <div className="flex flex-col items-center py-10">
                <CheckCircle size={32} className="text-emerald-400/30 mb-3" />
                <p className="text-white/30 text-sm">All caught up!</p>
              </div>
            ) : pendingApprovals.slice(0, 5).map(team => (
              <div key={team._id} className="flex items-center justify-between p-3 rounded-xl mb-2"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div>
                  <p className="text-sm font-semibold text-white">{team.name}</p>
                  <p className="text-xs text-white/40">{team.tournament?.name} · {team.manager?.name}</p>
                </div>
                <span className="badge-yellow badge text-[10px]">Pending</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="glass-card p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="section-title">Recent Matches</h3>
              <button onClick={() => navigate('/matches')} className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1">
                View all <ChevronRight size={12} />
              </button>
            </div>
            {recentMatches.length === 0 ? (
              <div className="flex flex-col items-center py-10">
                <Activity size={32} className="text-white/10 mb-3" />
                <p className="text-white/30 text-sm">No recent matches</p>
              </div>
            ) : recentMatches.map(m => (
              <div key={m._id} className="flex items-center justify-between p-3 rounded-xl mb-2"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div>
                  <p className="text-xs text-white/40 mb-0.5">{m.tournament?.name}</p>
                  <p className="text-sm font-semibold text-white">{m.teamA?.name} <span className="text-cyan-400">{m.scoreA}–{m.scoreB}</span> {m.teamB?.name}</p>
                </div>
                <span className="badge-green badge text-[10px]">FT</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Revenue chart for admin */}
      {isAdmin && charts.revenueData?.length > 0 && (
        <div className="glass-card p-5">
          <h3 className="section-title mb-4">Revenue by Tournament</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={charts.revenueData} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="revenue" fill="url(#barGrad)" radius={[6, 6, 0, 0]} name="Revenue $">
                <defs>
                  <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7c3aed" />
                    <stop offset="100%" stopColor="#00e7ff" />
                  </linearGradient>
                </defs>
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
