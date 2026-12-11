/* Router, page shell, accessibility, screen time and start-up. */

const NAV = {
  child: () => {
    const c = child(); const studio = c && c.interface === 'studio';
    const items = [['map', '◎', t('navWorld')], ['home', '⌂', 'Today'], ['discover', '✧', t('navDiscover')], ['journal', '◷', t('navJournal')], ['room', '▢', 'My space']];
    if (studio) items.splice(1, 0, ['workspace', '▦', 'Workspace']);
    if (!(c && c.a11y.simpleNav)) items.push(['friends', '☺', 'My people'], ['me', '⚙', 'My settings']);
    else items.push(['me', '⚙', 'My settings']);
    return [[t('explore'), items]];
  },
  parent: () => [['GROWN-UPS', [['family', '♡', 'Household'], ...H.children.map(c => ['kid-' + c.id, '•', c.name]), ['curriculum', '▤', 'Curriculum'], ['schools', '▣', 'School links'], ['privacy', '⚿', 'Privacy and data'], ['about', 'ⓘ', 'About']]]],
  teacher: () => { const s = mySchool(); return [['SCHOOL', [['school', '▣', 'Classes'], ...studentsOf().map(({ c }) => ['student-' + c.id, '•', c.name]), ['about', 'ⓘ', 'About']]]]; }
};

function shell() {
  const top = document.getElementById('topright'); const side = document.getElementById('sidebar'); const app = document.querySelector('.app');
  document.querySelectorAll('.brand-name').forEach(n => n.textContent = PRODUCT_NAME);
  document.title = PRODUCT_NAME;
  if (!SESSION.role || !H) { app.classList.add('no-side'); top.innerHTML = ''; side.innerHTML = ''; return; }
  app.classList.remove('no-side');
  const c = SESSION.role === 'child' ? child() : null;
  const linked = c && childLinks(c.id).length;
  top.innerHTML = `${c ? `<div class="mode-switch" role="group" aria-label="Mode"><button data-mode="family" class="${c.mode !== 'school' ? 'active' : ''}">${t('familyMode')}</button><button data-mode="school" class="${c.mode === 'school' ? 'active' : ''}" ${linked ? '' : 'disabled title="Not linked to a school yet"'}>${t('schoolMode')}</button></div>` : `<span class="role-pill">${SESSION.role === 'parent' ? '♡ Grown-up' : '▣ ' + esc((mySchool() || {}).name || 'Teacher')}</span>`}
    ${c ? `<button class="pill snd" id="sndBtn" aria-pressed="${c.a11y.sound}" aria-label="Sound ${c.a11y.sound ? 'on' : 'off'}">${c.a11y.sound ? '🔊' : '🔇'}</button><a class="avatar-mini" href="#me" aria-label="My settings">${childAvatar(c, 36)}</a>` : ''}<button class="pill" id="switchUser">${t('switchUser')}</button>`;
  side.innerHTML = `${c ? `<div class="child-card"><small>${t('yourWorld')}</small><div class="child-name">${t('worldOf', { name: esc(c.name) })}</div><small>${t('growing')}</small></div>` : `<div class="child-card"><small>${SESSION.role === 'parent' ? 'HOUSEHOLD' : 'SCHOOL'}</small><div class="child-name">${esc(SESSION.role === 'parent' ? H.name : (mySchool() || {}).name || '')}</div></div>`}
    <div class="navs">${NAV[SESSION.role]().map(([label, items]) => `<div class="nav-label">${esc(label)}</div><nav class="nav" aria-label="${esc(label)}">${items.map(([r, ico, l]) => `<a data-page="${r}" href="#${r}"><span class="ico">${ico}</span><span>${esc(l)}</span></a>`).join('')}</nav>`).join('')}</div>
    ${c && c.controls.screenBoundaries ? `<div class="time-left" id="timeLeft"></div>` : ''}`;
  top.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { if (b.disabled) return; c.mode = b.dataset.mode; saveH(); applyA11y(); shell(); render(); toast(c.mode === 'school' ? t('schoolMode') : t('familyMode')); });
  document.getElementById('switchUser').onclick = switchUser;
  const sb = document.getElementById('sndBtn'); if (sb) sb.onclick = () => { c.a11y.sound = !c.a11y.sound; saveH(); applyA11y(); shell(); ambientFor(CUR_AREA || 'home'); if (c.a11y.sound) { WF_SOUND.unlock(); WF_SOUND.fx('pop'); } };
  markNav(); updateTimeLeft();
}
function markNav() {
  const base = ROUTE.startsWith('place-') ? 'map' : ROUTE.startsWith('play-') ? 'discover' : ROUTE.startsWith('settings-') ? 'kid-' + ROUTE.slice(9) : ROUTE;
  document.querySelectorAll('.nav a').forEach(a => { const on = a.dataset.page === base; a.classList.toggle('active', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
}
function switchUser() { if (SESSION.role === 'child') endUsageTick(); if (SESSION.role === 'teacher') audit('Teacher signed out'); SESSION = { role: null }; applyA11y(); closeModal(); speechSynthesis && speechSynthesis.cancel && speechSynthesis.cancel(); go('start'); }

function applyA11y() {
  const b = document.body; const c = SESSION.role === 'child' ? child() : null; const a = c ? c.a11y : {};
  b.classList.toggle('contrast', !!a.contrast); b.classList.toggle('dyslexia', !!a.dyslexia); b.classList.toggle('reduce-motion', !!a.reduceMotion);
  b.classList.toggle('lowstim', !!a.lowStim); b.classList.toggle('big-targets', !!a.bigTargets);
  b.classList.toggle('school', !!(c && c.mode === 'school'));
  b.classList.toggle('studio', !!(c && c.interface === 'studio'));
  b.classList.toggle('adult', SESSION.role === 'parent' || SESSION.role === 'teacher');
  if (window.WF_SOUND) WF_SOUND.configure({ sound: c ? !!a.sound : true, ambient: c ? a.ambient !== false && !a.lowStim : false });
  document.documentElement.style.fontSize = (c ? a.textSize || 100 : 100) + '%';
  document.documentElement.lang = ((I18N[uiLang()] || I18N.English).code || 'en').slice(0, 2);
}

/* ---------- screen time ---------- */
let USAGE_T = null, LAST_TICK = 0;
function usageToday(c) { const u = rec(c.id).usage; if (u.date !== today()) Object.assign(u, { date: today(), open: 0, active: 0, extra: 0 }); return u; }
function startUsage() { clearInterval(USAGE_T); LAST_TICK = Date.now(); USAGE_T = setInterval(usageTick, 15000); setTimeout(checkLimit, 50); }
function usageTick() {
  if (SESSION.role !== 'child') { clearInterval(USAGE_T); return; }
  const now = Date.now(); const dt = Math.min(30, (now - LAST_TICK) / 1000); LAST_TICK = now;
  if (document.visibilityState !== 'visible') return;
  const c = child(); const u = usageToday(c); u.open += dt; saveRec(c.id); updateTimeLeft(); checkLimit();
}
function endUsageTick() { clearInterval(USAGE_T); const c = child(); if (c) { const u = usageToday(c); u.open += Math.min(15, (Date.now() - LAST_TICK) / 1000); saveRec(c.id); } }
function limitSecs(c) { const u = usageToday(c); return (c.controls.screenLimit + (u.extra || 0)) * 60; }
function updateTimeLeft() {
  const el = document.getElementById('timeLeft'); const c = SESSION.role === 'child' && child(); if (!el || !c) return;
  const left = Math.max(0, Math.round((limitSecs(c) - usageToday(c).open) / 60));
  el.innerHTML = `<span>⏳ ${left} min left today</span><div class="progress"><span style="width:${Math.min(100, usageToday(c).open / limitSecs(c) * 100)}%"></span></div>`;
}
function checkLimit() {
  const c = SESSION.role === 'child' && child(); if (!c || !c.controls.screenBoundaries) return;
  if (usageToday(c).open < limitSecs(c) || document.querySelector('.break-screen')) return;
  speak(t('breakTitle'));
  openModal(`<div class="break-screen"><div class="big-emoji">🌙</div><h2>${t('breakTitle')}</h2><p>${t('breakText', { m: Math.round(usageToday(c).open / 60) })}</p><p class="muted">${esc(['Stretch up high like a tall tree.', 'Get a drink of water.', 'Look out of the window and find three colours.', 'Tell someone what you discovered today.'][new Date().getMinutes() % 4])}</p>
    <div class="row-btns"><button class="btn" id="brkSwitch">${t('switchUser')}</button><button class="btn secondary" id="brkMore">Grown-up: 10 more minutes</button></div></div>`, m => {
    m.querySelector('.modal-close').remove();
    m.querySelector('#brkSwitch').onclick = () => { closeModal(); switchUser(); };
    m.querySelector('#brkMore').onclick = () => pinPrompt('Grown-up', 'Enter the household PIN to add 10 minutes for today.', async p => (await hashPin(p)) === H.pinHash, () => { usageToday(c).extra += 10; saveRec(c.id); audit(`${c.name}: 10 extra minutes`); updateTimeLeft(); toast('10 more minutes'); });
  }, 'locked-modal');
  document.querySelector('.modal-back').onclick = null;
}

/* ---------- router ---------- */
const CHILD_ROUTES = { home: renderChildHome, map: renderMap, room: renderRoom, discover: renderDiscover, journal: renderJournal, me: renderMe, friends: renderFriends, workspace: renderWorkspace, about: renderAbout };
const PARENT_ROUTES = { family: renderFamily, curriculum: renderCurriculum, schools: renderSchools, privacy: renderPrivacy, about: renderAbout };
const TEACHER_ROUTES = { school: renderSchool, about: renderAbout };
let LAST_ROUTE = null, RETURN_TO = null;
function render() {
  main().classList.remove('wonderfield-world-page');
  ROUTE = decodeURIComponent(location.hash.slice(1)) || 'start';
  if (ROUTE.startsWith('play-') && LAST_ROUTE && (LAST_ROUTE.startsWith('place-') || LAST_ROUTE === 'map')) { let pos = null; try { const pl = WORLD_VIEW && WORLD_VIEW.scene.userData.player; if (pl) pos = [pl.position.x, pl.position.z, pl.rotation.y]; } catch (e) { } RETURN_TO = { route: LAST_ROUTE, pos, name: (document.querySelector('.place-head h1') || {}).textContent || 'the world' }; } else if (ROUTE.startsWith('play-') && LAST_ROUTE && !LAST_ROUTE.startsWith('play-')) RETURN_TO = null;
  LAST_ROUTE = ROUTE;
  closeModal(); if (PLAY && !ROUTE.startsWith('play-')) PLAY = null;
  if (!(ROUTE === 'map' || ROUTE === 'room' || ROUTE.startsWith('place-')) && window.WF_SOUND) { WF_SOUND.ambient(null); WORLD_VIEW = null; }
  try { speechSynthesis.cancel(); } catch (e) { }
  if (!H || !H.children.length || !SESSION.role || ROUTE === 'start') {
    if (ROUTE === 'about' && H) { shell(); return renderAbout(); }
    if (SESSION.role && ROUTE === 'start') SESSION = { role: null };
    shell(); applyA11y(); return renderStart();
  }
  shell();
  const r = ROUTE; let done = false;
  if (SESSION.role === 'child') {
    if (CHILD_ROUTES[r]) { CHILD_ROUTES[r](); done = true; }
    else if (r.startsWith('place-')) { renderPlace(r.slice(6)); done = true; }
    else if (r.startsWith('play-')) { renderPlay(r.slice(5)); done = true; }
  } else if (SESSION.role === 'parent') {
    if (PARENT_ROUTES[r]) { PARENT_ROUTES[r](); done = true; }
    else if (r.startsWith('kid-')) { renderKid(r.slice(4)); done = true; }
    else if (r.startsWith('settings-')) { renderSettings(r.slice(9)); done = true; }
  } else if (SESSION.role === 'teacher') {
    if (TEACHER_ROUTES[r]) { TEACHER_ROUTES[r](); done = true; }
    else if (r.startsWith('student-')) { renderStudent(r.slice(8)); done = true; }
  }
  if (!done) return go(SESSION.role === 'child' ? 'map' : SESSION.role === 'parent' ? 'family' : 'school');
  markNav();
  const m = main(); m.scrollTop = 0; window.scrollTo(0, 0);
  if (!document.querySelector('.modal')) { const h1 = m.querySelector('h1'); if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); } }
  document.querySelector('.layout').classList.remove('nav-open');
}
window.addEventListener('hashchange', render);

/* Anything with data-go acts as a link, including by keyboard. */
document.addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g && g.dataset.go && !e.defaultPrevented) { closeModal(); go(g.dataset.go); } });
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-go][role="link"]')) { e.preventDefault(); go(e.target.dataset.go); } });
document.addEventListener('visibilitychange', () => { LAST_TICK = Date.now(); if (document.visibilityState === 'hidden') STORE.flush(); });

/* ---------- start-up ---------- */
(async function boot() {
  document.getElementById('menuBtn').onclick = () => document.querySelector('.layout').classList.toggle('nav-open');
  main().innerHTML = '<div class="loading"><div class="brandmark big">✦</div><p>Opening your world…</p></div>';
  await new Promise(res => { if (window.THREE) return res(); window.addEventListener('three-ready', res, { once: true }); setTimeout(res, 9000); });
  try { if (WF3D.init()) { const orig = WORLD.charSvg; WORLD.charSvg = (k, s) => WF3D.charImg(k, s) || orig(k, s); } } catch (e) { console.warn('3D unavailable', e); }
  await STORE.init();
  try { await loadAll(); } catch (e) { console.error(e); }
  if (location.hash && !['#about', '#start'].includes(location.hash)) history.replaceState(null, '', '#start');
  render();
})();

