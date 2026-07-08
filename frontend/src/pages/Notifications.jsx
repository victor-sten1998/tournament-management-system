import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bell, CheckCheck, Trash2, Trophy, Activity, Users, Shield, Info } from 'lucide-react';
import api from '../services/api';
import { toast } from 'react-toastify';

const typeIcon = {
  tournament_approved: <Trophy size={15} className="text-cyan-400" />,
  match_scheduled: <Activity size={15} className="text-violet-400" />,
  team_accepted: <Users size={15} className="text-emerald-400" />,
  team_rejected: <Users size={15} className="text-red-400" />,
  result_published: <Trophy size={15} className="text-yellow-400" />,
  system: <Shield size={15} className="text-pink-400" />,
  general: <Info size={15} className="text-white/40" />,
};

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/notifications'),
      api.get('/communication/announcements'),
    ])
      .then(([nRes, aRes]) => {
        setNotifications(nRes.data);
        setAnnouncements(aRes.data || []);
      })
      .catch(() => toast.error('Failed to load notifications'))
      .finally(() => setLoading(false));
  }, []);

  const markRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
    } catch {}
  };

  const markAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      toast.success('All notifications marked as read');
    } catch {}
  };

  const deleteNotif = async (id) => {
    try {
      await api.delete(`/notifications/${id}`);
      setNotifications(prev => prev.filter(n => n._id !== id));
    } catch {}
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="space-y-5 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Notifications</h1>
          <p className="text-white/40 text-sm mt-1">
            {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
          </p>
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllRead} className="btn-secondary flex items-center gap-2 text-xs">
            <CheckCheck size={14} /> Mark all read
          </button>
        )}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => <div key={i} className="skeleton h-20 rounded-xl" />)}
        </div>
      ) : notifications.length === 0 && announcements.length === 0 ? (
        <div className="glass-card p-16 text-center">
          <Bell size={48} className="text-white/10 mx-auto mb-4" />
          <p className="text-white/30 text-lg">No notifications yet</p>
        </div>
      ) : (
        <div className="space-y-2">
          {announcements.map((item) => (
            <div key={item._id} className="glass-card p-4 border-l-2 border-l-violet-400">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-white">{item.title}</p>
                <span className="badge-violet badge text-[10px]">{item.priority}</span>
              </div>
              <p className="text-xs text-white/50 mt-1">{item.content}</p>
            </div>
          ))}
          {notifications.map((n, i) => (
            <motion.div
              key={n._id}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
              onClick={() => !n.isRead && markRead(n._id)}
              className={`glass-card p-4 cursor-pointer transition-all hover:border-white/10 ${!n.isRead ? 'border-l-2 border-l-cyan-400' : ''}`}
            >
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: 'rgba(255,255,255,0.05)' }}>
                  {typeIcon[n.type] || typeIcon.general}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className={`text-sm font-semibold ${n.isRead ? 'text-white/60' : 'text-white'}`}>{n.title}</p>
                    <span className="text-[10px] text-white/25 shrink-0 mt-0.5">
                      {new Date(n.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-xs text-white/40 mt-0.5 leading-relaxed">{n.message}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {!n.isRead && <div className="w-2 h-2 rounded-full bg-cyan-400" />}
                  <button onClick={e => { e.stopPropagation(); deleteNotif(n._id); }}
                    className="btn-icon text-white/20 hover:text-red-400 p-1">
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Notifications;
