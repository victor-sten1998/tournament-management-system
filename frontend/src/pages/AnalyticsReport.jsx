import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, BarChart, Bar, RadarChart, Radar,
  PolarGrid, PolarAngleAxis, ResponsiveContainer, Legend
} from 'recharts';
import { BarChart2, TrendingUp, Download, Trophy, Users, Activity, DollarSign } from 'lucide-react';
import api from '../services/api';
import { toast } from 'react-toastify';

const COLORS = ['#00e7ff', '#7c3aed', '#ff005c', '#10b981', '#f59e0b', '#ec4899', '#3b82f6'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card p-3 text-xs border border-white/10">
      <p className="text-white/50 mb-1 font-medium">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color || p.fill }}>
          {p.name}: <strong>{typeof p.value === 'number' && p.value > 999 ? `$${p.value.toLocaleString()}` : p.value}</strong>
        </p>
      ))}
    </div>
  );
};

const AnalyticsReport = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/reports/advanced')
      .then(r => setData(r.data))
      .catch(() => toast.error('Failed to load analytics'))
      .finally(() => setLoading(false));
  }, []);

  const exportPDF = async () => {
    try {
      const { default: jsPDF } = await import('jspdf');
      const { default: autoTable } = await import('jspdf-autotable');
      const doc = new jsPDF();

      doc.setFillColor(2, 6, 23);
      doc.rect(0, 0, 210, 297, 'F');
      doc.setTextColor(0, 231, 255);
      doc.setFontSize(22);
      doc.setFont('helvetica', 'bold');
      doc.text('NEXUS.SPORTS', 15, 20);
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(14);
      doc.text('Analytics Report', 15, 30);
      doc.setFontSize(9);
      doc.setTextColor(150, 150, 150);
      doc.text(`Generated: ${new Date().toLocaleString()}`, 15, 38);

      doc.setDrawColor(0, 231, 255);
      doc.setLineWidth(0.5);
      doc.line(15, 42, 195, 42);

      // KPIs
      const kpis = data?.kpis || {};
      doc.setFontSize(12);
      doc.setTextColor(0, 231, 255);
      doc.text('Platform KPIs', 15, 52);
      autoTable(doc, {
        startY: 56,
        head: [['Metric', 'Value']],
        body: [
          ['Total Tournaments', kpis.totalTournaments ?? 0],
          ['Active Tournaments', kpis.activeTournaments ?? 0],
          ['Total Teams', kpis.totalTeams ?? 0],
          ['Total Players', kpis.totalPlayers ?? 0],
          ['Matches Completed', kpis.matchesCompleted ?? 0],
          ['Upcoming Matches', kpis.upcomingMatches ?? 0],
          ['Platform Revenue', `$${(kpis.revenue || 0).toLocaleString()}`],
        ],
        headStyles: { fillColor: [0, 180, 216], textColor: [255, 255, 255], fontStyle: 'bold' },
        bodyStyles: { fillColor: [15, 23, 42], textColor: [200, 200, 200] },
        alternateRowStyles: { fillColor: [20, 30, 55] },
      });

      // Sport Distribution
      if (data?.charts?.sportDistribution?.length) {
        doc.setFontSize(12);
        doc.setTextColor(0, 231, 255);
        doc.text('Sport Distribution', 15, doc.lastAutoTable.finalY + 14);
        autoTable(doc, {
          startY: doc.lastAutoTable.finalY + 18,
          head: [['Sport', 'Tournaments']],
          body: data.charts.sportDistribution.map(s => [s.name, s.value]),
          headStyles: { fillColor: [124, 58, 237], textColor: [255, 255, 255] },
          bodyStyles: { fillColor: [15, 23, 42], textColor: [200, 200, 200] },
          alternateRowStyles: { fillColor: [20, 30, 55] },
        });
      }

      doc.save('nexus-sports-analytics.pdf');
      toast.success('PDF exported successfully!');
    } catch (err) {
      console.error(err);
      toast.error('PDF export failed');
    }
  };

  if (loading) return (
    <div className="space-y-4 animate-pulse">
      <div className="skeleton h-10 w-48 rounded-xl" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-28 rounded-2xl" />)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-64 rounded-2xl" />)}
      </div>
    </div>
  );

  const { totals = {}, participationTrends = [], userGrowth = [], revenueTrends = [], engagement = {} } = data || {};

  const sportDist = participationTrends.length
    ? participationTrends.map((item) => ({ name: item._id || 'Other', value: item.tournaments }))
    : [{ name: 'Football', value: 5 }, { name: 'Cricket', value: 3 }, { name: 'Basketball', value: 2 }, { name: 'Esports', value: 4 }, { name: 'Tennis', value: 1 }];

  const registrationTrend = userGrowth.length
    ? userGrowth.map((item) => ({ month: `${item._id.month}/${item._id.year}`, tournaments: item.users }))
    : [{ month: 'Jan', tournaments: 2 }, { month: 'Feb', tournaments: 4 }, { month: 'Mar', tournaments: 3 }, { month: 'Apr', tournaments: 7 }, { month: 'May', tournaments: 5 }, { month: 'Jun', tournaments: 9 }];

  const revenueData = revenueTrends.length
    ? revenueTrends.map((item) => ({ name: `${item._id.month}/${item._id.year}`, revenue: item.amount }))
    : [{ name: 'Football', revenue: 48000 }, { name: 'Cricket', revenue: 22500 }, { name: 'Esports', revenue: 12000 }, { name: 'Basketball', revenue: 18000 }, { name: 'Tennis', revenue: 6000 }];

  const radarData = sportDist.map(s => ({ subject: s.name, tournaments: s.value, teams: s.value * 8, matches: s.value * 12 }));

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Analytics</h1>
          <p className="text-white/40 text-sm mt-1">Platform performance insights</p>
        </div>
        <button onClick={exportPDF} className="btn-primary">
          <Download size={15} /> Export PDF
        </button>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Tournaments', value: totals.tournaments ?? 0, icon: Trophy, color: '#00e7ff', change: '+12%' },
          { label: 'Total Teams', value: totals.teams ?? 0, icon: Users, color: '#7c3aed', change: '+8%' },
          { label: 'Matches Played', value: totals.completedMatches ?? 0, icon: Activity, color: '#10b981', change: `${Math.round(engagement.matchCompletionRate || 0)}% done` },
          { label: 'Users', value: totals.users ?? 0, icon: DollarSign, color: '#ff005c', change: `${Math.round(engagement.ticketCheckinRate || 0)}% check-in` },
        ].map(({ label, value, icon: Icon, color, change }, i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="stat-card">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${color}18` }}>
                <Icon size={18} style={{ color }} />
              </div>
              <span className="text-xs font-bold text-emerald-400">{change}</span>
            </div>
            <p className="text-3xl font-black text-white font-heading">{value}</p>
            <p className="text-white/40 text-xs mt-1">{label}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Area chart */}
        <div className="glass-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-title">Tournament Growth</h3>
            <span className="badge-cyan badge text-[10px]">Last 6 months</span>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={registrationTrend}>
              <defs>
                <linearGradient id="areaCyan" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00e7ff" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#00e7ff" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="month" tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="tournaments" stroke="#00e7ff" strokeWidth={2.5} fill="url(#areaCyan)" name="Tournaments" dot={{ fill: '#00e7ff', r: 3 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Pie chart */}
        <div className="glass-card p-5">
          <h3 className="section-title mb-4">Sport Mix</h3>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={sportDist} cx="50%" cy="45%" innerRadius={52} outerRadius={80} dataKey="value" paddingAngle={4}>
                {sportDist.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend iconType="circle" iconSize={8}
                formatter={v => <span style={{ color: 'rgba(255,255,255,0.55)', fontSize: 10 }}>{v}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Revenue bar chart */}
        <div className="glass-card p-5">
          <h3 className="section-title mb-4">Revenue by Tournament</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={revenueData} barSize={24}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="revenue" name="Revenue $" radius={[6, 6, 0, 0]}>
                {revenueData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Radar chart */}
        <div className="glass-card p-5">
          <h3 className="section-title mb-4">Activity Radar</h3>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={radarData.slice(0, 6)}>
              <PolarGrid stroke="rgba(255,255,255,0.07)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }} />
              <Radar name="Tournaments" dataKey="tournaments" stroke="#00e7ff" fill="#00e7ff" fillOpacity={0.15} strokeWidth={2} />
              <Radar name="Teams" dataKey="teams" stroke="#7c3aed" fill="#7c3aed" fillOpacity={0.1} strokeWidth={2} />
              <Tooltip content={<CustomTooltip />} />
              <Legend iconType="circle" iconSize={8}
                formatter={v => <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: 10 }}>{v}</span>} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Summary table */}
      <div className="glass-card overflow-hidden">
        <div className="p-5 border-b border-white/05">
          <h3 className="section-title">Sport Summary Table</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="nexus-table">
            <thead>
              <tr><th>Sport</th><th>Tournaments</th><th>Est. Teams</th><th>Est. Revenue</th><th>Share</th></tr>
            </thead>
            <tbody>
              {sportDist.map((s, i) => {
                const total = sportDist.reduce((acc, x) => acc + x.value, 0);
                const pct = total > 0 ? ((s.value / total) * 100).toFixed(1) : 0;
                return (
                  <tr key={s.name}>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                        <span className="font-semibold text-white">{s.name}</span>
                      </div>
                    </td>
                    <td className="font-bold text-cyan-400">{s.value}</td>
                    <td className="text-white/60">{s.value * 8}</td>
                    <td className="text-emerald-400">${(s.value * 15000).toLocaleString()}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-white/05 rounded-full overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${pct}%`, background: COLORS[i % COLORS.length] }} />
                        </div>
                        <span className="text-white/40 text-xs w-10 text-right">{pct}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsReport;
