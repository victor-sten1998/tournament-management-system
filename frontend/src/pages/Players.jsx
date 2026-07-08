import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Star, Search, TrendingUp, Award, Shield, Activity } from 'lucide-react';
import api from '../services/api';
import { toast } from 'react-toastify';

const Players = () => {
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCareer, setSelectedCareer] = useState(null);

  useEffect(() => {
    api.get('/players?limit=200').then(r => setPlayers(r.data.players || [])).catch(() => toast.error('Failed to load players')).finally(() => setLoading(false));
  }, []);

  const loadCareer = async (playerId) => {
    try {
      const { data } = await api.get(`/players/${playerId}/career`);
      setSelectedCareer(data);
    } catch {
      toast.error('Failed to load career profile');
    }
  };

  const filtered = players.filter(p =>
    p.name?.toLowerCase().includes(search.toLowerCase()) ||
    p.position?.toLowerCase().includes(search.toLowerCase()) ||
    p.team?.name?.toLowerCase().includes(search.toLowerCase())
  );

  const injuryColor = { Fit: 'badge-green', Injured: 'badge-red', Suspended: 'badge-yellow', Unknown: 'badge-gray' };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Players</h1>
          <p className="text-white/40 text-sm mt-1">{players.length} registered players</p>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Players', value: players.length, icon: Star, color: '#00e7ff' },
          { label: 'Active (Fit)', value: players.filter(p => p.injuryStatus === 'Fit').length, icon: Shield, color: '#10b981' },
          { label: 'Injured', value: players.filter(p => p.injuryStatus === 'Injured').length, icon: Activity, color: '#ff005c' },
          { label: 'Avg Rating', value: players.length ? (players.reduce((s, p) => s + (p.ratingScore || 7), 0) / players.length).toFixed(1) : '—', icon: TrendingUp, color: '#7c3aed' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="stat-card">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ background: `${color}18` }}>
              <Icon size={18} style={{ color }} />
            </div>
            <p className="text-2xl font-black text-white font-heading">{value}</p>
            <p className="text-white/40 text-xs mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="glass-card p-4">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by name, position, team..." className="nexus-input pl-9 text-xs" />
        </div>
      </div>

      {/* Players table */}
      {loading ? (
        <div className="space-y-2">{[...Array(8)].map((_, i) => <div key={i} className="skeleton h-14 rounded-xl" />)}</div>
      ) : (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="nexus-table">
              <thead>
                <tr>
                  <th>#</th><th>Player</th><th>Team</th><th>Position</th>
                  <th>Goals</th><th>Assists</th><th>Matches</th><th>Rating</th><th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p, i) => (
                  <motion.tr key={p._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }} onClick={() => loadCareer(p._id)} className="cursor-pointer hover:bg-white/5">
                    <td className="text-white/30 font-mono text-xs">{p.jerseyNumber}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg overflow-hidden shrink-0"
                          style={{ background: 'linear-gradient(135deg, rgba(0,231,255,0.2), rgba(124,58,237,0.2))' }}>
                          {p.photo ? <img src={p.photo} alt={p.name} className="w-full h-full object-cover" /> :
                            <div className="w-full h-full flex items-center justify-center text-xs font-bold text-white">{p.name?.charAt(0)}</div>}
                        </div>
                        <div>
                          <p className="font-semibold text-white text-sm">{p.name}</p>
                          {p.nationality && <p className="text-[10px] text-white/30">{p.nationality}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="text-white/50 text-xs">{p.team?.name || '—'}</td>
                    <td><span className="badge-cyan badge text-[10px]">{p.position}</span></td>
                    <td className="text-emerald-400 font-bold">{p.stats?.goals ?? 0}</td>
                    <td className="text-blue-400 font-bold">{p.stats?.assists ?? 0}</td>
                    <td className="text-white/60">{p.stats?.matchesPlayed ?? 0}</td>
                    <td>
                      <div className="flex items-center gap-1">
                        <Star size={12} className="text-yellow-400 fill-yellow-400" />
                        <span className="font-bold text-yellow-400">{p.ratingScore ?? 7}</span>
                      </div>
                    </td>
                    <td><span className={`badge ${injuryColor[p.injuryStatus] || 'badge-gray'}`}>{p.injuryStatus}</span></td>
                  </motion.tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={9} className="py-12 text-center">
                    <Star size={36} className="text-white/10 mx-auto mb-3" />
                    <p className="text-white/30">No players found</p>
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedCareer && (
        <div className="glass-card p-4">
          <div className="flex items-center justify-between">
            <h3 className="section-title">Career Mode: {selectedCareer.player?.name}</h3>
            <button onClick={() => setSelectedCareer(null)} className="btn-secondary btn-sm">Close</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
            <div className="p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
              <p className="text-white/30 text-xs">Achievements</p>
              <p className="text-white text-sm mt-1">{selectedCareer.career.achievements.join(', ') || 'No unlocked achievements'}</p>
            </div>
            <div className="p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
              <p className="text-white/30 text-xs">Trophy Cabinet</p>
              <p className="text-white text-sm mt-1">{selectedCareer.career.trophyCabinet.length} entries</p>
            </div>
            <div className="p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
              <p className="text-white/30 text-xs">Transfer History</p>
              <p className="text-white text-sm mt-1">{selectedCareer.career.transferHistory.length} transfers</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Players;
