/* Persistence. Uses the hosting platform's database (private to the signed-in person) when it is available,
   and falls back to this browser's localStorage otherwise. Every document is a plain JSON object. */
window.WF_STORE = (function () {
  let db = null, uid = null, mode = 'local';
  const LS = 'wf3:';
  const queues = {}; // one write at a time per document
  const timers = {};

  async function init() {
    try {
      if (window.claude && typeof window.claude.use === 'function') {
        const timeout = new Promise(r => setTimeout(() => r(null), 8000));
        const [d, u] = await Promise.all([Promise.race([window.claude.use('db'), timeout]), Promise.race([window.claude.use('user'), timeout])]);
        if (d && u) { const id = await u.id(); if (id) { db = d; uid = id; mode = 'cloud'; } }
      }
    } catch (e) { db = null; mode = 'local'; }
    return mode;
  }
  const ref = key => db.collection('data/users/' + uid).doc(key);

  async function get(key) {
    if (mode === 'cloud') {
      try { const s = await Promise.race([ref(key).get(), new Promise((_, j) => setTimeout(() => j(new Error('timeout')), 10000))]); return s.exists ? JSON.parse(JSON.stringify(s.data())) : null; }
      catch (e) { console.warn('cloud read failed, using local copy', e); }
    }
    try { return JSON.parse(localStorage.getItem(LS + key) || 'null'); } catch (e) { return null; }
  }
  let warnedLocal = false;
  function writeNow(key, obj) {
    const body = JSON.parse(JSON.stringify(obj));
    try { localStorage.setItem(LS + key, JSON.stringify(body)); } catch (e) { if (mode !== 'cloud' && !warnedLocal) { warnedLocal = true; window.dispatchEvent(new CustomEvent('wf-store-error', { detail: 'This browser blocked saving or its storage is full, so your work may not survive closing this page.' })); } }
    if (mode !== 'cloud') return Promise.resolve();
    const prev = queues[key] || Promise.resolve();
    const next = prev.then(() => ref(key).set(body)).catch(async e => {
      if (e && e.code === 'unavailable') { await new Promise(r => setTimeout(r, 800 + Math.random() * 800)); return ref(key).set(body); }
      if (e && (e.code === 'quota_exceeded')) window.dispatchEvent(new CustomEvent('wf-store-error', { detail: 'The saved-data space is full. Delete some journal pictures to make room.' }));
      else window.dispatchEvent(new CustomEvent('wf-store-error', { detail: 'Saving failed. Your latest change is kept on this device and will save again on the next change.' }));
    });
    queues[key] = next; return next;
  }
  /* Coalesce bursts: save at most once per 600 ms per document. */
  const pending = {};
  function put(key, obj) { clearTimeout(timers[key]); pending[key] = obj; return new Promise(res => { timers[key] = setTimeout(() => { delete pending[key]; writeNow(key, obj).then(res); }, 600); }); }
  function putNow(key, obj) { clearTimeout(timers[key]); delete pending[key]; return writeNow(key, obj); }
  async function del(key) { try { localStorage.removeItem(LS + key); } catch (e) { } if (mode === 'cloud') { try { await ref(key).delete(); } catch (e) { } } }
  async function flush() { Object.keys(pending).forEach(k => putNow(k, pending[k])); await Promise.all(Object.values(queues)); }
  window.addEventListener('pagehide', () => { Object.keys(pending).forEach(k => putNow(k, pending[k])); });
  return { init, get, put, putNow, del, flush, get mode() { return mode; } };
})();
