import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Phone, Building, Edit2, Save, X, Camera, Shield, Clock, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

const Profile = () => {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    organization: user?.organization || '',
    bio: user?.bio || '',
  });
  const [saving, setSaving] = useState(false);
  const [changingPass, setChangingPass] = useState(false);
  const [passForm, setPassForm] = useState({ currentPassword: '', password: '', confirm: '' });
  const [sessions, setSessions] = useState([]);

  const roleBadge = {
    'Super Admin': 'badge-red',
    Organizer: 'badge-cyan',
    'Team Manager': 'badge-violet',
    Coach: 'badge-violet',
    Referee: 'badge-yellow',
    Player: 'badge-green',
    Spectator: 'badge-gray',
    Admin: 'badge-red',
    'Tournament Manager': 'badge-cyan',
    User: 'badge-green',
  };

  useEffect(() => {
    api.get('/auth/sessions').then((res) => setSessions(res.data || [])).catch(() => {});
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await api.put('/auth/me', form);
      updateUser(data);
      setEditing(false);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setSaving(false); }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passForm.password !== passForm.confirm) {
      toast.error('Passwords do not match');
      return;
    }
    if (passForm.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setSaving(true);
    try {
      await api.put('/auth/change-password', { currentPassword: passForm.currentPassword, newPassword: passForm.password });
      setChangingPass(false);
      setPassForm({ currentPassword: '', password: '', confirm: '' });
      toast.success('Password updated!');
    } catch { toast.error('Failed to update password'); }
    finally { setSaving(false); }
  };

  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <h1 className="page-title">Profile</h1>
        <p className="text-white/40 text-sm mt-1">Manage your account settings</p>
      </div>

      {/* Profile card */}
      <div className="glass-card p-6">
        <div className="flex items-start gap-5 mb-6">
          {/* Avatar */}
          <div className="relative">
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-2xl font-black text-white font-heading"
              style={{ background: 'linear-gradient(135deg, #00e7ff, #7c3aed)' }}>
              {user?.name?.charAt(0)?.toUpperCase()}
            </div>
          </div>

          <div className="flex-1">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-xl font-bold text-white">{user?.name}</h2>
                <p className="text-white/40 text-sm">{user?.email}</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className={`badge ${roleBadge[user?.role] || 'badge-gray'}`}>{user?.role}</span>
                  {user?.organization && (
                    <span className="text-white/30 text-xs flex items-center gap-1">
                      <Building size={11} /> {user.organization}
                    </span>
                  )}
                </div>
              </div>
              {!editing ? (
                <button onClick={() => setEditing(true)} className="btn-secondary btn-sm">
                  <Edit2 size={13} /> Edit
                </button>
              ) : (
                <div className="flex gap-2">
                  <button onClick={() => setEditing(false)} className="btn-secondary btn-sm">
                    <X size={13} /> Cancel
                  </button>
                  <button onClick={handleSave} disabled={saving} className="btn-primary btn-sm">
                    {saving ? <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Save size={13} /> Save</>}
                  </button>
                </div>
              )}
            </div>

            {user?.lastLogin && (
              <p className="text-[11px] text-white/25 mt-2 flex items-center gap-1">
                <Clock size={10} /> Last login: {new Date(user.lastLogin).toLocaleString()}
              </p>
            )}
          </div>
        </div>

        <div className="neon-line mb-5" />

        {/* Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { label: 'Full Name', key: 'name', icon: User, placeholder: 'Your full name' },
            { label: 'Phone', key: 'phone', icon: Phone, placeholder: '+1 234 567 890' },
            { label: 'Organization', key: 'organization', icon: Building, placeholder: 'Your organization' },
          ].map(({ label, key, icon: Icon, placeholder }) => (
            <div key={key}>
              <label className="nexus-label">{label}</label>
              {editing ? (
                <div className="relative">
                  <Icon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                  <input value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })}
                    placeholder={placeholder} className="nexus-input pl-9" />
                </div>
              ) : (
                <p className="text-white/70 text-sm py-2.5">{user?.[key] || <span className="text-white/20 italic">Not set</span>}</p>
              )}
            </div>
          ))}

          <div className="md:col-span-2">
            <label className="nexus-label">Bio</label>
            {editing ? (
              <textarea value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })}
                placeholder="Tell us about yourself..." className="nexus-input h-20 resize-none" />
            ) : (
              <p className="text-white/70 text-sm py-2">{user?.bio || <span className="text-white/20 italic">No bio added</span>}</p>
            )}
          </div>
        </div>
      </div>

      {/* Security */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="section-title flex items-center gap-2"><Shield size={16} className="text-cyan-400" /> Security</h3>
          {!changingPass && (
            <button onClick={() => setChangingPass(true)} className="btn-secondary btn-sm">Change Password</button>
          )}
        </div>

        {changingPass ? (
          <form onSubmit={handlePasswordChange} className="space-y-4 max-w-sm">
            <div>
              <label className="nexus-label">Current Password</label>
              <input type="password" value={passForm.currentPassword} onChange={e => setPassForm({ ...passForm, currentPassword: e.target.value })}
                placeholder="Current password" className="nexus-input" required />
            </div>
            <div>
              <label className="nexus-label">New Password</label>
              <input type="password" value={passForm.password} onChange={e => setPassForm({ ...passForm, password: e.target.value })}
                placeholder="••••••••" className="nexus-input" required minLength={6} />
            </div>
            <div>
              <label className="nexus-label">Confirm Password</label>
              <input type="password" value={passForm.confirm} onChange={e => setPassForm({ ...passForm, confirm: e.target.value })}
                placeholder="••••••••" className="nexus-input" required />
            </div>
            <div className="flex gap-3">
              <button type="button" onClick={() => setChangingPass(false)} className="btn-secondary">Cancel</button>
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Update Password'}
              </button>
            </div>
          </form>
        ) : (
          <p className="text-white/30 text-sm">Password was last changed: Recently</p>
        )}
      </div>

      {/* Session Management */}
      <div className="glass-card p-6">
        <h3 className="section-title mb-4">Devices / Sessions</h3>
        <div className="space-y-2">
          {sessions.slice(0, 5).map((session) => (
            <div key={session.sessionId} className="p-3 rounded-xl flex items-center justify-between" style={{ background: 'rgba(255,255,255,0.03)' }}>
              <div>
                <p className="text-sm text-white">{session.device}</p>
                <p className="text-xs text-white/40">{session.ipAddress}</p>
              </div>
              <button
                onClick={async () => {
                  await api.delete(`/auth/sessions/${session.sessionId}`);
                  setSessions((prev) => prev.filter((item) => item.sessionId !== session.sessionId));
                  toast.success('Session revoked');
                }}
                className="btn-secondary btn-sm"
              >
                Revoke
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Danger zone */}
      <div className="glass-card p-6 border border-red-500/10">
        <h3 className="text-red-400 font-bold mb-3 flex items-center gap-2"><Shield size={16} /> Danger Zone</h3>
        <p className="text-white/40 text-sm mb-4">These actions are irreversible. Proceed with caution.</p>
        <button onClick={async () => { await api.post('/auth/logout-all'); logout(); navigate('/login'); }}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-red-400 transition-all hover:bg-red-500/10"
          style={{ border: '1px solid rgba(239,68,68,0.2)' }}>
          <LogOut size={15} /> Sign out of all devices
        </button>
      </div>
    </div>
  );
};

export default Profile;
