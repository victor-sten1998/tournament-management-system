import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Trophy, Users, Activity, Calendar, Globe, DollarSign,
  CheckCircle, Clock, XCircle, Play, Pause, ChevronLeft,
  Plus, Zap, Shield, Medal, BarChart2, Target
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const Tab = ({ label, active, onClick, badge }) => (
  <button onClick={onClick}
    className={`px-4 py-2 text-sm font-semibold rounded-xl transition-all flex items-center gap-2 ${
      active ? 'text-cyan-400 bg-cyan-400/10 border border-cyan-400/20' : 'text-white/40 hover:text-white/70'
    }`}>
    {label}
    {badge > 0 && <span className="badge-cyan badge text-[10px] py-0">{badge}</span>}
  </button>
);

const statusBadge = (s) => {
  const map = { Scheduled: 'badge-gray', Ongoing: 'badge-green', Paused: 'badge-yellow', Completed: 'badge-violet', Cancelled: 'badge-red' };
  return <span className={`badge ${map[s] || 'badge-gray'}`}>{s}</span>;
};

const TournamentDashboard = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [t, setT] = useState(null);
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [bracket, setBracket] = useState(null);
  const [aiInsights, setAiInsights] = useState(null);

  const isManagerOrAdmin = ['Super Admin', 'Organizer', 'Admin', 'Tournament Manager', 'Referee'].includes(user?.role);
  const [joinAssets, setJoinAssets] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [{ data }, bracketRes, aiRes] = await Promise.all([
          api.get(`/tournaments/${slug}`),
          api.get(`/brackets/${slug}`).catch(() => ({ data: null })),
          api.get(`/ai/tournament/${slug}`).catch(() => ({ data: null })),
        ]);
        setT(data);
        setBracket(bracketRes.data);
        setAiInsights(aiRes.data);
      } catch { toast.error('Tournament not found'); navigate('/tournaments'); }
      finally { setLoading(false); }
    };
    fetchData();
  }, [slug]);

  const approveTeam = async (teamId) => {
    try {
      await api.put(`/teams/${teamId}/approve`);
      setT(prev => ({ ...prev, teams: prev.teams.map(tm => tm._id === teamId ? { ...tm, status: 'Approved' } : tm) }));
      toast.success('Team approved!');
    } catch { toast.error('Failed to approve team'); }
  };

  const rejectTeam = async (teamId) => {
    try {
      await api.put(`/teams/${teamId}/reject`);
      setT(prev => ({ ...prev, teams: prev.teams.map(tm => tm._id === teamId ? { ...tm, status: 'Rejected' } : tm) }));
      toast.success('Team rejected');
    } catch { toast.error('Failed to reject team'); }
  };

  const generateFixtures = async () => {
    if (!window.confirm('Generate fixtures for all approved teams?')) return;
    try {
      const { data } = await api.post(`/matches/tournament/${t._id}/generate`);
      toast.success(data.message);
      const { data: fresh } = await api.get(`/tournaments/${slug}`);
      setT(fresh);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to generate fixtures'); }
  };

  const generateJoinAssets = async () => {
    try {
      const { data } = await api.post(`/tournaments/${t._id}/join-assets`);
      setJoinAssets(data);
      toast.success('Invite assets generated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate join assets');
    }
  };

  const cloneTournament = async () => {
    try {
      await api.post(`/tournaments/${t._id}/clone`, { name: `${t.name} - Next Season` });
      toast.success('Tournament cloned');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Clone failed');
    }
  };

  const archiveTournament = async () => {
    try {
      await api.put(`/tournaments/${t._id}/archive`);
      toast.success('Tournament archived');
      const { data } = await api.get(`/tournaments/${slug}`);
      setT(data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Archive failed');
    }
  };

  const controlMatch = async (matchId, action) => {
    try {
      await api.put(`/matches/${matchId}/control`, { action });
      const { data } = await api.get(`/tournaments/${slug}`);
      setT(data);
      toast.success(`Match ${action}ed`);
    } catch { toast.error('Failed to update match'); }
  };

  const updateScore = async (matchId, scoreA, scoreB) => {
    try {
      await api.put(`/matches/${matchId}/score`, { scoreA: +scoreA, scoreB: +scoreB });
      const { data } = await api.get(`/tournaments/${slug}`);
      setT(data);
    } catch { toast.error('Score update failed'); }
  };

  if (loading) return (
    <div className="space-y-4 animate-pulse">
      <div className="skeleton h-48 rounded-2xl" />
      <div className="skeleton h-10 w-96 rounded-xl" />
      <div className="skeleton h-96 rounded-2xl" />
    </div>
  );
  if (!t) return null;

  const tabs = [
    { key: 'overview', label: 'Overview' },
    { key: 'teams', label: 'Teams', badge: t.pendingTeamsCount },
    { key: 'matches', label: 'Matches', badge: t.matches?.filter(m => m.status === 'Ongoing').length },
    { key: 'standings', label: 'Standings' },
    { key: 'brackets', label: 'Brackets' },
  ];

  return (
    <div className="space-y-5">
      {/* Back */}
      <button onClick={() => navigate('/tournaments')} className="flex items-center gap-2 text-white/40 hover:text-white text-sm transition-colors">
        <ChevronLeft size={16} /> Back to Tournaments
      </button>

      {/* Hero banner */}
      <div className="glass-card overflow-hidden relative">
        <div className="h-32 relative" style={{ background: 'linear-gradient(135deg, #0a1628, #1a0a3a)' }}>
          <div className="absolute inset-0 flex items-center justify-center text-8xl opacity-10">
            {t.sport === 'Football' ? '⚽' : t.sport === 'Cricket' ? '🏏' : t.sport === 'Basketball' ? '🏀' : t.sport === 'Esports' ? '🎮' : t.sport === 'Tennis' ? '🎾' : '🏅'}
          </div>
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(15,23,42,0.9), transparent)' }} />
          <div className="absolute top-3 right-3 flex gap-2">
            <span className={`badge ${t.status === 'Active' || t.status === 'Ongoing' ? 'badge-green' : t.status === 'Open' ? 'badge-cyan' : t.status === 'Completed' ? 'badge-violet' : 'badge-gray'}`}>{t.status}</span>
            {t.liveMatchExists && <span className="badge-red badge text-[10px]">● LIVE</span>}
          </div>
        </div>
        <div className="p-5 -mt-4 relative">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl font-black font-heading text-white">{t.name}</h1>
              <p className="text-white/40 text-sm mt-1">{t.sport} · {t.format} · {t.venue}</p>
            </div>
            <div className="flex gap-2 flex-wrap">
              {isManagerOrAdmin && t.approvedTeamsCount >= 2 && t.matchesCount === 0 && (
                <button onClick={generateFixtures} className="btn-primary btn-sm">
                  <Zap size={13} /> Generate Fixtures
                </button>
              )}
              {isManagerOrAdmin && (
                <>
                  <button onClick={generateJoinAssets} className="btn-secondary btn-sm">QR / Invite</button>
                  <button onClick={cloneTournament} className="btn-secondary btn-sm">Clone</button>
                  {t.status !== 'Completed' && <button onClick={archiveTournament} className="btn-secondary btn-sm">Archive</button>}
                </>
              )}
            </div>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-4">
            {[
              { label: 'Teams', value: `${t.joinedTeamsCount}/${t.maxTeams}`, color: '#00e7ff' },
              { label: 'Approved', value: t.approvedTeamsCount, color: '#10b981' },
              { label: 'Matches', value: t.matchesCount, color: '#7c3aed' },
              { label: 'Prize Pool', value: `$${(t.prizePool || 0).toLocaleString()}`, color: '#ff005c' },
              { label: 'Entry Fee', value: `$${t.entryFee || 0}`, color: '#f59e0b' },
            ].map(({ label, value, color }) => (
              <div key={label} className="text-center p-2 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
                <p className="text-lg font-bold" style={{ color }}>{value}</p>
                <p className="text-[10px] text-white/30">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto">
        {tabs.map(({ key, label, badge }) => (
          <Tab key={key} label={label} active={tab === key} onClick={() => setTab(key)} badge={badge} />
        ))}
      </div>

      {/* TAB: Overview */}
      {tab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="glass-card p-5">
            <h3 className="section-title mb-4 flex items-center gap-2"><Target size={16} className="text-cyan-400" /> Tournament Info</h3>
            <div className="space-y-3 text-sm">
              {[
                { label: 'Start Date', value: new Date(t.startDate).toLocaleDateString('en-US', { dateStyle: 'medium' }) },
                { label: 'End Date', value: new Date(t.endDate).toLocaleDateString('en-US', { dateStyle: 'medium' }) },
                { label: 'Reg. Deadline', value: t.registrationDeadline ? new Date(t.registrationDeadline).toLocaleDateString('en-US', { dateStyle: 'medium' }) : 'Not set' },
                { label: 'Venue', value: t.venue },
                { label: 'Manager', value: t.manager?.name || 'N/A' },
                { label: 'Approved', value: t.isApproved ? 'Yes ✓' : 'Pending approval' },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between py-2 border-b border-white/04">
                  <span className="text-white/40">{label}</span>
                  <span className="text-white font-medium">{value}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="glass-card p-5">
            <h3 className="section-title mb-4">Description & Rules</h3>
            {t.description && <p className="text-white/60 text-sm mb-4 leading-relaxed">{t.description}</p>}
            {t.rules ? (
              <div className="p-4 rounded-xl text-sm text-white/50 leading-relaxed" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                {t.rules}
              </div>
            ) : <p className="text-white/20 text-sm">No rules specified</p>}
            {joinAssets && (
              <div className="mt-4 p-3 rounded-xl text-xs text-white/60" style={{ background: 'rgba(255,255,255,0.03)' }}>
                <p><strong className="text-white">Invite code:</strong> {joinAssets.inviteCode}</p>
                <p><strong className="text-white">QR code:</strong> {joinAssets.qrJoinCode}</p>
                <p><strong className="text-white">Link:</strong> {joinAssets.inviteLink}</p>
              </div>
            )}
          </div>
          <div className="glass-card p-5">
            <h3 className="section-title mb-4">AI Insights</h3>
            {aiInsights ? (
              <div className="space-y-2 text-sm">
                <p className="text-white/70">Predicted winner: <span className="text-cyan-400 font-semibold">{aiInsights.predictedWinner?.teamName || 'TBD'}</span></p>
                <p className="text-white/60">Attendance forecast: {aiInsights.attendanceForecast || 0}</p>
                <p className="text-white/60">Risk alerts: {aiInsights.scheduleRiskAlerts?.length || 0}</p>
              </div>
            ) : (
              <p className="text-white/30 text-sm">No AI analysis yet</p>
            )}
          </div>
        </div>
      )}

      {/* TAB: Teams */}
      {tab === 'teams' && (
        <div className="glass-card">
          <div className="p-5 border-b border-white/05 flex items-center justify-between">
            <h3 className="section-title">Teams ({t.teams?.length || 0})</h3>
            <div className="flex gap-2 text-xs">
              <span className="badge-green badge">{t.approvedTeamsCount} Approved</span>
              <span className="badge-yellow badge">{t.pendingTeamsCount} Pending</span>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="nexus-table">
              <thead><tr><th>Team</th><th>Manager</th><th>Status</th>{isManagerOrAdmin && <th>Actions</th>}</tr></thead>
              <tbody>
                {(t.teams || []).map(team => (
                  <tr key={team._id}>
                    <td className="font-semibold text-white">{team.name}</td>
                    <td className="text-white/50">{team.manager?.name}</td>
                    <td>
                      <span className={`badge ${team.status === 'Approved' ? 'badge-green' : team.status === 'Rejected' ? 'badge-red' : 'badge-yellow'}`}>{team.status}</span>
                    </td>
                    {isManagerOrAdmin && (
                      <td>
                        {team.status === 'Pending' && (
                          <div className="flex gap-2">
                            <button onClick={() => approveTeam(team._id)} className="btn-success btn-sm">Approve</button>
                            <button onClick={() => rejectTeam(team._id)} className="btn-danger btn-sm">Reject</button>
                          </div>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
                {(!t.teams || t.teams.length === 0) && (
                  <tr><td colSpan={4} className="text-center py-10 text-white/20">No teams registered yet</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: Matches */}
      {tab === 'matches' && (
        <div className="space-y-3">
          {(t.matches || []).length === 0 ? (
            <div className="glass-card p-12 text-center">
              <Activity size={40} className="text-white/10 mx-auto mb-4" />
              <p className="text-white/40">No fixtures generated yet</p>
              {isManagerOrAdmin && t.approvedTeamsCount >= 2 && (
                <button onClick={generateFixtures} className="btn-primary mt-4">
                  <Zap size={15} /> Generate Fixtures Now
                </button>
              )}
            </div>
          ) : (t.matches || []).map(m => (
            <MatchRow key={m._id} m={m} isManagerOrAdmin={isManagerOrAdmin} onControl={controlMatch} onScoreUpdate={updateScore} />
          ))}
        </div>
      )}

      {/* TAB: Standings */}
      {tab === 'standings' && (
        <div className="glass-card overflow-hidden">
          <div className="p-5 border-b border-white/05">
            <h3 className="section-title flex items-center gap-2"><Medal size={16} className="text-yellow-400" /> Standings</h3>
          </div>
          {(!t.standings || t.standings.length === 0) ? (
            <div className="p-12 text-center text-white/30">
              <BarChart2 size={40} className="mx-auto mb-3 opacity-20" />
              No standings data yet
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="nexus-table">
                <thead><tr>
                  <th>#</th><th>Team</th><th>P</th><th>W</th><th>D</th><th>L</th>
                  <th>GF</th><th>GA</th><th>GD</th><th>Pts</th>
                </tr></thead>
                <tbody>
                  {t.standings.map((s, i) => (
                    <tr key={s._id} className={i < 3 ? 'relative' : ''}>
                      <td><span className={`font-bold ${i === 0 ? 'text-yellow-400' : i === 1 ? 'text-slate-300' : i === 2 ? 'text-amber-600' : 'text-white/30'}`}>{i + 1}</span></td>
                      <td className="font-semibold text-white">{s.team?.name || '—'}</td>
                      <td>{s.played}</td><td className="text-emerald-400">{s.won}</td>
                      <td className="text-yellow-400">{s.drawn}</td><td className="text-red-400">{s.lost}</td>
                      <td>{s.goalsFor}</td><td>{s.goalsAgainst}</td>
                      <td className={s.goalDifference > 0 ? 'text-emerald-400' : s.goalDifference < 0 ? 'text-red-400' : 'text-white/40'}>
                        {s.goalDifference > 0 ? '+' : ''}{s.goalDifference}
                      </td>
                      <td className="font-bold text-cyan-400 text-base">{s.points}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'brackets' && (
        <div className="glass-card p-5">
          <h3 className="section-title mb-4">Bracket Visualization</h3>
          {!bracket?.rounds?.length ? (
            <p className="text-white/30">No bracket generated yet</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {bracket.rounds.map((round) => (
                <div key={round.name} className="p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
                  <p className="text-white font-semibold text-sm mb-2">{round.name}</p>
                  <div className="space-y-2">
                    {round.fixtures.map((fixture) => (
                      <div key={fixture._id} className="text-xs text-white/70">
                        {(fixture.teamA?.name || 'TBD')} vs {(fixture.teamB?.name || 'TBD')}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const MatchRow = ({ m, isManagerOrAdmin, onControl, onScoreUpdate }) => {
  const [sA, setSA] = useState(m.scoreA);
  const [sB, setSB] = useState(m.scoreB);

  return (
    <div className="glass-card p-4">
      <div className="flex items-center gap-3">
        <div className="flex-1 text-right font-bold text-white text-sm">{m.teamA?.name}</div>
        <div className="flex flex-col items-center gap-1">
          {m.status === 'Ongoing' && <div className="live-dot" />}
          {isManagerOrAdmin && m.status === 'Ongoing' ? (
            <div className="flex items-center gap-1">
              <input type="number" value={sA} onChange={e => setSA(e.target.value)} onBlur={() => onScoreUpdate(m._id, sA, sB)}
                className="w-10 text-center nexus-input h-8 text-sm font-bold" min={0} />
              <span className="text-white/40 font-bold">:</span>
              <input type="number" value={sB} onChange={e => setSB(e.target.value)} onBlur={() => onScoreUpdate(m._id, sA, sB)}
                className="w-10 text-center nexus-input h-8 text-sm font-bold" min={0} />
            </div>
          ) : (
            <div className="px-4 py-1 rounded-xl font-black text-base text-white"
              style={{ background: 'rgba(255,255,255,0.05)' }}>
              {m.status === 'Scheduled' ? <Clock size={14} className="text-white/30" /> : `${m.scoreA} : ${m.scoreB}`}
            </div>
          )}
          {statusBadge(m.status)}
        </div>
        <div className="flex-1 font-bold text-white text-sm">{m.teamB?.name}</div>

        {isManagerOrAdmin && (
          <div className="flex gap-1.5 ml-3">
            {m.status === 'Scheduled' && (
              <button onClick={() => onControl(m._id, 'start')} className="btn-success btn-sm">
                <Play size={11} />
              </button>
            )}
            {m.status === 'Ongoing' && (
              <>
                <button onClick={() => onControl(m._id, 'pause')} className="btn-secondary btn-sm">
                  <Pause size={11} />
                </button>
                <button onClick={() => onControl(m._id, 'complete')} className="btn-primary btn-sm text-[10px]">
                  FT
                </button>
              </>
            )}
            {m.status === 'Paused' && (
              <button onClick={() => onControl(m._id, 'resume')} className="btn-success btn-sm">
                <Play size={11} />
              </button>
            )}
          </div>
        )}
      </div>
      <div className="mt-2 flex items-center justify-between text-[10px] text-white/30">
        <span>{m.round}</span>
        <span>{new Date(m.startTime).toLocaleDateString('en-US', { dateStyle: 'medium' })}</span>
        <span>{m.venue || '—'}</span>
      </div>
    </div>
  );
};

export default TournamentDashboard;
