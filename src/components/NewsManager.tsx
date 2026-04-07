import React, { useEffect, useState } from 'react';
import { Plus, Trash2, ExternalLink, AlertCircle, Search, Newspaper, FileText, X } from 'lucide-react';
import { GlassCard } from './GlassCard';
import { NewsItem } from '@/src/types';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/src/lib/utils';
import { api } from '@/src/lib/api';

export function NewsManager() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [viewingNews, setViewingNews] = useState<NewsItem | null>(null);
  const [newNews, setNewNews] = useState({
    title: '',
    source: '',
    url: '',
    content: '',
    isBreaking: false,
  });

  useEffect(() => {
    let mounted = true;
    api
      .getNews()
      .then((items) => {
        if (!mounted) return;
        setNews(items);
        setError('');
      })
      .catch((err) => {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : 'Failed to load news');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const handleAddNews = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await api.createNews(newNews);
      setNews([created, ...news]);
      setNewNews({ title: '', source: '', url: '', content: '', isBreaking: false });
      setShowAddModal(false);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create news item');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.deleteNews(id);
      setNews(news.filter((item) => item.id !== id));
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete news item');
    }
  };

  const filteredNews = news.filter(
    (item) =>
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.source.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const isLocalNews = (id: string) => id.startsWith('local_');

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between gap-6">
        <div className="relative flex-1 max-w-xl">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
          <input
            type="text"
            placeholder="Search news articles..."
            className="glass-input w-full pl-12"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button onClick={() => setShowAddModal(true)} className="glass-button glass-button-primary">
          <Plus className="w-5 h-5" />
          Add News
        </button>
      </div>

      {error ? <p className="text-sm font-semibold text-rose-600">{error}</p> : null}
      {loading ? <p className="text-sm text-slate-500">Loading news...</p> : null}

      <div className="grid gap-4">
        <AnimatePresence mode="popLayout">
          {filteredNews.map((item, index) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ delay: index * 0.05 }}
            >
              <GlassCard className="flex items-center justify-between gap-8 border-slate-200 hover:border-blue-300 transition-all group p-6">
                <div className="flex items-center gap-6 flex-1 min-w-0">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-16 h-16 rounded-2xl object-cover shrink-0 shadow-lg border border-slate-200"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div
                      className={cn(
                        'w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-lg border border-slate-200',
                        item.isBreaking ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
                      )}
                    >
                      {item.isBreaking ? <AlertCircle className="w-7 h-7" /> : <Newspaper className="w-7 h-7" />}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-3 mb-1.5">
                      {item.isBreaking ? (
                        <span className="text-[10px] font-black uppercase tracking-widest bg-rose-600 text-white px-2 py-0.5 rounded-lg">
                          Breaking
                        </span>
                      ) : null}
                      {item.sourceIconUrl ? (
                        <img
                          src={item.sourceIconUrl}
                          alt={item.source}
                          className="w-4 h-4 rounded-full object-cover border border-slate-200"
                          referrerPolicy="no-referrer"
                        />
                      ) : null}
                      <span className="text-[10px] text-slate-600 font-black uppercase tracking-[0.2em]">{item.source}</span>
                    </div>
                    <h3 className="font-black text-xl text-slate-900 truncate group-hover:text-blue-700 transition-colors tracking-tight">
                      {item.title}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <button onClick={() => setViewingNews(item)} className="glass-button p-3 text-slate-600 hover:text-slate-900" title="View details">
                    <FileText className="w-5 h-5" />
                  </button>
                  <a href={item.url} target="_blank" rel="noopener noreferrer" className="glass-button p-3 text-slate-600 hover:text-slate-900" title="Open source">
                    <ExternalLink className="w-5 h-5" />
                  </a>
                  {isLocalNews(item.id) ? (
                    <button onClick={() => handleDelete(item.id)} className="glass-button glass-button-danger p-3">
                      <Trash2 className="w-5 h-5" />
                    </button>
                  ) : null}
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
              <h2 className="text-3xl font-black mb-8 text-slate-900 tracking-tight">Add News Article</h2>
              <form onSubmit={handleAddNews} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">Title</label>
                  <input required type="text" className="glass-input w-full" placeholder="Enter article title" value={newNews.title} onChange={(e) => setNewNews({ ...newNews, title: e.target.value })} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">Source</label>
                    <input required type="text" className="glass-input w-full" placeholder="e.g. ESPN" value={newNews.source} onChange={(e) => setNewNews({ ...newNews, source: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">Type</label>
                    <button
                      type="button"
                      onClick={() => setNewNews({ ...newNews, isBreaking: !newNews.isBreaking })}
                      className={cn('glass-input w-full text-left flex items-center justify-between', newNews.isBreaking ? 'text-rose-700 border-rose-500/45' : 'text-slate-700')}
                    >
                      {newNews.isBreaking ? 'Breaking' : 'Standard'}
                      <div className={cn('w-4 h-4 rounded-full border-2 transition-all', newNews.isBreaking ? 'bg-rose-500 border-rose-500' : 'border-slate-200')} />
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">Source URL</label>
                  <input required type="url" className="glass-input w-full" placeholder="https://..." value={newNews.url} onChange={(e) => setNewNews({ ...newNews, url: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">Article Details</label>
                  <textarea className="glass-input w-full min-h-[140px] resize-none" placeholder="Write a detailed summary for this news content..." value={newNews.content} onChange={(e) => setNewNews({ ...newNews, content: e.target.value })} />
                </div>
                <div className="flex gap-4 pt-6">
                  <button type="button" onClick={() => setShowAddModal(false)} className="glass-button flex-1">
                    Cancel
                  </button>
                  <button type="submit" className="glass-button glass-button-primary flex-1">
                    Add Article
                  </button>
                </div>
              </form>
            </GlassCard>
          </motion.div>
        </div>
      ) : null}

      <AnimatePresence>
        {viewingNews ? (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/45" onClick={() => setViewingNews(null)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-3xl rounded-[2rem] border border-slate-200 bg-white p-10 shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    {viewingNews.sourceIconUrl ? (
                      <img
                        src={viewingNews.sourceIconUrl}
                        alt={viewingNews.source}
                        className="w-5 h-5 rounded-full object-cover border border-slate-200"
                        referrerPolicy="no-referrer"
                      />
                    ) : null}
                    <span className="text-[10px] px-3 py-1 rounded-full bg-blue-100 border border-blue-200 text-blue-700 font-black uppercase tracking-[0.2em]">{viewingNews.source}</span>
                    {viewingNews.isBreaking ? (
                      <span className="text-[10px] px-3 py-1 rounded-full bg-rose-100 border border-rose-200 text-rose-700 font-black uppercase tracking-[0.2em]">Breaking</span>
                    ) : null}
                  </div>
                  <h2 className="text-4xl font-black text-slate-900 tracking-tight leading-tight">{viewingNews.title}</h2>
                </div>
                <button onClick={() => setViewingNews(null)} className="glass-button p-3">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {viewingNews.imageUrl ? (
                <img
                  src={viewingNews.imageUrl}
                  alt={viewingNews.title}
                  className="mt-6 w-full max-h-80 object-cover rounded-2xl border border-slate-200"
                  referrerPolicy="no-referrer"
                />
              ) : null}

              <p className="mt-8 text-slate-800 text-lg leading-relaxed font-medium whitespace-pre-wrap">
                {viewingNews.content || 'No detailed content available for this article yet.'}
              </p>

              <div className="mt-10 pt-8 border-t border-slate-200 flex items-center justify-between gap-4">
                <span className="text-xs font-semibold text-slate-600">Published: {new Date(viewingNews.timestamp).toLocaleString()}</span>
                <a href={viewingNews.url} target="_blank" rel="noopener noreferrer" className="glass-button glass-button-primary">
                  Visit Source
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
