import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Activity, Search, Play, Pause, CheckCircle, Clock, X, Filter } from 'lucide-react';
import api from '../services/api';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

const statusBadge = (s) => {
  const cfg = {
    Scheduled: { cls: 'badge-gray', icon: <Clock size={10} /> },
    Ongoing: { cls: 'badge-green', icon: <div className="live-dot scale-75" /> },
    Paused: { cls: 'badge-yellow', icon: <Pause size={10} /> },
    Completed: { cls: 'badge-violet', icon: <CheckCircle size={10} /> },
    Cancelled: { cls: 'badge-red', icon: <X size={10} /> },
  };
  const c = cfg[s] || { cls: 'badge-gray', icon: null };
  return <span className={`badge ${c.cls}`}>{c.icon}{s}</span>;
};

const Matches = () => {
  const { user } = useAuth();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const isManager = ['Super Admin', 'Organizer', 'Admin', 'Tournament Manager', 'Referee'].includes(user?.role);

  useEffect(() => {
    const fetch = async () => {
      try {
        const params = statusFilter ? `?status=${statusFilter}` : '';
        const { data } = await api.get(`/matches${params}`);
        setMatches(data);
      } catch { toast.error('Failed to load matches'); }
      finally { setLoading(false); }
    };
    fetch();
  }, [statusFilter]);

  const controlMatch = async (id, action) => {
    try {
      await api.put(`/matches/${id}/control`, { action });
      const { data } = await api.get(`/matches${statusFilter ? `?status=${statusFilter}` : ''}`);
      setMatches(data);
      toast.success(`Match ${action}ed`);
    } catch { toast.error('Action failed'); }
  };

  const filtered = matches.filter(m =>
    (m.teamA?.name || '').toLowerCase().includes(search.toLowerCase()) ||
    (m.teamB?.name || '').toLowerCase().includes(search.toLowerCase()) ||
    (m.tournament?.name || '').toLowerCase().includes(search.toLowerCase())
  );

  const liveCount = matches.filter(m => m.status === 'Ongoing').length;
  const scheduledCount = matches.filter(m => m.status === 'Scheduled').length;
  const completedCount = matches.filter(m => m.status === 'Completed').length;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Match Center</h1>
          <p className="text-white/40 text-sm mt-1">{matches.length} total matches</p>
        </div>
      </div>

      {/* Status summary */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Live Now', value: liveCount, color: '#ff005c', key: 'Ongoing' },
          { label: 'Upcoming', value: scheduledCount, color: '#00e7ff', key: 'Scheduled' },
          { label: 'Completed', value: completedCount, color: '#7c3aed', key: 'Completed' },
        ].map(({ label, value, color, key }) => (
          <button key={key} onClick={() => setStatusFilter(statusFilter === key ? '' : key)}
            className={`glass-card p-4 text-center transition-all ${statusFilter === key ? 'border-cyan-400/30' : 'hover:border-white/10'}`}>
            <p className="text-2xl font-black font-heading" style={{ color }}>{value}</p>
            <p className="text-white/40 text-xs mt-1">{label}</p>
            {label === 'Live Now' && value > 0 && <div className="live-dot mx-auto mt-1" />}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="glass-card p-4 flex gap-3">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by team or tournament..." className="nexus-input pl-9 text-xs" />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="nexus-select h-9 text-xs w-36">
          <option value="">All Status</option>
          {['Scheduled', 'Ongoing', 'Paused', 'Completed', 'Cancelled'].map(s => <option key={s}>{s}</option>)}
        </select>
      </div>

      {/* Match list */}
      {loading ? (
        <div className="space-y-3">{[...Array(6)].map((_, i) => <div key={i} className="skeleton h-24 rounded-2xl" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="glass-card p-16 text-center">
          <Activity size={48} className="text-white/10 mx-auto mb-4" />
          <p className="text-white/30">No matches found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((m) => (
            <motion.div key={m._id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              className="glass-card p-4 hover:border-white/10 transition-all">
              <div className="flex items-center gap-3">
                {/* Team A */}
                <div className="flex-1 text-right">
                  <p className="font-bold text-white">{m.teamA?.name || 'TBD'}</p>
                </div>

                {/* Score */}
                <div className="flex flex-col items-center gap-1.5 min-w-[120px]">
                  <div className="flex items-center gap-2 px-4 py-1.5 rounded-xl font-black text-lg text-white"
                    style={{ background: 'rgba(255,255,255,0.05)' }}>
                    {m.status === 'Scheduled' ? (
                      <Clock size={16} className="text-white/30" />
                    ) : (
                      <span>{m.scoreA ?? 0} <span className="text-white/30">:</span> {m.scoreB ?? 0}</span>
                    )}
                  </div>
                  {statusBadge(m.status)}
                </div>

                {/* Team B */}
                <div className="flex-1">
                  <p className="font-bold text-white">{m.teamB?.name || 'TBD'}</p>
                </div>

                {/* Controls */}
                {isManager && (
                  <div className="flex gap-1.5 ml-2">
                    {m.status === 'Scheduled' && (
                      <button onClick={() => controlMatch(m._id, 'start')} className="btn-success btn-sm px-3">
                        <Play size={12} /> Start
                      </button>
                    )}
                    {m.status === 'Ongoing' && (
                      <>
                        <button onClick={() => controlMatch(m._id, 'pause')} className="btn-secondary btn-sm px-2">
                          <Pause size={12} />
                        </button>
                        <button onClick={() => controlMatch(m._id, 'complete')} className="btn-primary btn-sm px-2 text-[10px]">
                          FT
                        </button>
                      </>
                    )}
                    {m.status === 'Paused' && (
                      <button onClick={() => controlMatch(m._id, 'resume')} className="btn-success btn-sm px-2">
                        <Play size={12} />
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Meta info */}
              <div className="mt-2.5 flex items-center justify-between text-[10px] text-white/25">
                <span>{m.tournament?.name || 'Unknown Tournament'}</span>
                <span>{m.round || 'Round 1'}</span>
                <span>{new Date(m.startTime).toLocaleDateString('en-US', { dateStyle: 'medium' })}</span>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Matches;
