const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
process.env.FOLIO_DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'folio-test-'));
const { canAccess } = require('../server');
const { server } = require('../server');

test('document access is limited to its owner and explicitly shared users', () => {
  const doc = { owner: 'alex', sharedWith: ['jules'] };
  assert.equal(canAccess(doc, 'alex'), true);
  assert.equal(canAccess(doc, 'jules'), true);
  assert.equal(canAccess(doc, 'sam'), false);
});

test('API shares a created document only with the selected workspace user', async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  const create = await fetch(`${base}/api/documents?user=alex`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: 'Review draft', content: '<p>Draft</p>' }) });
  assert.equal(create.status, 201);
  const doc = await create.json();
  const share = await fetch(`${base}/api/documents/${doc.id}/share?user=alex`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId: 'jules' }) });
  assert.equal(share.status, 200);
  const allowed = await fetch(`${base}/api/documents/${doc.id}?user=jules`);
  assert.equal(allowed.status, 200);
  const denied = await fetch(`${base}/api/documents/${doc.id}?user=sam`);
  assert.equal(denied.status, 403);
  await new Promise(resolve => server.close(resolve));
});
