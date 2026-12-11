/* Child and adolescent interfaces. */

/* ---------- who's exploring ---------- */
function renderStart() {
  if (!H || !H.children.length) return renderWelcome();
  const hasSchool = H.schools.length > 0;
  main().innerHTML = `<div class="picker"><div class="brandmark big">✦</div><h1>Who’s exploring today?</h1><p class="sub">${esc(H.name || 'Your household')}</p>
    <div class="who-grid">${H.children.map(c => `<button class="who" data-child="${c.id}">${childAvatar(c, 96)}<strong>${esc(c.name)}</strong></button>`).join('')}
    <button class="who adult" data-adult="parent"><span class="who-ico">♡</span><strong>Grown-up</strong></button>
    ${hasSchool ? `<button class="who adult" data-adult="teacher"><span class="who-ico">▣</span><strong>Teacher</strong></button>` : ''}</div>
    <p class="smallprint">Data is saved ${STORE.mode === 'cloud' ? 'to this site’s secure storage, privately for your signed-in account' : 'on this device only'}. <a href="#about">About this site</a></p></div>`;
  main().querySelectorAll('[data-child]').forEach(b => b.onclick = () => { SESSION = { role: 'child', childId: b.dataset.child }; startUsage(); applyA11y(); WF_SOUND.unlock(); go('map'); });
  main().querySelectorAll('[data-adult="parent"]').forEach(b => b.onclick = () => pinPrompt('Grown-up area', 'The household PIN you chose when you set up.', async p => (await hashPin(p)) === H.pinHash, () => { SESSION = { role: 'parent' }; applyA11y(); go('family'); }));
  main().querySelectorAll('[data-adult="teacher"]').forEach(b => b.onclick = () => {
    if (H.schools.length === 1) return teacherLogin(H.schools[0]);
    openModal(`<h2>Which school?</h2><div class="list">${H.schools.map(s => `<button class="rowcard" data-s="${s.id}"><strong>${esc(s.name)}</strong></button>`).join('')}</div>`, m => m.querySelectorAll('[data-s]').forEach(x => x.onclick = () => { closeModal(); teacherLogin(H.schools.find(s => s.id === x.dataset.s)); }));
  });
}
function teacherLogin(s) { pinPrompt(s.name, 'The teacher PIN for this school.', async p => (await hashPin(p)) === s.teacherPinHash, () => { SESSION = { role: 'teacher', schoolId: s.id }; applyA11y(); audit('Teacher signed in'); go('school'); }); }

function renderWelcome() {
  main().innerHTML = `<div class="welcome"><div class="brandmark big">✦</div><div class="eyebrow">WELCOME TO ${PRODUCT_NAME.toUpperCase()}</div><h1>A learning world that grows with your child.</h1>
  <p class="sub">Set up your household: a grown-up PIN, then a profile for each child. Every child keeps one identity and one learning record from their first songs to their teenage projects.</p>
  <form class="card" id="setup"><h3>Your household</h3><div class="two-fields"><div class="field"><label for="hName">Name for your household (anything you like)</label><input id="hName" required maxlength="40" placeholder="Our home"></div><div class="field"><label for="aName">Your first name</label><input id="aName" required maxlength="30" placeholder="Tee"></div></div>
  <div class="two-fields"><div class="field"><label for="pin1">Choose a grown-up PIN (4 to 8 digits)</label><input id="pin1" required inputmode="numeric" pattern="[0-9]{4,8}" type="password"></div><div class="field"><label for="pin2">Type the PIN again</label><input id="pin2" required inputmode="numeric" pattern="[0-9]{4,8}" type="password"></div></div>
  <h3 style="margin-top:10px">Children</h3><p class="smallprint">Add one or more. Birth year is optional and only used as a gentle guide, never as a limit. Children and grown-ups don’t need to share a surname: first names are all we use.</p><div id="kids"></div><button type="button" class="btn secondary small" id="addKid">+ Add another child</button>
  <p class="gate-msg smallprint" aria-live="polite"></p><button class="btn" style="margin-top:14px">Create household</button></form>
  <p class="smallprint">${STORE.mode === 'cloud' ? 'Your data is saved privately to your signed-in account on this site.' : 'Your data is saved on this device.'} This is a working product in development: please use first names only.</p></div>`;
  const kids = document.getElementById('kids');
  const addRow = () => { const d = document.createElement('div'); d.className = 'two-fields kidrow'; d.innerHTML = `<div class="field"><label>Child’s first name</label><input class="kname" maxlength="24" ${kids.children.length ? '' : 'required'}></div><div class="field"><label>Birth year (optional)</label><input class="kyear" inputmode="numeric" maxlength="4" placeholder="${new Date().getFullYear() - 5}"></div>`; kids.appendChild(d); };
  addRow(); document.getElementById('addKid').onclick = addRow;
  document.getElementById('setup').onsubmit = async e => {
    e.preventDefault(); const msg = document.querySelector('.gate-msg'); const p1 = document.getElementById('pin1').value, p2 = document.getElementById('pin2').value;
    if (p1 !== p2) { msg.textContent = 'The two PINs do not match.'; return; }
    H = emptyHousehold(); H.name = document.getElementById('hName').value.trim(); H.pinHash = await hashPin(p1);
    H.adults.push({ id: uid(), name: document.getElementById('aName').value.trim(), role: 'parent' });
    kids.querySelectorAll('.kidrow').forEach(r => { const n = r.querySelector('.kname').value.trim(); if (n) { const c = defaultChild(n); const y = r.querySelector('.kyear').value.trim(); if (/^\d{4}$/.test(y)) c.birthYear = y; applyAgeDefaults(c); H.children.push(c); REC[c.id] = emptyRecord(); STORE.putNow('child-' + c.id, REC[c.id]); } });
    await STORE.putNow('household', H); toast('Household created'); SESSION = { role: 'parent' }; go('family');
  };
}

/* ---------- child home ---------- */
function renderChildHome() {
  const c = child(), r = rec(); const studio = c.interface === 'studio';
  const recs = recommend(c.id, 3); const charKey = ['nova', 'rafi', 'ama', 'ife', 'mei'][new Date().getDate() % 5];
  const ch = WORLD.CHARACTERS[charKey];
  const lastJ = r.journal.slice(-1)[0];
  main().innerHTML = `${header(c.mode === 'school' ? t('schoolMode').toUpperCase() : t('familyMode').toUpperCase(), t('welcome', { name: esc(c.name) }), studio ? 'Your workspace, projects and studios are ready.' : t('welcomeSub'))}
  <section class="hero"><div><div class="eyebrow" style="color:#c9d9cf">${t('heroEyebrow')}</div><h1 style="color:white">${t('heroTitle')}</h1><p>${t('heroText')}</p><div class="row-btns"><button class="btn light" data-go="map">${t('exploreWorld')}</button>${studio ? '<button class="btn ghost" data-go="workspace">Open my workspace</button>' : ''}</div></div>
  <div class="hero-char"><div class="speech">${esc(['Hoo! What shall we discover today?', 'I drew a dinosaur riding a bus. Your turn!', 'Got a problem? Let’s break it into small steps.', 'The beans in the garden have grown. Come and see.', 'Got an idea? Let’s test it.'][['nova', 'rafi', 'ama', 'ife', 'mei'].indexOf(charKey)])}</div>${WORLD.charSvg(charKey, 120)}<span class="smallprint" style="color:#c8d5d5">${esc(ch.name)}</span></div></section>
  ${window.HW ? HW.todayCard() : ''}
  <div class="section-head"><div><h2>${t('suggested')}</h2><p>Picked from what you have explored, what you like${c.mode === 'school' ? ' and what your teacher set' : ''}.</p></div><button class="btn secondary small" data-go="discover">${t('navDiscover')}</button></div>
  <div class="grid">${recs.map(x => expCard(x.a, x.why)).join('')}</div>
  ${(() => { const due = reviewsDue(c.id); return due.length ? `<div class="section-head"><div><h2>🔁 Keep it fresh</h2><p>Quick reviews of things you have already shown you can do. Coming back after a few days helps you remember for a long time.</p></div></div><div class="grid">${due.map(d => expCard(d.act, `Last practised ${d.ago === 0 ? 'today' : d.ago === 1 ? 'yesterday' : d.ago + ' days ago'}: ${(objById[d.o].topic || objById[d.o].objective).slice(0, 60)}`)).join('')}</div>` : ''; })()}
  <div class="section-head"><div><h2>${t('universe')}</h2><p>${t('universeSub')}</p></div><button class="btn secondary small" data-go="map">${t('seeAll')}</button></div>
  <div class="world-strip">${WORLD.ENVS.slice(0, 4).map(e => `<a class="mini-place" href="#place-${e.id}" style="background:${e.tint}"><span>${esc(e.name)}</span></a>`).join('')}</div>
  ${c.controls.notifications ? `<div class="notice idea">💡 <strong>Try this away from the screen:</strong> ${esc(['Count the stairs as you go up and down today.', 'Listen for three different sounds outside your window.', 'Find something shaped like a circle in your kitchen.', 'Tell someone about one thing that made you smile.', 'Spot a word you know on a sign or packet.'][new Date().getDate() % 5])}</div>` : ''}
  ${lastJ ? `<div class="section-head"><div><h2>Latest in your journal</h2></div><button class="btn secondary small" data-go="journal">${t('viewJournal')}</button></div><div class="journal-item">${journalEntryHtml(lastJ, c.id, true)}</div>` : ''}`;
  const hwb = document.getElementById('hwOpen'); if (hwb) hwb.onclick = () => HW.folder();
}
function expCard(a, why) {
  const c = SESSION.role === 'child' && child(); const young = c && tooYoungFor(c, a);
  return `<article class="card ${a.palette || 'soft'} activity" data-go="play-${a.id}" tabindex="0" role="link"><div class="symbol">${a.emoji}</div><h3>${esc(actTitle(a))}</h3><p>${esc(actDesc(a))}</p>${why ? `<p class="why">✦ ${esc(why)}</p>` : ''}<div class="card-foot"><span class="tag">${esc(a.meta.type)}</span>${young ? '<span class="tag young">Made for younger explorers</span>' : a.levels && c ? `<span class="tag lvl">${esc(bandOf(c) === 'older' ? 'Confident level' : bandOf(c) === 'middle' ? 'Growing level' : 'Early level')}</span>` : ''}<span>${t('start')} →</span></div></article>`;
}

/* ---------- world map and places ---------- */
function travelList() { return [...WORLD.ENVS.map(e => [e.id, e.name]), ['park', '🛝 Park and playground'], ['station', '🚆 Train station'], ['airport', '✈️ Airport'], ...WORLD.DESTS.filter(d => !d.city).map(d => [d.id, '✈ ' + d.name])]; }
let WORLD_VIEW = null, PENDING_JOURNEY = null;
const adultCfg = () => { const a = H.adults[0]; return a ? Object.assign({ skin: 3, hair: 'short', hairColour: 0, eyes: 0, top: 4, acc: 'none', mobility: 'none' }, a.avatar || {}) : null; };
/* the grown-up who comes on journeys: the first adult, or a friendly default guardian if none is set up yet */
const guardianCfg = () => adultCfg() || { skin: 2, hair: 'bun', hairColour: 1, eyes: 0, top: 6, bottom: 'trousers', acc: 'glasses', mobility: 'none' };
const JOURNEY_SPOT = { pizza: 'town:pizza', noodle: 'town:noodle', burger: 'town:burger', caribbean: 'town:caribbean', school: 'neighbourhood:school', library: 'neighbourhood:library', museum: 'town:museum', apparel: 'town:apparel', salon: 'town:salon', bakery: 'town:bakery', coffee: 'town:coffee', bank: 'town:bank', post: 'town:post', dentist: 'town:dentist', interiors: 'town:interiors' };
function guardianName() { const a = H.adults[0]; return a ? (a.relation ? `${a.name} (${a.relation})` : a.name) : 'Your grown-up'; }
function planJourney() { SIM.journey(startJourney); }
function startJourney(j) {
  if (j.kind === 'dest' || !(window.WF3D && WF3D.ok)) { sfx('portal'); toast(j.mode === 'train' ? 'All aboard the Wonder Express!' : 'Off we go!'); return go('place-' + j.id); }
  PENDING_JOURNEY = j; go('map');
}
function runJourney(view, j) {
  const who = H.adults[0] ? H.adults[0].name : 'Your grown-up';
  view.journey({ mode: j.mode, area: j.area, spot: JOURNEY_SPOT[j.id], label: j.name, companion: guardianCfg(),
    onArrive: () => { toast(`You made it to ${j.name}! ${who} says well done for leading the way.`); if (j.kind === 'inside') setTimeout(() => go('place-' + j.id), 900); } });
}
function world3d(el, opts) {
  const c = child(); if (window.LIFE) { const pc = LIFE.permits(c).collab; if (pc === 'always') PLAY_WITH_ADULT = true; if (pc === 'watch') PLAY_WITH_ADULT = false; }
  WORLD_VIEW = WF3D_WORLD.explore(el, Object.assign({
    player: c.avatar, found: new Set(rec().discoveries), reduceMotion: c.a11y.reduceMotion || matchMedia('(prefers-reduced-motion: reduce)').matches, lowStim: c.a11y.lowStim,
    homeName: c.name + '’s home', carColour: H.carColour, petKind: (window.SIM && SIM.petState() || {}).kind, travel: travelList(), companion: guardianCfg(), companionName: guardianName(), canGoAlone: !!(window.LIFE && LIFE.permits(c).alone),
    collab: { get on() { return PLAY_WITH_ADULT; }, set: v => { PLAY_WITH_ADULT = v; } },
    onSpot: (envId, key) => { const e = WORLD.ENVS.find(x => x.id === envId) || WORLD.DESTS.find(x => x.id === envId) || (window.SIM && SIM.INSIDES.find(x => x.id === envId)); if (!e) return; const first = !rec().discoveries.includes(envId + ':' + key); sfx(first ? 'discover' : 'pop'); openSpot(e, key); WORLD_VIEW && WORLD_VIEW.markFound(envId + ':' + key); },
    onTravel: id => { sfx('portal'); if (id === 'world') return go('place-world'); if (id === 'station') { go('map'); let n = 0; const t = setInterval(() => { const v = window.WF3D_WORLD && WF3D_WORLD.lastView; if (v && v.el.isConnected && v.teleportTo && !v.scene.userData.inside) { clearInterval(t); v.teleportTo('station'); } else if (++n > 40) clearInterval(t); }, 250); return; } go('place-' + id); },
    onTalk: (ck, envId) => talkTo(ck, envId),
    onEvent: (name, emo) => { sfx('pop'); SIM.eventGame(name, emo); },
    hemisphere: ['AU', 'NZ', 'ZA'].includes((H.context || {}).country) ? 'S' : 'N', country: (H.context || {}).country, townName: (H.context || {}).town,
    visitors: (H.relatives || []).filter(r => r.day === 'any' || r.day === (window.LIFE ? LIFE.now(child()) : new Date()).getDay()),
    onVisitor: id => SIM.visitor(id),
    relatives: H.relatives || [],
    onSim: n => window.SIM && SIM.open(n),
    onRoutine: () => SIM.open('routine'),
    onMeal: () => { sfx('pop'); SIM.open('kitchen'); },
    onCar: go2 => SIM.carTrip(null, go2),
    onBus: (stop) => { sfx('pop'); SIM.open('bus-' + stop); },
    onJourney: kind => { if (kind === 'bike') { SIM.journal('Rode the bike route', 'Helmet on, followed all five flags along the path to the village.', 'Bike route', ['HLT-OBJ-004', 'GEO-OBJ-001'], null, '🚲'); toast('Bike route done! It is in your journal.'); } },
    onArea: id => { CUR_AREA = id; ambientFor(id); if (id && !rec().discoveries.includes(id + ':__visit')) { rec().discoveries.push(id + ':__visit'); saveRec(); } }
  }, opts, (!opts || (!opts.dest && !opts.inside)) ? { build: buildOpts() } : {}, (typeof RETURN_TO !== 'undefined' && RETURN_TO && RETURN_TO.pos && RETURN_TO.route === ROUTE) ? (() => { const sp = { spawn: RETURN_TO.pos }; RETURN_TO.pos = null; return sp; })() : {}));
  if (PENDING_JOURNEY && opts && opts.area === 'home') { const j = PENDING_JOURNEY, v = WORLD_VIEW; PENDING_JOURNEY = null; setTimeout(() => runJourney(v, j), 500); }
  return WORLD_VIEW;
}
let PLAY_WITH_ADULT = false, CUR_AREA = null;
/* home and garden building: saved per child; a journal entry when a building session adds things */
function buildOpts() { let added = []; return { items: rec().build || [], save: items => { rec().build = items; saveRec(); }, decor: rec().decor || null, saveDecor: d => { rec().decor = d; saveRec(); }, deliverTo: type => { try { const st = SIM._.S(); const q = st.deliver && st.deliver[type]; if (!q || !q.length) return null; const r = q.shift(); SIM._.save(); return r; } catch (e) { return null; } }, owned: window.SIM && SIM.furniture ? () => SIM.furniture() : null,
  onChange: (what, name) => { if (what === 'add') added.push(name); if (what === 'stop' && added.length) { SIM.journal('Built and decorated my home', 'Added ' + added.join(', ') + '.', 'Home builder', ['ART-OBJ-004', 'MAT-GEO-001'], null, '🛠'); toast('Saved. Your home changes are in your journal.'); added = []; } } }; }
function ambientFor(id) { const c = SESSION.role === 'child' && child(); if (!c || !window.WF_SOUND) return; WF_SOUND.configure({ sound: c.a11y.sound, ambient: c.a11y.ambient !== false && !c.a11y.lowStim }); WF_SOUND.ambient(c.a11y.sound && c.a11y.ambient !== false && !c.a11y.lowStim ? (id || 'outdoors') : null); }
function talkTo(ck, envId) {
  const ch = WORLD.CHARACTERS[ck], e = WORLD.ENVS.find(x => x.id === envId); const acts = ACTS.filter(a => a.world === (e && e.name)).slice(0, 3);
  openModal(`<div class="char-head"><div class="char3d" id="char3d"></div><div><div class="eyebrow">${esc((e ? e.name : '').toUpperCase())}</div><h2>${esc(ch.name)}</h2><p class="muted">${esc(ch.kind)}</p></div></div><p class="fact">${esc(e ? e.intro.replace(/^[^:]+:\s*/, '') : ch.story)}</p>
    ${acts.length ? `<h3>Things to try here</h3><div class="row-btns">${acts.map(a => `<button class="btn secondary" data-go="play-${a.id}">${a.emoji} ${esc(actTitle(a))}</button>`).join('')}</div>` : ''}<div class="row-btns"><button class="btn secondary small" id="chSay">🔊 ${t('readAloud')}</button><button class="btn secondary small" id="chMore">About ${esc(ch.name)}</button></div>`, m => {
    if (WF3D.ok) WF3D.viewer(m.querySelector('#char3d'), () => WF3D.charMesh(ck), { dist: 3.2, reduceMotion: child().a11y.reduceMotion }); else m.querySelector('#char3d').innerHTML = WORLD.charSvg(ck, 96);
    const line = e ? e.intro.replace(/^[^:]+:\s*/, '').replace(/[“”]/g, '') : ch.story; speak(line);
    m.querySelector('#chSay').onclick = () => speak(line); m.querySelector('#chMore').onclick = () => showCharacter(ck);
  });
}
function renderMap() {
  const r = rec(); const visited = new Set(r.discoveries.map(d => d.split(':')[0]));
  const three = window.WF3D && WF3D.ok;
  const name = (child() && child().name) || 'Explorer';
  const destinations = WORLD.DESTS.filter(d => !d.city);
  const icon = { body: '🫀', ocean: '🐋', egypt: '🏺', space: '🚀' };
  main().classList.add('wonderfield-world-page');
  main().innerHTML = `
    <section class="wf-world-welcome">
      <div><div class="eyebrow">YOUR WONDERFIELD</div><h1>Ready to explore, ${esc(name)}?</h1><p>Walk your streets, meet your neighbours and follow whatever makes you curious.</p></div>
      <div class="wf-world-actions"><button class="btn secondary" id="whereBtn">🌍 See where you are</button><button class="btn" id="tripBtn">🧭 Plan a journey</button></div>
    </section>
    <section class="wf-world-stage" aria-label="Your interactive 3D world">
      ${three ? '<div class="scene3d" id="w3d"></div>' : `<div class="worldmap">${WORLD.ENVS.map((e,i)=>`<a class="map-node n${i}" href="#place-${e.id}" style="--tint:${e.tint}"><span class="map-dot">${['🏡','🌳','🚲','🏘️','🏙️','🌍','✦'][i]}</span><strong>${esc(e.name)}</strong></a>`).join('')}</div>`}
      <div class="wf-world-caption"><span class="wf-live-dot"></span><span>${three ? 'Your world is open. Tap the ground to walk, or use the joystick.' : 'Choose a place to begin exploring.'}</span></div>
    </section>
    <section class="wf-discovery-rail">
      <div class="wf-rail-heading"><div><div class="eyebrow">BEYOND YOUR FRONT DOOR</div><h2>Where will curiosity take you?</h2></div><span class="wf-progress">${visited.size} places discovered</span></div>
      <div class="wf-place-rail">${WORLD.ENVS.map((e,i)=>`<a class="wf-place-card" href="#place-${e.id}"><span>${['🏡','🌿','🚲','🏘️','🏙️','🌍','🎨'][i]}</span><strong>${esc(e.name)}</strong><small>${visited.has(e.id)?'Visited · Explore again':'Ready to explore'}</small></a>`).join('')}</div>
    </section>
    <section class="wf-discovery-rail">
      <div class="wf-rail-heading"><div><div class="eyebrow">NEW WORLDS TO DISCOVER</div><h2>Step somewhere extraordinary.</h2></div></div>
      <div class="wf-destination-rail">${destinations.map(d=>`<a class="wf-destination" href="#place-${d.id}" style="--dest-tint:${d.tint}"><span>${icon[d.id]||'✦'}</span><div><strong>${esc(d.name)}</strong><small>${esc(d.intro.split(':')[1]||'Explore a new world of ideas.')}</small></div><b>→</b></a>`).join('')}</div>
    </section>
    <section class="wf-town-life">
      <div class="wf-rail-heading"><div><div class="eyebrow">THE HIGH STREET & BEYOND</div><h2>A town full of things to do.</h2><p>Every door leads somewhere. Visit a place, meet the people who work there, and try the real-life skills inside.</p></div></div>
      <div class="wf-town-grid">${(window.SIM ? SIM.INSIDES.filter(p=>['town','neighbourhood'].includes(p.parent)) : []).map(p=>`<a class="wf-town-card" href="#place-${p.id}" style="--place-tint:${p.tint||'#edf0e8'}"><span class="wf-town-icon">${({'bakery':'🥐','coffee':'☕','apparel':'👕','salon':'💇','bank':'🏦','post':'📮','interiors':'🛋','dentist':'🦷','museum':'🏛️','townhall':'🏛️','library':'📚','clinic':'🏥','fire':'🚒','shop':'🛒','school':'🏫','pizza':'🍕','noodle':'🍜','burger':'🍔','caribbean':'🍗','airport':'✈️','parliament':'🏛️'}[p.id]||'✦')}</span><span><strong>${esc(p.name)}</strong><small>${Object.keys(p.spots||{}).length} things to explore · ${esc((p.intro||'').split(':')[0])}</small></span><b>→</b></a>`).join('')}</div>
    </section>
    <details class="wf-people-drawer"><summary>Meet the people of Wonderfield <span>＋</span></summary><div class="chars">${Object.entries(WORLD.CHARACTERS).map(([k,ch])=>`<button class="char-card" data-char="${k}">${WORLD.charSvg(k,72)}<strong>${esc(ch.name)}</strong><small>${esc(ch.kind)}</small></button>`).join('')}</div></details>`;
  document.getElementById('whereBtn').onclick = () => SIM.where();
  document.getElementById('tripBtn').onclick = planJourney;
  main().querySelectorAll('[data-char]').forEach(b=>b.onclick=()=>showCharacter(b.dataset.char));
  if (three) world3d(document.getElementById('w3d'), { area: 'home' }); else ambientFor('home');
}
function showCharacter(k) { const ch = WORLD.CHARACTERS[k]; openModal(`<div class="char-head"><div class="char3d" id="char3d">${WF3D.ok ? '' : WORLD.charSvg(k, 96)}</div><div><h2>${esc(ch.name)}</h2><p class="muted">${esc(ch.kind)}</p></div></div><dl class="facts"><dt>Personality</dt><dd>${esc(ch.personality)}</dd><dt>Loves</dt><dd>${esc(ch.interests)}</dd><dt>Good at</dt><dd>${esc(ch.strengths)}</dd><dt>Story</dt><dd>${esc(ch.story)}</dd><dt>Friends</dt><dd>${esc(ch.friends)}</dd></dl>`, m => { if (WF3D.ok) WF3D.viewer(m.querySelector('#char3d'), () => WF3D.charMesh(k), { dist: 3.2 }); }); }

function renderPlace(id) {
  const ins = window.SIM && SIM.INSIDES.find(x => x.id === id);
  const e = WORLD.ENVS.find(x => x.id === id) || WORLD.DESTS.find(x => x.id === id) || ins; if (!e) return go('map');
  const isDest = WORLD.DESTS.includes(e); const r = rec(); const found = new Set(r.discoveries.filter(d => d.startsWith(id + ':')).map(d => d.split(':')[1]));
  const total = Object.keys(e.spots).length; const three = window.WF3D && WF3D.ok;
  main().innerHTML = `<div class="place-head">${e.city ? `<button class="btn secondary small" id="cityHome">🏠 Travel home</button>` : `<a class="btn secondary small" href="#${ins ? 'place-' + ins.parent : 'map'}">← ${ins ? 'Back outside' : t('navWorld')}</a>`}<div><div class="eyebrow">${isDest ? 'DESTINATION' : ins ? 'INSIDE' : 'PLACE'}</div><h1>${esc(e.name)}</h1></div><span class="chip">${found.size} of ${total} discoveries</span></div>
    ${three ? '<div class="scene3d" id="w3d"></div>' : `<div class="scene-wrap ${e.teen ? 'dark' : ''}"><svg class="scene-svg" viewBox="0 0 1000 560" role="group" aria-label="${esc(e.name)}">${e.svg()}</svg></div>`}
    <div class="guide-line">${WORLD.charSvg(e.char, 48)}<p>${esc(e.intro)}</p><button class="btn secondary small" id="sayIntro">🔊</button></div>
    <div class="section-head"><div><h2>Things to discover here</h2><p>${three ? 'Walk up to anything with a gold sparkle, or choose from this list.' : 'Tap anything that sparkles in the picture, or choose from this list.'}</p></div></div>
    <div class="spot-list">${Object.entries(e.spots).map(([k, s]) => `<button class="spot ${found.has(k) ? 'found' : ''}" data-spot="${k}">${found.has(k) ? '✓' : '✧'} ${esc(s[0])}</button>`).join('')}</div>`;
  document.getElementById('sayIntro').onclick = () => speak(e.intro);
  if (e.city) document.getElementById('cityHome').onclick = () => TRAVEL.goHome(e.id);
  if (three) world3d(document.getElementById('w3d'), ins ? { inside: id } : isDest ? { dest: id, charKey: e.char } : { area: id });
  else { ambientFor(id); main().querySelectorAll('.scene-svg .hot').forEach(g => { g.querySelectorAll('.spark').forEach(s => found.has(g.dataset.hot) && s.classList.add('seen')); g.onclick = () => openSpot(e, g.dataset.hot); g.onkeydown = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); openSpot(e, g.dataset.hot); } }; }); }
  main().querySelectorAll('[data-spot]').forEach(b => b.onclick = () => { openSpot(e, b.dataset.spot); WORLD_VIEW && WORLD_VIEW.markFound(id + ':' + b.dataset.spot); });
  if (!r.discoveries.some(d => d.startsWith(id + ':'))) setTimeout(() => speak(e.intro), 300);
  if (isDest && three) ambientFor(id);
}
function openSpot(e, k) {
  const s = e.spots[k]; const [label, fact, objs, exp] = s; const r = rec(), c = child();
  const key = e.id + ':' + k; const first = !r.discoveries.includes(key);
  if (first) { r.discoveries.push(key); if (objs) addEvents(c.id, objs.filter(o => objById[o]).map(o => ({ t: new Date().toISOString(), o, x: 'world:' + e.id, k: 'd', ctx: ctxNow(c.id), s: key }))); else saveRec(); checkUnlocks(); }
  if (exp && exp.startsWith('sim:')) { checkUnlocks(); return SIM.open(exp.slice(4)); }
  if (exp && exp.startsWith('inside:')) { sfx('portal'); return go('place-' + exp.slice(7)); }
  if (exp && exp.startsWith('travel:') && window.TRAVEL) return TRAVEL.exp(e, k);
  const a = exp && !exp.startsWith('dest:') && exp !== 'room' && exp !== 'workspace' ? actById[exp] : null;
  const dest = exp && exp.startsWith('dest:') ? WORLD.DESTS.find(d => d.id === exp.slice(5)) : null;
  openModal(`<div class="eyebrow">${esc(e.name.toUpperCase())}${first ? ' · NEW DISCOVERY' : ''}</div><h2>${esc(label)}</h2><p class="fact">${esc(fact)}</p>
    ${objs ? `<p class="smallprint">Linked learning: ${objs.filter(o => objById[o]).map(o => `<button class="chip objlink" data-obj="${o}">${o}</button>`).join(' ')}</p>` : ''}
    <div class="row-btns"><button class="btn secondary" id="spSay">🔊 ${t('readAloud')}</button>${a ? `<button class="btn" data-go="play-${a.id}">${a.emoji} ${esc(actTitle(a))}</button>` : ''}${dest ? `<a class="btn" href="#place-${dest.id}">Travel to ${esc(dest.name)} →</a>` : ''}${exp === 'room' ? '<a class="btn" href="#room">Go to my room</a>' : ''}${exp === 'workspace' ? '<a class="btn" href="#workspace">Open the project wall</a>' : ''}</div>`, m => {
    m.querySelector('#spSay').onclick = () => speak(label + '. ' + fact);
    const sq = SPOTQ[e.id + ':' + k]; if (sq) { const [qq, oo] = sq[bandOf(c) === 'early' ? 0 : 1]; const box = document.createElement('div'); box.className = 'spot-q';
      box.innerHTML = `<p><strong>🤔 Think about it: ${esc(qq)}</strong></p><div class="choices">${oo.map((o, j) => [o, j]).sort(() => Math.random() - 0.5).map(([o, j]) => `<button class="choice" data-sq="${j}">${esc(o)}</button>`).join('')}</div><p class="smallprint" data-sqm></p>`;
      m.querySelector('.fact').after(box); box.querySelectorAll('[data-sq]').forEach(b => b.onclick = () => { const good = b.dataset.sq === '0'; b.classList.add(good ? 'right' : 'wrong'); sfx(good ? 'right' : 'tryAgain'); const msg = good ? 'Yes! ' + fact : 'Not quite. Read the fact again and have another go.'; box.querySelector('[data-sqm]').textContent = msg; speak(msg); if (good) { box.querySelectorAll('[data-sq]').forEach(x => x.disabled = true); addEvents(c.id, (objs || []).filter(o => objById[o]).map(o => ({ t: new Date().toISOString(), o, x: 'world:' + e.id, k: 'r', ok: 1, n: 1, ctx: ctxNow(c.id), s: key + ':q' }))); } else b.disabled = true; });
      m.querySelector('#spSay').onclick = () => speak(label + '. ' + fact + ' Think about it: ' + qq + ' ' + oo.join('. Or, ') + '.'); }
    m.querySelectorAll('[data-obj]').forEach(b => b.onclick = () => showObjective(b.dataset.obj, c.id));
    m.querySelectorAll('a.btn').forEach(x => x.addEventListener('click', closeModal));
  });
  if (c.a11y.autoRead) speak(label + '. ' + fact);
  const sp = main().querySelector(`[data-spot="${k}"]`); if (sp) { sp.classList.add('found'); sp.textContent = '✓ ' + label; }
  const g = main().querySelector(`.hot[data-hot="${k}"] .spark`); if (g) g.classList.add('seen');
}

/* ---------- personal space ---------- */
const ROOM_ITEMS = [
  ['plant', '🪴 Plant', 'Found something in the garden', r => r.discoveries.some(d => d.startsWith('garden:'))],
  ['books', '📚 Bookshelf', 'Finished a story', r => r.sessions.some(s => s.exp === 'story-kite')],
  ['easel', '🎨 Easel', 'Made a creation', r => r.journal.some(j => j.img)],
  ['drum', '🥁 Drum', 'Made a rhythm', r => r.sessions.some(s => s.exp === 'rhythm-maker')],
  ['telescope', '🔭 Telescope', 'Made 5 discoveries', r => r.discoveries.length >= 5],
  ['globe', '🌍 Globe', 'Visited the Wider World', r => r.discoveries.some(d => d.startsWith('world:'))],
  ['robot', '🤖 Robot', 'Programmed the robot', r => r.sessions.some(s => s.exp === 'robot-code')],
  ['fishtank', '🐠 Fish tank', 'Visited the ocean floor', r => r.discoveries.some(d => d.startsWith('ocean:'))],
  ['art', '🖼️ Your art on the wall', 'Saved a drawing', r => r.journal.some(j => j.img)],
  ['pet', '🐾 A companion', 'Finished 3 experiences', r => r.sessions.length >= 3]
];
function checkUnlocks() { const c = child(), r = rec(); const newly = ROOM_ITEMS.filter(([k, , , f]) => f(r) && !(k in c.room.show)); if (newly.length) { newly.forEach(([k]) => c.room.show[k] = true); saveH(); toast('Something new for your room: ' + newly.map(n => n[1]).join(', ')); } }
function roomSvg(c, r) {
  const s = c.room.show, art = r.journal.slice().reverse().find(j => j.img);
  return `<svg class="room-svg" viewBox="0 0 800 420" role="img" aria-label="${esc(c.name)}'s room"><rect width="800" height="300" fill="${c.room.wall}"/><rect y="300" width="800" height="120" fill="#d8c4a8"/><rect x="540" y="50" width="140" height="120" rx="6" fill="#cfe3f0" stroke="#fff" stroke-width="8"/><path d="M610 50 V170 M540 110 H680" stroke="#fff" stroke-width="5"/>
    <ellipse cx="400" cy="370" rx="190" ry="30" fill="${c.room.rug || '#9a6fb0'}" opacity=".55"/><rect x="60" y="230" width="230" height="90" rx="14" fill="${WORLD.TOPS[c.avatar.top] || '#4c8fb5'}"/><rect x="60" y="210" width="70" height="44" rx="12" fill="#fff"/><rect x="52" y="180" width="14" height="140" rx="5" fill="#7a5a3c"/>
    ${s.art && art ? `<image href="${art.img.startsWith('media:') ? '' : art.img}" data-media="${esc(art.img)}" x="320" y="60" width="150" height="98" preserveAspectRatio="xMidYMid slice"/><rect x="316" y="56" width="158" height="106" fill="none" stroke="#7a5a3c" stroke-width="8"/>` : s.art ? '' : ''}
    ${s.plant ? `<g transform="translate(720 300)"><path d="M-18 0 h36 l-6 40 h-24z" fill="#b5653c"/><path d="M0 0 q-30 -40 -6 -70 M0 0 q26 -46 8 -80 M0 0 q-4 -30 0 -60" stroke="#4d7a42" stroke-width="8" fill="none"/></g>` : ''}
    ${s.books ? `<g transform="translate(330 200)"><rect width="130" height="110" fill="#a77b52"/>${[0, 1].map(rw => [0, 1, 2, 3, 4, 5].map(i => `<rect x="${8 + i * 20}" y="${10 + rw * 50}" width="15" height="40" fill="${['#d9644a', '#4c8fb5', '#e3b23c', '#6aa36f', '#9a6fb0', '#e0849a'][(i + rw) % 6]}"/>`).join('')).join('')}</g>` : ''}
    ${s.easel ? `<g transform="translate(500 200)"><path d="M10 130 L40 0 L70 130 M40 0 V130" stroke="#7a5a3c" stroke-width="6"/><rect x="0" y="12" width="80" height="62" fill="#fff" stroke="#d9cbb8" stroke-width="3"/><circle cx="26" cy="40" r="11" fill="#e0849a"/></g>` : ''}
    ${s.drum ? `<g transform="translate(610 330)"><ellipse rx="34" ry="11" fill="#f2efe6" stroke="#b84a3a" stroke-width="3"/><path d="M-34 0 v30 a34 11 0 0 0 68 0 v-30" fill="#d9644a"/></g>` : ''}
    ${s.telescope ? `<g transform="translate(700 220)"><path d="M-30 -40 L30 -70" stroke="#20313a" stroke-width="16" stroke-linecap="round"/><path d="M0 -55 L-20 0 M0 -55 L20 0 M0 -55 V0" stroke="#7a5a3c" stroke-width="4"/></g>` : ''}
    ${s.globe ? `<g transform="translate(250 200)"><circle r="24" fill="#7fb7d6"/><path d="M-14 -8 q10 -6 16 2 q-4 10 -14 6z M4 6 q10 -2 12 8 q-8 6 -12 -2z" fill="#8fbf74"/><path d="M0 24 V36 M-14 38 H14" stroke="#7a5a3c" stroke-width="4"/></g>` : ''}
    ${s.robot ? `<g transform="translate(470 360)"><rect x="-22" y="-40" width="44" height="34" rx="6" fill="#e3b23c"/><circle cx="-8" cy="-24" r="4" fill="#20313a"/><circle cx="8" cy="-24" r="4" fill="#20313a"/><rect x="-16" y="-6" width="32" height="20" rx="4" fill="#c9962a"/></g>` : ''}
    ${s.fishtank ? `<g transform="translate(120 120)"><rect width="110" height="70" rx="6" fill="#9fd1e8" opacity=".8" stroke="#5b6b72" stroke-width="3"/><text x="24" y="44" font-size="24">🐠</text><text x="62" y="58" font-size="18">🐟</text></g>` : ''}
    ${s.pet && c.room.pet ? `<text x="330" y="395" font-size="44">${esc(c.room.pet)}</text>` : ''}</svg>`;
}
function renderRoom() {
  const c = child(), r = rec(); checkUnlocks();
  main().innerHTML = `${header('MY SPACE', `${esc(c.name)}’s room`, 'Your room fills up with things from your adventures. Nothing here is a prize to chase: explore in your own way.')}
  ${WF3D.ok ? '<div class="scene3d room3d" id="room3d"></div><p class="smallprint">Drag to look around your room.</p>' : `<div class="room-wrap">${roomSvg(c, r)}</div>`}
  <div class="two"><div class="card"><h3>Things in your room</h3>${ROOM_ITEMS.map(([k, label, how, f]) => { const got = f(r); return `<div class="toggle-row"><div><strong>${label}</strong><div class="smallprint">${got ? 'Yours' : 'Appears when you have: ' + how.toLowerCase()}</div></div>${got ? `<input class="switch" type="checkbox" data-item="${k}" ${c.room.show[k] ? 'checked' : ''} aria-label="Show ${label}">` : '<span class="tag">Not yet</span>'}</div>`; }).join('')}
  <div class="field"><label for="wall">Wall colour</label><select id="wall">${[['#f3e9de', 'Warm cream'], ['#e1ecf4', 'Sky blue'], ['#e6f0df', 'Leaf green'], ['#f4e1e6', 'Rose'], ['#ece6f4', 'Lavender'], ['#2f4651', 'Midnight']].map(([v, n]) => `<option value="${v}" ${v === c.room.wall ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
  ${ROOM_ITEMS[9][3](r) ? `<div class="field"><label for="pet">Your companion</label><select id="pet">${['', '🐱', '🐶', '🐰', '🦉', '🐢', '🤖'].map(p => `<option ${p === c.room.pet ? 'selected' : ''} value="${p}">${p || 'Choose…'}</option>`).join('')}</select></div>` : ''}</div>
  <div class="card soft"><h3>Your avatar</h3><div class="avatar-preview">${childAvatar(c, 120)}</div><p>Change how you look any time. Your journal, skills and progress always stay the same.</p><button class="btn" id="editAv">Change my avatar</button></div></div>`;
  main().querySelectorAll('[data-item]').forEach(i => i.onchange = () => { c.room.show[i.dataset.item] = i.checked; saveH(); renderRoom(); });
  document.getElementById('wall').onchange = e => { c.room.wall = e.target.value; saveH(); renderRoom(); };
  const pet = document.getElementById('pet'); if (pet) pet.onchange = e => { c.room.pet = e.target.value; c.room.show.pet = true; saveH(); renderRoom(); };
  document.getElementById('editAv').onclick = () => avatarEditor(c, renderRoom);
  hydrateMedia(main());
  if (WF3D.ok) { (async () => { const art = r.journal.slice().reverse().find(j => j.img); let artUrl = null; if (art) { if (art.img.startsWith('media:')) { if (!MEDIA[art.img]) { const d = await STORE.get('media-' + art.img.slice(6)); MEDIA[art.img] = d ? d.data : ''; } artUrl = MEDIA[art.img]; } else artUrl = art.img; } const el = document.getElementById('room3d'); if (el) WF3D_WORLD.room(el, { wall: c.room.wall, show: c.room.show, pet: c.room.pet, player: c.avatar, artUrl, duvet: WORLD.TOPS[c.avatar.top], reduceMotion: c.a11y.reduceMotion }); })(); }
  ambientFor('home');
}
function avatarEditor(c, after, o = {}) {
  const a = { skin:2, hair:'short', hairColour:0, eyes:0, top:0, acc:'none', mobility:'none', bg:'#f3e3d6', ...(c.avatar||{}) };
  Object.assign(a,{face:'soft',brows:'natural',nose:'soft',mouth:'smile',bodyShape:'classic',bottom:o.adult?0:10,shoes:o.adult?0:4,outfit:'everyday',freckles:false,jewellery:'none',headwear:'none',eyeShape:'round',lashes:false,height:1,topStyle:o.adult?'t-shirt':'explorer',bottomStyle:o.adult?'trousers':'cargo',shoeStyle:o.adult?'trainers':'chunky',backpack:!o.adult,gear:o.adult?'none':'compass',packColour:'#8a5a32',facialHair:'none',v8:true},c.avatar||{});
  a.savedOutfits=Array.isArray(a.savedOutfits)?a.savedOutfits:[]; let v3=null;
  const escA=x=>String(x).replace(/[&<>"']/g,q=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[q]));
  const pal=(k,arr,l)=>`<div class="av-field"><label>${l}</label><div class="av-swatches">${arr.map((v,i)=>`<button type="button" class="av-swatch ${a[k]===i?'selected':''}" data-k="${k}" data-v="${i}" style="--sw:${v}" aria-label="${l} ${i+1}" title="${l} ${i+1}"></button>`).join('')}</div></div>`;
  const sel=(k,arr,l)=>`<div class="av-field"><label for="av-${k}">${l}</label><select id="av-${k}" data-sel="${k}">${arr.map(v=>`<option value="${escA(v)}" ${a[k]===v?'selected':''}>${escA(({school:'Smart shoes',sunhat:'Sun hat',bucket:'Bucket hat',football:'Football kit',puffer:'Puffer coat',tracksuit:'Tracksuit top','flower-clip':'Flower clip',chunky:'Chunky trainers',cargo:'Cargo trousers',explorer:'Explorer jacket',sweater:'Jumper'})[v]||(v[0].toUpperCase()+v.slice(1)))}</option>`).join('')}</select></div>`;
  let own=null; if(!o.adult&&window.SIM&&SIM.owned&&SESSION.role==='child'){try{own=SIM.owned().clothes;}catch(e){own=null;}}
  const mine=(k,arr)=>own?arr.filter(v=>v==='none'||own.includes(v)||a[k]===v):arr;
  const colours=['#263b4b','#4c8fb5','#d9644a','#e3b23c','#6aa36f','#9a6fb0','#e0849a','#f2efe6','#26313c','#8b5b3d','#a08c62','#6b6a45','#6d4c9e'];
  const outfits=['everyday','adventure','sport','formal','cosy','creative'];
  openModal(`<h2>${o.title||'Create your avatar'}</h2><p class="av-intro">Build a character that feels like you. Change any detail whenever you want. Your learning progress is never affected.</p><div class="avatar-art-panel"><img src="assets/characters/explorer-characters.jpg" alt="Four young explorers from the Wonderfield story, in outdoor jackets with backpacks, goggles and binoculars" loading="lazy"><p>Need ideas? These explorers from the Wonderfield story each have their own style. Mix and match to make yours.</p></div>
  <div class="av-editor-layout"><section class="av-preview-card"><div class="av-big">${WF3D.ok?'':WORLD.avatar(a,190,'ed')}</div><p class="smallprint">Rotate your character to see the details.</p><div class="av-outfit-actions"><div class="av-outfit-name"><input id="avOutfitName" maxlength="30" placeholder="Name this outfit" aria-label="Outfit name"><button type="button" class="btn secondary small" id="avSaveOutfit">Save outfit</button></div><select id="avLoadOutfit"><option value="">Load saved outfit…</option>${a.savedOutfits.map((x,i)=>`<option value="${i}">${escA(x.name||'Outfit '+(i+1))}</option>`).join('')}</select></div></section>
  <section class="av-controls"><details open><summary>Face and features</summary>${pal('skin',WORLD.SKIN,'Skin tone')}${sel('face',['soft','round','oval','wide','heart'],'Face shape')}${pal('eyes',WORLD.EYES,'Eye colour')}${sel('eyeShape',['round','almond'],'Eye shape')}<label class="av-check"><input type="checkbox" data-bool="lashes" ${a.lashes?'checked':''}> Eyelashes</label>${sel('brows',['natural','soft','bold'],'Eyebrows')}${sel('nose',['soft','button','wide'],'Nose')}${sel('mouth',['smile','gentle','grin'],'Expression')}${o.adult?sel('facialHair',['none','moustache','beard','stubble'],'Facial hair'):''}<label class="av-check"><input type="checkbox" data-bool="freckles" ${a.freckles?'checked':''}> Freckles</label>${sel('vitiligo',['none','face','hands','face and hands','all over'],'Vitiligo (lighter skin patches)')}</details>
  <details open><summary>Hair</summary>${sel('hair',WORLD.HAIRS,'Hair style')}${pal('hairColour',WORLD.HAIRC,'Hair colour')}${sel('headwear',mine('headwear',['none','headband','cap','beanie','flower-clip','sunhat','bucket']),'Hair accessories')}</details>
  <details open><summary>Body and clothing</summary><div class="av-field"><label for="av-bodyShape">Body shape <span class="smallprint">(every body is a good body)</span></label><select id="av-bodyShape" data-sel="bodyShape">${[['classic','Shape 1'],['slim','Shape 2'],['round','Shape 3'],['broad','Shape 4']].map(([v,l])=>`<option value="${v}" ${a.bodyShape===v?'selected':''}>${l}</option>`).join('')}</select></div><div class="av-field"><label for="av-height">Height</label><select id="av-height" data-sel="height">${[[0.92,'Shorter'],[0.96,'A bit shorter'],[1,'Middle'],[1.04,'A bit taller'],[1.08,'Taller']].map(([v,n])=>`<option value="${v}" ${(+a.height||1)===v?'selected':''}>${n}</option>`).join('')}</select></div>${sel('outfit',outfits,'Outfit style')}${own?'<p class="smallprint av-own">👕 These are the clothes in your wardrobe. Buy more at the clothes shop in town with your pretend money.</p>':''}${sel('topStyle',mine('topStyle',['explorer','t-shirt','shirt','polo','hoodie','sweater','cardigan','jacket','puffer','raincoat','tracksuit','football','kurta','dashiki','dress']),'Top / outfit cut')}${sel('bottomStyle',mine('bottomStyle',['cargo','trousers','jeans','joggers','dungarees','shorts','skirt','leggings']),'Bottom style')}${pal('top',WORLD.TOPS,'Top colour')}${pal('bottom',colours,'Bottom colour')}${sel('shoeStyle',mine('shoeStyle',['chunky','trainers','boots','wellies','sandals','school']),'Shoes')}${pal('shoes',colours,'Shoe colour')}${!own||own.includes('backpack')||a.backpack?`<label class="av-check"><input type="checkbox" data-bool="backpack" ${a.backpack?'checked':''}> Backpack</label>`:''}<div class="av-field"><label for="av-packColour">Backpack colour</label><select id="av-packColour" data-sel="packColour">${[['#8a5a32','Leather brown'],['#e3b23c','Sunshine yellow'],['#e07a3a','Orange'],['#4c8fb5','Sky blue'],['#6aa36f','Leaf green'],['#9a6fb0','Purple']].map(([v,n])=>`<option value="${v}" ${a.packColour===v?'selected':''}>${n}</option>`).join('')}</select></div>${sel('neck',mine('neck',['none','scarf']),'Scarf')}${sel('gear',['none','compass','goggles','binoculars','watch','lantern','bedroll'],'Explorer gear')}</details>
  <details open><summary>Accessories and accessibility</summary>${sel('acc',['none','glasses','hearing aid','cochlear implant'],'Face / assistive accessory')}${sel('jewellery',mine('jewellery',['none','necklace','earrings','bracelet']),'Jewellery')}${sel('mobility',['none','wheelchair','walking frame'],'Mobility aid')}</details>
  <details><summary>Preview background</summary><div class="av-field"><label for="av-bg">Background colour</label><select id="av-bg" data-sel="bg">${[['#f3e3d6','Peach'],['#e8efdf','Green'],['#dcebf1','Blue'],['#ece6f4','Lavender'],['#f5f0e3','Sand'],['#e8e8e8','Cloud']].map(([v,n])=>`<option value="${v}" ${a.bg===v?'selected':''}>${n}</option>`).join('')}</select></div></details></section></div><button class="btn" id="avSave">Save my avatar</button>`,m=>{
    if(WF3D.ok)v3=WF3D.viewer(m.querySelector('.av-big'),()=>WF3D.avatarMesh(a,{adult:o.adult}),{dist:o.adult?4.2:3.4});
    const refresh=()=>{if(v3)v3.set(()=>WF3D.avatarMesh(a,{adult:o.adult}));else m.querySelector('.av-big').innerHTML=WORLD.avatar(a,190,'ed');m.querySelectorAll('.av-swatch').forEach(x=>x.classList.toggle('selected',a[x.dataset.k]===+x.dataset.v));};
    m.querySelectorAll('.av-swatch').forEach(x=>x.onclick=()=>{a[x.dataset.k]=+x.dataset.v;refresh();});
    m.querySelectorAll('[data-sel]').forEach(x=>x.onchange=()=>{a[x.dataset.sel]=['skin','eyes','hairColour','top','bottom','shoes','height'].includes(x.dataset.sel)?+x.value:x.value;if(x.dataset.sel==='outfit'){const presets={everyday:[1,0,0],adventure:[4,0,1],sport:[3,8,2],formal:[7,8,3],cosy:[5,0,4],creative:[5,6,5]};const q=presets[a.outfit];a.top=q[0];a.bottom=q[1];a.shoes=q[2];}refresh();});
    m.querySelectorAll('[data-bool]').forEach(x=>x.onchange=()=>{a[x.dataset.bool]=x.checked;refresh();});
    m.querySelector('#avSaveOutfit').onclick=()=>{const ni=m.querySelector('#avOutfitName');const name=(ni.value.trim()||'Outfit '+(a.savedOutfits.length+1)).slice(0,30);ni.value='';{const look={...a};delete look.savedOutfits;a.savedOutfits.push({name,look});if(a.savedOutfits.length>12)a.savedOutfits.shift();const l=m.querySelector('#avLoadOutfit');l.insertAdjacentHTML('beforeend',`<option value="${a.savedOutfits.length-1}">${escA(name)}</option>`);toast('Outfit saved');}};
    m.querySelector('#avLoadOutfit').onchange=e=>{const v=a.savedOutfits[+e.target.value];if(v&&v.look){const keep=a.savedOutfits;Object.assign(a,v.look);a.savedOutfits=keep;m.querySelectorAll('[data-sel]').forEach(s=>{if(a[s.dataset.sel]!=null)s.value=String(a[s.dataset.sel]);});m.querySelectorAll('[data-bool]').forEach(x=>x.checked=!!a[x.dataset.bool]);refresh();}};
    m.querySelector('#avSave').onclick=()=>{c.avatar=a;saveH();closeModal();toast(o.adult?'Avatar saved':'Avatar saved. Your progress is exactly the same.');shell();after&&after();};
  },'wide');
}

/* ---------- discover ---------- */
let DISC = { type: 'All', domain: 'All', env: 'All', q: '' };
function renderDiscover() {
  const c = child(); const types = ['All', ...new Set(ACTS.map(a => a.meta.type))];
  const envs = ['All', ...WORLD.ENVS.map(e => e.name), ...WORLD.DESTS.map(d => d.name)];
  const list = ACTS.filter(a => (DISC.type === 'All' || a.meta.type === DISC.type) && (DISC.env === 'All' || a.world === DISC.env || (DISC.env === 'Town and City' && a.world === 'Town and City'))
    && (DISC.domain === 'All' || a.obj.some(o => objById[o] && (DOMAIN_MAP[objById[o].division] || []).includes(DISC.domain)))
    && (!DISC.q || (actTitle(a) + ' ' + actDesc(a) + ' ' + a.subject + ' ' + (ACT_TAGS[a.id] || []).join(' ')).toLowerCase().includes(DISC.q.toLowerCase())));
  const recIds = new Map(recommend(c.id, 21).map(x => [x.a.id, x.why])); const order = [...recIds.keys()]; list.sort((x, y) => order.indexOf(x.id) - order.indexOf(y.id));
  main().innerHTML = `${header(t('navDiscover').toUpperCase(), t('discoverTitle'), t('discoverSub'))}
  <div class="filters"><input type="search" id="dq" placeholder="Search experiences" value="${esc(DISC.q)}" aria-label="Search experiences">
  <select id="dtype" aria-label="Type">${types.map(x => `<option ${x === DISC.type ? 'selected' : ''}>${x}</option>`).join('')}</select>
  <select id="ddom" aria-label="Intelligence domain"><option value="All">All intelligence domains</option>${C.intelligence_domains.map(d => `<option value="${d.id}" ${d.id === DISC.domain ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}</select>
  <select id="denv" aria-label="Place">${envs.map(x => `<option ${x === DISC.env ? 'selected' : ''}>${x === 'All' ? 'All places' : x}</option>`).join('')}</select></div>
  ${window.WF_MISCON ? '<div class="notice" style="display:flex;gap:.8rem;align-items:center;justify-content:space-between;flex-wrap:wrap"><span>🧠 <strong>Check my thinking</strong> · a quick question about a tricky idea lots of people mix up.</span><button class="btn" id="checkThink">Try one</button></div>' : ''}
  <p class="muted">${list.length} experience${list.length === 1 ? '' : 's'}</p>
  <div class="grid">${list.map(a => expCard(a, recIds.get(a.id))).join('') || '<p class="muted">Nothing matches. Try clearing a filter.</p>'}</div>`;
  const upd = () => { DISC = { q: document.getElementById('dq').value, type: document.getElementById('dtype').value, domain: document.getElementById('ddom').value, env: document.getElementById('denv').value.replace('All places', 'All') }; const pos = document.getElementById('dq').selectionStart; renderDiscover(); const q = document.getElementById('dq'); if (document.activeElement !== q && DISC.q) { q.focus(); q.setSelectionRange(pos, pos); } };
  const ct = document.getElementById('checkThink'); if (ct) ct.onclick = () => checkThinking();
  document.getElementById('dq').oninput = upd; ['dtype', 'ddom', 'denv'].forEach(id => document.getElementById(id).onchange = upd);
}

/* ---------- play ---------- */
function playTheme(a) { const w = (a.world || '').toLowerCase(); return w.includes('garden') ? 'garden' : w.includes('village') ? 'village' : w.includes('town') ? 'town' : w.includes('neighbour') ? 'neighbourhood' : w.includes('egypt') ? 'egypt' : w.includes('ocean') ? 'ocean' : w.includes('body') ? 'body' : w.includes('adolescent') ? 'studio' : 'home'; }
let PLAY = null;
function renderPlay(id) {
  const a = actById[id]; if (!a) return go('discover');
  const c = child(); const siblings = H.children.filter(x => x.id !== c.id);
  const back = RETURN_TO ? `<a class="btn secondary small" href="#${RETURN_TO.route}">← Back to ${esc(RETURN_TO.name.trim())}</a>` : `<a class="btn secondary small" href="#discover">← ${t('navDiscover')}</a>`;
  main().innerHTML = `${back}
  <div class="play-head"><div class="symbol">${a.emoji}</div><div><div class="eyebrow">${esc(a.world.toUpperCase())} · ${esc(a.meta.type.toUpperCase())}</div><h1>${esc(actTitle(a))}</h1><p class="sub">${esc(actDesc(a))}</p></div></div>
  <div class="card prestart"><h3>Who’s playing?</h3><div class="players"><label class="pl on">${childAvatar(c, 36)}<span>${esc(c.name)}</span></label>
    ${c.controls.collaborativePlay ? siblings.map(s => `<label class="pl"><input type="checkbox" data-sib="${s.id}">${childAvatar(s, 36)}<span>${esc(s.name)}</span></label>`).join('') : ''}
    <label class="pl"><input type="checkbox" id="adultJoin"><span class="who-ico sm">♡</span><span>A grown-up is joining</span></label></div>
    <p class="smallprint">${siblings.length && c.controls.collaborativePlay ? 'Brothers and sisters take turns. Each person’s learning is recorded separately and never merged.' : siblings.length ? 'Playing together with brothers and sisters is turned off in parent controls.' : 'A grown-up can join any experience. Only the child’s learning is recorded.'}</p>
    <details class="meta-details"><summary>About this experience</summary><dl class="facts"><dt>Type</dt><dd>${esc(a.meta.type)}</dd><dt>Skills</dt><dd>${esc(a.meta.skills.join(', '))}</dd><dt>Suitability</dt><dd>${esc(a.meta.suit)}</dd><dt>Evidence</dt><dd>${esc(a.meta.evidence)}</dd><dt>Finishes when</dt><dd>${esc(a.meta.done)}</dd><dt>Accessibility</dt><dd>${esc(a.meta.a11y.join(' · '))}</dd><dt>Objectives</dt><dd>${a.obj.filter(o => objById[o]).map(o => `<button class="chip objlink" data-obj="${o}">${o}</button>`).join(' ')}</dd><dt>Status</dt><dd>${esc(a.meta.status)}</dd></dl></details>
    <button class="btn" id="go">${t('start')} →</button></div>`;
  main().querySelectorAll('[data-obj]').forEach(b => b.onclick = () => showObjective(b.dataset.obj, c.id));
  main().querySelectorAll('.pl input').forEach(i => i.onchange = () => i.closest('.pl').classList.toggle('on', i.checked));
  document.getElementById('go').onclick = () => {
    const players = [c, ...[...main().querySelectorAll('[data-sib]:checked')].map(i => child(i.dataset.sib))];
    startExperience(a, players, document.getElementById('adultJoin').checked);
  };
}
function startExperience(a, players, adult) {
  const c = child();
  const theme = playTheme(a); const coachImg = (window.WF3D && WF3D.ok && WF3D.charImg('nova', 72)) || '<span class="coach-emoji">🦉</span>';
  const stage = `<div class="turnbar" id="turnbar"></div><div class="play-layout"><div class="stage-wrap theme-${theme}">
    <div class="stage-banner"><div class="banner-scene" aria-hidden="true"><i class="b-sun"></i><i class="b-cloud"></i><i class="b-cloud c2"></i><i class="b-hill"></i><i class="b-hill two"></i></div>
      <div class="coach"><span class="coach-face">${coachImg}</span><div class="coach-bubble" aria-live="polite">Let’s go, ${esc(c.name)}! Take your time.</div></div>
      <div class="banner-right"><div class="streak" aria-live="polite" hidden>🔥 <b>0</b> in a row</div><div class="banner-emoji" aria-hidden="true">${a.emoji}</div></div></div>
    <section class="stage card" id="stage"></section></div>
    <aside class="helpbar" aria-label="Help"><strong>Help</strong><button data-help="explain">💡 Explain</button><button data-help="define">📖 Define</button><button data-help="show">🪜 Show me how</button><button data-help="hint">🧭 Hints</button><button data-help="read">🔊 Read aloud</button><div class="help-out" aria-live="polite"></div></aside></div>`;
  main().querySelector('.prestart').outerHTML = stage;
  const el = document.getElementById('stage');
  PLAY = { challenge: ((rec().challenge || {})[a.id]) || 0, a, players, adult, tallies: {}, help: { text: actDesc(a), hint: a.meta.evidence }, started: Date.now(), note: '', ctx: ctxNow(c.id), sid: uid(), streak: 0, lastEl: null };
  const bubble = document.querySelector('.coach-bubble'), streakEl = document.querySelector('.streak');
  const coachSay = (msg, mood) => { if (!bubble) return; bubble.textContent = msg; const co = bubble.closest('.coach'); co.classList.remove('happy', 'think'); void co.offsetWidth; if (mood) co.classList.add(mood); };
  const setStreak = () => { if (!streakEl) return; streakEl.hidden = PLAY.streak < 2; streakEl.querySelector('b').textContent = PLAY.streak; streakEl.classList.remove('pop'); void streakEl.offsetWidth; streakEl.classList.add('pop'); };
  el.addEventListener('click', e => { const ch = e.target.closest('button, .choice, [data-k], .tile, .cell'); if (ch) PLAY.lastEl = ch; if (ch && ch.classList.contains('choice')) setTimeout(() => { if (ch.classList.contains('wrong')) { PLAY.streak = 0; setStreak(); sfx('tryAgain'); coachSay(WF_FX.pick(WF_FX.WRONG), 'think'); } }, 0); }, true);
  const api = {
    t, speak: (txt, lang) => speak(txt, lang),
    reducedMotion: () => c.a11y.reduceMotion || matchMedia('(prefers-reduced-motion: reduce)').matches,
    learningLanguage: () => c.learningLanguages[0] || { lang: 'French', level: 'Beginner' },
    turn: i => { const p = players[i % players.length]; const tb = document.getElementById('turnbar'); if (tb) tb.innerHTML = players.length > 1 || adult ? `<span>${childAvatar(p, 28)} <strong>${esc(p.name)}’s turn</strong></span>${adult ? '<span class="muted">· with a grown-up</span>' : ''}` : ''; return players.length > 1 ? p : null; },
    score: (who, ok, sup) => { if (ok) { sfx('right'); PLAY.streak++; setStreak(); coachSay(PLAY.streak >= 3 ? `${PLAY.streak} in a row! You’re on fire.` : WF_FX.pick(WF_FX.RIGHT), 'happy'); setTimeout(() => WF_FX.burst(document.querySelector('#stage .choice.right') || PLAY.lastEl || el), 0); } else { PLAY.streak = 0; setStreak(); } const p = who || players[0]; const tl = PLAY.tallies[p.id] || (PLAY.tallies[p.id] = { ok: 0, n: 0, sup: 0 }); tl.n++; if (ok && !sup) tl.ok++; else if (ok && sup) { tl.ok++; tl.sup++; } else if (sup) tl.sup++; },
    setHelp: h => { PLAY.showStep = 0; PLAY.hintStep = 0; PLAY.help = Object.assign({ text: actDesc(a), hint: 'Take your time. Try one idea, then check.' }, h); const o = document.querySelector('.help-out'); if (o) o.textContent = ''; if (c.a11y.autoRead && h.text) speak(h.text); },
    note: n => { PLAY.note = n; },
    players: () => players, bandFor: p => bandOf(p), setLevelObjectives: f => { PLAY.objFor = f; },
    finish: res => { sfx('finish'); coachSay('You did it! Look what you learned.', 'happy'); finishExperience(a, res || {}, el); }
  };
  document.querySelectorAll('[data-help]').forEach(b => b.onclick = () => runHelp(b.dataset.help));
  try { a.start(el, api); } catch (e) { console.error(e); el.innerHTML = '<p>Sorry, this experience could not start. Please go back and try again.</p>'; }
}
const SPOTQ = {
  'space:rocket': [['What makes a rocket go up?', ['Hot gas pushing down very fast', 'Big wheels', 'Wings flapping']], ['A rocket pushes gas downwards. Which force pushes the rocket up?', ['Thrust', 'Friction', 'Magnetism']]],
  'space:planets': [['How many planets go around our Sun?', ['8', '3', '20']], ['Which planet has bright rings made of ice and rock?', ['Saturn', 'Mars', 'Mercury']]],
  'space:astronaut': [['Why do astronauts wear a space suit?', ['There is no air to breathe in space', 'To look smart', 'Because it is raining']], ['A space suit gives air and keeps the astronaut warm. Why can’t sound travel in space?', ['There is no air for sound to travel through', 'Space is too dark', 'Astronauts whisper']]],
  'space:moon': [['What made the holes (craters) on the Moon?', ['Space rocks crashing into it', 'Moon rabbits digging', 'Rain']], ['Why do Moon craters last for millions of years?', ['The Moon has no wind or rain to wear them away', 'Astronauts protect them', 'They are made of metal']]],
  'space:stars': [['What is a star?', ['A giant ball of hot gas, like our Sun', 'A tiny light bulb in the sky', 'A shiny rock']], ['Our Sun is a star. Why do other stars look so small?', ['They are very, very far away', 'They are smaller than a car', 'They are behind clouds']]],
  'ocean:anemone': [['Where do clownfish hide?', ['In a sea anemone', 'Inside a shell', 'On the beach']], ['Clownfish and anemones help each other. What is that kind of partnership called?', ['Symbiosis (living together and both helped)', 'Hibernation', 'Migration']]],
  'ocean:zones': [['Where in the ocean is it brightest?', ['Near the top, where sunlight reaches', 'At the very bottom', 'In the middle of the night']], ['Sunlight reaches about 200 m down. A submarine is at 1,500 m. Which zone is it in?', ['The midnight zone', 'The sunlight zone', 'The twilight zone']]],
  'ocean:angler': [['Why does the anglerfish have a light?', ['To attract food in the dark', 'To read books', 'To scare the Sun']], ['Living things that make their own light are…', ['Bioluminescent', 'Fluorescent bulbs', 'Solar powered']]],
  'ocean:coral': [['Is coral a plant, an animal or a rock?', ['An animal', 'A plant', 'A rock']], ['Why do coral reefs matter?', ['About a quarter of sea creatures live around them', 'They make the sea salty', 'They make waves']]],
  'ocean:whale': [['What is the biggest animal that has ever lived?', ['The blue whale', 'The elephant', 'The T. rex']], ['Whales are mammals. What does that mean they must do?', ['Come up to the surface to breathe air', 'Lay eggs on the beach', 'Breathe through gills']]],
  'ocean:kelp': [['What is kelp?', ['A giant seaweed that grows like a forest', 'A kind of fish', 'Sand']], ['Kelp makes its food using sunlight. What is that called?', ['Photosynthesis', 'Evaporation', 'Digestion']]],
  'ocean:bag': [['Why is a plastic bag bad for the sea?', ['Animals like turtles can think it is food', 'It makes the water warm', 'It helps fish swim']], ['What is the best way to stop plastic reaching the sea?', ['Use less, reuse and recycle, and never drop litter', 'Bury it on the beach', 'Throw it far out to sea']]],
  'ocean:vent': [['Deep in the ocean it is very dark. What lives near hot vents?', ['Special animals like tube worms', 'Nothing at all', 'Polar bears']], ['Deep-sea vent creatures get energy without sunlight. Where from?', ['Chemicals in the hot water', 'Moonlight', 'Eating plastic']]],
  'body:heart': [['What does your heart do?', ['Pumps blood around your body', 'Helps you think', 'Digests food']], ['Your heart beats faster when you run. Why?', ['Your muscles need more oxygen from the blood', 'It is scared', 'To keep you cool']]],
  'body:lungs': [['What do your lungs help you do?', ['Breathe', 'Hear', 'Walk']], ['Which gas do your lungs take in from the air?', ['Oxygen', 'Carbon dioxide', 'Helium']]],
  'body:brain': [['What does your brain do?', ['Thinks and controls your body', 'Pumps blood', 'Breaks down food']], ['How do messages travel from your brain to your hand?', ['Along nerves', 'Through your bones', 'In your blood']]],
  'body:stomach': [['What happens to food in your stomach?', ['It gets mashed up and broken down', 'It turns into blood straight away', 'It stays there forever']], ['After the stomach, where does most food get soaked into your blood?', ['The small intestine', 'The lungs', 'The heart']]],
  'body:bones': [['What do your bones do?', ['Hold you up and protect you', 'Help you taste', 'Make you sleepy']], ['Which bones protect your brain?', ['The skull', 'The ribs', 'The spine']]],
  'egypt:pyramid': [['What were the pyramids built for?', ['As tombs for kings called pharaohs', 'As shops', 'As playgrounds']], ['The Great Pyramid was built about 4,500 years ago. Roughly which year was that?', ['About 2500 BCE', 'About 1500 CE', 'About 500 CE']]],
  'egypt:nile': [['Why was the River Nile important?', ['Its floods left rich soil for growing food', 'It was full of chocolate', 'It made the desert hot']], ['Why did most Egyptians live close to the Nile?', ['It gave water, food and a way to travel', 'It was cooler in the mountains', 'The pharaoh said so']]],
  'egypt:scribe': [['What did a scribe do?', ['Wrote things down', 'Built boats', 'Fought battles']], ['Hieroglyphs were pictures that stood for…', ['Sounds and ideas', 'Only numbers', 'Only animals']]],
  'egypt:boat': [['What were Egyptian boats made from?', ['Reeds and wood', 'Plastic', 'Metal']], ['Why were boats so useful on the Nile?', ['They carried people and goods between towns', 'They were used to fish only', 'They were for fun']]],
  'egypt:artefact': [['Who studies old objects to learn about the past?', ['Archaeologists', 'Astronauts', 'Chefs']], ['What can a pot tell an archaeologist?', ['What people ate, made and traded', 'What the weather will be', 'Nothing at all']]]
};
function findCorrect() { const h = PLAY.help, st = document.getElementById('stage'); if (!h.showMe || !st) return null; const els = [...st.querySelectorAll('*')], before = els.map(e => e.className); const fbEl = st.querySelector('.act-feedback'), fbWas = fbEl ? fbEl.innerHTML : null; try { h.showMe(); } catch (e) { return null; } if (fbEl) fbEl.innerHTML = fbWas; let hit = null; els.forEach((e, i) => { if (typeof e.className === 'string' && e.className !== before[i]) { if (!hit && /choice|menu-item|tile|cell/.test(e.className)) hit = e; e.className = before[i]; } }); return hit; }
async function quickAsk(prompt) { try { const sample = window.claude && window.claude.use ? await Promise.race([window.claude.use('sample'), new Promise(r => setTimeout(() => r(null), 4000))]) : null; if (!sample) return null; const r = await Promise.race([sample(prompt + ' Reply in at most three short, kind sentences. Do not chat or ask questions back.', { modelTier: 'quick' }), new Promise(r => setTimeout(() => r(null), 9000))]); return r && r.text ? r.text.trim() : null; } catch (e) { return null; } }
async function runHelp(kind) {
  const out = document.querySelector('.help-out'); const h = PLAY.help, a = PLAY.a, c = child();
  const support = () => h.onSupport && h.onSupport();
  const stageEl = document.getElementById('stage');
  const live = () => [...stageEl.querySelectorAll('.choice, .menu-item')].filter(x => !x.disabled && !x.classList.contains('ruled-out') && x.offsetParent);
  const strategy = () => { const sub = (a.subject || '') + ' ' + actTitle(a);
    if (/business|enterprise|money|shop|profit/i.test(sub)) return ['Write down what you know: how many, the price, the costs.', 'Money in (revenue) = number sold × price.', 'Profit = revenue − costs. If costs are bigger, it is a loss.', 'Check: does the answer seem sensible for a small stall?'];
    if (/math/i.test(sub)) return ['Say the question in your own words.', 'Draw it, or use your fingers or objects.', 'For adding, start at the bigger number and count on. For taking away, count back.', 'Check: is your answer bigger or smaller than you expected? Does that make sense?'];
    if (/english|literacy|phonics|read|language|french|spanish/i.test(sub)) return ['Say each sound slowly, then blend them together.', 'Read the words around it. What would make sense?', 'Try each choice in the sentence and listen: which sounds right?', 'Look at the start and end of the word.'];
    if (/science|nature/i.test(sub)) return ['What do you already know about this?', 'Picture it happening. What would you see?', 'Think about what it needs or what it is made of.', 'Which choice could you test or check?'];
    return ['Read it again. What is it asking you to find?', 'Cross out any answer that cannot be right.', 'Say each choice out loud in a sentence. Which fits best?', 'Think of a time you saw this in real life.']; };
  if (kind === 'read') { const opts = live().map(x => x.textContent.trim()).filter(Boolean); const fb = (stageEl.querySelector('.act-feedback') || {}).textContent || '';
    const all = [h.text, opts.length ? 'Your choices are: ' + opts.join('. Or, ') + '.' : '', fb.trim()].filter(Boolean).join(' '); speak(all); out.textContent = all; return; }
  if (kind === 'hint') { support();
    out.innerHTML = `<span>Which kind of help?</span><div class="tagrow"><button class="chip" data-hk="clue">🧭 A clue</button><button class="chip" data-hk="steps">🪜 Steps to try</button><button class="chip" data-hk="other">🔁 Say it another way</button><button class="chip" data-hk="person">🧑 Ask someone</button></div><div class="hint-text"></div>`;
    const ht = out.querySelector('.hint-text'), st = strategy();
    out.querySelectorAll('[data-hk]').forEach(b => b.onclick = async () => { const k = b.dataset.hk; let txt;
      if (k === 'clue') txt = h.hint; else if (k === 'steps') txt = st.map((x, i) => (i + 1) + '. ' + x).join(' ');
      else if (k === 'person') txt = 'Tell a grown-up or a friend what you think the answer is and why. Saying it out loud often helps you spot the answer.';
      else { ht.textContent = 'Thinking…'; txt = await quickAsk(`Say this question again in a simpler way for a child, without giving the answer: ${h.text}`) || ('In other words: ' + h.text.replace(/\?$/, '') + '? ' + st[0]); }
      ht.textContent = txt; speak(txt); }); return; }
  if (kind === 'show') { support(); const step = PLAY.showStep = (PLAY.showStep || 0) + 1, st = strategy();
    if (step === 1) { const msg = `Let’s work it out together. ${st[0]} ${h.hint && h.hint !== st[0] ? 'Clue: ' + h.hint : ''} Tap “Show me how” again for the next step.`; out.textContent = msg; speak(msg); return; }
    if (step === 2) { const ok = findCorrect(); const opts = live(); const wrongs = opts.filter(x => x !== ok);
      if (ok && wrongs.length > 1) { const w = wrongs[Math.floor(Math.random() * wrongs.length)]; w.classList.add('ruled-out'); w.disabled = true; const msg = `I’ve crossed one out: “${w.textContent.trim()}” can’t be right. Can you say why? ${st[1] || ''}`; out.textContent = msg; speak(msg); return; }
      PLAY.showStep = step + 1; }
    if (PLAY.showStep === 3) { out.textContent = 'Thinking…'; const r = await quickAsk(`Show a child how to work this out in two or three short steps, WITHOUT saying the answer: ${h.text}`); const msg = (r || st.slice(1).join(' ')) + ' Now have a go. Tap “Show me how” once more only if you are still stuck.'; out.textContent = msg; speak(msg); return; }
    if (h.showMe) { h.showMe(); const msg = 'Here is the answer, highlighted. Tell someone why it is right, then try the next one on your own.'; out.textContent = msg; speak(msg); } else { out.textContent = h.hint; speak(h.hint); } return; }
  const ask = async (q) => {
    out.textContent = 'Thinking…'; support();
    const sample = window.claude && window.claude.use ? await Promise.race([window.claude.use('sample'), new Promise(r => setTimeout(() => r(null), 4000))]) : null;
    const age = c.birthYear ? new Date().getFullYear() - +c.birthYear : 7;
    const prompt = `You are the help panel inside a children's learning activity. You are not a friend or a person; do not chat, do not ask questions back, do not mention being an AI.\nActivity: ${actTitle(a)}. ${actDesc(a)}\nCurrent screen: ${h.text}\nThe learner is about ${age} years old. Reply in at most two short, kind sentences, in ${uiLang() === 'Français' ? 'French' : uiLang() === 'Español' ? 'Spanish' : 'English'}, at a reading level for that age. Never give the answer to the current question directly. Only talk about this activity; if the request is about anything else, say you can only help with this activity.\nRequest: ${q}`;
    if (sample) { try { const r = await sample(prompt, { modelTier: 'quick' }); out.textContent = r.text.trim(); speak(out.textContent); return; } catch (e) { /* fall through to local help */ } }
    out.textContent = kind === 'explain' ? `${actDesc(a)} ${h.hint}` : 'Try saying the word slowly, then look for it in the pictures or sentence around it.';
    speak(out.textContent);
  };
  if (kind === 'explain') return ask('Explain what I need to do here and the idea behind it.');
  if (kind === 'define') {
    const words = [...new Set((h.text || '').replace(/[^\p{L}\s'-]/gu, ' ').split(/\s+/).filter(w => w.length > 4))].slice(0, 6);
    out.innerHTML = `<span>Which word?</span><div class="tagrow">${words.map(w => `<button class="chip" data-w="${esc(w)}">${esc(w)}</button>`).join('')}</div>`;
    out.querySelectorAll('[data-w]').forEach(b => b.onclick = () => ask(`Define the word "${b.dataset.w}" simply.`));
  }
}
function finishExperience(a, res, stageEl) {
  const secs = Math.round((Date.now() - PLAY.started) / 1000); const now = new Date().toISOString();
  const objsFor = p => ((PLAY.objFor && PLAY.objFor(bandOf(p))) || a.obj).filter(o => objById[o]); const before = {}; const results = [];
  PLAY.players.forEach(p => {
    const objs = objsFor(p); const tl = PLAY.tallies[p.id]; objs.forEach(o => before[p.id + o] = progress(p.id, o).stage);
    const evs = objs.map(o => tl ? { t: now, o, x: a.id, k: 'r', ok: tl.ok, n: tl.n, sup: tl.sup, ctx: ctxNow(p.id), s: PLAY.sid } : { t: now, o, x: a.id, k: res.noScore && a.meta.type === 'Creative activity' ? 'c' : 'p', ctx: ctxNow(p.id), s: PLAY.sid });
    addEvents(p.id, evs);
    const r = rec(p.id); r.sessions.push({ exp: a.id, date: now, secs, ok: tl ? tl.ok : null, n: tl ? tl.n : null, ctx: ctxNow(p.id), with: PLAY.players.length > 1 ? PLAY.players.map(x => x.id).filter(x => x !== p.id) : [], adult: PLAY.adult });
    if (r.sessions.length > 400) r.sessions.splice(0, r.sessions.length - 400);
    r.usage.active = (r.usage.date === today() ? r.usage.active : 0) + secs; saveRec(p.id);
    results.push({ p, tl, changes: objs.map(o => [o, before[p.id + o], progress(p.id, o).stage]) });
  });
  // every finished activity goes straight into each player's own journal
  const entries = {}; const resTitle = res.title || actTitle(a);
  const summary = p => { const tl = PLAY.tallies[p.id]; const lv = a.levels ? ` · ${BANDS[bandOf(p)]} level` : ''; return tl && tl.n ? `${actTitle(a)}: ${tl.ok} of ${tl.n} right${tl.sup ? ` (${tl.sup} with help)` : ''}${lv}.` : `Finished ${actTitle(a)}${lv}.`; };
  PLAY.players.forEach(p => { const e = { id: uid(), date: now, type: res.image || res.pattern ? 'Creation' : 'Discovery', title: resTitle, beat: res.beat || null, note: [summary(p), PLAY.note || res.note || '', res.pattern || ''].filter(Boolean).join('\n'), img: null, exp: a.id, visibility: 'family', author: 'child', auto: true, reactions: {}, score: PLAY.tallies[p.id] ? { ok: PLAY.tallies[p.id].ok, n: PLAY.tallies[p.id].n } : null, with: PLAY.players.length > 1 ? PLAY.players.filter(x => x.id !== p.id).map(x => x.name) : [], adult: !!PLAY.adult }; rec(p.id).journal.push(e); entries[p.id] = e; STORE.putNow('child-' + p.id, rec(p.id)); });
  if (res.image) { const mid = uid(); const img = 'media:' + mid; MEDIA[img] = res.image; STORE.putNow('media-' + mid, { data: res.image }).then(() => { Object.values(entries).forEach(e => e.img = img); PLAY.players.forEach(p => saveRec(p.id)); checkUnlocks(); }); }
  checkUnlocks();
  const main0 = results[0];
  const ratio = main0.tl && main0.tl.n ? main0.tl.ok / main0.tl.n : 1;
  const starN = res.noScore ? 3 : ratio >= 0.9 ? 3 : ratio >= 0.6 ? 2 : 1;
  stageEl.innerHTML = `<div class="result"><div class="result-hero"><div class="big-emoji bounce-in">${a.emoji}</div>${WF_FX.stars(starN)}<h2>${res.noScore ? t('wellDone') : ratio >= 0.8 ? t('wellDone') : t('goodTry')}</h2>
    <div class="saved-pill" role="status">✓ Saved to ${PLAY.players.length > 1 ? 'everyone’s journals' : 'your journal'}</div></div>
    ${results.map(x => `<div class="res-player">${PLAY.players.length > 1 ? `<strong>${esc(x.p.name)}</strong> ` : ''}${x.tl ? `<div class="score-ring" style="--p:${x.tl.n ? Math.round(x.tl.ok / x.tl.n * 100) : 0}"><span>${x.tl.ok}<small>/${x.tl.n}</small></span></div>${x.tl.sup ? `<span class="smallprint">${x.tl.sup} with help</span>` : ''}` : ''}
      <div class="list evidence-list">${x.changes.map(([o, b, n]) => `<div class="rowcard ${n > b ? 'grew' : ''}"><div><span class="chip">${o}</span><p>${esc(objById[o].objective)}</p></div><span class="state s${n}">${n > b ? '↑ ' : ''}${esc(stageName(n))}</span></div>`).join('')}</div></div>`).join('')}
    ${res.image ? `<img class="journal-img" src="${res.image}" alt="${esc(res.title || 'creation')}">` : ''}${res.pattern ? `<pre class="pattern">${esc(res.pattern)}</pre>` : ''}
    <p class="smallprint">${t('evidenceNote')}</p>${a.levels ? `<div class="level-row"><span class="smallprint">Level: ${esc(BANDS[bandOf(child())])}</span><button class="link-btn" data-lvl="-1">Make it easier</button><button class="link-btn" data-lvl="1">Make it harder</button></div>` : ''}
    <div class="reflect card soft"><h3>Add to your journal entry</h3><p class="smallprint">It’s already saved. Anything you add here saves straight away.</p><div class="feel-row">${['😀', '🙂', '😐', '😕', '🤯'].map(f => `<button class="feel-btn" data-f="${f}" aria-label="${f}">${f}</button>`).join('')}</div>
      <div class="field"><label for="refl">Something you noticed or want to remember (optional)</label><textarea id="refl" rows="2"></textarea></div>
      <div class="field"><label for="vis">Who can see this in your journal?</label><select id="vis"><option value="family">My family</option><option value="me">Just me</option>${childLinks(child().id).length ? '<option value="school">My family and my school</option>' : ''}</select></div>
      <div class="row-btns"><span class="save-state smallprint" aria-live="polite">✓ Saved</span><button class="btn" id="againBtn">${t('again')}</button><a class="btn secondary" href="#journal">See my journal</a>${RETURN_TO ? `<a class="btn" href="#${RETURN_TO.route}">← Back to ${esc(RETURN_TO.name.trim())}</a>` : `<a class="btn secondary" href="#discover">${t('back')}</a>`}</div></div></div>`;
  setTimeout(() => WF_FX.confetti(starN === 3 ? 200 : 120), 150);
  const me = child(); const myEntry = entries[me.id] || Object.values(entries)[0]; const baseNote = myEntry.note; let feel = '';
  const stateEl = stageEl.querySelector('.save-state'); let tmr = 0;
  const persist = () => { const refl = document.getElementById('refl').value.trim(); myEntry.note = [refl, baseNote].filter(Boolean).join('\n'); myEntry.visibility = document.getElementById('vis').value; myEntry.feel = feel; clearTimeout(tmr); stateEl.textContent = 'Saving…'; tmr = setTimeout(() => { saveRec(me.id); stateEl.textContent = '✓ Saved'; }, 350); };
  stageEl.querySelectorAll('.feel-btn').forEach(b => b.onclick = () => { feel = b.dataset.f; stageEl.querySelectorAll('.feel-btn').forEach(x => x.classList.toggle('on', x === b)); persist(); });
  document.getElementById('refl').oninput = persist; document.getElementById('vis').onchange = persist;
  document.getElementById('againBtn').onclick = () => renderPlay(a.id);
  stageEl.querySelectorAll('[data-lvl]').forEach(b => b.onclick = () => { const L = ['early', 'middle', 'older'], c = child(), r = rec(); r.challenge = r.challenge || {}; const dir = +b.dataset.lvl, cur = L.indexOf(bandOf(c)), ch = r.challenge[a.id] || 0;
    if (dir > 0 && cur === 2) { if (ch >= 3) { toast('This is the hardest challenge for this one. Try a new experience!'); return; } r.challenge[a.id] = ch + 1; saveRec(); toast(`Challenge mode ${'★'.repeat(ch + 1)}: more questions, a timer and fewer helpers. Starting now!`); return renderPlay(a.id); }
    if (dir < 0 && ch > 0) { r.challenge[a.id] = ch - 1; saveRec(); toast('A bit easier. Starting again.'); return renderPlay(a.id); }
    const i = Math.max(0, Math.min(2, cur + dir)); if (i === cur) { toast('This is already the easiest level.'); return; } c.level = L[i]; saveH(); toast('Now playing at: ' + BANDS[c.level] + '. Starting again.'); renderPlay(a.id); });
  speak(ratio >= 0.8 ? t('wellDone') : t('goodTry'));
}

/* ---------- journal ---------- */
const MEDIA = {};
async function hydrateMedia(root) {
  for (const img of root.querySelectorAll('[data-media]')) { const k = img.dataset.media; if (!k || !k.startsWith('media:')) continue; if (!MEDIA[k]) { const d = await STORE.get('media-' + k.slice(6)); MEDIA[k] = d ? d.data : ''; } if (MEDIA[k]) { img.tagName.toLowerCase() === 'image' ? img.setAttribute('href', MEDIA[k]) : img.src = MEDIA[k]; } }
}
const VIS = { me: '🔒 Just me', family: '🏡 Family', school: '🏫 Family and school' };
function journalEntryHtml(e, childId, compact) {
  const reacts = Object.entries(e.reactions || {}).map(([emo, ids]) => ids.length ? `<span class="react-chip">${emo} ${ids.length}</span>` : '').join('');
  const ac = e.exp && actById[e.exp]; const sc = e.score && e.score.n ? `<span class="tag score">${e.score.ok}/${e.score.n} ${e.score.ok / e.score.n >= 0.9 ? '★★★' : e.score.ok / e.score.n >= 0.6 ? '★★' : '★'}</span>` : '';
  return `<div class="ji-head">${ac || e.emoji ? `<span class="ji-emoji" aria-hidden="true">${ac ? ac.emoji : esc(e.emoji)}</span>` : ''}<span class="tag">${esc(e.type)}</span>${sc}${e.feel ? `<span aria-label="feeling">${esc(e.feel)}</span>` : ''}<span class="smallprint">${VIS[e.visibility] || ''} · ${e.author === 'parent' ? 'by a grown-up' : e.author === 'teacher' ? 'by a teacher' : ''} ${nice(e.date)}</span></div>
    <h3 style="margin-top:6px">${esc(e.title)}</h3>${e.img ? `<img class="journal-img" data-media="${esc(e.img)}" src="${e.img.startsWith('media:') ? '' : esc(e.img)}" alt="${esc(e.title)}">` : ''}${e.note ? `<p class="pre">${esc(compact ? e.note.slice(0, 160) : e.note)}</p>` : ''}${e.beat ? `<div class="beat-saved"><strong>Saved music composition</strong><p>${e.beat.tempo} BPM · ${e.beat.steps} steps · ${e.beat.instruments.length} tracks</p><button type="button" class="btn secondary small" data-beat-export="${e.id}">Copy beat</button></div>` : ''}${reacts ? `<div class="reacts">${reacts}</div>` : ''}`;
}
let JF = 'All';
function renderJournal() {
  const c = child(), r = rec(); const types = ['All', 'Discovery', 'Creation', 'Personal memory', 'Real-world adventure', 'Observation'];
  const list = r.journal.slice().reverse().filter(e => JF === 'All' || e.type === JF);
  const sibs = H.children.filter(x => x.id !== c.id);
  const sibShared = c.controls.creativeSharing ? sibs.flatMap(s => rec(s.id).journal.filter(e => e.visibility !== 'me' && e.type === 'Creation').map(e => ({ e, s }))).slice(-6).reverse() : [];
  main().innerHTML = `${header(t('navJournal').toUpperCase(), t('journalTitle'), t('journalSub'))}
  <div class="two"><div class="card"><div class="tabs">${types.map(x => `<button class="tab ${x === JF ? 'active' : ''}" data-jf="${x}">${x}</button>`).join('')}</div>
  ${list.length ? list.map(e => `<div class="journal-item">${journalEntryHtml(e, c.id)}<div class="row-btns"><select class="vis-sel" data-vis="${e.id}" aria-label="Who can see this">${Object.entries(VIS).filter(([k]) => k !== 'school' || childLinks(c.id).length).map(([k, v]) => `<option value="${k}" ${k === e.visibility ? 'selected' : ''}>${v}</option>`).join('')}</select>${e.author === 'child' ? `<button class="link-btn" data-del="${e.id}">${t('delete')}</button>` : ''}</div></div>`).join('') : `<p class="muted">${t('emptyJournal')}</p>`}</div>
  <div><div class="card soft"><div class="symbol">✦</div><h3>${t('addMemory')}</h3><p>A discovery, an idea, something you made or a real-world adventure.</p><button class="btn" id="addJ">${t('addMemory')}</button></div>
  <div class="card" style="margin-top:14px"><h3>Skills growing</h3>${skillSummary(c.id)}</div>
  ${sibShared.length ? `<div class="card" style="margin-top:14px"><h3>From your family</h3><p class="smallprint">Creations your brothers and sisters shared. You can react, but there are no messages.</p>${sibShared.map(({ e, s }) => `<div class="journal-item"><strong>${esc(s.name)}</strong> ${journalEntryHtml(e, s.id, true)}<div class="reacts">${['👏', '❤️', '🌟', '😮'].map(x => `<button class="react-btn ${(e.reactions || {})[x] && e.reactions[x].includes(c.id) ? 'on' : ''}" data-react="${x}" data-owner="${s.id}" data-entry="${e.id}">${x}</button>`).join('')}</div></div>`).join('')}</div>` : ''}</div></div>`;
  main().querySelectorAll('[data-jf]').forEach(b => b.onclick = () => { JF = b.dataset.jf; renderJournal(); });
  main().querySelectorAll('[data-beat-export]').forEach(b => b.onclick = () => { const e = r.journal.find(x => x.id === b.dataset.beatExport); if (!e || !e.beat) return; Promise.resolve().then(() => navigator.clipboard.writeText(JSON.stringify(e.beat, null, 2))).then(() => toast('Beat copied'), () => toast('Copying is not allowed here')); });
  main().querySelectorAll('[data-vis]').forEach(s => s.onchange = () => { const e = r.journal.find(x => x.id === s.dataset.vis); e.visibility = s.value; saveRec(); toast('Updated who can see this'); });
  main().querySelectorAll('[data-del]').forEach(b => b.onclick = () => confirmBox('Delete this journal entry?', t('delete'), async () => { const e = r.journal.find(x => x.id === b.dataset.del); if (e && e.img && e.img.startsWith('media:')) await STORE.del('media-' + e.img.slice(6)); r.journal = r.journal.filter(x => x.id !== b.dataset.del); saveRec(); renderJournal(); }));
  main().querySelectorAll('[data-react]').forEach(b => b.onclick = () => { const or = rec(b.dataset.owner); const e = or.journal.find(x => x.id === b.dataset.entry); e.reactions = e.reactions || {}; const l = e.reactions[b.dataset.react] = e.reactions[b.dataset.react] || []; const i = l.indexOf(c.id); i >= 0 ? l.splice(i, 1) : l.push(c.id); saveRec(b.dataset.owner); renderJournal(); });
  document.getElementById('addJ').onclick = () => journalForm(c.id, 'child', renderJournal);
  hydrateMedia(main());
}
function journalForm(childId, author, after) {
  const types = author === 'child' ? ['Personal memory', 'Discovery', 'Real-world adventure', 'Creation'] : ['Observation'];
  openModal(`<h2>${author === 'child' ? t('addMemory') : 'Add a family observation'}</h2><form id="jf"><div class="field"><label for="jT">Title</label><input id="jT" required maxlength="80"></div><div class="field"><label for="jK">Kind</label><select id="jK">${types.map(x => `<option>${x}</option>`).join('')}</select></div><div class="field"><label for="jN">Note</label><textarea id="jN" rows="4"></textarea></div>
    <div class="field"><label for="jP">Add a photo or picture (optional)</label><input id="jP" type="file" accept="image/*"></div>
    <div class="field"><label for="jV">Who can see it?</label><select id="jV">${author === 'child' ? '<option value="family">My family</option><option value="me">Just me</option>' : '<option value="family">Family only</option>'}${childLinks(childId).length ? '<option value="school">Family and school</option>' : ''}</select></div><button class="btn">${t('save')}</button></form>`, m => {
    m.querySelector('#jf').onsubmit = async e => { e.preventDefault(); let img = null; const f = m.querySelector('#jP').files[0];
      if (f) { const data = await shrinkImage(f); const mid = uid(); await STORE.putNow('media-' + mid, { data }); img = 'media:' + mid; MEDIA[img] = data; }
      rec(childId).journal.push({ id: uid(), date: new Date().toISOString(), type: m.querySelector('#jK').value, title: m.querySelector('#jT').value.trim(), note: m.querySelector('#jN').value.trim(), img, visibility: m.querySelector('#jV').value, author, reactions: {} });
      saveRec(childId); closeModal(); toast(t('saved')); after(); };
  });
}
function shrinkImage(file) { return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { const s = Math.min(1, 480 / Math.max(im.width, im.height)); const cv = document.createElement('canvas'); cv.width = im.width * s; cv.height = im.height * s; cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); res(cv.toDataURL('image/jpeg', 0.72)); }; im.onerror = rej; im.src = r.result; }; r.onerror = rej; r.readAsDataURL(file); }); }
function skillSummary(childId) {
  const ids = [...new Set(visibleEvents(childId).map(e => e.o))]; if (!ids.length) return '<p class="muted">Explore an experience to start your skills record.</p>';
  const ps = ids.map(o => [o, progress(childId, o)]).sort((a, b) => b[1].stage - a[1].stage).slice(0, 8);
  return `<div class="list">${ps.map(([o, p]) => `<button class="rowcard objbtn" data-obj="${o}"><div><p style="margin:0">${esc(objById[o].objective)}</p></div>${stageChip(p)}</button>`).join('')}</div>`;
}

/* ---------- me: settings for the child ---------- */
function renderMe() {
  const c = child(); const linked = childLinks(c.id).length;
  main().innerHTML = `${header('MY SETTINGS', 'Make it work for you', 'Change how things look and sound. These settings belong to you and follow you everywhere.')}
  <div class="two"><div class="card"><h3>Seeing and hearing</h3>
    <div class="toggle-row"><div><strong>Text size</strong></div><select id="ts">${[100, 115, 130, 150].map(v => `<option value="${v}" ${c.a11y.textSize == v ? 'selected' : ''}>${v}%</option>`).join('')}</select></div>
    ${[['contrast', 'High contrast'], ['dyslexia', 'Easy-read font'], ['reduceMotion', 'Less movement'], ['lowStim', 'Calmer screens (fewer sparkles and colours)'], ['autoRead', 'Read everything aloud automatically'], ['captions', 'Show captions for spoken words'], ['sound', 'Sound on'], ['ambient', 'Background sounds in places'], ['bigTargets', 'Bigger buttons'], ['simpleNav', 'Simpler menu']].map(([k, l]) => `<div class="toggle-row"><div><strong>${l}</strong></div><input class="switch" type="checkbox" data-a="${k}" ${c.a11y[k] ? 'checked' : ''} aria-label="${l}"></div>`).join('')}</div>
  <div><div class="card"><h3>Sound check</h3><p>Press the button. You should hear a tune and a voice.</p><button class="btn secondary" id="soundTest">🔊 Test sound</button><p class="smallprint" id="soundOut" aria-live="polite"></p></div>
  <div class="card" style="margin-top:14px"><h3>Challenge level</h3><p>Choose how tricky experiences should be. You can change this any time.</p><div class="seg big">${[['auto', 'Automatic'], ['early', 'Early'], ['middle', 'Growing'], ['older', 'Confident']].map(([v, l]) => `<button data-level="${v}" class="${(c.level || 'auto') === v ? 'on' : ''}">${l}</button>`).join('')}</div><p class="smallprint">Right now: ${esc(BANDS[bandOf(c)])}.</p></div>
  <div class="card" style="margin-top:14px"><h3>Mode</h3><p>${linked ? 'Switch between learning at home and learning for school. Your journal and progress stay the same.' : 'You are not linked to a school. A grown-up can link you from the grown-up area.'}</p><div class="mode-switch big"><button data-mode="family" class="${c.mode === 'family' ? 'active' : ''}">${t('familyMode')}</button><button data-mode="school" class="${c.mode === 'school' ? 'active' : ''}" ${linked ? '' : 'disabled'}>${t('schoolMode')}</button></div></div>
  ${c.controls.studioInterface ? `<div class="card" style="margin-top:14px"><h3>Look and feel</h3><p>Switch between the Explorer view and the more grown-up Studio view whenever you like.</p><div class="mode-switch big"><button data-if="explorer" class="${c.interface === 'explorer' ? 'active' : ''}">Explorer</button><button data-if="studio" class="${c.interface === 'studio' ? 'active' : ''}">Studio</button></div></div>` : ''}
  <div class="card" style="margin-top:14px"><h3>My interests</h3><p>These help choose what to suggest.</p><div class="tagrow">${INTERESTS.map(([k, l]) => `<button class="chip pick ${c.interests.includes(k) ? 'on' : ''}" data-int="${k}" aria-pressed="${c.interests.includes(k)}">${l}</button>`).join('')}</div></div>
  <div class="card" style="margin-top:14px"><h3>Languages</h3><div class="field"><label for="il">Language for menus and buttons</label><select id="il">${Object.keys(I18N).map(l => `<option ${l === uiLang() ? 'selected' : ''}>${l}</option>`).join('')}</select></div><p class="smallprint">Learning languages: ${c.learningLanguages.map(l => `${esc(l.lang)} (${esc(l.level.toLowerCase())})`).join(', ') || 'none yet'}. A grown-up can change these.</p></div></div></div>`;
  main().querySelectorAll('[data-a]').forEach(i => i.onchange = () => { c.a11y[i.dataset.a] = i.checked; saveH(); applyA11y(); shell(); ambientFor(CUR_AREA || 'home'); });
  main().querySelectorAll('[data-level]').forEach(b => b.onclick = () => { c.level = b.dataset.level; saveH(); renderMe(); toast('Challenge level: ' + BANDS[bandOf(c)]); });
  document.getElementById('soundTest').onclick = () => soundTest(document.getElementById('soundOut'), c.name);
  document.getElementById('ts').onchange = e => { c.a11y.textSize = +e.target.value; saveH(); applyA11y(); };
  main().querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { if (b.disabled) return; c.mode = b.dataset.mode; saveH(); shell(); renderMe(); toast(c.mode === 'school' ? t('schoolMode') : t('familyMode')); });
  main().querySelectorAll('[data-if]').forEach(b => b.onclick = () => { c.interface = b.dataset.if; saveH(); applyA11y(); shell(); renderMe(); });
  main().querySelectorAll('[data-int]').forEach(b => b.onclick = () => { const k = b.dataset.int; c.interests = c.interests.includes(k) ? c.interests.filter(x => x !== k) : [...c.interests, k]; saveH(); renderMe(); });
  document.getElementById('il').onchange = e => { c.interfaceLanguage = e.target.value; saveH(); shell(); renderMe(); };
}

/* ---------- friends ---------- */
function renderFriends() {
  const c = child(); const sibs = H.children.filter(x => x.id !== c.id);
  main().innerHTML = `${header('MY PEOPLE', 'People you can play with', 'Only people your grown-up has approved. There is no chat and nobody can find you who has not been approved.')}
  <div class="card"><h3>Household</h3>${sibs.length ? `<div class="who-grid small">${sibs.map(s => `<div class="who static">${childAvatar(s, 64)}<strong>${esc(s.name)}</strong></div>`).join('')}</div><p class="smallprint">${c.controls.collaborativePlay ? 'You can take turns together in any experience: choose “Who’s playing?” before you start.' : 'Playing together is turned off by your grown-up.'}</p>` : '<p class="muted">No brothers or sisters in this household yet.</p>'}</div>
  <div class="card" style="margin-top:14px"><h3>Approved friends</h3>${c.controls.friendConnections ? '<p>Friends from other families appear here once both families’ grown-ups approve. Connecting families needs each family to have an account on the site, which comes in a later phase.</p>' : '<p class="muted">Friend connections are turned off by your grown-up.</p>'}</div>
  <div class="notice" style="margin-top:14px">${esc(C.safeguarding.messaging)} ${esc(C.safeguarding.social)}</div>`;
}

/* ---------- adolescent workspace ---------- */
function renderWorkspace() {
  const c = child(), r = rec();
  const portfolio = [...r.projects.filter(p => p.portfolio).map(p => ({ kind: 'Project', title: p.title, date: p.updated })), ...r.journal.filter(j => j.portfolio || (j.type === 'Creation' && j.img)).map(j => ({ kind: 'Creation', title: j.title, date: j.date, img: j.img }))];
  const strong = [...new Set(visibleEvents(c.id).map(e => e.o))].map(o => [o, progress(c.id, o)]).filter(([, p]) => p.stage >= 3);
  main().innerHTML = `${header('WORKSPACE', `${esc(c.name)}’s workspace`, 'Independent projects, studios and a portfolio that grows with you.')}
  <div class="studio-grid">${[['enterprise-lab', 'Enterprise lab', 'Run a fictional business'], ['robot-code', 'Code lab', 'Program and debug'], ['drawing-studio', 'Design studio', 'Draw and design'], ['rhythm-maker', 'Music studio', 'Compose beats'], ['persuasion', 'Research desk', 'Test claims and adverts'], ['coin-shop', 'Finance basics', 'Money and change']].map(([id, n, d]) => `<a class="studio" href="#play-${id}"><span>${actById[id].emoji}</span><strong>${n}</strong><small>${d}</small></a>`).join('')}</div>
  <div class="section-head"><div><h2>Projects</h2><p>Set a goal, break it into steps and link it to what you are learning.</p></div><button class="btn" id="newProj">+ New project</button></div>
  <div class="grid">${r.projects.slice().reverse().map(p => `<article class="card proj"><span class="tag">${esc(p.status)}</span><h3 style="margin-top:8px">${esc(p.title)}</h3><p>${esc(p.goal)}</p><div class="progress"><span style="width:${p.steps.length ? p.steps.filter(s => s.done).length / p.steps.length * 100 : 0}%"></span></div><p class="smallprint">${p.steps.filter(s => s.done).length}/${p.steps.length} steps · ${p.objs.length} linked objectives</p><button class="btn secondary small" data-proj="${p.id}">Open</button></article>`).join('') || '<p class="muted">No projects yet. Ideas: start a mini business, make a short film plan, research a question you care about.</p>'}</div>
  <div class="section-head"><div><h2>Portfolio</h2><p>Finished projects and creations you choose to keep.</p></div></div>
  <div class="grid">${portfolio.map(p => `<div class="card">${p.img ? `<img class="journal-img" data-media="${esc(p.img)}" alt="">` : ''}<span class="tag">${p.kind}</span><h3 style="margin-top:6px">${esc(p.title)}</h3><p class="smallprint">${nice(p.date)}</p></div>`).join('') || '<p class="muted">Mark a project as portfolio, or save a creation, and it appears here.</p>'}</div>
  <div class="section-head"><div><h2>Future skills</h2><p>Skills you are applying on your own.</p></div></div>
  <div class="card">${strong.length ? `<div class="list">${strong.map(([o, p]) => `<button class="rowcard objbtn" data-obj="${o}"><div><span class="chip">${esc(divById[objById[o].division].name)}</span><p>${esc(objById[o].objective)}</p></div>${stageChip(p)}</button>`).join('')}</div>` : '<p class="muted">Skills appear here once you have applied them on your own.</p>'}</div>`;
  document.getElementById('newProj').onclick = () => projectEditor(null);
  main().querySelectorAll('[data-proj]').forEach(b => b.onclick = () => projectEditor(r.projects.find(p => p.id === b.dataset.proj)));
  hydrateMedia(main());
}
function projectEditor(p) {
  const r = rec(); const isNew = !p; p = p ? JSON.parse(JSON.stringify(p)) : { id: uid(), title: '', goal: '', steps: [], objs: [], notes: '', status: 'Planning', portfolio: false, updated: new Date().toISOString() };
  const draw = m => {
    m.innerHTML = `<button class="modal-close" data-close aria-label="Close">×</button><h2>${isNew ? 'New project' : 'Project'}</h2>
    <div class="field"><label for="pt">Title</label><input id="pt" value="${esc(p.title)}" maxlength="80"></div><div class="field"><label for="pg">Goal: what will be true when it is done?</label><textarea id="pg" rows="2">${esc(p.goal)}</textarea></div>
    <div class="field"><label>Steps</label><div class="steps">${p.steps.map((s, i) => `<label class="step-row"><input type="checkbox" data-step="${i}" ${s.done ? 'checked' : ''}> ${esc(s.text)} <button class="link-btn" data-rm="${i}">remove</button></label>`).join('')}</div><div class="inline"><input id="ns" placeholder="Add a step"><button class="btn secondary small" id="addStep">Add</button></div></div>
    <div class="field"><label for="po">Link what you are learning</label><input id="po" placeholder="Search objectives, for example budget"><div class="tagrow" id="poRes"></div><div class="tagrow">${p.objs.map(o => `<span class="chip">${o} <button class="link-btn" data-ro="${o}">×</button></span>`).join('')}</div></div>
    <div class="field"><label for="pn">Notes</label><textarea id="pn" rows="3">${esc(p.notes)}</textarea></div>
    <div class="two-fields"><div class="field"><label for="pst">Status</label><select id="pst">${['Planning', 'In progress', 'Finished'].map(s => `<option ${s === p.status ? 'selected' : ''}>${s}</option>`).join('')}</select></div><div class="field"><label><input type="checkbox" id="pp" ${p.portfolio ? 'checked' : ''}> Add to my portfolio</label></div></div>
    <div class="row-btns"><button class="btn" id="psave">Save project</button>${isNew ? '' : '<button class="btn danger" id="pdel">Delete</button>'}</div>`;
    const sync = () => { p.title = m.querySelector('#pt').value; p.goal = m.querySelector('#pg').value; p.notes = m.querySelector('#pn').value; p.status = m.querySelector('#pst').value; p.portfolio = m.querySelector('#pp').checked; };
    m.querySelector('[data-close]').onclick = closeModal;
    m.querySelector('#addStep').onclick = () => { sync(); const v = m.querySelector('#ns').value.trim(); if (v) { p.steps.push({ text: v, done: false }); draw(m); } };
    m.querySelectorAll('[data-step]').forEach(x => x.onchange = () => { p.steps[+x.dataset.step].done = x.checked; });
    m.querySelectorAll('[data-rm]').forEach(x => x.onclick = ev => { ev.preventDefault(); sync(); p.steps.splice(+x.dataset.rm, 1); draw(m); });
    m.querySelectorAll('[data-ro]').forEach(x => x.onclick = () => { sync(); p.objs = p.objs.filter(o => o !== x.dataset.ro); draw(m); });
    m.querySelector('#po').oninput = e => { const q = e.target.value.toLowerCase(); m.querySelector('#poRes').innerHTML = q.length < 3 ? '' : C.core_objectives.filter(o => (o.objective + ' ' + o.subject + ' ' + o.topic).toLowerCase().includes(q)).slice(0, 6).map(o => `<button class="chip" data-ao="${o.id}" title="${esc(o.objective)}">${o.id}: ${esc(o.objective.slice(0, 40))}…</button>`).join(''); m.querySelectorAll('[data-ao]').forEach(b => b.onclick = () => { sync(); if (!p.objs.includes(b.dataset.ao)) p.objs.push(b.dataset.ao); draw(m); }); };
    m.querySelector('#psave').onclick = () => { sync(); if (!p.title.trim()) { m.querySelector('#pt').focus(); return; } p.updated = new Date().toISOString(); const i = r.projects.findIndex(x => x.id === p.id); i >= 0 ? r.projects[i] = p : r.projects.push(p);
      if (p.status === 'Finished' && p.objs.length) addEvents(SESSION.childId, p.objs.map(o => ({ t: new Date().toISOString(), o, x: 'project:' + p.id, k: 'c', ctx: ctxNow(), s: p.id })));
      saveRec(); closeModal(); renderWorkspace(); toast('Project saved'); };
    const del = m.querySelector('#pdel'); if (del) del.onclick = () => { r.projects = r.projects.filter(x => x.id !== p.id); saveRec(); closeModal(); renderWorkspace(); };
  };
  openModal('', m => draw(m), 'wide');
}

/* ---------- sound check ---------- */
function soundTest(out, name) {
  const r = window.WF_SOUND ? WF_SOUND.check() : { webAudio: false, speech: false };
  const ok = WF_SOUND.say(`Hello ${name || ''}! Can you hear me?`, (I18N[uiLang()] || I18N.English).code, 0.95, why => {
    out.innerHTML = (why === 'unsupported' ? 'This browser or app has no spoken voice. ' : 'The voice did not start. ') + 'On iPhone or iPad, turn the volume up and flip the silent switch off, or open the site in Safari. Captions still show the words.';
    if (typeof speechTrouble === 'function') speechTrouble(why);
  });
  const tips = [];
  if (!r.webAudio) tips.push('This browser cannot play sound effects.');
  if (!r.speech) tips.push('This browser has no spoken voices, so captions show the words instead. Chrome, Edge and Safari have voices.');
  else if (!r.voices) tips.push('Voices are still loading. Try again in a moment.');
  out.innerHTML = (tips.length ? tips.join(' ') + ' ' : 'Playing a tune and saying hello. ') + 'Nothing heard? Check the volume, turn off silent mode on phones and tablets, and check “Sound on” is ticked.';
  if (!ok) speak(`Hello ${name || ''}! Can you hear me?`);
}

/* misconception checks: one question at a time, chosen from ideas the child has been practising and suits their level.
   A wrong answer that shows the misconception gets feedback about that idea, and is saved so grown-ups can see it. */
function checkThinking(objId) {
  const c = child(), r = rec(), B = { early: 0, middle: 1, older: 2 }, mine = B[bandOf(c)] ?? 1, M = window.WF_MISCON || {};
  const practised = new Set((r.events || []).map(e => e.o)); const done = new Set((r.miscon || []).filter(x => x.ok).map(x => x.m));
  let pool = []; Object.entries(M).forEach(([o, list]) => list.forEach(m => { if ((B[m.band] ?? 1) <= mine && (!objId || o === objId)) pool.push({ o, m, w: (practised.has(o) ? 3 : 1) * (done.has(m.id) ? 0.3 : 1) }); }));
  if (!pool.length) return toast ? toast('No checks for this yet.') : null;
  let tot = pool.reduce((a2, x) => a2 + x.w, 0), pick = Math.random() * tot; const it = pool.find(x => (pick -= x.w) <= 0) || pool[0]; const m = it.m;
  const order = m.opts.map((t2, i) => i).sort(() => Math.random() - 0.5);
  openModal(`<h2>🧠 Check my thinking</h2><p class="lead">${esc(m.q)}</p><div class="choices" style="display:grid;gap:.5rem">${order.map(i => `<button class="choice" data-i="${i}">${esc(m.opts[i])}</button>`).join('')}</div><div data-fb aria-live="polite"></div>`, root => {
    if (window.WF_SOUND && WF_SOUND.say) try { WF_SOUND.say(m.q); } catch (e) {}
    root.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const i = +b.dataset.i, ok = i === m.ans, mis = i === m.mis; root.querySelectorAll('[data-i]').forEach(x => { x.disabled = true; if (+x.dataset.i === m.ans) x.classList.add('right'); }); if (!ok) b.classList.add('wrong');
      const fb = root.querySelector('[data-fb]'); fb.innerHTML = ok ? `<p class="notice">✅ Yes! ${esc(m.fix)}</p>` : mis ? `<p class="notice">💡 Lots of people think that: “${esc(m.belief)}” Here’s the real idea: ${esc(m.fix)}</p>` : `<p class="notice">Not quite. ${esc(m.fix)}</p>`;
      fb.insertAdjacentHTML('beforeend', '<div style="display:flex;gap:.5rem;margin-top:.6rem"><button class="btn" data-more>Another one</button><button class="btn secondary" data-done>Done</button></div>');
      fb.querySelector('[data-more]').onclick = () => checkThinking(objId); fb.querySelector('[data-done]').onclick = () => closeModal();
      (r.miscon = r.miscon || []).push({ t: new Date().toISOString(), o: it.o, m: m.id, ok, mis }); (r.events = r.events || []).push({ t: new Date().toISOString(), o: it.o, x: 'check-thinking', k: 'r', ok: ok ? 1 : 0, n: 1, sup: 0, s: uid() }); saveRec();
      if (window.WF_SOUND && WF_SOUND.fx) WF_SOUND.fx(ok ? 'correct' : 'tryAgain'); }); });
}
