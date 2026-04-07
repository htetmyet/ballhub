import React, { useState } from 'react';
import { Plus, Trash2, Globe, ExternalLink, RefreshCw, Clock, Edit2, X } from 'lucide-react';
import { GlassCard } from './GlassCard';
import { NewsSource } from '@/src/types';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/src/lib/utils';

const initialLinks: NewsSource[] = [
  { id: '1', name: 'BBC Sport', url: 'https://www.bbc.com/sport/football', category: 'General', lastFetched: '10 mins ago' },
  { id: '2', name: 'Sky Sports', url: 'https://www.skysports.com/football', category: 'General', lastFetched: '25 mins ago' },
  { id: '3', name: 'Transfermarkt', url: 'https://www.transfermarkt.com', category: 'Transfer News', lastFetched: '1 hour ago' },
];

export function LinkManager() {
  const [links, setLinks] = useState<NewsSource[]>(initialLinks);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newLink, setNewLink] = useState({ name: '', url: '', category: 'General' });

  const handleAddLink = (e: React.FormEvent) => {
    e.preventDefault();
    const link: NewsSource = {
      id: Math.random().toString(36).substr(2, 9),
      ...newLink,
      lastFetched: 'Never',
    };
    setLinks([...links, link]);
    setNewLink({ name: '', url: '', category: 'General' });
    setShowAddModal(false);
  };

  const deleteLink = (id: string) => {
    setLinks(links.filter(link => link.id !== id));
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">News Sources</h2>
          <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">Manage external news feed integrations</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="glass-button glass-button-primary"
        >
          <Plus className="w-5 h-5" />
          Add Source
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {links.map((link, index) => (
            <motion.div
              key={link.id}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ delay: index * 0.1 }}
            >
              <GlassCard className="group hover:border-slate-200 transition-all border-slate-200 bg-slate-50 p-8">
                <div className="flex items-start justify-between mb-8">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform shadow-[0_0_20px_rgba(16,185,129,0.1)]">
                    <Globe className="w-7 h-7" />
                  </div>
                  <button 
                    onClick={() => deleteLink(link.id)}
                    className="p-2 text-slate-400 hover:text-rose-400 transition-colors bg-slate-50 rounded-xl border border-slate-200"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
                
                <h3 className="text-2xl font-black text-slate-800 mb-1 tracking-tight">{link.name}</h3>
                <p className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.3em] mb-6">{link.category}</p>
                
                <div className="space-y-4">
                  <div className="flex items-center gap-3 text-slate-500 text-sm font-medium">
                    <ExternalLink className="w-4 h-4" />
                    <span className="truncate">{link.url}</span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">
                    <Clock className="w-4 h-4" />
                    <span>Last sync: {link.lastFetched}</span>
                  </div>
                </div>

                <div className="mt-10 pt-8 border-t border-slate-200 flex gap-4">
                  <button className="glass-button flex-1 py-3 text-[10px]">
                    <RefreshCw className="w-4 h-4" />
                    Sync Now
                  </button>
                  <button className="glass-button flex-1 py-3 text-[10px]">
                    <Edit2 className="w-4 h-4" />
                    Edit
                  </button>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            className="absolute inset-0 bg-slate-900/40 "
            onClick={() => setShowAddModal(false)}
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="relative w-full max-w-lg"
          >
            <GlassCard className="p-10 shadow-2xl border-slate-200 bg-white">
              <div className="flex items-center justify-between mb-10">
                <h2 className="text-3xl font-black text-slate-800 tracking-tight">Add News Source</h2>
                <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-800 p-2 rounded-xl bg-slate-50 border border-slate-200 transition-all">
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <form onSubmit={handleAddLink} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Source Name</label>
                  <input
                    required
                    type="text"
                    className="glass-input w-full"
                    placeholder="e.g. BBC Sport"
                    value={newLink.name}
                    onChange={(e) => setNewLink({ ...newLink, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Feed URL</label>
                  <input
                    required
                    type="url"
                    className="glass-input w-full"
                    placeholder="https://..."
                    value={newLink.url}
                    onChange={(e) => setNewLink({ ...newLink, url: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Category</label>
                  <select
                    className="glass-input w-full"
                    value={newLink.category}
                    onChange={(e) => setNewLink({ ...newLink, category: e.target.value })}
                  >
                    <option value="General">General</option>
                    <option value="Premier League">Premier League</option>
                    <option value="Transfer News">Transfer News</option>
                    <option value="International">International</option>
                  </select>
                </div>
                <div className="flex gap-4 pt-6">
                  <button 
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="glass-button flex-1"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="glass-button glass-button-primary flex-1"
                  >
                    Add Source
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
