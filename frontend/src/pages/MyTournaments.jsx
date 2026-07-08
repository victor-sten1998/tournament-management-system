import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Trophy, Plus, ChevronRight, Target, CheckCircle, Clock } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const MyTournaments = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/tournaments?limit=50')
      .then(r => {
        const mine = (r.data.tournaments || []).filter(
          t => t.manager?._id === user?._id || t.manager === user?._id || ['Super Admin', 'Admin'].includes(user?.role)
        );
        setTournaments(mine);
      })
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  }, []);

  const statusColor = {
    Draft: 'badge-gray', Open: 'badge-cyan', Active: 'badge-green',
    Ongoing: 'badge-green', Full: 'badge-yellow', Completed: 'badge-violet', Cancelled: 'badge-red',
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">My Tournaments</h1>
          <p className="text-white/40 text-sm mt-1">{tournaments.length} tournaments managed by you</p>
        </div>
        <button onClick={() => navigate('/tournaments')} className="btn-primary">
          <Plus size={16} /> Create New
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="skeleton h-24 rounded-2xl" />)}</div>
      ) : tournaments.length === 0 ? (
        <div className="glass-card p-16 text-center">
          <Target size={48} className="text-white/10 mx-auto mb-4" />
          <p className="text-white/40 text-lg font-semibold">No tournaments yet</p>
          <p className="text-white/20 text-sm mt-1">Create your first tournament to get started</p>
          <button onClick={() => navigate('/tournaments')} className="btn-primary mt-5">
            <Plus size={15} /> Create Tournament
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {tournaments.map((t, i) => (
            <motion.div key={t._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              onClick={() => navigate(`/tournaments/${t.slug || t._id}`)}
              className="glass-card p-5 cursor-pointer hover:border-cyan-500/20 transition-all">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0"
                  style={{ background: 'rgba(0,231,255,0.08)', border: '1px solid rgba(0,231,255,0.15)' }}>
                  {t.sport === 'Football' ? '⚽' : t.sport === 'Cricket' ? '🏏' : t.sport === 'Basketball' ? '🏀' : t.sport === 'Esports' ? '🎮' : '🏅'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-bold text-white truncate">{t.name}</h3>
                    <span className={`badge ${statusColor[t.status] || 'badge-gray'}`}>{t.status}</span>
                    {t.isApproved ? (
                      <span className="badge-green badge text-[10px]"><CheckCircle size={9} /> Approved</span>
                    ) : (
                      <span className="badge-yellow badge text-[10px]"><Clock size={9} /> Pending</span>
                    )}
                  </div>
                  <p className="text-white/40 text-xs">{t.sport} · {t.format} · {t.venue}</p>
                </div>
                <div className="flex items-center gap-6 text-center shrink-0">
                  <div>
                    <p className="text-base font-bold text-cyan-400">{t.joinedTeamsCount ?? 0}/{t.maxTeams}</p>
                    <p className="text-[10px] text-white/30">Teams</p>
                  </div>
                  <div>
                    <p className="text-base font-bold text-violet-400">{t.matchesCount ?? 0}</p>
                    <p className="text-[10px] text-white/30">Matches</p>
                  </div>
                  <ChevronRight size={16} className="text-white/20" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyTournaments;
