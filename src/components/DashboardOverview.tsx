import { Newspaper, Megaphone, Trophy, TrendingUp, Users, Eye } from 'lucide-react';
import { GlassCard } from './GlassCard';
import { motion } from 'motion/react';
import { cn } from '@/src/lib/utils';

const stats = [
  { label: 'Total News', value: '1,284', icon: Newspaper, color: 'bg-emerald-50 text-emerald-600', trend: '+12%' },
  { label: 'Active Ads', value: '12', icon: Megaphone, color: 'bg-blue-50 text-blue-600', trend: '+2' },
  { label: 'Leagues Tracked', value: '5', icon: Trophy, color: 'bg-amber-50 text-amber-600', trend: '0' },
  { label: 'Daily Views', value: '45.2K', icon: Eye, color: 'bg-rose-50 text-rose-600', trend: '+8.4%' },
];

export function DashboardOverview() {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={stat.label}>
            <GlassCard className="group hover:border-slate-300 transition-all">
              <div className="flex items-center justify-between mb-4">
                <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center bg-slate-50 border border-slate-200 text-slate-600 group-hover:text-slate-800 transition-colors")}>
                  <stat.icon className="w-6 h-6" />
                </div>
                <span className={cn(
                  "text-xs font-bold px-2 py-1 rounded-lg",
                  stat.trend.startsWith('+') ? "bg-emerald-500/20 text-emerald-400" : "bg-rose-500/20 text-rose-400"
                )}>
                  {stat.trend}
                </span>
              </div>
              <div className="text-3xl font-black text-slate-800 mb-1 tracking-tighter">{stat.value}</div>
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{stat.label}</div>
            </GlassCard>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <GlassCard className="h-96 flex flex-col p-8">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-black flex items-center gap-3 text-slate-800 tracking-tight">
              <TrendingUp className="w-6 h-6 text-emerald-400" />
              Traffic Overview
            </h3>
            <div className="flex gap-2">
              <button className="glass-button px-4 py-2 text-[10px]">7D</button>
              <button className="glass-button glass-button-primary px-4 py-2 text-[10px]">30D</button>
              <button className="glass-button px-4 py-2 text-[10px]">1Y</button>
            </div>
          </div>
          <div className="flex-1 flex items-end justify-between gap-3 px-2">
            {[40, 65, 45, 80, 55, 90, 70, 85, 60, 95, 75, 100].map((height, i) => (
              <motion.div
                key={i}
                initial={{ height: 0 }}
                animate={{ height: `${height}%` }}
                transition={{ duration: 1, delay: i * 0.05, ease: "circOut" }}
                className="w-full bg-gradient-to-t from-emerald-500/10 to-emerald-500/40 rounded-t-xl relative group hover:from-emerald-500/30 hover:to-emerald-500/60 transition-all shadow-[0_0_15px_rgba(16,185,129,0.1)]"
              >
                <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-100  text-slate-800 text-[10px] font-black px-2 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-all border border-slate-200">
                  {height}K
                </div>
              </motion.div>
            ))}
          </div>
          <div className="flex justify-between mt-6 px-2 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">
            <span>Jan</span>
            <span>Mar</span>
            <span>May</span>
            <span>Jul</span>
            <span>Sep</span>
            <span>Nov</span>
          </div>
        </GlassCard>

        <GlassCard className="h-96 p-8">
          <h3 className="text-xl font-black mb-8 flex items-center gap-3 text-slate-800 tracking-tight">
            <Users className="w-6 h-6 text-emerald-400" />
            Recent Activity
          </h3>
          <div className="space-y-5">
            {[
              { user: 'Admin Alex', action: 'Added new banner', time: '2 mins ago', icon: Megaphone },
              { user: 'Editor Sarah', action: 'Published breaking news', time: '15 mins ago', icon: Newspaper },
              { user: 'System', action: 'Updated league tables', time: '1 hour ago', icon: Trophy },
              { user: 'Admin Alex', action: 'Deleted old news source', time: '3 hours ago', icon: Newspaper },
            ].map((activity, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-slate-200 hover:bg-slate-100 transition-all group"
              >
                <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-500 group-hover:text-emerald-400 transition-colors border border-slate-200">
                  <activity.icon className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-black text-slate-800 truncate leading-tight mb-0.5">{activity.user}</div>
                  <div className="text-xs text-slate-500 truncate font-medium">{activity.action}</div>
                </div>
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest whitespace-nowrap">{activity.time}</div>
              </motion.div>
            ))}
          </div>
          <button className="w-full glass-button mt-8 text-[10px]">View All Activity</button>
        </GlassCard>
      </div>
    </div>
  );
}

