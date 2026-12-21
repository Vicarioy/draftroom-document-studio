import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';

const root = path.dirname(fileURLToPath(import.meta.url));
const dataFile = path.join(root, 'data.json');
const port = Number(process.env.PORT || 3000);
const users = [
  { id: 'victor', name: 'Victor Oluwagbenga', email: 'victor@example.com' },
  { id: 'amara', name: 'Amara Okafor', email: 'amara@example.com' },
  { id: 'daniel', name: 'Daniel Mensah', email: 'daniel@example.com' }
];

function initialData() {
  return { documents: [{ id: randomUUID(), title: 'Welcome to Draftroom', content: '<h1>Welcome to Draftroom</h1><p>A calm space for turning ideas into shareable documents.</p><ul><li>Create and rename documents</li><li>Format content with the toolbar</li><li>Import a text or Markdown file</li></ul>', ownerId: 'victor', sharedWith: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }] };
}
function readData() { try { return JSON.parse(fs.readFileSync(dataFile, 'utf8')); } catch { const d = initialData(); writeData(d); return d; } }
function writeData(data) { fs.writeFileSync(dataFile, JSON.stringify(data, null, 2)); }
function send(res, status, body, type = 'application/json') { res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' }); res.end(type === 'application/json' ? JSON.stringify(body) : body); }
function body(req) { return new Promise((resolve, reject) => { let raw = ''; req.on('data', c => { raw += c; if (raw.length > 3_000_000) req.destroy(); }); req.on('end', () => { try { resolve(raw ? JSON.parse(raw) : {}); } catch { reject(new Error('Invalid JSON')); } }); req.on('error', reject); }); }
function canAccess(doc, userId) { return doc.ownerId === userId || doc.sharedWith.includes(userId); }
function markdownToHtml(text) { return text.split(/\r?\n/).map(line => { const safe = line.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;'); if (safe.startsWith('# ')) return `<h1>${safe.slice(2)}</h1>`; if (safe.startsWith('## ')) return `<h2>${safe.slice(3)}</h2>`; if (safe.startsWith('- ')) return `<li>${safe.slice(2)}</li>`; return safe ? `<p>${safe}</p>` : ''; }).join(''); }

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);
    if (url.pathname.startsWith('/api/')) {
      const data = readData();
      const userId = url.searchParams.get('userId') || 'victor';
      if (req.method === 'GET' && url.pathname === '/api/users') return send(res, 200, users);
      if (req.method === 'GET' && url.pathname === '/api/documents') return send(res, 200, data.documents.filter(d => canAccess(d, userId)));
      if (req.method === 'POST' && url.pathname === '/api/documents') { const input = await body(req); const now = new Date().toISOString(); const doc = { id: randomUUID(), title: String(input.title || 'Untitled document').slice(0, 120), content: String(input.content || '<p>Start writing…</p>'), ownerId: userId, sharedWith: [], createdAt: now, updatedAt: now }; data.documents.unshift(doc); writeData(data); return send(res, 201, doc); }
      const match = url.pathname.match(/^\/api\/documents\/([^/]+)(?:\/(share|import))?$/);
      if (match) { const [, id, action] = match; const doc = data.documents.find(d => d.id === id); if (!doc) return send(res, 404, { error: 'Document not found' }); if (!canAccess(doc, userId)) return send(res, 403, { error: 'You do not have access to this document' });
        if (req.method === 'GET') return send(res, 200, doc);
        if (req.method === 'PATCH' && !action) { const input = await body(req); if (doc.ownerId !== userId && input.title !== undefined) return send(res, 403, { error: 'Only the owner can rename a document' }); if (input.title !== undefined) doc.title = String(input.title).trim().slice(0, 120) || doc.title; if (input.content !== undefined) doc.content = String(input.content); doc.updatedAt = new Date().toISOString(); writeData(data); return send(res, 200, doc); }
        if (req.method === 'POST' && action === 'share') { if (doc.ownerId !== userId) return send(res, 403, { error: 'Only the owner can share a document' }); const input = await body(req); if (!users.some(u => u.id === input.userId) || input.userId === userId) return send(res, 400, { error: 'Choose another seeded user' }); if (!doc.sharedWith.includes(input.userId)) doc.sharedWith.push(input.userId); writeData(data); return send(res, 200, doc); }
        if (req.method === 'POST' && action === 'import') { const input = await body(req); if (!['txt', 'md'].includes(input.extension)) return send(res, 400, { error: 'Only .txt and .md files are supported' }); doc.content = input.extension === 'md' ? markdownToHtml(String(input.text || '')) : String(input.text || '').split(/\r?\n/).map(line => `<p>${line.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')}</p>`).join(''); doc.updatedAt = new Date().toISOString(); writeData(data); return send(res, 200, doc); }
      }
      return send(res, 404, { error: 'API route not found' });
    }
    const file = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
    // The browser upload keeps top-level files at the repository root, so serve
    // the committed client assets from there as well as from a local public/ dir.
    const publicRoot = fs.existsSync(path.join(root, 'public')) ? path.join(root, 'public') : root;
    const filePath = path.join(publicRoot, file);
    if (!filePath.startsWith(publicRoot)) return send(res, 404, 'Not found', 'text/plain');
    const ext = path.extname(filePath); const type = ext === '.html' ? 'text/html' : ext === '.css' ? 'text/css' : ext === '.js' ? 'text/javascript' : 'text/plain';
    fs.readFile(filePath, (err, buf) => err ? send(res, 404, 'Not found', 'text/plain') : send(res, 200, buf, type));
  } catch (e) { send(res, 400, { error: e.message }); }
});
if (process.argv[1] === fileURLToPath(import.meta.url)) server.listen(port, '0.0.0.0', () => console.log(`Draftroom running on http://localhost:${port}`));
export { server, readData, writeData, markdownToHtml };
