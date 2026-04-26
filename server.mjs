import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT ? Number(process.env.PORT) : 5173;

function send(res, statusCode, body, headers = {}) {
  res.writeHead(statusCode, { 'Cache-Control': 'no-store', ...headers });
  res.end(body);
}

function json(res, statusCode, obj) {
  send(res, statusCode, JSON.stringify(obj), { 'Content-Type': 'application/json; charset=utf-8' });
}

function safeString(v) {
  if (typeof v !== 'string') return '';
  return v.slice(0, 500);
}

function extractFirstVideo(html) {
  const videoIdMatch = html.match(/"videoId":"([a-zA-Z0-9_-]{11})"/);
  const videoId = videoIdMatch?.[1] || null;
  if (!videoId) return null;

  const idx = html.indexOf(`"videoId":"${videoId}"`);
  const window = idx >= 0 ? html.slice(idx, idx + 8000) : html;
  const titleMatch = window.match(/"title":\{"runs":\[\{"text":"([^"]+)"/);
  const title = titleMatch?.[1] ? titleMatch[1].replace(/\\u0026/g, '&') : null;

  return { videoId, title };
}

function extractPlaylistItems(html, limit = 50) {
  const items = [];
  const seen = new Set();

  const idRe = /"playlistVideoRenderer":\{"videoId":"([a-zA-Z0-9_-]{11})"/g;
  let m;
  while ((m = idRe.exec(html)) && items.length < limit) {
    const videoId = m[1];
    if (seen.has(videoId)) continue;
    seen.add(videoId);

    const start = m.index;
    const window = html.slice(start, start + 24000);
    const titleMatch = window.match(/"title":\{"runs":\[\{"text":"([^"]+)"/);
    const title = titleMatch?.[1] ? titleMatch[1].replace(/\\u0026/g, '&') : videoId;

    items.push({ videoId, title });
  }

  return items;
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

    if (url.pathname === '/api/youtube-search') {
      const q = safeString(url.searchParams.get('q') || '');
      if (!q) return json(res, 400, { error: 'Missing q' });

      const ytUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}&sp=EgIQAQ%253D%253D`;
      try {
        const r = await fetch(ytUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (compatible; ResetApp/1.0)',
            'Accept-Language': 'en-US,en;q=0.9'
          }
        });
        if (!r.ok) return json(res, 502, { error: 'Upstream error', status: r.status });

        const html = await r.text();
        const first = extractFirstVideo(html);
        if (!first) return json(res, 404, { error: 'No results' });

        return json(res, 200, first);
      } catch (e) {
        // eslint-disable-next-line no-console
        console.error('YouTube fetch failed:', e?.message || e);
        return json(res, 502, { error: 'YouTube fetch failed' });
      }
    }

    if (url.pathname === '/api/youtube-playlist') {
      const list = safeString(url.searchParams.get('list') || '');
      if (!list) return json(res, 400, { error: 'Missing list' });

      const ytUrl = `https://www.youtube.com/playlist?list=${encodeURIComponent(list)}`;
      try {
        const r = await fetch(ytUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (compatible; ResetApp/1.0)',
            'Accept-Language': 'en-US,en;q=0.9'
          }
        });
        if (!r.ok) return json(res, 502, { error: 'Upstream error', status: r.status });

        const html = await r.text();
        const items = extractPlaylistItems(html, 80);
        return json(res, 200, { items });
      } catch (e) {
        // eslint-disable-next-line no-console
        console.error('Playlist fetch failed:', e?.message || e);
        return json(res, 502, { error: 'Playlist fetch failed' });
      }
    }

    const filePath =
      url.pathname === '/' ? path.join(__dirname, 'index.html') :
      path.join(__dirname, decodeURIComponent(url.pathname));

    if (!filePath.startsWith(__dirname)) return send(res, 403, 'Forbidden');

    const ext = path.extname(filePath).toLowerCase();
    const contentType =
      ext === '.html' ? 'text/html; charset=utf-8' :
      ext === '.css' ? 'text/css; charset=utf-8' :
      ext === '.js'  ? 'text/javascript; charset=utf-8' :
      ext === '.mjs' ? 'text/javascript; charset=utf-8' :
      'application/octet-stream';

    const data = await readFile(filePath);
    send(res, 200, data, { 'Content-Type': contentType });
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error('Request failed:', e?.message || e);
    json(res, 500, { error: 'Server error' });
  }
});

server.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Server running on http://localhost:${PORT}`);
});

