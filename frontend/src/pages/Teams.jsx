import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, Plus, Search, ChevronRight, Trophy, X, Globe, Star } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

const JoinModal = ({ tournaments, onClose, onJoined }) => {
  const [form, setForm] = useState({ tournamentId: '', teamName: '' });
  const [saving, setSaving] = useState(false);
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.post('/teams/join', form);
      toast.success('Team registered! Awaiting approval.');
      onJoined(data);
      onClose();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to join'); }
    finally { setSaving(false); }
  };
  return (
    <div className="nexus-modal-bg" onClick={e => e.target === e.currentTarget && onClose()}>
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="nexus-modal max-w-md">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-white font-heading">Join Tournament</h2>
          <button onClick={onClose} className="btn-icon text-white/40"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="nexus-label">Select Tournament *</label>
            <select className="nexus-select" required value={form.tournamentId} onChange={e => setForm({ ...form, tournamentId: e.target.value })}>
              <option value="">Choose a tournament...</option>
              {tournaments.filter(t => ['Open', 'Draft'].includes(t.status)).map(t => (
                <option key={t._id} value={t._id}>{t.name} ({t.sport})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="nexus-label">Your Team Name *</label>
            <input className="nexus-input" required value={form.teamName} onChange={e => setForm({ ...form, teamName: e.target.value })} placeholder="e.g. Thunder Hawks FC" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">
              {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Register Team'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

const Teams = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [teams, setTeams] = useState([]);
  const [allTournaments, setAllTournaments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showJoin, setShowJoin] = useState(false);

  const isAdmin = ['Super Admin', 'Admin'].includes(user?.role);
  const isManager = ['Super Admin', 'Organizer', 'Admin', 'Tournament Manager', 'Team Manager', 'Coach'].includes(user?.role);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [teamsRes, tourRes] = await Promise.all([
          api.get('/teams'),
          api.get('/tournaments?limit=50'),
        ]);
        setTeams(teamsRes.data);
        setAllTournaments(tourRes.data.tournaments || []);
      } catch { toast.error('Failed to load teams'); }
      finally { setLoading(false); }
    };
    fetchData();
  }, []);

  const filtered = teams.filter(t =>
    t.name?.toLowerCase().includes(search.toLowerCase()) ||
    t.tournament?.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      {showJoin && (
        <JoinModal
          tournaments={allTournaments}
          onClose={() => setShowJoin(false)}
          onJoined={team => setTeams(prev => [team, ...prev])}
        />
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Teams</h1>
          <p className="text-white/40 text-sm mt-1">{teams.length} total teams</p>
        </div>
        <div className="flex gap-2">
          {!isManager && (
            <button onClick={() => setShowJoin(true)} className="btn-accent">
              <Plus size={16} /> Join Tournament
            </button>
          )}
        </div>
      </div>

      {/* Search */}
      <div className="glass-card p-4">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search teams or tournaments..." className="nexus-input pl-9 text-xs" />
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="space-y-3">{[...Array(6)].map((_, i) => <div key={i} className="skeleton h-16 rounded-xl" />)}</div>
      ) : (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="nexus-table">
              <thead>
                <tr>
                  <th>Team</th>
                  <th>Tournament</th>
                  <th>Sport</th>
                  <th>Manager</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((team) => (
                  <tr key={team._id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white"
                          style={{ background: team.color || '#1e293b' }}>
                          {team.name?.charAt(0)}
                        </div>
                        <div>
                          <p className="font-semibold text-white">{team.name}</p>
                          {team.homeCity && <p className="text-[10px] text-white/30">{team.homeCity}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="text-white/60 text-xs">{team.tournament?.name || '—'}</td>
                    <td>
                      {team.tournament?.sport && (
                        <span className="badge-cyan badge text-[10px]">{team.tournament.sport}</span>
                      )}
                    </td>
                    <td className="text-white/50 text-xs">{team.manager?.name || '—'}</td>
                    <td>
                      <span className={`badge ${team.status === 'Approved' ? 'badge-green' : team.status === 'Rejected' ? 'badge-red' : 'badge-yellow'}`}>
                        {team.status}
                      </span>
                    </td>
                    <td>
                      <button
                        onClick={() => navigate(`/tournaments/${team.tournament?.slug || team.tournament?._id}`)}
                        className="btn-secondary btn-sm text-xs"
                      >
                        View <ChevronRight size={12} />
                      </button>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={6} className="py-12 text-center">
                    <Users size={36} className="text-white/10 mx-auto mb-3" />
                    <p className="text-white/30">No teams found</p>
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Teams;
