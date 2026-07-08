import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Navigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, User, Eye, EyeOff, Zap, ArrowRight, Shield, Trophy, Activity } from 'lucide-react';

const Login = () => {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState('Spectator');
  const { login, register, forgotPassword, resetPassword, user } = useAuth();
  const isLogin = mode === 'login';
  const isRegister = mode === 'register';
  const isForgot = mode === 'forgot';
  const isReset = mode === 'reset';

  if (user) return <Navigate to="/dashboard" />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    let ok = false;
    if (isLogin) ok = await login(email, password);
    if (isRegister) {
      const result = await register(name, email, password, selectedRole);
      if (result) {
        // Registration now auto-logs in, no need to change mode
        ok = true;
      }
    }
    if (isForgot) {
      const result = await forgotPassword(email);
      if (result) setMode('reset');
      ok = Boolean(result);
    }
    if (isReset) ok = await resetPassword(resetToken, password);
    if (!ok || isReset) setLoading(false);
  };

  const autoFill = (e, role) => {
    const creds = {
      admin: { email: 'admin@nexus.sports', password: 'password123' },
      manager: { email: 'organizer@nexus.sports', password: 'password123' },
      coach: { email: 'coach@nexus.sports', password: 'password123' },
      user: { email: 'player@nexus.sports', password: 'password123' },
    };
    setEmail(creds[role].email);
    setPassword(creds[role].password);
    setMode('login');
  };

  const features = [
    { icon: Trophy, label: 'Manage Tournaments' },
    { icon: Shield, label: 'Role-Based Access' },
    { icon: Activity, label: 'Live Match Tracking' },
  ];

  return (
    <div className="min-h-screen flex" style={{ background: '#020617' }}>
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-[45%] p-12 relative overflow-hidden">
        <div className="absolute inset-0"
          style={{ background: 'radial-gradient(ellipse at 30% 50%, rgba(0,231,255,0.06) 0%, transparent 60%), radial-gradient(ellipse at 70% 20%, rgba(124,58,237,0.08) 0%, transparent 50%)' }} />
        
        <div className="relative">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#00e7ff,#7c3aed)' }}>
              <Zap size={20} className="text-white" />
            </div>
            <span className="text-xl font-black font-heading text-white">NEXUS<span className="text-cyan-400">.</span>SPORTS</span>
          </div>

          <div className="space-y-6">
            <div>
              <h2 className="text-5xl font-black font-heading leading-tight text-white mb-4">
                The Future of<br />
                <span style={{ background: 'linear-gradient(135deg,#00e7ff,#7c3aed)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                  Sports Management
                </span>
              </h2>
              <p className="text-white/50 text-lg leading-relaxed">
                Professional tournament management platform for elite sports organizations worldwide.
              </p>
            </div>

            <div className="space-y-3 pt-4">
              {features.map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                    style={{ background: 'rgba(0,231,255,0.08)', border: '1px solid rgba(0,231,255,0.15)' }}>
                    <Icon size={15} className="text-cyan-400" />
                  </div>
                  <span className="text-white/70 text-sm">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Decorative orbs */}
        <div className="absolute bottom-20 left-10 w-64 h-64 rounded-full opacity-5"
          style={{ background: 'radial-gradient(circle, #00e7ff, transparent)' }} />
        <div className="absolute top-40 right-10 w-48 h-48 rounded-full opacity-5"
          style={{ background: 'radial-gradient(circle, #7c3aed, transparent)' }} />

        <p className="relative text-white/20 text-xs">© 2026 NEXUS.SPORTS — All rights reserved</p>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md"
        >
          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#00e7ff,#7c3aed)' }}>
              <Zap size={18} className="text-white" />
            </div>
            <span className="text-lg font-black font-heading text-white">NEXUS<span className="text-cyan-400">.</span>SPORTS</span>
          </div>

          <div className="glass-card p-8">
            <div className="mb-7">
              <h3 className="text-2xl font-bold text-white font-heading mb-1">
                {isLogin ? 'Welcome back' : isRegister ? 'Create account' : isForgot ? 'Forgot password' : 'Reset password'}
              </h3>
              <p className="text-white/40 text-sm">
                {isLogin ? 'Sign in to your NEXUS.SPORTS account'
                  : isRegister ? 'Join the platform today'
                  : isForgot ? 'Generate a reset token'
                  : 'Use the reset token and new password'}
              </p>
            </div>

            {/* Quick login */}
            {isLogin && (
              <div className="mb-6 p-3 rounded-xl" style={{ background: 'rgba(0,231,255,0.04)', border: '1px solid rgba(0,231,255,0.1)' }}>
                <p className="text-[10px] text-white/30 font-mono uppercase tracking-widest mb-2.5 text-center">Quick Demo Login</p>
                <div className="grid grid-cols-4 gap-2">
                  {['admin', 'manager', 'coach', 'user'].map(role => (
                    <button
                      key={role}
                      type="button"
                      onClick={(e) => autoFill(e, role)}
                      className="py-1.5 px-2 rounded-lg text-[10px] font-semibold capitalize transition-all hover:scale-105"
                      style={{
                        background: role === 'admin' ? 'rgba(255,0,92,0.15)' : role === 'manager' ? 'rgba(0,231,255,0.12)' : role === 'coach' ? 'rgba(124,58,237,0.15)' : 'rgba(16,185,129,0.12)',
                        border: `1px solid ${role === 'admin' ? 'rgba(255,0,92,0.3)' : role === 'manager' ? 'rgba(0,231,255,0.25)' : role === 'coach' ? 'rgba(124,58,237,0.3)' : 'rgba(16,185,129,0.3)'}`,
                        color: role === 'admin' ? '#ff005c' : role === 'manager' ? '#00e7ff' : role === 'coach' ? '#a78bfa' : '#34d399',
                      }}
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <AnimatePresence>
                {isRegister && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                    <label className="nexus-label">Full Name</label>
                    <div className="relative">
                      <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
                      <input type="text" value={name} onChange={e => setName(e.target.value)} required={!isLogin}
                        placeholder="John Doe" className="nexus-input pl-9" />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div>
                <label className="nexus-label">Email Address</label>
                <div className="relative">
                  <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
                    placeholder="name@company.com" className="nexus-input pl-9" />
                </div>
              </div>

              {(isLogin || isRegister || isReset) && (
              <div>
                <label className="nexus-label">Password</label>
                <div className="relative">
                  <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
                  <input type={showPass ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} required
                    placeholder="••••••••" className="nexus-input pl-9 pr-10" />
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
                    {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>
              )}

              {isRegister && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                  <label className="nexus-label">Role</label>
                  <select value={selectedRole} onChange={e => setSelectedRole(e.target.value)} className="nexus-input">
                    <option value="Spectator">Spectator</option>
                    <option value="Player">Player</option>
                    <option value="Coach">Coach</option>
                    <option value="Referee">Referee</option>
                    <option value="Manager">Manager</option>
                    <option value="Organizer">Organizer</option>
                  </select>
                </motion.div>
              )}

              {isReset && (
                <div>
                  <label className="nexus-label">Reset Token</label>
                  <div className="relative">
                    <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
                    <input type="text" value={resetToken} onChange={e => setResetToken(e.target.value)}
                      placeholder="Paste reset token" className="nexus-input pl-9" required />
                  </div>
                </div>
              )}

              <button type="submit" disabled={loading}
                className="btn-primary w-full h-11 mt-2 text-sm font-semibold">
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    {isLogin ? 'Sign In' : isRegister ? 'Create Account' : isForgot ? 'Generate Reset Token' : 'Reset Password'}
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            <div className="mt-5 text-center">
              <div className="flex flex-wrap justify-center gap-3 text-sm">
                <button onClick={() => { setMode(isLogin ? 'register' : 'login'); setPassword(''); }}
                  className="text-cyan-400 font-semibold hover:text-cyan-300 transition-colors">
                  {isLogin ? 'Sign up' : 'Sign in'}
                </button>
                <button onClick={() => setMode('forgot')}
                  className="text-white/50 hover:text-white/70 transition-colors">
                  Forgot password
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
