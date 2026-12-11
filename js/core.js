/* Core: state, permissions, learning evidence engine, recommendations, shared UI helpers. */
const PRODUCT_NAME = 'Wonderfield'; // working name only; change here
const C = window.WONDERFIELD_CURRICULUM, ACTS = window.WF_ACTIVITIES, I18N = window.WF_I18N, WORLD = window.WF_WORLD, STORE = window.WF_STORE;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const nice = iso => new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
const niceTime = iso => new Date(iso).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
async function hashPin(pin) { try { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('wf-salt:' + pin)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); } catch (e) { return 'p' + [...String(pin)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7); } }

/* ---------- curriculum indexes ---------- */
const objById = Object.fromEntries(C.core_objectives.map(o => [o.id, o]));
const divById = Object.fromEntries(C.divisions.map(d => [d.id, d]));
const STAGES = C.progression_model; // 1..5
const DIV_ICON = ['📚', '🔢', '🔬', '💻', '🌍', '🏺', '🗺️', '🏛️', '⚖️', '💭', '🕊️', '🧠', '🫀', '💰', '🏢', '🎨', '🌱'];
const DOMAIN_MAP = { 'DIV-01': ['ID-01', 'ID-04'], 'DIV-02': ['ID-01', 'ID-02'], 'DIV-03': ['ID-01', 'ID-02', 'ID-07'], 'DIV-04': ['ID-01', 'ID-02', 'ID-06'], 'DIV-05': ['ID-01', 'ID-04', 'ID-07'], 'DIV-06': ['ID-07'], 'DIV-07': ['ID-07'], 'DIV-08': ['ID-07', 'ID-04'], 'DIV-09': ['ID-07', 'ID-06'], 'DIV-10': ['ID-02', 'ID-04'], 'DIV-11': ['ID-07'], 'DIV-12': ['ID-03', 'ID-04'], 'DIV-13': ['ID-06', 'ID-03'], 'DIV-14': ['ID-06'], 'DIV-15': ['ID-06', 'ID-05', 'ID-04'], 'DIV-16': ['ID-05', 'ID-03'], 'DIV-17': ['ID-07', 'ID-06'] };
const domainName = id => (C.intelligence_domains.find(d => d.id === id) || {}).name || id;
const PREREQ = { 'MAT-CAL-001': ['MAT-NUM-020'], 'MAT-OBJ-005': ['MAT-CAL-001'], 'ENG-OBJ-004': ['ENG-PH-001'], 'ENG-OBJ-006': ['ENG-RD-001'], 'FIN-OBJ-005': ['FIN-OBJ-001'], 'BUS-OBJ-003': ['FIN-OBJ-001'], 'DIG-OBJ-004': ['DIG-OBJ-003'], 'HIS-OBJ-007': ['HIS-OBJ-001'], 'MAT-OBJ-007': ['MAT-GEO-001'] };
const prereqsOf = id => [...new Set([...(objById[id] && objById[id].prerequisites || []), ...(PREREQ[id] || [])])].filter(x => objById[x]);
const actById = Object.fromEntries(ACTS.map(a => [a.id, a]));
const actsForObj = id => ACTS.filter(a => a.obj.includes(id));
const INTERESTS = [['animals', '🐾 Animals'], ['nature', '🌿 Nature'], ['numbers', '🔢 Numbers'], ['stories', '📖 Stories'], ['music', '🎵 Music'], ['art', '🎨 Art'], ['building', '🧱 Building and robots'], ['feelings', '💛 Feelings and people'], ['history', '🏺 History'], ['money', '🪙 Money and business'], ['languages', '🗣️ Languages'], ['body', '🫀 The body'], ['oceans', '🌊 Oceans and planet']];
const ACT_TAGS = { 'sound-match': ['animals', 'stories'], 'count-garden': ['numbers', 'nature'], 'nature-detective': ['nature', 'animals'], 'shape-match': ['numbers', 'building'], 'bike-route': ['building', 'numbers'], 'safe-online': ['building', 'feelings'], 'persuasion': ['money', 'feelings'], 'feelings': ['feelings'], 'language-market': ['languages'], 'recycle-sort': ['oceans', 'nature'], 'rhythm-maker': ['music'], 'drawing-studio': ['art'], 'letter-sounds': ['stories', 'languages'], 'coin-shop': ['money', 'numbers'], 'story-kite': ['stories', 'feelings'], 'body-explorer': ['body'], 'ocean-sort': ['oceans', 'animals'], 'egypt-timeline': ['history'], 'robot-code': ['building'], 'enterprise-lab': ['money'], 'song-time': ['music'] };
const LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Fluent'];
const LEARN_LANGS = ['French', 'Spanish', 'German'];

/* ---------- state ---------- */
let H = null;            // household document
const REC = {};          // child records by child id
let SESSION = { role: null, childId: null, schoolId: null };
let ROUTE = 'start';
const emptyHousehold = () => ({ version: 3, name: '', created: new Date().toISOString(), pinHash: '', adults: [], children: [], schools: [], links: [], assignments: [], audit: [], interfaceLanguage: 'English' });
const defaultChild = (name) => ({ id: uid(), name, avatar: { skin: 2, hair: 'short', hairColour: 0, eyes: 0, top: 0, acc: 'none', mobility: 'none', bg: '#f3e3d6', topStyle: 'explorer', bottomStyle: 'cargo', bottom: 10, shoeStyle: 'chunky', shoes: 4, gear: 'compass', packColour: '#8a5a32', v8: true }, birthYear: '', interests: [], learningLanguages: [{ lang: 'French', level: 'Beginner' }], interfaceLanguage: '', a11y: { textSize: 100, contrast: false, dyslexia: false, reduceMotion: false, lowStim: false, autoRead: false, captions: true, sound: true, ambient: true, bigTargets: false, simpleNav: false },
  controls: { preset: 'Guided', guided: true, independent: false, expandedContent: false, studioInterface: false, screenBoundaries: true, screenLimit: 30, notifications: false, friendConnections: false, collaborativePlay: true, creativeSharing: true, religion: false }, interface: 'explorer', mode: 'family', level: 'auto', room: { show: {}, wall: '#f3e9de', pet: '' }, pinned: [], placements: {} });
const emptyRecord = () => ({ events: [], sessions: [], journal: [], discoveries: [], usage: { date: '', open: 0, active: 0, extra: 0 }, projects: [] });
const child = id => H && H.children.find(c => c.id === (id || SESSION.childId));
const rec = id => REC[id || SESSION.childId] || (REC[id || SESSION.childId] = emptyRecord());
const saveH = () => STORE.put('household', H);
const saveRec = id => STORE.put('child-' + (id || SESSION.childId), rec(id));
async function loadAll() {
  H = await STORE.get('household');
  if (H) { H = Object.assign(emptyHousehold(), H); for (const c of H.children) { const def = defaultChild(c.name); Object.assign(c, { ...def, ...c, id: c.id, a11y: { ...def.a11y, ...(c.a11y || {}) }, controls: { ...def.controls, ...(c.controls || {}) }, room: { ...def.room, ...(c.room || {}) } }); REC[c.id] = Object.assign(emptyRecord(), (await STORE.get('child-' + c.id)) || {}); explorerLook(c); } }
}
/* children who never picked clothes get the explorer outfit from the character art; their own picks are never overwritten */
function explorerLook(c) { const a = c.avatar; if (a && a.v8 && !a.v11bag) { a.backpack = false; a.v11bag = true; } if (!a || a.v8) return; Object.assign(a, { topStyle: 'explorer', bottomStyle: 'cargo', bottom: a.bottom || 10, shoeStyle: 'chunky', gear: a.gear || 'compass' }); a.v8 = true; a.v11bag = true; }
const audit = (what) => { if (!H) return; H.audit.push({ t: new Date().toISOString(), who: SESSION.role === 'teacher' ? 'Teacher (' + ((H.schools.find(s => s.id === SESSION.schoolId) || {}).name || '') + ')' : SESSION.role === 'parent' ? 'Grown-up' : 'Child', what }); if (H.audit.length > 300) H.audit.splice(0, H.audit.length - 300); saveH(); };

/* ---------- language ---------- */
const uiLang = () => (SESSION.role === 'child' && child() && child().interfaceLanguage) || (H && H.interfaceLanguage) || 'English';
const t = (k, v = {}) => { const L = I18N[uiLang()] || I18N.English; let s = L[k] ?? I18N.English[k] ?? k; for (const [a, b] of Object.entries(v)) s = s.split('{' + a + '}').join(b); return s; };
const li = () => ({ English: 0, 'Français': 1, 'Español': 2 }[uiLang()] || 0);
const actTitle = a => a.title[li()] || a.title[0];
const actDesc = a => a.desc[li()] || a.desc[0];

/* ---------- speech and captions ---------- */
function speak(text, lang) {
  const c = SESSION.role === 'child' ? child() : null; const a = c ? c.a11y : { sound: true, captions: true };
  const plain = String(text || '').replace(/<[^>]+>/g, '').trim(); if (!plain) return;
  const showCap = () => { const cap = document.getElementById('captions'); cap.textContent = plain; cap.classList.add('show'); clearTimeout(speak.t); speak.t = setTimeout(() => cap.classList.remove('show'), Math.min(12000, 3500 + plain.length * 70)); };
  // only explain a failure when the person tapped for it; automatic speech can't start on some phones and that's expected
  const tapped = !navigator.userActivation || navigator.userActivation.isActive;
  const onFail = why => { showCap(); if (tapped) speechTrouble(why); };
  const spoke = a.sound && window.WF_SOUND ? WF_SOUND.say(plain, lang || (I18N[uiLang()] || I18N.English).code, 0.95, onFail) : false;
  if (a.captions || !a.sound || !spoke) showCap();
  if (!a.sound && !speak.toldOff) { speak.toldOff = true; toast('Sound is turned off in settings, so the words are shown on screen.'); }
}
/* Tell people plainly when read-aloud can't play, instead of failing in silence. */
function speechTrouble(why) {
  if (speechTrouble.shown && Date.now() - speechTrouble.shown < 300000) return; speechTrouble.shown = Date.now();
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const msg = why === 'unsupported' ? 'This browser can’t read words aloud, so they’re shown on screen instead.'
    : ios ? 'Read aloud didn’t play. Turn the volume up and check the side switch isn’t on silent, then tap Read aloud again. The words are on screen meanwhile.'
    : 'Read aloud didn’t play. Check your volume, then tap Read aloud again. The words are on screen meanwhile.';
  const n = document.getElementById('speechNote') || Object.assign(document.createElement('div'), { id: 'speechNote', className: 'speech-note', role: 'status' });
  n.innerHTML = `<span>🔇</span><p>${msg}</p><button type="button" aria-label="Close">×</button>`; n.querySelector('button').onclick = () => n.remove();
  document.body.appendChild(n); clearTimeout(speechTrouble.t); speechTrouble.t = setTimeout(() => n.remove(), 9000);
}
const sfx = name => { const c = SESSION.role === 'child' ? child() : null; if (!c || c.a11y.sound) window.WF_SOUND && WF_SOUND.fx(name); };

/* ---------- age and level: a guide, never a gate ---------- */
const ageOf = c => c && /^\d{4}$/.test(c.birthYear || '') ? new Date().getFullYear() - +c.birthYear : null;
const BANDS = { early: 'Early explorer (about 2 to 5)', middle: 'Growing explorer (about 6 to 8)', older: 'Confident explorer (about 9 and up)' };
function bandOf(c) { if (!c) return 'middle'; if (c.level && c.level !== 'auto') return c.level; const a = ageOf(c); if (a !== null) return a < 6 ? 'early' : a < 9 ? 'middle' : 'older'; return 'middle'; }
/* typical ages for experiences that do not adapt their level */
const AGE_FIT = { 'song-time': [0, 2], 'story-kite': [3, 8], 'bike-route': [4, 10], 'persuasion': [7, 16], 'feelings': [3, 12], 'rhythm-maker': [2, 16], 'drawing-studio': [2, 16], 'egypt-timeline': [7, 14], 'robot-code': [5, 14], 'enterprise-lab': [9, 18], 'language-market': [3, 18], 'first-lines': [1, 6], 'little-routines': [1, 6] };
const tooYoungFor = (c, a) => { const age = ageOf(c), f = AGE_FIT[a.id]; return age !== null && f && !a.levels && age > f[1] + 1; };
function applyAgeDefaults(c) { const age = ageOf(c); if (age === null || typeof PRESETS === 'undefined') return; const p = age >= 12 ? 'Independent' : age >= 8 ? 'Shared' : 'Guided'; Object.assign(c.controls, PRESETS[p], { preset: p }); if (age >= 12) c.interface = 'studio'; }

/* ---------- permissions ---------- */
const linkFor = (childId, schoolId) => H.links.find(l => l.childId === childId && l.schoolId === schoolId && l.status === 'approved');
const childLinks = childId => H.links.filter(l => l.childId === childId && l.status === 'approved');
const teacherCanSee = (childId) => SESSION.role === 'teacher' && !!linkFor(childId, SESSION.schoolId);
/* Which evidence events this viewer may use. Teachers see school events, and family events only where the parent allowed it. */
function visibleEvents(childId) {
  const evs = rec(childId).events;
  if (SESSION.role === 'teacher') { const l = linkFor(childId, SESSION.schoolId); if (!l) return []; return evs.filter(e => e.ctx === 'school' || (l.perms.familyEvidence && e.ctx !== 'school')); }
  return evs;
}
function visibleJournal(childId) {
  const j = rec(childId).journal;
  if (SESSION.role === 'child' && SESSION.childId === childId) return j;
  if (SESSION.role === 'child') return j.filter(e => e.visibility === 'family' || e.visibility === 'school'); // siblings
  if (SESSION.role === 'parent') return j.filter(e => e.visibility !== 'me');
  if (SESSION.role === 'teacher') { const l = linkFor(childId, SESSION.schoolId); return l && l.perms.journalShared ? j.filter(e => e.visibility === 'school') : []; }
  return [];
}

/* ---------- evidence engine ---------- */
const CREATIVE = id => id.startsWith('ART-');
const CONTEXTUAL = id => ['PSY-OBJ-004', 'PSY-OBJ-005', 'HLT-OBJ-006'].includes(id);
function progress(childId, objId, events) {
  const evs = (events || visibleEvents(childId)).filter(e => e.o === objId);
  const resp = evs.filter(e => e.k === 'r'), creations = evs.filter(e => e.k === 'c'), obs = evs.filter(e => e.k === 'o'), disc = evs.filter(e => e.k === 'd');
  let stage = evs.length ? 1 : 0, source = evs.length ? 'play' : '';
  const anyOk = resp.filter(e => e.n && e.ok / e.n >= 0.5), indep = resp.filter(e => e.n && e.ok / e.n >= 0.8 && (e.sup || 0) / e.n <= 0.2);
  if (anyOk.length) stage = Math.max(stage, 2);
  if (indep.length) stage = Math.max(stage, 3);
  if (new Set(indep.map(e => e.s)).size >= 2) stage = Math.max(stage, 4);
  if (new Set(indep.map(e => e.x)).size >= 2 && new Set(indep.map(e => e.t.slice(0, 10))).size >= 2) stage = 5;
  if (CREATIVE(objId)) stage = Math.min(3, creations.length >= 3 ? 3 : creations.length ? 2 : stage);
  if (CONTEXTUAL(objId)) stage = Math.min(stage, 2);
  const lastObs = obs[obs.length - 1]; if (lastObs && lastObs.stage > stage) { stage = lastObs.stage; source = 'observed by ' + (lastObs.by || 'an adult'); }
  const c = child(childId); const pl = c && c.placements[objId];
  if (!resp.length && !creations.length && pl && SESSION.role !== 'teacher') { const ps = pl === 'independent' ? 4 : pl === 'support' ? 2 : 0; if (ps > stage) { stage = ps; source = 'parent-reported'; } }
  const n = resp.length + creations.length + obs.length, exps = new Set(evs.map(e => e.x)).size;
  let conf = n >= 6 && exps >= 2 ? 'High' : n >= 3 ? 'Medium' : n ? 'Low' : '';
  if (source === 'parent-reported') conf = 'Low';
  if (!n && disc.length) conf = 'Low';
  return { stage, conf, source, n, exps, last: evs.length ? evs[evs.length - 1].t : '', events: evs };
}
const stageName = s => s ? STAGES[s - 1].name : 'Not explored yet';
const stageChip = (p) => `<span class="state s${p.stage}">${esc(stageName(p.stage))}</span>${p.conf ? `<span class="conf" title="How sure the system is about this, based on the amount and variety of evidence. Not a measure of the child.">${esc(p.conf)} confidence</span>` : ''}`;
function addEvents(childId, list) { const r = rec(childId); r.events.push(...list); if (r.events.length > 1500) r.events.splice(0, r.events.length - 1500); saveRec(childId); }
const ctxNow = (childId) => (child(childId) || {}).mode === 'school' && childLinks(childId).length ? 'school' : 'family';

/* ---------- spaced review: bring back what a child has shown, after 1, 3, 7, 14 and 30 days ---------- */
const REVIEW_GAPS = [1, 3, 7, 14, 30];
function reviewsDue(childId, n = 3) {
  const r = rec(childId), c = child(childId), now = Date.now(), by = {};
  r.events.filter(e => e.k === 'r' && e.n).forEach(e => (by[e.o] = by[e.o] || []).push(e));
  const due = [];
  for (const [o, evs] of Object.entries(by)) {
    if (!objById[o]) continue;
    const good = evs.filter(e => e.ok / e.n >= 0.5); if (!good.length) continue;
    const days = new Set(good.map(e => e.t.slice(0, 10))).size; const last = evs[evs.length - 1]; const lastT = new Date(last.t).getTime();
    const gap = last.ok / last.n < 0.5 ? 1 : REVIEW_GAPS[Math.min(days - 1, REVIEW_GAPS.length - 1)];
    const at = lastT + gap * 864e5; if (now < at) continue;
    const act = ACTS.find(a => a.obj.includes(o) && a.id === last.x) || ACTS.find(a => a.obj.includes(o) && !(typeof tooYoungFor === 'function' && tooYoungFor(c, a)));
    if (act) due.push({ o, act, days, ago: Math.round((now - lastT) / 864e5), over: (now - at) / 864e5 });
  }
  const seen = new Set(); return due.sort((a, b) => b.over - a.over).filter(d => !seen.has(d.act.id) && seen.add(d.act.id)).slice(0, n);
}

/* ---------- recommendations ---------- */
function recommend(childId, n = 3) {
  const c = child(childId), r = rec(childId); const recent = r.sessions.slice(-3).map(s => s.exp);
  const assigned = c.mode === 'school' ? H.assignments.filter(a => childLinks(childId).some(l => l.classId === a.classId) && !r.sessions.some(s => s.exp === a.activity && s.date > a.date)).map(a => a.activity) : [];
  const age = c.birthYear ? new Date().getFullYear() - +c.birthYear : null;
  const scored = ACTS.filter(a => !(a.id === 'enterprise-lab' && !c.controls.expandedContent && !c.controls.independent && age !== null && age < 9)).map(a => {
    let s = 0; const why = [];
    const ps = a.obj.filter(o => objById[o]).map(o => progress(childId, o).stage);
    const gap = ps.reduce((x, st) => x + (st < 4 ? 4 - st : 0), 0); s += gap; if (gap && ps.some(st => st > 0 && st < 4)) why.push([2, 'Builds on something you have started']); else if (gap) why.push([1, 'Something new to explore']);
    const tags = ACT_TAGS[a.id] || []; const hit = tags.find(tg => c.interests.includes(tg)); if (hit) { s += 3; why.push([3, 'Because you like ' + INTERESTS.find(i => i[0] === hit)[1].replace(/^\S+\s/, '').toLowerCase()]); }
    if (c.pinned.includes(a.id)) { s += 5; why.push([5, 'Chosen by your grown-up']); }
    if (assigned.includes(a.id)) { s += 7; why.push([7, 'From your teacher']); }
    if (a.id === 'language-market' && c.learningLanguages.length) { s += 1.5; why.push([1.5, 'Practise your ' + c.learningLanguages.map(l => l.lang).join(' and ')]); }
    const unmet = a.obj.flatMap(prereqsOf).filter(p => progress(childId, p).stage < 2); if (unmet.length && a.meta.diff >= 2) { s -= 2.5; }
    if (a.id === 'song-time') { if (age !== null && age <= 2) { s += 4; why.push([4, 'Made for the youngest explorers']); } else s -= 6; }
    else if (tooYoungFor(c, a)) s -= 4 + (age - AGE_FIT[a.id][1]);
    else if (a.levels && bandOf(c) !== 'early') { s += 0.5; why.push([0.6, 'Pitched at your level']); }
    if (AGE_FIT[a.id] && age !== null && age < AGE_FIT[a.id][0] - 1) s -= 2;
    if (recent.includes(a.id)) s -= 3;
    if (c.a11y && !c.a11y.sound && ['sound-match', 'song-time'].includes(a.id)) s -= 2;
    why.sort((x, y) => y[0] - x[0]);
    return { a, s, why: (why[0] || [0, 'Something new to explore'])[1] };
  }).sort((x, y) => y.s - x.s);
  return scored.slice(0, n);
}

/* ---------- small UI helpers ---------- */
const main = () => document.getElementById('main');
function toast(msg) { const n = document.getElementById('toast'); n.textContent = msg; n.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => n.classList.remove('show'), 2800); }
window.addEventListener('wf-store-error', e => toast(e.detail));
function openModal(html, onMount, cls = '') { const root = document.getElementById('modalRoot'); root.innerHTML = `<div class="modal-back"><div class="modal ${cls}" role="dialog" aria-modal="true"><button class="modal-close" data-close aria-label="Close">×</button>${html}</div></div>`; const m = root.querySelector('.modal'); root.querySelector('.modal-back').onclick = e => { if (e.target === e.currentTarget || e.target.closest('[data-close]')) closeModal(); }; onMount && onMount(m); const f = m.querySelector('input,select,textarea') || m.querySelector('button:not(.modal-close)'); f && f.focus(); }
function closeModal() { document.getElementById('modalRoot').innerHTML = ''; }
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !document.querySelector('.locked-modal')) closeModal(); });
function confirmBox(text, yes, onYes, detail = '') { openModal(`<h2>${text}</h2>${detail ? `<p class="muted">${detail}</p>` : ''}<div class="row-btns"><button class="btn danger" data-yes>${yes}</button><button class="btn secondary" data-close>Cancel</button></div>`, m => m.querySelector('[data-yes]').onclick = () => { closeModal(); onYes(); }); }
function pinPrompt(title, sub, check, then) {
  openModal(`<div class="eyebrow">${esc(title)}</div><h2>Enter the PIN</h2><p class="muted">${esc(sub)}</p><form data-pin><div class="field"><input type="password" inputmode="numeric" autocomplete="off" maxlength="8" aria-label="PIN"></div><p class="gate-msg smallprint" aria-live="polite"></p><button class="btn">Continue</button></form>`, m => {
    m.querySelector('[data-pin]').onsubmit = async e => { e.preventDefault(); const ok = await check(m.querySelector('input').value); if (ok) { closeModal(); then(); } else { m.querySelector('.gate-msg').textContent = 'That PIN is not right.'; m.querySelector('input').value = ''; } };
  });
}
const go = r => { if (location.hash.slice(1) === r) render(); else location.hash = r; };
const header = (eyebrow, title, desc) => `<div class="eyebrow">${eyebrow}</div><h1>${title}</h1>${desc ? `<p class="sub">${desc}</p>` : ''}`;
const childAvatar = (c, s = 40) => (window.WF3D && WF3D.ok && WF3D.avatarImg(c.avatar, s, c.name || '')) || WORLD.avatar(c.avatar, s, (c.id || 'x') + s);
