import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Trophy, Plus, Search, Filter, Calendar, Users,
  DollarSign, Clock, ChevronRight, Globe, Zap, X
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const sportEmoji = { Football: '⚽', Cricket: '🏏', Basketball: '🏀', Tennis: '🎾', Esports: '🎮', Volleyball: '🏐', Soccer: '⚽', Other: '🏅' };
const statusColor = {
  Draft: 'badge-gray', Open: 'badge-cyan', Active: 'badge-green',
  Ongoing: 'badge-green', Full: 'badge-yellow', Completed: 'badge-violet', Cancelled: 'badge-red',
};

const CreateModal = ({ onClose, onCreated }) => {
  const [form, setForm] = useState({
    name: '', sport: 'Football', format: 'League', venue: '', startDate: '', endDate: '',
    registrationDeadline: '', entryFee: 0, prizePool: 0, maxTeams: 8, rules: '', description: '',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.post('/tournaments', form);
      toast.success('Tournament created!');
      onCreated(data);
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create');
    } finally { setSaving(false); }
  };

  return (
    <div className="nexus-modal-bg" onClick={e => e.target === e.currentTarget && onClose()}>
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        className="nexus-modal w-full max-w-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white font-heading">Create Tournament</h2>
          <button onClick={onClose} className="btn-icon text-white/40"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="nexus-label">Tournament Name *</label>
              <input className="nexus-input" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Premier Football League 2026" />
            </div>
            <div>
              <label className="nexus-label">Sport *</label>
              <select className="nexus-select" value={form.sport} onChange={e => setForm({ ...form, sport: e.target.value })}>
                {['Football', 'Cricket', 'Basketball', 'Tennis', 'Volleyball', 'Esports', 'Other'].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="nexus-label">Format *</label>
              <select className="nexus-select" value={form.format} onChange={e => setForm({ ...form, format: e.target.value })}>
                {['League', 'Knockout', 'Round Robin', 'Group Stage + Knockout', 'Double Elimination'].map(f => <option key={f}>{f}</option>)}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="nexus-label">Venue *</label>
              <input className="nexus-input" required value={form.venue} onChange={e => setForm({ ...form, venue: e.target.value })} placeholder="Wembley Stadium, London" />
            </div>
            <div>
              <label className="nexus-label">Start Date *</label>
              <input type="date" className="nexus-input" required value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} />
            </div>
            <div>
              <label className="nexus-label">End Date *</label>
              <input type="date" className="nexus-input" required value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })} />
            </div>
            <div>
              <label className="nexus-label">Registration Deadline</label>
              <input type="date" className="nexus-input" value={form.registrationDeadline} onChange={e => setForm({ ...form, registrationDeadline: e.target.value })} />
            </div>
            <div>
              <label className="nexus-label">Max Teams *</label>
              <input type="number" className="nexus-input" min={2} required value={form.maxTeams} onChange={e => setForm({ ...form, maxTeams: +e.target.value })} />
            </div>
            <div>
              <label className="nexus-label">Entry Fee ($)</label>
              <input type="number" className="nexus-input" min={0} value={form.entryFee} onChange={e => setForm({ ...form, entryFee: +e.target.value })} />
            </div>
            <div>
              <label className="nexus-label">Prize Pool ($)</label>
              <input type="number" className="nexus-input" min={0} value={form.prizePool} onChange={e => setForm({ ...form, prizePool: +e.target.value })} />
            </div>
            <div className="md:col-span-2">
              <label className="nexus-label">Description</label>
              <textarea className="nexus-input h-20 resize-none" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Describe the tournament..." />
            </div>
            <div className="md:col-span-2">
              <label className="nexus-label">Rules</label>
              <textarea className="nexus-input h-20 resize-none" value={form.rules} onChange={e => setForm({ ...form, rules: e.target.value })} placeholder="Tournament rules and regulations..." />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">
              {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Create Tournament'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

const TournamentCard = ({ t, onClick }) => (
  <motion.div
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    whileHover={{ y: -3 }}
    onClick={onClick}
    className="glass-card cursor-pointer overflow-hidden transition-all duration-300 hover:border-cyan-500/20"
  >
    {/* Banner */}
    <div className="h-24 relative" style={{
      background: `linear-gradient(135deg, ${t.sport === 'Football' ? '#1a3a1a,#2d5a27' : t.sport === 'Cricket' ? '#1a2a3a,#1e4080' : t.sport === 'Basketball' ? '#3a1a0a,#7a3d15' : t.sport === 'Esports' ? '#0a0a2a,#1a0a3a' : t.sport === 'Tennis' ? '#1a3a1a,#2d6b2d' : '#1a1a3a,#2d1a5a'})`
    }}>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-5xl opacity-30">{sportEmoji[t.sport] || '🏅'}</span>
      </div>
      <div className="absolute top-2 right-2 flex gap-2">
        <span className={`badge ${statusColor[t.status] || 'badge-gray'}`}>{t.status}</span>
        {t.liveMatchExists && <span className="badge-red badge text-[10px]">● LIVE</span>}
      </div>
    </div>

    <div className="p-4">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <h3 className="font-bold text-white text-sm leading-tight">{t.name}</h3>
          <p className="text-white/40 text-xs mt-0.5">{t.sport} · {t.format}</p>
        </div>
        <ChevronRight size={16} className="text-white/20 shrink-0 mt-1" />
      </div>

      <div className="grid grid-cols-3 gap-2 mb-3">
        <div className="text-center">
          <p className="text-base font-bold text-cyan-400">{t.joinedTeamsCount ?? 0}</p>
          <p className="text-[10px] text-white/30">Teams</p>
        </div>
        <div className="text-center border-x border-white/05">
          <p className="text-base font-bold text-violet-400">{t.matchesCount ?? 0}</p>
          <p className="text-[10px] text-white/30">Matches</p>
        </div>
        <div className="text-center">
          <p className="text-base font-bold text-emerald-400">${(t.prizePool || 0).toLocaleString()}</p>
          <p className="text-[10px] text-white/30">Prize</p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mb-3">
        <div className="flex justify-between text-[10px] text-white/30 mb-1">
          <span>{t.joinedTeamsCount}/{t.maxTeams} teams</span>
          <span>{Math.round(t.progressPercentage || 0)}%</span>
        </div>
        <div className="h-1 bg-white/05 rounded-full overflow-hidden">
          <div className="h-full rounded-full transition-all" style={{
            width: `${Math.min(t.progressPercentage || 0, 100)}%`,
            background: 'linear-gradient(90deg, #00e7ff, #7c3aed)'
          }} />
        </div>
      </div>

      <div className="flex items-center gap-2 text-[10px] text-white/30">
        <Globe size={10} />
        <span className="truncate">{t.venue}</span>
      </div>
    </div>
  </motion.div>
);

const Tournaments = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sportFilter, setSportFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const canCreate = ['Super Admin', 'Organizer', 'Admin', 'Tournament Manager'].includes(user?.role);

  const fetchTournaments = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 12 });
      if (search) params.set('keyword', search);
      if (sportFilter) params.set('sport', sportFilter);
      if (statusFilter) params.set('status', statusFilter);
      const { data } = await api.get(`/tournaments?${params}`);
      setTournaments(data.tournaments);
      setTotal(data.total);
    } catch { toast.error('Failed to load tournaments'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchTournaments(); }, [page, sportFilter, statusFilter]);
  useEffect(() => {
    const t = setTimeout(fetchTournaments, 400);
    return () => clearTimeout(t);
  }, [search]);

  return (
    <div className="space-y-5">
      {showCreate && <CreateModal onClose={() => setShowCreate(false)} onCreated={t => setTournaments(prev => [t, ...prev])} />}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Tournaments</h1>
          <p className="text-white/40 text-sm mt-1">{total} tournaments found</p>
        </div>
        {canCreate && (
          <button onClick={() => setShowCreate(true)} className="btn-primary">
            <Plus size={16} /> New Tournament
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="glass-card p-4">
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[180px]">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search tournaments..."
              className="nexus-input pl-9 h-9 text-xs" />
          </div>
          <select value={sportFilter} onChange={e => setSportFilter(e.target.value)} className="nexus-select h-9 text-xs w-36">
            <option value="">All Sports</option>
            {['Football', 'Cricket', 'Basketball', 'Tennis', 'Esports', 'Volleyball'].map(s => <option key={s}>{s}</option>)}
          </select>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="nexus-select h-9 text-xs w-36">
            <option value="">All Status</option>
            {['Draft', 'Open', 'Active', 'Ongoing', 'Completed', 'Cancelled'].map(s => <option key={s}>{s}</option>)}
          </select>
          {(search || sportFilter || statusFilter) && (
            <button onClick={() => { setSearch(''); setSportFilter(''); setStatusFilter(''); }} className="btn-secondary h-9 text-xs px-3">
              <X size={12} /> Clear
            </button>
          )}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="skeleton h-64 rounded-2xl" />)}
        </div>
      ) : tournaments.length === 0 ? (
        <div className="glass-card p-16 text-center">
          <Trophy size={48} className="text-white/10 mx-auto mb-4" />
          <p className="text-white/40 text-lg font-semibold">No tournaments found</p>
          <p className="text-white/20 text-sm mt-1">Try adjusting your filters</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {tournaments.map(t => (
            <TournamentCard key={t._id} t={t} onClick={() => navigate(`/tournaments/${t.slug || t._id}`)} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Tournaments;
