import { AdBanner, NewsItem } from '@/src/types';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';
const NEWS_CACHE_KEY = 'ballhub_news_cache';
const ADS_CACHE_KEY = 'ballhub_ads_cache';

type NewsApiItem = Record<string, unknown> & {
  page?: {
    url?: string;
    [key: string]: unknown;
  };
};

const defaultNews: NewsItem[] = [
  {
    id: 'local_demo_news_1',
    title: 'BallHub ready with offline news fallback',
    source: 'BallHub',
    url: '#',
    isBreaking: false,
    timestamp: Date.now(),
    content: 'Backend connection is currently unavailable. This is cached local content.',
  },
];

const defaultAds: AdBanner[] = [
  {
    id: 'demo_ad_1',
    title: 'Premium Matchday Package',
    subtitle: 'Reach football fans with top placements',
    imageUrl: 'https://images.unsplash.com/photo-1579952363873-27d3bfad9c0d?auto=format&fit=crop&w=1200&q=80',
    link: 'https://example.com',
    active: true,
    content: 'This is a local fallback ad post while API data is unavailable.',
  },
];

function isStorageAvailable() {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function safeParse<T>(value: string | null, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

function readCache<T>(key: string, fallback: T): T {
  if (!isStorageAvailable()) return fallback;
  return safeParse<T>(window.localStorage.getItem(key), fallback);
}

function writeCache<T>(key: string, value: T) {
  if (!isStorageAvailable()) return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

function normalizeNewsUrl(raw: unknown): string {
  const value = String(raw || '').trim();
  if (!value) return '#';
  if (value.startsWith('http://') || value.startsWith('https://')) return value;
  if (value.startsWith('/')) return `https://www.fotmob.com${value}`;
  return `https://www.fotmob.com/${value}`;
}

function normalizeNewsItem(item: unknown): NewsItem | null {
  if (!item || typeof item !== 'object') return null;
  const record = item as NewsApiItem;
  const pageUrl = record.page?.url;
  const url = normalizeNewsUrl(pageUrl || record.url || record.link || record.articleUrl);
  const title = String(record.title || record.headline || record.name || '').trim();
  const source = String(record.sourceStr || record.source || record.sourceName || record.publisher || 'RapidAPI').trim();
  const imageUrl = String(record.imageUrl || record.image || record.thumbnail || '').trim();
  const sourceIconUrl = String(record.sourceIconUrl || record.sourceIcon || '').trim();
  const publishedRaw = record.gmtTime || record.timestamp || record.publishedAt || record.date || record.time;
  const published = publishedRaw ? new Date(String(publishedRaw)).getTime() : Date.now();
  const timestamp = Number.isFinite(published) ? published : Date.now();
  const contentBase = String(record.content || record.summary || record.description || record.excerpt || '').trim();
  const content =
    contentBase ||
    [
      `Source: ${source}`,
      `Published: ${new Date(timestamp).toLocaleString()}`,
      `Link: ${url}`,
    ].join('\n');
  const id = String(record.id || record.news_id || record.article_id || `news_${timestamp}`);

  if (!title) return null;

  return {
    id,
    title,
    source,
    url,
    imageUrl,
    sourceIconUrl,
    isBreaking: Boolean(record.isBreaking || record.breaking || record.is_breaking),
    timestamp,
    content,
  };
}

function normalizeNewsList(payload: unknown): NewsItem[] {
  const items = Array.isArray(payload) ? payload : [];
  return items.map(normalizeNewsItem).filter((item): item is NewsItem => Boolean(item));
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  try {
    const response = await fetch(`${API_BASE}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(options?.headers || {}),
      },
      ...options,
    });

    if (!response.ok) {
      const message = await response.text();
      throw new Error(message || `Request failed (${response.status})`);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return response.json() as Promise<T>;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Network request failed';
    throw new Error(message);
  }
}

function getCachedNews(): NewsItem[] {
  return readCache<NewsItem[]>(NEWS_CACHE_KEY, defaultNews);
}

function getCachedAds(): AdBanner[] {
  return readCache<AdBanner[]>(ADS_CACHE_KEY, defaultAds);
}

export const api = {
  async getNews() {
    try {
      const news = normalizeNewsList(await request<unknown[]>('/api/news'));
      writeCache(NEWS_CACHE_KEY, news);
      return news;
    } catch {
      return getCachedNews();
    }
  },

  async createNews(payload: Omit<NewsItem, 'id' | 'timestamp'>) {
    try {
      const created = normalizeNewsItem(await request<unknown>('/api/news', {
        method: 'POST',
        body: JSON.stringify(payload),
      }));
      if (!created) {
        throw new Error('Invalid news response');
      }
      const next = [created, ...getCachedNews()];
      writeCache(NEWS_CACHE_KEY, next);
      return created;
    } catch {
      const created: NewsItem = {
        id: `local_${Date.now()}`,
        ...payload,
        timestamp: Date.now(),
      };
      const next = [created, ...getCachedNews()];
      writeCache(NEWS_CACHE_KEY, next);
      return created;
    }
  },

  async deleteNews(id: string) {
    try {
      await request<void>(`/api/news/${id}`, { method: 'DELETE' });
    } finally {
      const next = getCachedNews().filter((item) => item.id !== id);
      writeCache(NEWS_CACHE_KEY, next);
    }
  },

  async getAds() {
    try {
      const ads = await request<AdBanner[]>('/api/ads');
      writeCache(ADS_CACHE_KEY, ads);
      return ads;
    } catch {
      return getCachedAds();
    }
  },

  async createAd(payload: Omit<AdBanner, 'id'>) {
    try {
      const created = await request<AdBanner>('/api/ads', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      const next = [created, ...getCachedAds()];
      writeCache(ADS_CACHE_KEY, next);
      return created;
    } catch {
      const created: AdBanner = { id: `local_${Date.now()}`, ...payload };
      const next = [created, ...getCachedAds()];
      writeCache(ADS_CACHE_KEY, next);
      return created;
    }
  },

  async updateAd(id: string, payload: Omit<AdBanner, 'id'>) {
    try {
      const updated = await request<AdBanner>(`/api/ads/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      const next = getCachedAds().map((item) => (item.id === id ? updated : item));
      writeCache(ADS_CACHE_KEY, next);
      return updated;
    } catch {
      const updated: AdBanner = { id, ...payload };
      const next = getCachedAds().map((item) => (item.id === id ? updated : item));
      writeCache(ADS_CACHE_KEY, next);
      return updated;
    }
  },

  async toggleAdActive(id: string) {
    try {
      const updated = await request<AdBanner>(`/api/ads/${id}/toggle-active`, {
        method: 'PATCH',
      });
      const next = getCachedAds().map((item) => (item.id === id ? updated : item));
      writeCache(ADS_CACHE_KEY, next);
      return updated;
    } catch {
      let toggled: AdBanner | null = null;
      const next = getCachedAds().map((item) => {
        if (item.id !== id) return item;
        toggled = { ...item, active: !item.active };
        return toggled;
      });
      writeCache(ADS_CACHE_KEY, next);
      if (!toggled) {
        throw new Error('ad banner not found');
      }
      return toggled;
    }
  },

  async deleteAd(id: string) {
    try {
      await request<void>(`/api/ads/${id}`, { method: 'DELETE' });
    } finally {
      const next = getCachedAds().filter((item) => item.id !== id);
      writeCache(ADS_CACHE_KEY, next);
    }
  },
};
