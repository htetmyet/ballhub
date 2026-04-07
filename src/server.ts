import 'dotenv/config';
import express from 'express';
import { randomUUID } from 'crypto';
import { initializeDatabase, pool } from './db';

const app = express();
const port = Number(process.env.PORT || 3001);
const rapidApiKey = process.env.RAPIDAPI_KEY;
const rapidApiHost = process.env.RAPIDAPI_HOST || 'free-api-live-football-data.p.rapidapi.com';
const rapidApiPath = process.env.RAPIDAPI_NEWS_PATH || '/football-get-trendingnews';

app.use(express.json());

app.use((_, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  next();
});

app.options('*', (_, res) => {
  res.sendStatus(204);
});

app.get('/api/health', async (_, res) => {
  if (!pool) {
    return res.json({ ok: true, database: false });
  }
  await pool.query('SELECT 1');
  res.json({ ok: true, database: true });
});

type NewsResponseItem = {
  id?: string;
  title?: string;
  source?: string;
  url?: string;
  imageUrl?: string;
  sourceIconUrl?: string;
  isBreaking?: boolean;
  content?: string;
  timestamp?: number;
  gmtTime?: string;
  sourceStr?: string;
  page?: {
    url?: string;
    [key: string]: unknown;
  };
  [key: string]: unknown;
};

function normalizeNewsUrl(raw: string): string {
  const value = raw.trim();
  if (!value) return '#';
  if (value.startsWith('http://') || value.startsWith('https://')) return value;
  if (value.startsWith('/')) return `https://www.fotmob.com${value}`;
  return `https://www.fotmob.com/${value}`;
}

function getExternalNewsList(payload: unknown): unknown[] {
  if (!payload || typeof payload !== 'object') return [];
  const root = payload as Record<string, unknown>;
  const response = root.response as Record<string, unknown> | undefined;
  if (response && Array.isArray(response.news)) {
    return response.news;
  }
  if (Array.isArray(root.news)) return root.news;
  if (Array.isArray(root.data)) return root.data;
  return [];
}

function normalizeExternalNews(payload: unknown): NewsResponseItem[] {
  const list = getExternalNewsList(payload);
  return list
    .map((raw, index) => {
      const item = (raw || {}) as NewsResponseItem;
      const pageUrl = String(item.page?.url || '').trim();
      const normalizedPageUrl = pageUrl ? normalizeNewsUrl(pageUrl) : pageUrl;
      return {
        ...item,
        page: item.page ? { ...item.page, url: normalizedPageUrl } : item.page,
      };
    })
    .filter((item) => Boolean(item.id || item.title));
}

async function getExternalTrendingNews(): Promise<NewsResponseItem[]> {
  if (!rapidApiKey) {
    return [];
  }

  const response = await fetch(`https://${rapidApiHost}${rapidApiPath}`, {
    method: 'GET',
    headers: {
      'x-rapidapi-key': rapidApiKey,
      'x-rapidapi-host': rapidApiHost,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`RapidAPI request failed (${response.status})`);
  }

  const payload = (await response.json()) as unknown;
  return normalizeExternalNews(payload);
}

async function getLocalNews(): Promise<NewsResponseItem[]> {
  if (!pool) {
    return [];
  }
  try {
    const result = await pool.query(
      'SELECT id, title, source, url, image_url, source_icon_url, is_breaking, content, created_at FROM news_items ORDER BY created_at DESC'
    );
    return result.rows.map((row) => ({
      id: row.id.startsWith('local_') ? row.id : `local_${row.id}`,
      title: row.title,
      source: row.source,
      url: row.url,
      imageUrl: row.image_url || '',
      sourceIconUrl: row.source_icon_url || '',
      isBreaking: row.is_breaking,
      content: row.content || '',
      timestamp: new Date(row.created_at).getTime(),
    }));
  } catch {
    return [];
  }
}

app.get('/api/news', async (_, res) => {
  const localPromise = getLocalNews();
  const externalPromise = rapidApiKey ? getExternalTrendingNews() : Promise.resolve([]);

  const [localResult, externalResult] = await Promise.allSettled([localPromise, externalPromise]);
  const local = localResult.status === 'fulfilled' ? localResult.value : [];
  const external = externalResult.status === 'fulfilled' ? externalResult.value : [];

  return res.json([...external, ...local]);
});

app.get('/api/news/trending', async (_, res) => {
  try {
    const external = await getExternalTrendingNews();
    res.json(external);
  } catch {
    res.json([]);
  }
});

app.post('/api/news', async (req, res) => {
  if (!pool) {
    return res.status(503).json({ error: 'PostgreSQL is not configured' });
  }
  const id = req.body.id || `local_${randomUUID()}`;
  const title = String(req.body.title || '').trim();
  const source = String(req.body.source || '').trim();
  const url = String(req.body.url || '').trim();
  const imageUrl = String(req.body.imageUrl || '').trim();
  const sourceIconUrl = String(req.body.sourceIconUrl || '').trim();
  const isBreaking = Boolean(req.body.isBreaking);
  const content = String(req.body.content || '').trim();

  if (!title || !source || !url) {
    return res.status(400).json({ error: 'title, source and url are required' });
  }

  const created = await pool.query(
    `INSERT INTO news_items (id, title, source, url, image_url, source_icon_url, is_breaking, content)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING id, title, source, url, image_url, source_icon_url, is_breaking, content, created_at`,
    [id, title, source, normalizeNewsUrl(url), imageUrl, sourceIconUrl, isBreaking, content]
  );

  const row = created.rows[0];
  res.status(201).json({
    id: row.id,
    title: row.title,
    source: row.source,
    url: row.url,
    imageUrl: row.image_url || '',
    sourceIconUrl: row.source_icon_url || '',
    isBreaking: row.is_breaking,
    content: row.content || '',
    timestamp: new Date(row.created_at).getTime(),
  });
});

app.delete('/api/news/:id', async (req, res) => {
  if (!pool) {
    return res.status(503).json({ error: 'PostgreSQL is not configured' });
  }
  if (!req.params.id.startsWith('local_')) {
    return res.status(400).json({ error: 'Only local news items can be deleted' });
  }
  const rawId = req.params.id.replace(/^local_/, '');
  const deleted = await pool.query('DELETE FROM news_items WHERE id = $1 OR id = $2', [req.params.id, rawId]);
  if (!deleted.rowCount) {
    return res.status(404).json({ error: 'news item not found' });
  }
  res.status(204).send();
});

app.get('/api/ads', async (_, res) => {
  if (!pool) {
    return res.json([]);
  }
  const result = await pool.query(
    'SELECT id, title, subtitle, image_url, link, active, content FROM ad_banners ORDER BY created_at DESC'
  );
  const items = result.rows.map((row) => ({
    id: row.id,
    title: row.title,
    subtitle: row.subtitle,
    imageUrl: row.image_url,
    link: row.link,
    active: row.active,
    content: row.content || '',
  }));
  res.json(items);
});

app.post('/api/ads', async (req, res) => {
  if (!pool) {
    return res.status(503).json({ error: 'PostgreSQL is not configured' });
  }
  const id = req.body.id || randomUUID();
  const title = String(req.body.title || '').trim();
  const subtitle = String(req.body.subtitle || '').trim();
  const imageUrl = String(req.body.imageUrl || '').trim();
  const link = String(req.body.link || '').trim();
  const active = req.body.active === undefined ? true : Boolean(req.body.active);
  const content = String(req.body.content || '').trim();

  if (!title || !subtitle || !imageUrl || !link) {
    return res.status(400).json({ error: 'title, subtitle, imageUrl and link are required' });
  }

  const created = await pool.query(
    `INSERT INTO ad_banners (id, title, subtitle, image_url, link, active, content)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id, title, subtitle, image_url, link, active, content`,
    [id, title, subtitle, imageUrl, link, active, content]
  );

  const row = created.rows[0];
  res.status(201).json({
    id: row.id,
    title: row.title,
    subtitle: row.subtitle,
    imageUrl: row.image_url,
    link: row.link,
    active: row.active,
    content: row.content || '',
  });
});

app.put('/api/ads/:id', async (req, res) => {
  if (!pool) {
    return res.status(503).json({ error: 'PostgreSQL is not configured' });
  }
  const title = String(req.body.title || '').trim();
  const subtitle = String(req.body.subtitle || '').trim();
  const imageUrl = String(req.body.imageUrl || '').trim();
  const link = String(req.body.link || '').trim();
  const active = Boolean(req.body.active);
  const content = String(req.body.content || '').trim();

  if (!title || !subtitle || !imageUrl || !link) {
    return res.status(400).json({ error: 'title, subtitle, imageUrl and link are required' });
  }

  const updated = await pool.query(
    `UPDATE ad_banners
       SET title = $2,
           subtitle = $3,
           image_url = $4,
           link = $5,
           active = $6,
           content = $7
     WHERE id = $1
     RETURNING id, title, subtitle, image_url, link, active, content`,
    [req.params.id, title, subtitle, imageUrl, link, active, content]
  );

  if (!updated.rowCount) {
    return res.status(404).json({ error: 'ad banner not found' });
  }

  const row = updated.rows[0];
  res.json({
    id: row.id,
    title: row.title,
    subtitle: row.subtitle,
    imageUrl: row.image_url,
    link: row.link,
    active: row.active,
    content: row.content || '',
  });
});

app.patch('/api/ads/:id/toggle-active', async (req, res) => {
  if (!pool) {
    return res.status(503).json({ error: 'PostgreSQL is not configured' });
  }
  const updated = await pool.query(
    `UPDATE ad_banners
       SET active = NOT active
     WHERE id = $1
     RETURNING id, title, subtitle, image_url, link, active, content`,
    [req.params.id]
  );

  if (!updated.rowCount) {
    return res.status(404).json({ error: 'ad banner not found' });
  }

  const row = updated.rows[0];
  res.json({
    id: row.id,
    title: row.title,
    subtitle: row.subtitle,
    imageUrl: row.image_url,
    link: row.link,
    active: row.active,
    content: row.content || '',
  });
});

app.delete('/api/ads/:id', async (req, res) => {
  if (!pool) {
    return res.status(503).json({ error: 'PostgreSQL is not configured' });
  }
  const deleted = await pool.query('DELETE FROM ad_banners WHERE id = $1', [req.params.id]);
  if (!deleted.rowCount) {
    return res.status(404).json({ error: 'ad banner not found' });
  }
  res.status(204).send();
});

async function start() {
  await initializeDatabase();
  app.listen(port, () => {
    console.log(`API listening on http://localhost:${port}`);
  });
}

start().catch((error) => {
  console.error('Failed to start API:', error);
  process.exit(1);
});
