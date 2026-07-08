import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Navigate } from 'react-router-dom';
import {
  ShieldAlert, Users, Trophy, Trash2, CheckCircle, XCircle,
  Ban, UserCheck, Search, RefreshCw, AlertTriangle, Crown
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const AdminPanel = () => {
  const { user } = useAuth();
  const [tab, setTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [tournaments, setTournaments] = useState([]);
  const [pendingManagers, setPendingManagers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  if (!['Super Admin', 'Admin'].includes(user?.role)) return <Navigate to="/dashboard" />;

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [uRes, tRes] = await Promise.all([
        api.get('/auth/users'),
        api.get('/tournaments?limit=100'),
      ]);
      setUsers(uRes.data);
      setTournaments(tRes.data.tournaments || []);
      setPendingManagers(uRes.data.filter(u => u.managerRequestStatus === 'Pending'));
    } catch { toast.error('Failed to load data'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, []);

  const changeRole = async (userId, role) => {
    try {
      await api.put(`/auth/users/${userId}/role`, { role });
      setUsers(prev => prev.map(u => u._id === userId ? { ...u, role } : u));
      toast.success('Role updated');
    } catch { toast.error('Failed to update role'); }
  };

  const banToggle = async (u) => {
    const reason = u.isBanned ? '' : prompt('Ban reason (optional):') || '';
    try {
      await api.put(`/auth/users/${u._id}/ban`, { reason });
      setUsers(prev => prev.map(x => x._id === u._id ? { ...x, isBanned: !x.isBanned, banReason: reason } : x));
      toast.success(u.isBanned ? 'User unbanned' : 'User banned');
    } catch { toast.error('Failed to toggle ban'); }
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Permanently delete this user?')) return;
    try {
      await api.delete(`/auth/users/${id}`);
      setUsers(prev => prev.filter(u => u._id !== id));
      toast.success('User deleted');
    } catch { toast.error('Failed to delete user'); }
  };

  const approveTournament = async (id) => {
    try {
      await api.put(`/tournaments/${id}/approve`);
      setTournaments(prev => prev.map(t => t._id === id ? { ...t, isApproved: true, status: 'Open' } : t));
      toast.success('Tournament approved!');
    } catch { toast.error('Failed to approve'); }
  };

  const deleteTournament = async (id) => {
    if (!window.confirm('Delete this tournament?')) return;
    try {
      await api.delete(`/tournaments/${id}`);
      setTournaments(prev => prev.filter(t => t._id !== id));
      toast.success('Tournament deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const approveManager = async (userId, action) => {
    try {
      await api.put(`/auth/users/${userId}/approve-manager`, { action });
      if (action === 'approve') {
        setUsers(prev => prev.map(u => u._id === userId ? { ...u, role: 'Organizer', managerRequestStatus: 'Approved' } : u));
      } else {
        setUsers(prev => prev.map(u => u._id === userId ? { ...u, managerRequestStatus: 'Rejected' } : u));
      }
      setPendingManagers(prev => prev.filter(u => u._id !== userId));
      toast.success(`Manager request ${action}d`);
    } catch { toast.error('Action failed'); }
  };

  const filteredUsers = users.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  const roleBadge = (role) => {
    const cfg = {
      'Super Admin': 'badge-red', Organizer: 'badge-cyan', Admin: 'badge-red',
      'Tournament Manager': 'badge-cyan', 'Team Manager': 'badge-violet', Coach: 'badge-violet',
      Player: 'badge-green', Referee: 'badge-yellow', Spectator: 'badge-gray', User: 'badge-green'
    };
    return <span className={`badge ${cfg[role] || 'badge-gray'}`}>{role}</span>;
  };

  const TabBtn = ({ k, label, count }) => (
    <button onClick={() => setTab(k)}
      className={`px-4 py-2 text-sm font-semibold rounded-xl transition-all flex items-center gap-2 ${tab === k ? 'text-cyan-400 bg-cyan-400/10 border border-cyan-400/20' : 'text-white/40 hover:text-white/70'}`}>
      {label}
      {count > 0 && <span className="badge-red badge text-[10px] py-0">{count}</span>}
    </button>
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title flex items-center gap-3">
            <ShieldAlert className="text-red-400" size={28} /> Admin Panel
          </h1>
          <p className="text-white/40 text-sm mt-1">Full system control</p>
        </div>
        <button onClick={fetchAll} disabled={loading} className="btn-secondary">
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Users', value: users.length, color: '#00e7ff', icon: Users },
          { label: 'Admins', value: users.filter(u => ['Admin', 'Super Admin'].includes(u.role)).length, color: '#ff005c', icon: Crown },
          { label: 'Managers', value: users.filter(u => ['Organizer', 'Tournament Manager', 'Team Manager'].includes(u.role)).length, color: '#7c3aed', icon: Trophy },
          { label: 'Pending Requests', value: pendingManagers.length, color: '#f59e0b', icon: AlertTriangle },
        ].map(({ label, value, color, icon: Icon }) => (
          <div key={label} className="stat-card">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: `${color}15` }}>
              <Icon size={16} style={{ color }} />
            </div>
            <p className="text-2xl font-black text-white font-heading">{value}</p>
            <p className="text-white/40 text-xs mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 flex-wrap">
        <TabBtn k="users" label="Users" />
        <TabBtn k="managers" label="Manager Requests" count={pendingManagers.length} />
        <TabBtn k="tournaments" label="Tournaments" count={tournaments.filter(t => !t.isApproved).length} />
      </div>

      {/* TAB: Users */}
      {tab === 'users' && (
        <div className="glass-card overflow-hidden">
          <div className="p-4 border-b border-white/05 flex items-center gap-3">
            <div className="relative flex-1">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search users..." className="nexus-input pl-9 h-8 text-xs" />
            </div>
            <span className="text-xs text-white/30">{filteredUsers.length} users</span>
          </div>
          <div className="overflow-x-auto max-h-[600px]">
            <table className="nexus-table">
              <thead>
                <tr><th>User</th><th>Email</th><th>Role</th><th>Status</th><th>Change Role</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {filteredUsers.map(u => (
                  <tr key={u._id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white"
                          style={{ background: 'linear-gradient(135deg, rgba(0,231,255,0.2), rgba(124,58,237,0.2))' }}>
                          {u.name?.charAt(0)}
                        </div>
                        <span className="font-semibold text-white text-sm">{u.name}</span>
                      </div>
                    </td>
                    <td className="text-white/50 text-xs">{u.email}</td>
                    <td>{roleBadge(u.role)}</td>
                    <td>
                      {u.isBanned
                        ? <span className="badge-red badge text-[10px]">Banned</span>
                        : <span className="badge-green badge text-[10px]">Active</span>}
                    </td>
                    <td>
                      {!['Admin', 'Super Admin'].includes(u.role) && (
                        <select
                          value={u.role}
                          onChange={e => changeRole(u._id, e.target.value)}
                          className="nexus-select h-7 text-xs w-36"
                        >
                          <option value="Spectator">Spectator</option>
                          <option value="Player">Player</option>
                          <option value="Referee">Referee</option>
                          <option value="Coach">Coach</option>
                          <option value="Team Manager">Team Manager</option>
                          <option value="Organizer">Organizer</option>
                          <option value="Super Admin">Super Admin</option>
                        </select>
                      )}
                    </td>
                    <td>
                      {!['Admin', 'Super Admin'].includes(u.role) && (
                        <div className="flex gap-2">
                          <button onClick={() => banToggle(u)} title={u.isBanned ? 'Unban' : 'Ban'}
                            className={`btn-icon text-xs ${u.isBanned ? 'text-emerald-400 hover:bg-emerald-400/10' : 'text-yellow-400 hover:bg-yellow-400/10'}`}>
                            {u.isBanned ? <UserCheck size={14} /> : <Ban size={14} />}
                          </button>
                          <button onClick={() => deleteUser(u._id)} title="Delete"
                            className="btn-icon text-red-400 hover:bg-red-400/10">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: Manager Requests */}
      {tab === 'managers' && (
        <div className="glass-card overflow-hidden">
          <div className="p-4 border-b border-white/05">
            <h3 className="section-title">Pending Manager Requests ({pendingManagers.length})</h3>
          </div>
          {pendingManagers.length === 0 ? (
            <div className="p-12 text-center">
              <CheckCircle size={40} className="text-emerald-400/20 mx-auto mb-3" />
              <p className="text-white/30">No pending requests</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="nexus-table">
                <thead><tr><th>User</th><th>Email</th><th>Requested</th><th>Actions</th></tr></thead>
                <tbody>
                  {pendingManagers.map(u => (
                    <tr key={u._id}>
                      <td className="font-semibold text-white">{u.name}</td>
                      <td className="text-white/50 text-xs">{u.email}</td>
                      <td className="text-white/30 text-xs">{new Date(u.updatedAt).toLocaleDateString()}</td>
                      <td>
                        <div className="flex gap-2">
                          <button onClick={() => approveManager(u._id, 'approve')} className="btn-success btn-sm">
                            <CheckCircle size={12} /> Approve
                          </button>
                          <button onClick={() => approveManager(u._id, 'reject')} className="btn-danger btn-sm">
                            <XCircle size={12} /> Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB: Tournaments */}
      {tab === 'tournaments' && (
        <div className="glass-card overflow-hidden">
          <div className="p-4 border-b border-white/05 flex items-center justify-between">
            <h3 className="section-title">All Tournaments ({tournaments.length})</h3>
            <span className="badge-yellow badge text-xs">{tournaments.filter(t => !t.isApproved).length} pending approval</span>
          </div>
          <div className="overflow-x-auto max-h-[600px]">
            <table className="nexus-table">
              <thead><tr><th>Name</th><th>Sport</th><th>Manager</th><th>Status</th><th>Approved</th><th>Actions</th></tr></thead>
              <tbody>
                {tournaments.map(t => (
                  <tr key={t._id}>
                    <td className="font-semibold text-white text-sm max-w-[200px]">
                      <p className="truncate">{t.name}</p>
                    </td>
                    <td><span className="badge-cyan badge text-[10px]">{t.sport}</span></td>
                    <td className="text-white/50 text-xs">{t.manager?.name || '—'}</td>
                    <td><span className={`badge ${t.status === 'Active' || t.status === 'Open' ? 'badge-green' : t.status === 'Completed' ? 'badge-violet' : 'badge-gray'}`}>{t.status}</span></td>
                    <td>
                      {t.isApproved
                        ? <span className="badge-green badge text-[10px]">✓ Approved</span>
                        : <span className="badge-yellow badge text-[10px]">Pending</span>}
                    </td>
                    <td>
                      <div className="flex gap-2">
                        {!t.isApproved && (
                          <button onClick={() => approveTournament(t._id)} className="btn-success btn-sm">
                            <CheckCircle size={12} /> Approve
                          </button>
                        )}
                        <button onClick={() => deleteTournament(t._id)} className="btn-danger btn-sm">
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
