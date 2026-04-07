import React, { useState } from 'react';
import { 
  Settings as SettingsIcon, 
  Clock, 
  UserPlus, 
  Shield, 
  Activity, 
  Play, 
  Pause, 
  Trash2, 
  Edit2, 
  Mail, 
  CheckCircle2, 
  AlertCircle,
  X
} from 'lucide-react';
import { GlassCard } from './GlassCard';
import { CronJob, AdminUser } from '@/src/types';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/src/lib/utils';

const initialCronJobs: CronJob[] = [
  { id: '1', name: 'News Scraper', schedule: 'Every 15 mins', lastRun: '2 mins ago', status: 'active', description: 'Fetches latest football news from configured sources' },
  { id: '2', name: 'League Table Sync', schedule: 'Every 1 hour', lastRun: '45 mins ago', status: 'active', description: 'Updates standings for all major European leagues' },
  { id: '3', name: 'Ad Performance Report', schedule: 'Daily at 00:00', lastRun: '14 hours ago', status: 'paused', description: 'Generates daily analytics for active ad banners' },
];

const initialAdmins: AdminUser[] = [
  { id: '1', name: 'Alex Johnson', email: 'alex@sportsmedia.com', role: 'Super Admin', lastLogin: 'Just now', status: 'active' },
  { id: '2', name: 'Sarah Chen', email: 'sarah.c@sportsmedia.com', role: 'Editor', lastLogin: '2 hours ago', status: 'active' },
  { id: '3', name: 'Mike Ross', email: 'mike.r@sportsmedia.com', role: 'Moderator', lastLogin: 'Yesterday', status: 'suspended' },
];

export function Settings() {
  const [cronJobs, setCronJobs] = useState<CronJob[]>(initialCronJobs);
  const [admins, setAdmins] = useState<AdminUser[]>(initialAdmins);
  const [activeSection, setActiveSection] = useState<'cron' | 'admins'>('cron');
  const [showAddAdminModal, setShowAddAdminModal] = useState(false);

  const toggleCronStatus = (id: string) => {
    setCronJobs(cronJobs.map(job => {
      if (job.id === id) {
        return { ...job, status: job.status === 'active' ? 'paused' : 'active' };
      }
      return job;
    }));
  };

  return (
    <div className="space-y-8">
      {/* Section Toggle */}
      <div className="flex bg-slate-50 p-1.5 rounded-2xl border border-slate-200  w-fit">
        <button 
          onClick={() => setActiveSection('cron')}
          className={cn(
            "px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2",
            activeSection === 'cron' ? "bg-emerald-500 text-slate-800 shadow-[0_0_15px_rgba(16,185,129,0.3)]" : "text-slate-500 hover:text-slate-800"
          )}
        >
          <Clock className="w-4 h-4" />
          Cron Jobs
        </button>
        <button 
          onClick={() => setActiveSection('admins')}
          className={cn(
            "px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2",
            activeSection === 'admins' ? "bg-emerald-500 text-slate-800 shadow-[0_0_15px_rgba(16,185,129,0.3)]" : "text-slate-500 hover:text-slate-800"
          )}
        >
          <Shield className="w-4 h-4" />
          Admin Management
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeSection === 'cron' ? (
          <motion.div
            key="cron"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="text-2xl font-black text-slate-900 tracking-tight">Automated Tasks</h3>
                <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">Configure system-wide background processes</p>
              </div>
              <button className="glass-button glass-button-primary">
                <Activity className="w-4 h-4" />
                System Health
              </button>
            </div>

            <div className="grid gap-4">
              {cronJobs.map((job) => (
                <div key={job.id}>
                  <GlassCard className="p-6 border-slate-200 hover:border-slate-200 transition-all group">
                    <div className="flex items-center justify-between gap-8">
                      <div className="flex items-center gap-6 flex-1">
                        <div className={cn(
                          "w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-lg border border-slate-200",
                          job.status === 'active' ? "bg-emerald-500/10 text-emerald-400" : "bg-slate-50 text-slate-400"
                        )}>
                          <Clock className="w-7 h-7" />
                        </div>
                        <div>
                          <div className="flex items-center gap-3 mb-1">
                            <h4 className="font-black text-xl text-slate-800 tracking-tight">{job.name}</h4>
                            <span className={cn(
                              "text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md",
                              job.status === 'active' ? "bg-emerald-500/20 text-emerald-400" : "bg-slate-100 text-slate-500"
                            )}>
                              {job.status}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 font-medium">{job.description}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-12">
                        <div className="text-right hidden md:block">
                          <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Schedule</div>
                          <div className="text-sm font-bold text-slate-600">{job.schedule}</div>
                        </div>
                        <div className="text-right hidden md:block">
                          <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Last Run</div>
                          <div className="text-sm font-bold text-emerald-400/60">{job.lastRun}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => toggleCronStatus(job.id)}
                            className="glass-button p-3 text-slate-500 hover:text-slate-800"
                          >
                            {job.status === 'active' ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                          </button>
                          <button className="glass-button p-3 text-slate-500 hover:text-slate-800">
                            <Edit2 className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </GlassCard>
                </div>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="admins"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="text-2xl font-black text-slate-900 tracking-tight">Admin Accounts</h3>
                <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">Manage team access and permissions</p>
              </div>
              <button 
                onClick={() => setShowAddAdminModal(true)}
                className="glass-button glass-button-primary"
              >
                <UserPlus className="w-4 h-4" />
                Add Admin
              </button>
            </div>

            <div className="grid gap-4">
              {admins.map((admin) => (
                <div key={admin.id}>
                  <GlassCard className="p-6 border-slate-200 hover:border-slate-200 transition-all group">
                    <div className="flex items-center justify-between gap-8">
                      <div className="flex items-center gap-6 flex-1">
                        <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400 shadow-xl overflow-hidden group-hover:border-emerald-500/30 transition-all">
                          <div className="w-full h-full bg-gradient-to-br from-emerald-500/20 to-transparent flex items-center justify-center">
                            <span className="text-xl font-black text-emerald-400">{admin.name.charAt(0)}</span>
                          </div>
                        </div>
                        <div>
                          <div className="flex items-center gap-3 mb-1">
                            <h4 className="font-black text-xl text-slate-800 tracking-tight">{admin.name}</h4>
                            <span className={cn(
                              "text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md border",
                              admin.role === 'Super Admin' ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/20" : "bg-slate-50 text-slate-500 border-slate-200"
                            )}>
                              {admin.role}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-slate-500 text-xs font-medium">
                            <Mail className="w-3 h-3" />
                            {admin.email}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-12">
                        <div className="text-right hidden md:block">
                          <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Status</div>
                          <div className={cn(
                            "flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest justify-end",
                            admin.status === 'active' ? "text-emerald-400" : "text-rose-400"
                          )}>
                            <div className={cn("w-1.5 h-1.5 rounded-full", admin.status === 'active' ? "bg-emerald-500" : "bg-rose-500")} />
                            {admin.status}
                          </div>
                        </div>
                        <div className="text-right hidden md:block">
                          <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Last Login</div>
                          <div className="text-sm font-bold text-slate-600">{admin.lastLogin}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button className="glass-button p-3 text-slate-500 hover:text-slate-800">
                            <Edit2 className="w-5 h-5" />
                          </button>
                          <button className="glass-button glass-button-danger p-3">
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </GlassCard>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Admin Modal */}
      {showAddAdminModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            className="absolute inset-0 bg-slate-950/80 "
            onClick={() => setShowAddAdminModal(false)}
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="relative w-full max-w-lg"
          >
            <GlassCard className="p-10 shadow-2xl border-slate-200 bg-white">
              <div className="flex items-center justify-between mb-10">
                <h2 className="text-3xl font-black text-slate-800 tracking-tight">Add Admin Account</h2>
                <button onClick={() => setShowAddAdminModal(false)} className="text-slate-400 hover:text-slate-800 p-2 rounded-xl bg-slate-50 border border-slate-200 transition-all">
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); setShowAddAdminModal(false); }}>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Full Name</label>
                  <input
                    required
                    type="text"
                    className="glass-input w-full"
                    placeholder="e.g. John Doe"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Email Address</label>
                  <input
                    required
                    type="email"
                    className="glass-input w-full"
                    placeholder="john@sportsmedia.com"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Role</label>
                  <select className="glass-input w-full">
                    <option value="Editor">Editor</option>
                    <option value="Moderator">Moderator</option>
                    <option value="Super Admin">Super Admin</option>
                  </select>
                </div>
                <div className="flex gap-4 pt-6">
                  <button 
                    type="button"
                    onClick={() => setShowAddAdminModal(false)}
                    className="glass-button flex-1"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="glass-button glass-button-primary flex-1"
                  >
                    Create Account
                  </button>
                </div>
              </form>
            </GlassCard>
          </motion.div>
        </div>
      )}
    </div>
  );
}
