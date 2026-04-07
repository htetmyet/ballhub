import { useState } from 'react';
import { Trophy, Calendar, Clock, ChevronRight, Filter } from 'lucide-react';
import { GlassCard } from './GlassCard';
import { LeagueTableEntry, Fixture } from '@/src/types';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/src/lib/utils';

const mockTable: LeagueTableEntry[] = [
  { position: 1, team: 'Arsenal', played: 28, won: 20, drawn: 4, lost: 4, points: 64, gd: 45 },
  { position: 2, team: 'Liverpool', played: 28, won: 19, drawn: 7, lost: 2, points: 64, gd: 39 },
  { position: 3, team: 'Man City', played: 28, won: 19, drawn: 6, lost: 3, points: 63, gd: 35 },
  { position: 4, team: 'Aston Villa', played: 29, won: 17, drawn: 5, lost: 7, points: 56, gd: 18 },
  { position: 5, team: 'Tottenham', played: 28, won: 16, drawn: 5, lost: 7, points: 53, gd: 20 },
];

const mockFixtures: Fixture[] = [
  { id: '1', homeTeam: 'Man City', awayTeam: 'Arsenal', date: '2024-03-31', time: '16:30', status: 'upcoming' },
  { id: '2', homeTeam: 'Liverpool', awayTeam: 'Brighton', date: '2024-03-31', time: '14:00', status: 'upcoming' },
  { id: '3', homeTeam: 'Chelsea', awayTeam: 'Burnley', date: '2024-03-30', time: '15:00', status: 'recent', score: '2 - 2' },
  { id: '4', homeTeam: 'Newcastle', awayTeam: 'West Ham', date: '2024-03-30', time: '12:30', status: 'recent', score: '4 - 3' },
];

export function LeagueStats() {
  const [activeLeague, setActiveLeague] = useState('Premier League');
  const [view, setView] = useState<'table' | 'fixtures'>('table');

  const leagues = ['Premier League', 'La Liga', 'Bundesliga', 'Serie A', 'Ligue 1'];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">League Statistics</h2>
          <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">Real-time standings and match schedules</p>
        </div>
        <div className="flex bg-slate-50 p-1.5 rounded-2xl border border-slate-200 ">
          <button 
            onClick={() => setView('table')}
            className={cn(
              "px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
              view === 'table' ? "bg-emerald-500 text-slate-800 shadow-[0_0_15px_rgba(16,185,129,0.3)]" : "text-slate-500 hover:text-slate-800"
            )}
          >
            Standings
          </button>
          <button 
            onClick={() => setView('fixtures')}
            className={cn(
              "px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
              view === 'fixtures' ? "bg-emerald-500 text-slate-800 shadow-[0_0_15px_rgba(16,185,129,0.3)]" : "text-slate-500 hover:text-slate-800"
            )}
          >
            Fixtures
          </button>
        </div>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
        {leagues.map((league) => (
          <button
            key={league}
            onClick={() => setActiveLeague(league)}
            className={cn(
              "flex items-center gap-3 px-6 py-3 rounded-2xl border transition-all whitespace-nowrap ",
              activeLeague === league 
                ? "bg-slate-100 border-emerald-500/50 text-slate-800 shadow-[0_0_20px_rgba(16,185,129,0.1)]" 
                : "bg-slate-50 border-slate-200 text-slate-500 hover:border-slate-200 hover:text-slate-800"
            )}
          >
            <span className="font-black text-[10px] uppercase tracking-widest">{league}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeLeague}-${view}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {view === 'table' ? (
                <GlassCard className="p-0 overflow-hidden border-slate-200">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200">
                          <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">Pos</th>
                          <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">Team</th>
                          <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest text-center">P</th>
                          <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest text-center">W</th>
                          <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest text-center">D</th>
                          <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest text-center">L</th>
                          <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest text-center">GD</th>
                          <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest text-center">Pts</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {mockTable.map((entry) => (
                          <tr key={entry.team} className="hover:bg-slate-50 transition-colors group">
                            <td className="px-8 py-5">
                              <span className={cn(
                                "w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-black",
                                entry.position <= 4 ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/20" : "text-slate-500"
                              )}>
                                {entry.position}
                              </span>
                            </td>
                            <td className="px-8 py-5">
                              <span className="font-black text-slate-800 tracking-tight group-hover:text-emerald-400 transition-colors">{entry.team}</span>
                            </td>
                            <td className="px-8 py-5 text-center font-bold text-slate-600">{entry.played}</td>
                            <td className="px-8 py-5 text-center font-bold text-slate-600">{entry.won}</td>
                            <td className="px-8 py-5 text-center font-bold text-slate-600">{entry.drawn}</td>
                            <td className="px-8 py-5 text-center font-bold text-slate-600">{entry.lost}</td>
                            <td className="px-8 py-5 text-center font-bold text-slate-600">{entry.gd > 0 ? `+${entry.gd}` : entry.gd}</td>
                            <td className="px-8 py-5 text-center">
                              <span className="text-emerald-400 font-black text-lg">{entry.points}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </GlassCard>
              ) : (
                <div className="space-y-6">
                  {mockFixtures.map((fixture) => (
                    <div key={fixture.id}>
                      <GlassCard className="p-8 border-slate-200 hover:border-slate-200 transition-all group">
                        <div className="flex items-center justify-between gap-8">
                          <div className="flex-1 text-right font-black text-xl text-slate-800 tracking-tight">{fixture.homeTeam}</div>
                          <div className="flex flex-col items-center gap-2">
                            {fixture.status === 'recent' ? (
                              <div className="bg-emerald-500/20 text-emerald-400 px-6 py-2 rounded-2xl font-black text-2xl shadow-[0_0_20px_rgba(16,185,129,0.2)] border border-emerald-500/20 italic tracking-tighter">
                                {fixture.score}
                              </div>
                            ) : (
                              <div className="flex flex-col items-center">
                                <span className="text-[10px] text-slate-400 font-black uppercase tracking-[0.3em] mb-1">{fixture.date}</span>
                                <span className="text-2xl font-black text-slate-800 tracking-tighter">{fixture.time}</span>
                              </div>
                            )}
                            <span className="text-[10px] uppercase tracking-[0.4em] text-slate-300 font-black">
                              {fixture.status === 'recent' ? 'Full Time' : 'Upcoming'}
                            </span>
                          </div>
                          <div className="flex-1 text-left font-black text-xl text-slate-800 tracking-tight">{fixture.awayTeam}</div>
                        </div>
                      </GlassCard>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="space-y-8">
          <GlassCard className="bg-emerald-500/10 text-slate-800 border-emerald-500/20 shadow-2xl shadow-emerald-500/5 overflow-hidden relative group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 blur-3xl -mr-16 -mt-16 group-hover:bg-emerald-500/20 transition-all duration-700" />
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 bg-emerald-500/20 rounded-2xl flex items-center justify-center text-emerald-400 border border-emerald-500/20">
                <Trophy className="w-7 h-7" />
              </div>
              <div>
                <h3 className="font-black text-slate-800 tracking-tight">League Leader</h3>
                <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Current Season</p>
              </div>
            </div>
            <div className="text-4xl font-black text-slate-800 mb-3 tracking-tighter italic">Arsenal FC</div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Total Points</span>
              <span className="font-black text-3xl text-emerald-400 tracking-tighter">64</span>
            </div>
            <div className="mt-8 pt-8 border-t border-slate-200">
              <button className="w-full glass-button glass-button-primary py-3">
                View Full Stats <ChevronRight className="w-4 h-4 ml-2" />
              </button>
            </div>
          </GlassCard>

          <GlassCard className="border-slate-200 bg-slate-50">
            <h3 className="font-black mb-6 flex items-center gap-3 text-slate-800 tracking-tight">
              <Calendar className="w-5 h-5 text-emerald-400" />
              Next Big Match
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-6 bg-slate-50 rounded-[2rem] border border-slate-200">
                <span className="font-black text-slate-800 tracking-tight">Man City</span>
                <span className="text-[10px] text-slate-300 font-black uppercase tracking-widest italic">VS</span>
                <span className="font-black text-slate-800 tracking-tight">Arsenal</span>
              </div>
              <div className="flex items-center gap-3 text-[10px] text-slate-500 font-black uppercase tracking-[0.2em] justify-center">
                <Clock className="w-4 h-4" />
                <span>Sunday, 16:30 GMT</span>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
