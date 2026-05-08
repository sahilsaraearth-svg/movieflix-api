import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { serve } from '@hono/node-server';

const TMDB_KEY = "8265bd1679663a7ea12ac168da84d2e8";
const TMDB_BASE = "https://api.themoviedb.org/3";

const app = new Hono();

// Allow all origins — frontend can call from anywhere
app.use('*', cors({ origin: '*' }));

app.get('/ping', (c) => c.json({ ok: true, ts: Date.now() }));

// TMDB proxy
app.get('/tmdb/*', async (c) => {
  const path = c.req.path.replace('/tmdb', '');
  const url = new URL(`${TMDB_BASE}${path}`);
  url.searchParams.set('api_key', TMDB_KEY);
  const incoming = new URL(c.req.url);
  incoming.searchParams.forEach((v, k) => {
    if (k !== 'api_key') url.searchParams.set(k, v);
  });
  try {
    const res = await fetch(url.toString());
    const data = await res.json();
    return c.json(data);
  } catch {
    return c.json({ error: 'TMDB fetch failed' }, 500);
  }
});

// Torrent search proxy
app.get('/torrent/search', async (c) => {
  const query = c.req.query('q') || '';
  const cat = c.req.query('cat') || '200';
  if (!query.trim()) return c.json([]);
  const url = `https://apibay.org/q.php?q=${encodeURIComponent(query)}&cat=${cat}`;
  try {
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    const data = await res.json();
    const results = Array.isArray(data)
      ? data.filter((r: { name: string }) => r.name !== 'No results returned')
      : [];
    return c.json(results);
  } catch {
    return c.json([], 500);
  }
});

const port = parseInt(process.env.PORT || '3000');
console.log(`MovieFlix API running on port ${port}`);

serve({ fetch: app.fetch, port });
