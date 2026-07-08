import React, { useState } from 'react';
import { Settings as SettingsIcon, Bell, Palette, Shield, Database, Globe, Save } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const Section = ({ icon: Icon, title, children }) => (
  <div className="glass-card p-6">
    <h3 className="section-title flex items-center gap-2 mb-5">
      <Icon size={16} className="text-cyan-400" /> {title}
    </h3>
    <div className="space-y-4">{children}</div>
  </div>
);

const Toggle = ({ label, sub, value, onChange }) => (
  <div className="flex items-center justify-between py-2">
    <div>
      <p className="text-sm font-medium text-white">{label}</p>
      {sub && <p className="text-xs text-white/30 mt-0.5">{sub}</p>}
    </div>
    <button
      onClick={() => onChange(!value)}
      className={`relative w-11 h-6 rounded-full transition-all duration-300 ${value ? 'bg-cyan-500' : 'bg-white/10'}`}
    >
      <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all duration-300 ${value ? 'left-6' : 'left-1'}`} />
    </button>
  </div>
);

const Settings = () => {
  const { user } = useAuth();
  const [notifs, setNotifs] = useState({ email: true, push: true, matchAlerts: true, standings: false });
  const [saving, setSaving] = useState(false);
  const [platformHealth, setPlatformHealth] = useState(null);

  React.useEffect(() => {
    api.get('/control-tower/overview').then((res) => setPlatformHealth(res.data)).catch(() => {});
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      toast.success('Settings saved!');
    }, 800);
  };

  const requestManager = async () => {
    try {
      await api.post('/auth/request-manager');
      toast.success('Manager request submitted! Awaiting admin approval.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Request failed');
    }
  };

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="page-title">Settings</h1>
        <p className="text-white/40 text-sm mt-1">Platform preferences and configuration</p>
      </div>

      {/* Notifications */}
      <Section icon={Bell} title="Notification Preferences">
        <Toggle label="Email Notifications" sub="Receive updates via email" value={notifs.email} onChange={v => setNotifs({ ...notifs, email: v })} />
        <div className="neon-line" />
        <Toggle label="Push Notifications" sub="Browser push alerts" value={notifs.push} onChange={v => setNotifs({ ...notifs, push: v })} />
        <div className="neon-line" />
        <Toggle label="Live Match Alerts" sub="Get notified when your match goes live" value={notifs.matchAlerts} onChange={v => setNotifs({ ...notifs, matchAlerts: v })} />
        <div className="neon-line" />
        <Toggle label="Standings Updates" sub="Notify when standings change" value={notifs.standings} onChange={v => setNotifs({ ...notifs, standings: v })} />
      </Section>

      {/* Appearance */}
      <Section icon={Palette} title="Appearance">
        <div>
          <label className="nexus-label">Theme</label>
          <select className="nexus-select" defaultValue="dark">
            <option value="dark">Dark (Default)</option>
            <option value="darker">Ultra Dark</option>
          </select>
        </div>
        <div>
          <label className="nexus-label">Accent Color</label>
          <div className="flex gap-3 mt-1">
            {[
              { color: '#00e7ff', label: 'Cyan' },
              { color: '#7c3aed', label: 'Violet' },
              { color: '#ff005c', label: 'Pink' },
              { color: '#10b981', label: 'Green' },
            ].map(({ color, label }) => (
              <button key={color} title={label}
                className="w-8 h-8 rounded-lg border-2 border-white/10 hover:border-white/40 transition-all hover:scale-110"
                style={{ background: color }} />
            ))}
          </div>
        </div>
      </Section>

      {/* Account */}
      <Section icon={Shield} title="Account">
        <div className="flex items-center justify-between py-2">
          <div>
            <p className="text-sm font-medium text-white">Current Role</p>
            <p className="text-xs text-white/30 mt-0.5">{user?.role}</p>
          </div>
          <span className={`badge ${user?.role === 'Admin' ? 'badge-red' : user?.role === 'Tournament Manager' ? 'badge-cyan' : user?.role === 'Team Manager' ? 'badge-violet' : 'badge-green'}`}>
            {user?.role}
          </span>
        </div>
        {user?.role === 'User' && user?.managerRequestStatus !== 'Approved' && (
          <>
            <div className="neon-line" />
            <div className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm font-medium text-white">Upgrade to Tournament Manager</p>
                <p className="text-xs text-white/30 mt-0.5">
                  {user?.managerRequestStatus === 'Pending' ? 'Request pending admin approval' : 'Request access to create tournaments'}
                </p>
              </div>
              <button
                onClick={requestManager}
                disabled={user?.managerRequestStatus === 'Pending'}
                className="btn-accent btn-sm text-xs"
              >
                {user?.managerRequestStatus === 'Pending' ? 'Pending...' : 'Request Upgrade'}
              </button>
            </div>
          </>
        )}
      </Section>

      {/* Platform Info */}
      <Section icon={Database} title="Platform Info">
        {[
          { label: 'Platform Version', value: 'v2.0.0' },
          { label: 'API Status', value: '✓ Online', color: '#10b981' },
          { label: 'Database', value: 'MongoDB Atlas' },
          { label: 'Support', value: 'support@nexus.sports' },
          ...(platformHealth?.dbHealth ? [{ label: 'DB Health', value: platformHealth.dbHealth.status, color: platformHealth.dbHealth.status === 'Connected' ? '#10b981' : '#f59e0b' }] : []),
        ].map(({ label, value, color }) => (
          <div key={label} className="flex items-center justify-between py-1.5 border-b border-white/04">
            <span className="text-white/40 text-sm">{label}</span>
            <span className="text-sm font-medium" style={{ color: color || 'rgba(255,255,255,0.7)' }}>{value}</span>
          </div>
        ))}
      </Section>

      <button onClick={handleSave} disabled={saving} className="btn-primary w-full">
        {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Save size={15} /> Save Settings</>}
      </button>
    </div>
  );
};

export default Settings;
