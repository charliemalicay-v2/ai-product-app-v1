const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const app = { user: 'alex', users: [], docs: [], filter: 'all', current: null, timer: null, savedTitle: '', sort: 'updatedAt', revision: 0, savedRevision: 0, savePromise: null };
const els = { user: $('#userSelect'), avatar: $('#userAvatar'), list: $('#docList'), grid: $('#documentGrid'), welcome: $('#welcome'), library: $('#library'), editor: $('#editorView'), content: $('#editor'), title: $('#titleInput'), save: $('#saveState'), toast: $('#toast'), empty: $('#emptyState'), dialog: $('#shareDialog') };

async function request(path, options = {}, userId = app.user) {
  const response = await fetch(`${path}${path.includes('?') ? '&' : '?'}user=${encodeURIComponent(userId)}`, { ...options, headers: { 'Content-Type': 'application/json', ...(options.headers || {}) } });
  const data = await response.json(); if (!response.ok) throw new Error(data.error || 'Something went wrong.'); return data;
}
function safeHtml(html) {
  const doc = new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html');
  doc.querySelectorAll('script,style,iframe,object,embed,form,svg,math').forEach(n => n.remove());
  doc.body.querySelectorAll('*').forEach(el => [...el.attributes].forEach(a => {
    if (a.name.toLowerCase().startsWith('on') || (['href', 'src', 'xlink:href'].includes(a.name.toLowerCase()) && /^\s*javascript:/i.test(a.value))) el.removeAttribute(a.name);
  }));
  return doc.body.innerHTML;
}
function escapeHtml(value) { return String(value).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c])); }
function user(id) { return app.users.find(u => u.id === id) || { id, name: 'Teammate', initials: '?' }; }
function dateLabel(iso) { const d = new Date(iso), delta = Date.now() - d; if (delta < 60_000) return 'Edited just now'; if (delta < 3600_000) return `Edited ${Math.floor(delta / 60_000)}m ago`; if (delta < 86400_000) return `Edited ${Math.floor(delta / 3600_000)}h ago`; return `Edited ${d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`; }
function plainPreview(html) { const e = document.createElement('div'); e.innerHTML = safeHtml(html); return (e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 100); }
function showToast(message) { els.toast.textContent = message; els.toast.classList.add('show'); clearTimeout(showToast.timer); showToast.timer = setTimeout(() => els.toast.classList.remove('show'), 2300); }
function viewLibrary() { app.current = null; els.editor.hidden = true; els.welcome.hidden = false; els.library.hidden = false; $('#shareCta').hidden = true; $('#shareButton').hidden = true; $('#crumbTitle').textContent = app.filter === 'all' ? 'All documents' : app.filter === 'owned' ? 'Owned by me' : 'Shared with me'; render(); }
function render() {
  let visible = app.docs.filter(d => app.filter === 'all' || d.access === app.filter);
  const q = $('#searchInput').value.trim().toLowerCase(); if (q) visible = visible.filter(d => `${d.title} ${plainPreview(d.content)}`.toLowerCase().includes(q));
  visible.sort((a,b) => app.sort === 'title' ? a.title.localeCompare(b.title) : b.updatedAt.localeCompare(a.updatedAt));
  $('#libraryTitleText').textContent = app.filter === 'all' ? 'Documents' : app.filter === 'owned' ? 'Owned by me' : 'Shared with me';
  $('#visibleCount').textContent = visible.length ? `(${visible.length})` : '';
  $('#docCount').textContent = app.docs.length;
  els.grid.innerHTML = visible.map(d => `<article class="doc-card" data-open="${escapeHtml(d.id)}"><div class="card-top"><span class="file-icon">▤</span><span class="access-pill ${d.access === 'shared' ? 'shared' : ''}">${d.access === 'shared' ? 'Shared with me' : 'Owned by you'}</span></div><h3 class="card-title">${escapeHtml(d.title)}</h3><p class="card-preview">${escapeHtml(plainPreview(d.content) || 'An empty document, ready for a thought.')}</p><div class="card-footer"><span class="card-owner"><span class="tiny-avatar">${user(d.owner).initials}</span>${d.access === 'owned' ? 'You' : user(d.owner).name}</span><span>${dateLabel(d.updatedAt)}</span></div></article>`).join('');
  els.empty.hidden = visible.length > 0;
  els.welcome.hidden = app.filter !== 'all' || !!app.current;
  els.library.hidden = !!app.current;
  els.list.innerHTML = app.docs.slice(0, 7).map(d => `<div class="doc-row ${app.current?.id === d.id ? 'active' : ''}" data-open="${escapeHtml(d.id)}"><span class="mini-doc">▤</span><span>${escapeHtml(d.title)}</span></div>`).join('');
  $$('.nav-item').forEach(n => n.classList.toggle('selected', n.dataset.filter === app.filter));
  $('#shareCta').hidden = !app.current || app.current.owner !== app.user;
  $('#shareButton').hidden = !app.current || app.current.owner !== app.user;
}
async function refresh() { app.docs = await request('/api/documents'); render(); }
function openDocument(id) {
  const d = app.docs.find(x => x.id === id); if (!d) return;
  app.revision = 0; app.savedRevision = 0;
  app.current = d; app.savedTitle = d.title; els.title.value = d.title; els.content.innerHTML = safeHtml(d.content); els.content.contentEditable = 'true';
  const isOwner = d.owner === app.user; els.title.readOnly = !isOwner;
  $('#accessPill').textContent = isOwner ? 'Owned by you' : 'Shared with you'; $('#accessPill').classList.toggle('shared', !isOwner);
  $('#ownerText').textContent = isOwner ? 'Owned by you' : `Shared by ${user(d.owner).name}`; $('#editedText').textContent = dateLabel(d.updatedAt); $('#crumbTitle').textContent = d.title;
  els.welcome.hidden = true; els.library.hidden = true; els.editor.hidden = false; render(); countWords(); setSaved();
}
function setSaved(mode = 'saved') { els.save.classList.toggle('saving', mode === 'saving'); els.save.classList.toggle('save-error', mode === 'error'); els.save.innerHTML = mode === 'saving' ? '<i></i> Saving…' : mode === 'error' ? '<i></i> Save failed' : '<i></i> All changes saved'; }
function countWords() { const count = (els.content.innerText.trim().match(/\S+/g) || []).length; $('#wordCount').textContent = `${count} ${count === 1 ? 'word' : 'words'}`; }
function scheduleSave() { if (!app.current) return; app.revision += 1; setSaved('saving'); countWords(); clearTimeout(app.timer); app.timer = setTimeout(() => flushSave(), 700); }
async function saveDocument() {
  if (!app.current) return false;
  if (app.savePromise) return app.savePromise;
  const snapshot = { id: app.current.id, actor: app.user, owner: app.current.owner, revision: app.revision, title: els.title.value.trim() || 'Untitled document', content: safeHtml(els.content.innerHTML) };
  const savePromise = (async () => {
    try {
      const body = { content: snapshot.content };
      if (snapshot.owner === snapshot.actor) body.title = snapshot.title;
      const updated = await request(`/api/documents/${encodeURIComponent(snapshot.id)}`, { method: 'PATCH', body: JSON.stringify(body) }, snapshot.actor);
      app.savedRevision = Math.max(app.savedRevision, snapshot.revision);
      const idx = app.docs.findIndex(d => d.id === updated.id);
      if (idx >= 0) app.docs[idx] = { ...app.docs[idx], ...updated, access: app.docs[idx].access, ownerName: user(updated.owner).name };
      if (app.current?.id === snapshot.id && app.user === snapshot.actor) {
        app.current = { ...app.current, ...updated };
        app.savedTitle = updated.title;
        if (app.revision === snapshot.revision) els.title.value = updated.title;
        $('#crumbTitle').textContent = updated.title; $('#editedText').textContent = 'Last edited just now';
        setSaved(app.revision === app.savedRevision ? 'saved' : 'saving'); render();
      }
      return true;
    } catch (e) {
      if (app.current?.id === snapshot.id && app.user === snapshot.actor) setSaved('error');
      showToast(`Could not save: ${e.message}`);
      return false;
    }
  })();
  app.savePromise = savePromise;
  const result = await savePromise;
  if (app.savePromise === savePromise) app.savePromise = null;
  return result;
}
async function flushSave() {
  clearTimeout(app.timer); app.timer = null;
  while (app.current && app.savedRevision < app.revision) {
    if (!await saveDocument()) return false;
  }
  return true;
}
async function goToDocument(id) { if (id === app.current?.id) return; if (await flushSave()) openDocument(id); }
async function goToLibrary(filter = app.filter) { if (!await flushSave()) return; app.filter = filter; viewLibrary(); }
async function createDoc(content = '<p></p>', title = 'Untitled document') {
  if (!await flushSave()) return;
  try { const d = await request('/api/documents', { method: 'POST', body: JSON.stringify({ title, content: safeHtml(content) }) }); await refresh(); openDocument(d.id); els.title.focus(); els.title.select(); }
  catch (e) { showToast(e.message); }
}
async function openShare() {
  if (!app.current || app.current.owner !== app.user) return;
  renderPeople(); syncShareControls(); els.dialog.showModal();
}
function renderPeople() {
  const d = app.current; const ids = [d.owner, ...(d.sharedWith || [])];
  $('#peopleList').innerHTML = ids.map(id => `<div class="person-row"><span class="avatar">${user(id).initials}</span><div class="person-info"><div class="person-name">${escapeHtml(user(id).name)}${id === app.user ? ' (you)' : ''}</div><div class="person-role">${id === d.owner ? 'Owner' : 'Can edit'}</div></div>${id !== d.owner ? `<button class="remove-access" data-remove="${id}">Remove</button>` : ''}</div>`).join('');
}
function syncShareControls() {
  const shared = app.current?.sharedWith || [];
  const choices = app.users.filter(u => u.id !== app.user && !shared.includes(u.id));
  $('#shareSelect').innerHTML = choices.length ? choices.map(u => `<option value="${u.id}">${escapeHtml(u.name)}</option>`).join('') : '<option value="">Everyone already has access</option>';
  $('#grantShare').disabled = !choices.length;
}
$('#grantShare').addEventListener('click', async e => { e.preventDefault(); const id = $('#shareSelect').value; if (!id || !await flushSave()) return; try { const updated = await request(`/api/documents/${app.current.id}/share`, { method: 'POST', body: JSON.stringify({ userId: id }) }); await refresh(); app.current = app.docs.find(d => d.id === updated.id); renderPeople(); syncShareControls(); showToast(`Shared with ${user(id).name}`); } catch (err) { syncShareControls(); showToast(err.message); } });
$('#peopleList').addEventListener('click', async e => { const id = e.target.dataset.remove; if (!id || !await flushSave()) return; try { await request(`/api/documents/${app.current.id}/share`, { method: 'POST', body: JSON.stringify({ userId: id, action: 'remove' }) }); await refresh(); app.current = app.docs.find(d => d.id === app.current?.id); renderPeople(); syncShareControls(); showToast(`Removed ${user(id).name}`); } catch (err) { syncShareControls(); showToast(err.message); } });
document.addEventListener('click', e => { const open = e.target.closest('[data-open]'); if (open) goToDocument(open.dataset.open); });
$('#newDoc').addEventListener('click', () => createDoc()); $('#welcomeNew').addEventListener('click', () => createDoc()); $('#emptyNew').addEventListener('click', () => createDoc());
$('#shareCta').addEventListener('click', openShare); $('#shareButton').addEventListener('click', openShare);
$$('.nav-item').forEach(n => n.addEventListener('click', () => goToLibrary(n.dataset.filter)));
$('#searchInput').addEventListener('input', render); $('#sortButton').addEventListener('click', () => { app.sort = app.sort === 'updatedAt' ? 'title' : 'updatedAt'; $('#sortButton').innerHTML = `${app.sort === 'title' ? 'Title A–Z' : 'Recently edited'} <span>⌄</span>`; render(); });
els.title.addEventListener('input', scheduleSave); els.content.addEventListener('input', scheduleSave); els.content.addEventListener('keyup', countWords);
$$('[data-command]').forEach(b => b.addEventListener('click', () => { els.content.focus(); document.execCommand(b.dataset.command, false); b.classList.toggle('active'); scheduleSave(); }));
$('#blockStyle').addEventListener('change', e => { els.content.focus(); document.execCommand('formatBlock', false, e.target.value); scheduleSave(); });
els.content.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && ['b','i','u'].includes(e.key.toLowerCase())) { e.preventDefault(); document.execCommand(({b:'bold',i:'italic',u:'underline'})[e.key.toLowerCase()], false); scheduleSave(); } });
$('#fileInput').addEventListener('change', async e => { const file = e.target.files[0]; if (!file) return; const ext = file.name.toLowerCase().split('.').pop(); if (!['txt','md'].includes(ext) || file.size > 1_000_000) { showToast('Choose a .txt or .md file under 1 MB.'); e.target.value = ''; return; } const raw = await file.text(); let html;
  if (ext === 'md') html = markdownToHtml(raw);
  else html = raw.split(/\r?\n/).map(line => line.trim() ? `<p>${escapeHtml(line)}</p>` : '').join('');
  await createDoc(html || '<p></p>', file.name.replace(/\.(txt|md)$/i, '')); showToast('Imported as a new document'); e.target.value = ''; });
$('#userSelect').addEventListener('change', async e => { const previousUser = app.user; const nextUser = e.target.value; if (!await flushSave()) { els.user.value = app.user; return; } app.user = nextUser; const selected = user(app.user); els.avatar.textContent = selected.initials; app.filter = 'all'; try { await refresh(); viewLibrary(); } catch (err) { app.user = previousUser; els.user.value = app.user; els.avatar.textContent = user(app.user).initials; showToast(err.message); } });
$('#helpButton').addEventListener('click', () => $('#helpDialog').showModal());
$('#brandLink').addEventListener('click', e => { e.preventDefault(); goToLibrary('all'); });
(async function init() { try { app.users = await fetch('/api/users').then(r => r.json()); els.user.innerHTML = app.users.map(u => `<option value="${u.id}">${escapeHtml(u.name)}</option>`).join(''); els.user.value = app.user; els.avatar.textContent = user(app.user).initials; await refresh(); viewLibrary(); } catch (e) { showToast(`Could not load workspace: ${e.message}`); } })();
