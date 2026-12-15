const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { URL } = require('node:url');

const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = process.env.FOLIO_DATA_DIR || (process.env.VERCEL ? path.join(os.tmpdir(), 'folio-data') : path.join(ROOT, 'data'));
const DB_FILE = path.join(DATA_DIR, 'documents.json');
const USERS = [{ id: 'alex', name: 'Alex Morgan', initials: 'AM' }, { id: 'jules', name: 'Jules Kim', initials: 'JK' }, { id: 'sam', name: 'Sam Rivera', initials: 'SR' }];
const now = () => new Date().toISOString();

function seed() {
  return { documents: [
    { id: 'welcome-note', title: 'A clearer way to work together', content: '<h1>A clearer way to work together</h1><p>Good work happens when the next step is easy to find.</p><p>This is your shared writing space. Try the toolbar, rename this document, or invite a teammate to shape the next draft.</p><h2>Start with the useful part</h2><ul><li>Write the decision down</li><li>Give every idea a clear owner</li><li>Keep the next step visible</li></ul><p><strong>Small note:</strong> changes save automatically as you write.</p>', owner: 'alex', sharedWith: ['jules'], createdAt: now(), updatedAt: now() },
    { id: 'launch-brief', title: 'Launch brief · Field Notes', content: '<h1>Field Notes launch brief</h1><p><em>Working draft</em> for the first release.</p><h2>What we are solving</h2><p>Teams lose momentum when useful context lives in too many places. Give them one calm place to create and share a working document.</p><h2>Next steps</h2><ol><li>Review the onboarding flow</li><li>Collect feedback from the pilot group</li></ol>', owner: 'jules', sharedWith: ['alex'], createdAt: now(), updatedAt: now() }
  ] };
}
function readDb() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_FILE)) fs.writeFileSync(DB_FILE, JSON.stringify(seed(), null, 2));
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
}
function writeDb(db) { fs.mkdirSync(DATA_DIR, { recursive: true }); fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2)); }
function canAccess(doc, user) { return doc.owner === user || doc.sharedWith.includes(user); }
function send(res, status, body, type = 'application/json; charset=utf-8') { res.writeHead(status, { 'Content-Type': type, 'X-Content-Type-Options': 'nosniff' }); res.end(type.startsWith('application/json') ? JSON.stringify(body) : body); }
function bodyOf(req) {
  try {
    const parsed = req.body;
    if (parsed && typeof parsed === 'object' && !Buffer.isBuffer(parsed)) return Promise.resolve(parsed);
    if (typeof parsed === 'string') return Promise.resolve(parsed ? JSON.parse(parsed) : {});
  } catch { return Promise.reject(new Error('Invalid JSON')); }
  return new Promise((resolve, reject) => { let raw = ''; req.on('data', c => { raw += c; if (raw.length > 2_000_000) reject(new Error('Request too large')); }); req.on('end', () => { try { resolve(raw ? JSON.parse(raw) : {}); } catch { reject(new Error('Invalid JSON')); } }); req.on('error', reject); });
}
function validUser(id) { return USERS.some(u => u.id === id); }
function api(req, res, url) {
  const user = url.searchParams.get('user') || req.headers['x-user-id'] || 'alex';
  if (!validUser(user)) return send(res, 400, { error: 'Choose a valid workspace user.' });
  const db = readDb();
  if (req.method === 'GET' && url.pathname === '/api/users') return send(res, 200, USERS);
  if (req.method === 'GET' && url.pathname === '/api/documents') {
    const docs = db.documents.filter(d => canAccess(d, user)).map(d => ({ ...d, access: d.owner === user ? 'owned' : 'shared', ownerName: USERS.find(u => u.id === d.owner).name }));
    return send(res, 200, docs);
  }
  if (req.method === 'POST' && url.pathname === '/api/documents') return bodyOf(req).then(b => {
    const title = String(b.title || 'Untitled document').trim().slice(0, 120) || 'Untitled document';
    const doc = { id: require('node:crypto').randomUUID(), title, content: typeof b.content === 'string' ? b.content.slice(0, 1_000_000) : '<p></p>', owner: user, sharedWith: [], createdAt: now(), updatedAt: now() };
    db.documents.unshift(doc); writeDb(db); send(res, 201, doc);
  }).catch(e => send(res, 400, { error: e.message }));
  const match = url.pathname.match(/^\/api\/documents\/([^/]+)(?:\/(share))?$/);
  if (match) {
    let documentId;
    try { documentId = decodeURIComponent(match[1]); }
    catch { return send(res, 400, { error: 'Malformed document ID.' }); }
    const doc = db.documents.find(d => d.id === documentId);
    if (!doc) return send(res, 404, { error: 'Document not found.' });
    if (req.method === 'GET' && !match[2]) return canAccess(doc, user) ? send(res, 200, doc) : send(res, 403, { error: 'You do not have access to this document.' });
    if (!canAccess(doc, user)) return send(res, 403, { error: 'You do not have access to this document.' });
    if (req.method === 'PATCH' && !match[2]) return bodyOf(req).then(b => {
      if (doc.owner !== user && typeof b.title === 'string') return send(res, 403, { error: 'Only the owner can rename this document.' });
      if (typeof b.title === 'string') doc.title = b.title.trim().slice(0, 120) || 'Untitled document';
      if (typeof b.content === 'string') doc.content = b.content.slice(0, 1_000_000);
      doc.updatedAt = now(); writeDb(db); send(res, 200, doc);
    }).catch(e => send(res, 400, { error: e.message }));
    if (req.method === 'POST' && match[2]) return bodyOf(req).then(b => {
      if (doc.owner !== user) return send(res, 403, { error: 'Only the owner can change access.' });
      if (!validUser(b.userId) || b.userId === doc.owner) return send(res, 400, { error: 'Choose another workspace user.' });
      if (b.action === 'remove') doc.sharedWith = doc.sharedWith.filter(id => id !== b.userId);
      else if (!doc.sharedWith.includes(b.userId)) doc.sharedWith.push(b.userId);
      doc.updatedAt = now(); writeDb(db); send(res, 200, doc);
    }).catch(e => send(res, 400, { error: e.message }));
  }
  send(res, 404, { error: 'Not found.' });
}
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml' };
function apiHandler(req, res) {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const routedPath = url.searchParams.get('__folio_route');
  if (routedPath !== null) {
    url.searchParams.delete('__folio_route');
    const pathname = `/api/${routedPath.replace(/^\/+/, '')}`;
    req.url = `${pathname}${url.search}`;
    url.pathname = pathname;
  }
  return api(req, res, url);
}
const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  if (url.pathname.startsWith('/api/')) return api(req, res, url);
  let requested;
  try { requested = url.pathname === '/' ? '/index.html' : decodeURIComponent(url.pathname); }
  catch { return send(res, 400, 'Malformed path.', 'text/plain; charset=utf-8'); }
  const file = path.resolve(ROOT, 'public', `.${requested}`);
  if (!file.startsWith(path.resolve(ROOT, 'public') + path.sep)) return send(res, 403, 'Forbidden', 'text/plain');
  fs.readFile(file, (err, data) => err ? send(res, 404, 'Not found', 'text/plain') : send(res, 200, data, MIME[path.extname(file)] || 'application/octet-stream'));
});
if (require.main === module) server.listen(process.env.PORT || 3000, () => console.log(`Folio is ready at http://localhost:${process.env.PORT || 3000}`));
module.exports = { server, apiHandler, canAccess, USERS };
