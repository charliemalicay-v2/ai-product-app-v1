const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { markdownToHtml } = require('../public/markdown');
process.env.FOLIO_DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'folio-test-'));
const { canAccess } = require('../server');
const { server } = require('../server');

test('document access is limited to its owner and explicitly shared users', () => {
  const doc = { owner: 'alex', sharedWith: ['jules'] };
  assert.equal(canAccess(doc, 'alex'), true);
  assert.equal(canAccess(doc, 'jules'), true);
  assert.equal(canAccess(doc, 'sam'), false);
});

test('Markdown import groups adjacent bullet and numbered items into lists', () => {
  const html = markdownToHtml('# Plan\n\n- First bullet\n- Second bullet\n\n1. First step\n2. Second step');
  assert.match(html, /<ul><li>First bullet<\/li><li>Second bullet<\/li><\/ul>/);
  assert.match(html, /<ol><li>First step<\/li><li>Second step<\/li><\/ol>/);
  assert.equal((html.match(/<ul>/g) || []).length, 1);
  assert.equal((html.match(/<ol>/g) || []).length, 1);
});

test('API shares a created document only with the selected workspace user', async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  const send = (url, user, method = 'GET', data) => fetch(`${base}${url}?user=${user}`, { method, headers: { 'Content-Type': 'application/json' }, ...(data ? { body: JSON.stringify(data) } : {}) });
  try {
    const create = await send('/api/documents', 'alex', 'POST', { title: 'Review draft', content: '<p>Draft</p>' });
    assert.equal(create.status, 201);
    const doc = await create.json();

    const rename = await send(`/api/documents/${doc.id}`, 'alex', 'PATCH', { title: 'Renamed review', content: '<p>Draft</p>' });
    assert.equal(rename.status, 200);
    assert.equal((await rename.json()).title, 'Renamed review');

    const share = await send(`/api/documents/${doc.id}/share`, 'alex', 'POST', { userId: 'jules' });
    assert.equal(share.status, 200);
    assert.equal((await send(`/api/documents/${doc.id}`, 'jules')).status, 200);
    assert.equal((await send(`/api/documents/${doc.id}`, 'sam')).status, 403);

    const sharedRename = await send(`/api/documents/${doc.id}`, 'jules', 'PATCH', { title: 'Unauthorized rename' });
    assert.equal(sharedRename.status, 403);
    const sharedEdit = await send(`/api/documents/${doc.id}`, 'jules', 'PATCH', { content: '<p>Jules edit</p>' });
    assert.equal(sharedEdit.status, 200);
    const sharedRevoke = await send(`/api/documents/${doc.id}/share`, 'jules', 'POST', { userId: 'jules', action: 'remove' });
    assert.equal(sharedRevoke.status, 403);

    const revoke = await send(`/api/documents/${doc.id}/share`, 'alex', 'POST', { userId: 'jules', action: 'remove' });
    assert.equal(revoke.status, 200);
    assert.equal((await send(`/api/documents/${doc.id}`, 'jules')).status, 403);
    assert.equal((await send('/api/documents/%E0%A4%A', 'alex')).status, 400);
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});
