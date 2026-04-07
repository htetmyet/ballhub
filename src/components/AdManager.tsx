import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Edit2, Check, X, Link as LinkIcon, FileText, ExternalLink } from 'lucide-react';
import { GlassCard } from './GlassCard';
import { AdBanner } from '@/src/types';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/src/lib/utils';
import { api } from '@/src/lib/api';

const emptyAdForm = { title: '', subtitle: '', imageUrl: '', link: '', active: true, content: '' };

function getHostname(link: string) {
  try {
    return new URL(link).hostname;
  } catch {
    return 'invalid-link';
  }
}

export function AdManager() {
  const [ads, setAds] = useState<AdBanner[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [viewingAd, setViewingAd] = useState<AdBanner | null>(null);
  const [editingAd, setEditingAd] = useState<AdBanner | null>(null);
  const [newAd, setNewAd] = useState<Partial<AdBanner>>(emptyAdForm);

  useEffect(() => {
    let mounted = true;
    api
      .getAds()
      .then((items) => {
        if (!mounted) return;
        setAds(items);
        setError('');
      })
      .catch((err) => {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : 'Failed to load banners');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const handleAddAd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await api.createAd({
        title: newAd.title || '',
        subtitle: newAd.subtitle || '',
        imageUrl: newAd.imageUrl || '',
        link: newAd.link || '',
        active: true,
        content: newAd.content || '',
      });
      setAds([created, ...ads]);
      setNewAd(emptyAdForm);
      setShowAddModal(false);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create banner');
    }
  };

  const handleEditAd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAd) return;

    try {
      const updated = await api.updateAd(editingAd.id, {
        title: editingAd.title,
        subtitle: editingAd.subtitle,
        imageUrl: editingAd.imageUrl,
        link: editingAd.link,
        active: editingAd.active,
        content: editingAd.content || '',
      });
      setAds(ads.map((ad) => (ad.id === updated.id ? updated : ad)));
      setViewingAd(updated);
      setEditingAd(null);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update banner');
    }
  };

  const openEditAd = (ad: AdBanner) => {
    setEditingAd({ ...ad });
  };

  const toggleActive = async (id: string) => {
    try {
      const updated = await api.toggleAdActive(id);
      setAds(ads.map((ad) => (ad.id === id ? updated : ad)));
      if (viewingAd?.id === id) setViewingAd(updated);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to toggle status');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.deleteAd(id);
      setAds(ads.filter((ad) => ad.id !== id));
      if (viewingAd?.id === id) setViewingAd(null);
      if (editingAd?.id === id) setEditingAd(null);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete banner');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Banner Advertisements</h2>
          <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">
            Manage promotional banners with detailed and editable post content
          </p>
        </div>
        <button onClick={() => setShowAddModal(true)} className="glass-button glass-button-primary">
          <Plus className="w-5 h-5" />
          Create Banner
        </button>
      </div>

      {error ? <p className="text-sm font-semibold text-rose-600">{error}</p> : null}
      {loading ? <p className="text-sm text-slate-500">Loading banners...</p> : null}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <AnimatePresence mode="popLayout">
          {ads.map((ad, index) => (
            <motion.div
              key={ad.id}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ delay: index * 0.07 }}
            >
              <GlassCard className="p-0 overflow-hidden group border-slate-200 hover:border-blue-300 transition-all">
                <div className="relative h-64 overflow-hidden">
                  <img
                    src={ad.imageUrl}
                    alt={ad.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/45 to-transparent" />

                  <div className="absolute top-4 right-4 flex gap-2">
                    <button
                      onClick={() => toggleActive(ad.id)}
                      className={cn(
                        'w-10 h-10 rounded-xl flex items-center justify-center transition-all border border-slate-300',
                        ad.active ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700'
                      )}
                    >
                      {ad.active ? <Check className="w-5 h-5" /> : <X className="w-5 h-5" />}
                    </button>
                    <button
                      onClick={() => handleDelete(ad.id)}
                      className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center hover:bg-rose-700 transition-all border border-rose-600"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="absolute bottom-6 left-8 right-8">
                    <h3 className="text-2xl font-black text-white mb-1 tracking-tight leading-tight">{ad.title}</h3>
                    <p className="text-slate-200 text-sm font-medium line-clamp-1">{ad.subtitle}</p>
                  </div>
                </div>

                <div className="p-6 flex items-center justify-between bg-slate-50 border-t border-slate-200">
                  <div className="flex items-center gap-6">
                    <button onClick={() => setViewingAd(ad)} className="text-[10px] font-black text-blue-700 hover:text-blue-800 flex items-center gap-2 transition-colors uppercase tracking-widest">
                      <FileText className="w-4 h-4" />
                      View Post
                    </button>
                    <div className="w-px h-4 bg-slate-200" />
                    <div className="flex items-center gap-2 text-[10px] text-slate-600 font-black uppercase tracking-[0.2em]">
                      <LinkIcon className="w-3.5 h-3.5" />
                      <span className="truncate max-w-[120px]">{getHostname(ad.link)}</span>
                    </div>
                  </div>
                  <button onClick={() => openEditAd(ad)} className="w-10 h-10 rounded-xl text-slate-700 hover:text-slate-900 hover:bg-slate-50 flex items-center justify-center transition-all border border-slate-200" title="Edit banner post">
                    <Edit2 className="w-5 h-5" />
                  </button>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {showAddModal ? (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 bg-slate-900/45" onClick={() => setShowAddModal(false)} />
          <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} className="relative w-full max-w-2xl">
            <GlassCard className="p-10 shadow-2xl border-slate-200 bg-white">
              <div className="flex items-center justify-between mb-10">
                <h2 className="text-3xl font-black text-slate-900 tracking-tight">Create Ad Banner</h2>
                <button onClick={() => setShowAddModal(false)} className="glass-button p-2.5">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAddAd} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">Banner Title</label>
                    <input required type="text" className="glass-input w-full" placeholder="Main headline" value={newAd.title} onChange={(e) => setNewAd({ ...newAd, title: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">Subtitle</label>
                    <input required type="text" className="glass-input w-full" placeholder="Short description" value={newAd.subtitle} onChange={(e) => setNewAd({ ...newAd, subtitle: e.target.value })} />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">Image URL</label>
                  <input required type="url" className="glass-input w-full" placeholder="https://images.unsplash.com/..." value={newAd.imageUrl} onChange={(e) => setNewAd({ ...newAd, imageUrl: e.target.value })} />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">Target Link</label>
                  <input required type="url" className="glass-input w-full" placeholder="https://..." value={newAd.link} onChange={(e) => setNewAd({ ...newAd, link: e.target.value })} />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">Detailed Post Content</label>
                  <textarea className="glass-input w-full min-h-[150px] resize-none" placeholder="Write the full post content for this ad..." value={newAd.content} onChange={(e) => setNewAd({ ...newAd, content: e.target.value })} />
                </div>

                <div className="flex gap-4 pt-6">
                  <button type="button" onClick={() => setShowAddModal(false)} className="glass-button flex-1">
                    Cancel
                  </button>
                  <button type="submit" className="glass-button glass-button-primary flex-1">
                    Create Banner
                  </button>
                </div>
              </form>
            </GlassCard>
          </motion.div>
        </div>
      ) : null}

      <AnimatePresence>
        {viewingAd ? (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/60" onClick={() => setViewingAd(null)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 20 }}
              className="relative w-full max-w-3xl overflow-hidden rounded-[40px] shadow-2xl bg-slate-50 border border-slate-200 max-h-[90vh] overflow-y-auto"
            >
              <div className="h-80 relative">
                <img src={viewingAd.imageUrl} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/45 to-transparent" />
                <button onClick={() => setViewingAd(null)} className="absolute top-8 right-8 glass-button p-3">
                  <X className="w-5 h-5" />
                </button>
                <div className="absolute bottom-10 left-12 right-12">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="px-3 py-1 bg-emerald-600 text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-lg">Featured Post</span>
                    <span className="text-[10px] text-slate-200 font-black uppercase tracking-widest">ID: {viewingAd.id}</span>
                  </div>
                  <h2 className="text-5xl font-black text-white mb-2 leading-tight tracking-tighter">{viewingAd.title}</h2>
                  <p className="text-xl text-slate-200 font-medium tracking-tight">{viewingAd.subtitle}</p>
                </div>
              </div>
              <div className="p-10 md:p-12 relative">
                <p className="text-slate-900 text-lg leading-relaxed whitespace-pre-wrap font-medium">
                  {viewingAd.content || 'No detailed content available for this banner.'}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-10 border-t border-slate-200 mt-10">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-700">
                      <LinkIcon className="w-7 h-7" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em] mb-1">Destination</p>
                      <p className="text-slate-900 font-black tracking-tight">{getHostname(viewingAd.link)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => {
                        setViewingAd(null);
                        openEditAd(viewingAd);
                      }}
                      className="glass-button"
                    >
                      <Edit2 className="w-4 h-4" />
                      Edit Post
                    </button>
                    <a href={viewingAd.link} target="_blank" rel="noopener noreferrer" className="glass-button glass-button-primary">
                      Visit Link
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>

      {editingAd ? (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-6">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 bg-slate-900/60" onClick={() => setEditingAd(null)} />
          <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} className="relative w-full max-w-2xl">
            <GlassCard className="p-10 shadow-2xl border-slate-200 bg-slate-50">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-3xl font-black text-slate-900 tracking-tight">Edit Banner Post</h2>
                <button onClick={() => setEditingAd(null)} className="glass-button p-2.5">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleEditAd} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">Banner Title</label>
                    <input required type="text" className="glass-input w-full" value={editingAd.title} onChange={(e) => setEditingAd({ ...editingAd, title: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">Subtitle</label>
                    <input required type="text" className="glass-input w-full" value={editingAd.subtitle} onChange={(e) => setEditingAd({ ...editingAd, subtitle: e.target.value })} />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">Image URL</label>
                  <input required type="url" className="glass-input w-full" value={editingAd.imageUrl} onChange={(e) => setEditingAd({ ...editingAd, imageUrl: e.target.value })} />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">Target Link</label>
                  <input required type="url" className="glass-input w-full" value={editingAd.link} onChange={(e) => setEditingAd({ ...editingAd, link: e.target.value })} />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">Detailed Post Content</label>
                  <textarea className="glass-input w-full min-h-[180px] resize-none" value={editingAd.content || ''} onChange={(e) => setEditingAd({ ...editingAd, content: e.target.value })} />
                </div>

                <div className="flex gap-4 pt-6">
                  <button type="button" onClick={() => setEditingAd(null)} className="glass-button flex-1">
                    Cancel
                  </button>
                  <button type="submit" className="glass-button glass-button-primary flex-1">
                    Save Changes
                  </button>
                </div>
              </form>
            </GlassCard>
          </motion.div>
        </div>
      ) : null}
    </div>
  );
}
