/* Grown-up (parent) and school (teacher) interfaces, plus the shared objective view. */

/* ---------- objective detail, used by every role ---------- */
/* knowledge links: where in the world an objective is practised, and what it leads on to */
function placesForObj(id) { const out = []; const scan = (list, kind) => (list || []).forEach(e => Object.entries(e.spots || {}).forEach(([k, v]) => { if (Array.isArray(v) && (v[2] || []).includes(id)) out.push(`${e.name}: ${v[0]}`); }));
  scan(WORLD.ENVS); scan(WORLD.DESTS); if (window.SIM) scan(SIM.INSIDES); if (window.LIFE && /^BUS-OBJ-00[67]$|^FIN-OBJ-001$/.test(id)) Object.keys(LIFE.ROLES).forEach(est => out.push(`Jobs: ${LIFE.ROLES[est].map(r => r[1]).join(', ')}`.slice(0, 120)));
  return [...new Set(out)].slice(0, 12); }
const nextOf = id => C.core_objectives.filter(o => prereqsOf(o.id).includes(id)).map(o => o.id);
function showObjective(objId, childId) {
  const o = objById[objId]; if (!o) return;
  const d = divById[o.division]; const c = childId && child(childId);
  const p = c ? progress(c.id, objId) : null;
  const pre = prereqsOf(objId); const acts = actsForObj(objId);
  const evRows = p ? p.events.slice(-8).reverse().map(e => `<div class="evrow"><span>${e.k === 'r' ? '✎ Answered' : e.k === 'c' ? '✦ Created' : e.k === 'o' ? '👁 Observed' : e.k === 'd' ? '🔎 Discovered' : '▶ Explored'} ${e.x && actById[e.x] ? 'in ' + esc(actTitle(actById[e.x])) : e.x && e.x.startsWith('project:') ? 'in a project' : ''}${e.k === 'r' && e.n ? ` · ${e.ok}/${e.n}${e.sup ? ', ' + e.sup + ' with help' : ''}` : ''}${e.k === 'o' ? ` · ${esc(stageName(e.stage))}${e.note ? ': ' + esc(e.note) : ''}` : ''}</span><span class="smallprint">${e.ctx === 'school' ? '🏫' : '🏡'} ${nice(e.t)}</span></div>`).join('') : '';
  const adult = SESSION.role === 'parent' || (SESSION.role === 'teacher' && c && teacherCanSee(c.id));
  openModal(`<div class="eyebrow">${esc(d.name.toUpperCase())} · ${esc(o.subject.toUpperCase())}</div><h2>${esc(o.objective)}</h2>
    <dl class="facts"><dt>Code</dt><dd>${o.id}</dd><dt>Topic</dt><dd>${esc(o.topic)}${o.concept ? ' · ' + esc(o.concept) : ''}</dd><dt>Skills</dt><dd>${esc((o.skills || []).join(', '))}</dd><dt>Age guide</dt><dd>${esc(o.age_guidance || 'Any age')} <span class="smallprint">(a guide, never a limit)</span></dd><dt>Looks like</dt><dd>${esc((o.evidence || []).join('; '))}</dd>${pre.length ? `<dt>Builds on</dt><dd>${pre.map(x => `<button class="chip objlink" data-obj="${x}">${x}</button>`).join(' ')}</dd>` : ''}<dt>Domains</dt><dd>${(DOMAIN_MAP[o.division] || []).map(domainName).map(esc).join(', ')}</dd><dt>Status</dt><dd>${esc(o.status)} · awaiting expert review</dd></dl>
    ${p ? `<div class="card soft"><h3>${esc(c.name)}: ${stageChip(p)}</h3><p class="smallprint">${p.source ? 'Based on ' + esc(p.source === 'play' ? 'play and answers' : p.source) + '. ' : ''}${p.n} pieces of evidence across ${p.exps} experience${p.exps === 1 ? '' : 's'}.${CREATIVE(objId) ? ' Creative skills are recorded from creations, never scored right or wrong.' : ''}${CONTEXTUAL(objId) ? ' This skill shows in real life, so a grown-up observation is needed beyond “Recognition”.' : ''}</p>${evRows ? `<div class="list">${evRows}</div>` : ''}</div>` : ''}
    ${acts.length ? `<h3>Experiences that practise this</h3><div class="tagrow">${acts.map(a => SESSION.role === 'child' ? `<a class="chip" href="#play-${a.id}">${a.emoji} ${esc(actTitle(a))}</a>` : `<span class="chip">${a.emoji} ${esc(actTitle(a))}</span>`).join('')}</div>` : '<p class="smallprint">No digital experience covers this yet. It can be recorded from real-life observation.</p>'}
    ${(() => { const ms = (window.WF_MISCON || {})[objId] || []; if (!ms.length) return ''; const hist = []; (H.children || []).forEach(ch => { try { const rr = rec(ch.id) || {}; (rr.miscon || []).filter(x => x.o === objId).forEach(x => hist.push({ who: ch.name, ...x })); } catch (e) {} }); return `<h3>Common misconceptions to watch for</h3><ul class="smallprint">${ms.map(m => { const hs = hist.filter(h => h.m === m.id); const last = hs[hs.length - 1]; return `<li><strong>${esc(m.belief)}</strong> ${esc(m.fix)}${last ? ` <em>${esc(last.who)}: ${last.ok ? 'got this right' : last.mis ? 'showed this idea' : 'not sure yet'} (${new Date(last.t).toLocaleDateString()})</em>` : ''}</li>`; }).join('')}</ul><p class="smallprint">Draft list, still to be reviewed by subject experts. Children meet these in 🧠 Check my thinking.</p>`; })()}
    ${(() => { const pl = placesForObj(objId), nx = nextOf(objId); return `${pl.length ? `<h3>Places in the world that practise this</h3><ul class="smallprint">${pl.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${nx.length ? `<h3>Leads on to</h3><div class="tagrow">${nx.map(x => `<button class="chip" data-obj="${x}">${esc(objById[x].objective.slice(0, 60))}</button>`).join('')}</div>` : ''}`; })()}
    ${adult && c ? `<div class="row-btns"><button class="btn secondary" data-observe>Record an observation</button></div>` : ''}`, m => {
    m.querySelectorAll('[data-obj]').forEach(b => b.onclick = () => showObjective(b.dataset.obj, childId));
    m.querySelectorAll('a.chip').forEach(a => a.onclick = closeModal);
    const ob = m.querySelector('[data-observe]'); if (ob) ob.onclick = () => observationForm(c.id, objId, () => { if (ROUTE.startsWith('kid-') || ROUTE.startsWith('student-')) render(); });
  }, 'wide');
}

function observationForm(childId, objId, after) {
  const c = child(childId);
  openModal(`<div class="eyebrow">OBSERVATION · ${esc(c.name.toUpperCase())}</div><h2>What did you see?</h2>
    <form id="obsF"><div class="field"><label for="oo">Skill</label><input id="oo" list="objList" value="${objId || ''}" required placeholder="Type to search, for example counting"><datalist id="objList">${C.core_objectives.map(o => `<option value="${o.id}">${esc(o.objective.slice(0, 70))}</option>`).join('')}</datalist></div>
    <div class="field"><label for="os">What best describes it?</label><select id="os">${STAGES.map(s => `<option value="${s.level}">${esc(s.name)}: ${esc(s.description)}</option>`).join('')}</select></div>
    <div class="field"><label for="on">Short note (optional)</label><textarea id="on" rows="2" placeholder="Counted the stairs to 12 without help"></textarea></div>
    <p class="smallprint">Observations sit alongside play evidence and are labelled with who recorded them.</p><button class="btn">Save observation</button></form>`, m => {
    m.querySelector('#obsF').onsubmit = e => {
      e.preventDefault(); const o = m.querySelector('#oo').value.trim().split(/\s/)[0];
      if (!objById[o]) { m.querySelector('#oo').setCustomValidity('Choose a skill from the list'); m.querySelector('#oo').reportValidity(); m.querySelector('#oo').setCustomValidity(''); return; }
      const by = SESSION.role === 'teacher' ? 'a teacher' : 'a grown-up';
      addEvents(childId, [{ t: new Date().toISOString(), o, x: 'observation', k: 'o', stage: +m.querySelector('#os').value, note: m.querySelector('#on').value.trim(), by, ctx: SESSION.role === 'teacher' ? 'school' : 'family', s: uid() }]);
      audit(`Observation recorded for ${c.name} (${o})`); closeModal(); toast('Observation saved'); after && after();
    };
  });
}

/* ---------- parent: household dashboard ---------- */
function weekSecs(childId) { const since = Date.now() - 7 * 864e5; return rec(childId).sessions.filter(s => Date.parse(s.date) > since).reduce((a, s) => a + (s.secs || 0), 0); }
function domainCoverage(childId) {
  const evs = visibleEvents(childId); const touched = new Set(evs.map(e => e.o));
  return C.intelligence_domains.map(dm => {
    const objs = C.core_objectives.filter(o => (DOMAIN_MAP[o.division] || []).includes(dm.id));
    const ex = objs.filter(o => touched.has(o.id)); const strong = ex.filter(o => progress(childId, o.id, evs).stage >= 3);
    return { dm, total: objs.length, explored: ex.length, strong: strong.length };
  });
}
function coverageBars(childId) {
  return `<div class="bars">${domainCoverage(childId).map(x => `<div class="bar-row"><span>${esc(x.dm.name.replace(' Intelligence', ''))}</span><div class="progress dual" title="${x.explored} of ${x.total} explored, ${x.strong} shown independently"><span style="width:${x.total ? x.explored / x.total * 100 : 0}%"></span><i style="width:${x.total ? x.strong / x.total * 100 : 0}%"></i></div><span class="num">${x.explored}/${x.total}</span></div>`).join('')}</div><p class="smallprint">Light bar: explored. Dark bar: shown independently. Coverage, not a score.</p>`;
}
const mins = s => Math.round(s / 60);

function renderFamily() {
  const kids = H.children;
  const pending = H.links.filter(l => l.status === 'pending');
  main().innerHTML = `${header('GROWN-UP AREA', esc(H.name || 'Your household'), 'Everything here is for grown-ups. Children cannot open this area without the PIN.')}${H.context ? '' : '<div class="notice idea">🌍 <strong>Tell us where you live and learn.</strong> Shops will use your money, and the learning record will name your curriculum. <button class="link-btn" id="ctxNudge">Set it up</button></div>'}
  ${pending.length ? `<div class="notice">🏫 ${pending.length} school link request${pending.length > 1 ? 's' : ''} waiting for you. <a href="#schools">Review</a></div>` : ''}
  <div class="grid kids-grid">${kids.map(c => {
    const r = rec(c.id); const evs = r.events; const objs = [...new Set(evs.map(e => e.o))];
    const strong = objs.filter(o => progress(c.id, o).stage >= 3).length; const last = r.sessions[r.sessions.length - 1];
    return `<article class="card kid-card"><div class="kid-head">${childAvatar(c, 56)}<div><h3>${esc(c.name)}</h3><p class="smallprint">${c.birthYear ? 'Born ' + esc(c.birthYear) + ' · ' : ''}${c.mode === 'school' ? '🏫 School mode' : '🏡 Family mode'}${childLinks(c.id).length ? ' · linked to school' : ''}</p></div></div>
      <div class="stats mini"><div class="metric"><b>${objs.length}</b><span>skills explored</span></div><div class="metric"><b>${strong}</b><span>shown independently</span></div><div class="metric"><b>${mins(weekSecs(c.id))}</b><span>minutes this week</span></div></div>
      <p class="smallprint">${last ? 'Last: ' + esc(actById[last.exp] ? actTitle(actById[last.exp]) : last.exp) + ', ' + niceTime(last.date) : 'Not started yet'}</p>
      <div class="row-btns"><a class="btn small" href="#kid-${c.id}">Insights</a><a class="btn secondary small" href="#settings-${c.id}">Settings and controls</a></div></article>`;
  }).join('')}
    <article class="card soft add-kid"><div class="symbol">＋</div><h3>Add a child</h3><p>Each child gets their own identity, journal and learning record.</p><button class="btn secondary" id="addChild">Add a child</button></article></div>
  <div class="two" style="margin-top:18px"><div class="card"><h3>Quick actions</h3><div class="list">
    <a class="rowcard" href="#curriculum"><div><strong>Explore the curriculum</strong><p class="smallprint">Seven domains, ${C.divisions.length} divisions, ${C.core_objectives.length} objectives</p></div><span>→</span></a>
    <a class="rowcard" href="#schools"><div><strong>School links</strong><p class="smallprint">${H.links.filter(l => l.status === 'approved').length} active · you decide what schools can see</p></div><span>→</span></a>
    <a class="rowcard" href="#privacy"><div><strong>Privacy and data</strong><p class="smallprint">Export, delete, and the activity log</p></div><span>→</span></a>
    <button class="rowcard" id="ctxBtn"><div><strong>Where you live and learn</strong><p class="smallprint">${H.context ? esc([H.context.town, (PLACES.find(p => p[0] === H.context.country) || [])[1]].filter(Boolean).join(', ') + ' · ' + H.context.curriculum) : 'Country, region, language, time zone and curriculum'}</p></div><span>→</span></button>
    <button class="rowcard" id="newPin"><div><strong>Change the grown-up PIN</strong></div><span>→</span></button></div></div>
  <div class="card"><h3>Household</h3><p class="smallprint">Grown-ups can join children in the 3D world as their own avatar.</p><div class="who-grid small">${H.adults.map(a => `<button class="who" data-adultav="${a.id}">${(WF3D.ok && WF3D.avatarImg(Object.assign({ skin: 3, hair: 'short', hairColour: 0, eyes: 0, top: 4, acc: 'none', mobility: 'none', bg: '#e8efdf' }, a.avatar || {}), 56, a.name)) || '<span class="who-ico sm">♡</span>'}<strong>${esc(a.name)}</strong><small class="smallprint">${esc(a.relation || 'Grown-up')}</small></button>`).join('')}</div><button class="btn secondary small" id="addAdult">Add a grown-up</button>
    <div class="field" style="margin-top:12px"><label for="hl">Language for grown-up screens</label><select id="hl">${Object.keys(I18N).map(l => `<option ${l === H.interfaceLanguage ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
    <p class="smallprint">Grown-ups share the household PIN in this version. Separate grown-up logins come with full accounts.</p></div>
  <div class="card"><h3>Family who visit</h3><p class="smallprint">Grandparents, aunties, cousins or friends who come round. On their visiting day they appear in the children’s 3D home to chat and play.</p><div class="who-grid small">${(H.relatives || []).map(r => `<button class="who" data-rel="${r.id}">${(WF3D.ok && WF3D.avatarImg(Object.assign({ skin: 3, hair: 'short', hairColour: 0, eyes: 0, top: 4, acc: 'none', mobility: 'none', bg: '#f4ead8' }, r.avatar || {}), 56, r.name)) || '<span class="who-ico sm">♡</span>'}<strong>${esc(r.name)}</strong><small class="smallprint">${esc(r.relation || 'Family')} · ${r.day === 'any' ? 'any day' : ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'][r.day]}</small></button>`).join('') || '<p class="smallprint">Nobody added yet.</p>'}</div><button class="btn secondary small" id="addRel">Add someone who visits</button></div></div>`;
  document.getElementById('addChild').onclick = () => childForm(null);
  document.getElementById('ctxBtn').onclick = () => contextForm(() => renderFamily());
  const cxn = document.getElementById('ctxNudge'); if (cxn) cxn.onclick = () => contextForm(() => renderFamily());
  main().querySelectorAll('[data-adultav]').forEach(b => b.onclick = () => { const a = H.adults.find(x => x.id === b.dataset.adultav); a.avatar = a.avatar || { skin: 3, hair: 'short', hairColour: 0, eyes: 0, top: 4, acc: 'none', mobility: 'none', bg: '#e8efdf' }; avatarEditor(a, () => renderFamily(), { adult: true, title: a.name + '’s avatar' }); });
  document.getElementById('addAdult').onclick = () => openModal(`<h2>Add a grown-up</h2><form id="af"><div class="field"><label for="an">First name</label><input id="an" required maxlength="30"></div><div class="field"><label for="ar">How they are known to the children (optional)</label><input id="ar" maxlength="30" placeholder="Mum, Dad, Grandma, Auntie Bisi, carer…"></div><button class="btn">Add</button></form>`, m => m.querySelector('#af').onsubmit = e => { e.preventDefault(); H.adults.push({ id: uid(), name: m.querySelector('#an').value.trim(), relation: m.querySelector('#ar').value.trim(), role: 'parent' }); audit('Grown-up added'); saveH(); closeModal(); renderFamily(); });
  const relForm = r0 => { const r = r0 || { id: uid(), name: '', relation: '', day: 6, avatar: { skin: 3, hair: 'short', hairColour: 6, eyes: 0, top: 5, acc: 'glasses', mobility: 'none' } };
    openModal(`<h2>${r0 ? 'Edit ' + esc(r0.name) : 'Add someone who visits'}</h2><form id="rf"><div class="field"><label for="rn">Name the children use</label><input id="rn" required maxlength="30" value="${esc(r.name)}" placeholder="Grandma Rose, Uncle Femi, Aunty Lou…"></div>
      <div class="field"><label for="rr">How they are related (optional)</label><input id="rr" maxlength="30" value="${esc(r.relation)}" placeholder="Mum’s mum, Dad’s brother, family friend…"></div>
      <div class="field"><label for="rd">Usually visits on</label><select id="rd">${['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'].map((d, i) => `<option value="${i}" ${r.day === i ? 'selected' : ''}>${d}</option>`).join('')}<option value="any" ${r.day === 'any' ? 'selected' : ''}>Any day (always there)</option></select></div>
      <div class="row-btns"><button class="btn">Save and choose their look</button>${r0 ? '<button type="button" class="btn secondary" id="rdel">Remove</button>' : ''}</div></form>`, m => {
      m.querySelector('#rf').onsubmit = e => { e.preventDefault(); r.name = m.querySelector('#rn').value.trim(); r.relation = m.querySelector('#rr').value.trim(); const dv = m.querySelector('#rd').value; r.day = dv === 'any' ? 'any' : +dv; H.relatives = H.relatives || []; if (!r0) H.relatives.push(r); audit(r0 ? 'Visiting family updated' : 'Visiting family added'); saveH(); closeModal(); avatarEditor(r, () => renderFamily(), { adult: true, title: r.name + '’s look' }); };
      const del = m.querySelector('#rdel'); if (del) del.onclick = () => { H.relatives = H.relatives.filter(x => x.id !== r.id); saveH(); closeModal(); renderFamily(); }; }); };
  document.getElementById('addRel').onclick = () => relForm(null);
  main().querySelectorAll('[data-rel]').forEach(b => b.onclick = () => relForm(H.relatives.find(x => x.id === b.dataset.rel)));
  document.getElementById('hl').onchange = e => { H.interfaceLanguage = e.target.value; saveH(); shell(); renderFamily(); };
  document.getElementById('newPin').onclick = () => openModal(`<h2>Change the grown-up PIN</h2><form id="pf"><div class="field"><label for="op">Current PIN</label><input id="op" type="password" inputmode="numeric" required></div><div class="field"><label for="np">New PIN (4 to 8 digits)</label><input id="np" type="password" inputmode="numeric" pattern="[0-9]{4,8}" required></div><p class="gate-msg smallprint" aria-live="polite"></p><button class="btn">Change PIN</button></form>`, m => m.querySelector('#pf').onsubmit = async e => { e.preventDefault(); if ((await hashPin(m.querySelector('#op').value)) !== H.pinHash) { m.querySelector('.gate-msg').textContent = 'The current PIN is not right.'; return; } H.pinHash = await hashPin(m.querySelector('#np').value); audit('Grown-up PIN changed'); saveH(); closeModal(); toast('PIN changed'); });
}

function childForm(c0, after) {
  const isNew = !c0;
  openModal(`<h2>${isNew ? 'Add a child' : 'Edit ' + esc(c0.name)}</h2><form id="cf"><div class="two-fields"><div class="field"><label for="cn">First name</label><input id="cn" required maxlength="24" value="${isNew ? '' : esc(c0.name)}"></div><div class="field"><label for="cy">Birth year (optional)</label><input id="cy" inputmode="numeric" maxlength="4" value="${isNew ? '' : esc(c0.birthYear)}"></div></div><button class="btn">${isNew ? 'Add child' : 'Save'}</button></form>`, m => {
    m.querySelector('#cf').onsubmit = e => {
      e.preventDefault(); const n = m.querySelector('#cn').value.trim(), y = m.querySelector('#cy').value.trim();
      const c = c0 || defaultChild(n); c.name = n; c.birthYear = /^\d{4}$/.test(y) ? y : ''; if (isNew) applyAgeDefaults(c);
      if (isNew) { H.children.push(c); REC[c.id] = emptyRecord(); STORE.putNow('child-' + c.id, REC[c.id]); audit('Child profile added: ' + n); }
      saveH(); closeModal(); toast(isNew ? n + ' added' : 'Saved'); after ? after() : render();
    };
  });
}

/* ---------- parent: one child's insights ---------- */
function renderKid(id) {
  const c = child(id); if (!c) return go('family'); const r = rec(id);
  const objs = [...new Set(r.events.map(e => e.o))].filter(o => objById[o]).map(o => [o, progress(id, o)]);
  const strengths = objs.filter(([, p]) => p.stage >= 3).sort((a, b) => b[1].stage - a[1].stage).slice(0, 6);
  const growing = objs.filter(([, p]) => p.stage > 0 && p.stage < 3).slice(0, 6);
  const recs = recommend(id, 3);
  const days = [...Array(7)].map((_, i) => { const d = new Date(Date.now() - (6 - i) * 864e5); const k = d.toISOString().slice(0, 10); return [d.toLocaleDateString(undefined, { weekday: 'short' }), r.sessions.filter(s => s.date.slice(0, 10) === k).reduce((a, s) => a + s.secs, 0)]; });
  const maxDay = Math.max(60, ...days.map(d => d[1]));
  const jr = visibleJournal(id).slice(-4).reverse();
  main().innerHTML = `<a class="btn secondary small" href="#family">← Household</a>
  <div class="kid-head big">${childAvatar(c, 80)}<div>${header('INSIGHTS', esc(c.name), 'What ' + esc(c.name) + ' has been exploring, what is growing, and gentle ideas for what next. Never a ranking or a grade.')}</div></div>
  <div class="stats"><div class="metric"><b>${objs.length}</b><span>skills explored</span></div><div class="metric"><b>${strengths.length ? objs.filter(([, p]) => p.stage >= 3).length : 0}</b><span>shown independently</span></div><div class="metric"><b>${r.sessions.length}</b><span>experiences played</span></div><div class="metric"><b>${r.journal.length}</b><span>journal entries</span></div></div>
  ${H.context ? `<p class="smallprint">Described against: <strong>${esc(H.context.curriculum)}</strong> (a guide, not an official mapping).</p>` : ''}
  <div class="two"><div class="card"><h3>Life skills in the world</h3>${(() => { const sm = SIM.summary(id); const jobs = Object.entries(sm.jobs); return `<div class="list"><div class="rowcard"><div><strong>👛 Pretend money</strong><p class="smallprint">${sm.wallet == null ? 'Not used yet' : SIM.fmt(sm.wallet) + ' · ' + sm.receipts + ' shopping trips'}</p></div></div><div class="rowcard"><div><strong>🍕 Pizza parlour jobs</strong><p class="smallprint">${jobs.length ? jobs.map(([k, n]) => `${k}: ${n} shift${n > 1 ? 's' : ''}`).join(' · ') : 'No shifts yet'}</p></div></div><div class="rowcard"><div><strong>🐾 Pet care</strong><p class="smallprint">${sm.pet ? esc(sm.pet.name) + ' the ' + sm.pet.kind : 'No pet chosen yet'}</p></div></div></div><p class="smallprint">All money is pretend. Nothing can be bought for real.</p>`; })()}</div>
    <div class="card"><h3>Coming back to remember</h3>${(() => { const due = reviewsDue(id, 5); return due.length ? `<div class="list">${due.map(d => `<div class="rowcard"><div><strong>${d.act.emoji} ${esc(actTitle(d.act))}</strong><p class="smallprint">${esc(objById[d.o].objective.slice(0, 90))} · shown on ${d.days} day${d.days > 1 ? 's' : ''}, last ${d.ago} days ago</p></div></div>`).join('')}</div>` : '<p class="smallprint">Nothing due. Skills come back for a quick review after 1, 3, 7, 14 and 30 days, which helps them stick.</p>'; })()}</div></div>
  <div class="two"><div class="card"><h3>Across the seven domains</h3>${coverageBars(id)}</div>
    <div class="card"><h3>Time this week</h3><div class="week">${days.map(([l, s]) => `<div class="day"><div class="col" style="height:${Math.max(3, s / maxDay * 100)}%" title="${mins(s)} min"></div><span>${l}</span></div>`).join('')}</div><p class="smallprint">${mins(weekSecs(id))} active minutes. Daily limit: ${c.controls.screenBoundaries ? c.controls.screenLimit + ' minutes' : 'off'}.</p></div></div>
  <div class="two"><div class="card"><h3>Strengths</h3>${strengths.length ? `<div class="list">${strengths.map(([o, p]) => `<button class="rowcard objbtn" data-obj="${o}"><div><p style="margin:0">${esc(objById[o].objective)}</p></div>${stageChip(p)}</button>`).join('')}</div>` : '<p class="muted">Strengths appear once skills are shown independently.</p>'}</div>
    <div class="card"><h3>Growing now</h3>${growing.length ? `<div class="list">${growing.map(([o, p]) => `<button class="rowcard objbtn" data-obj="${o}"><div><p style="margin:0">${esc(objById[o].objective)}</p></div>${stageChip(p)}</button>`).join('')}</div>` : '<p class="muted">Nothing in progress yet.</p>'}</div></div>
  <div class="card"><h3>Suggested next</h3><div class="list">${recs.map(x => `<div class="rowcard"><div><strong>${x.a.emoji} ${esc(actTitle(x.a))}</strong><p class="smallprint">${esc(x.why)} · ${esc(x.a.meta.type)}</p></div><button class="btn secondary small" data-pin="${x.a.id}">${c.pinned.includes(x.a.id) ? '★ Pinned' : 'Pin for ' + esc(c.name)}</button></div>`).join('')}</div>
    <p class="smallprint">Pinned experiences show first on ${esc(c.name)}’s home. Off-screen idea: ${esc(['count things on a walk', 'read a picture book together and ask “what next?”', 'cook something and measure together', 'talk about a feeling from today'][r.sessions.length % 4])}.</p></div>
  ${window.HW ? HW.parentCard(id) : ''}
  <div class="two"><div class="card"><div class="section-head tight"><h3>Journal</h3><button class="btn secondary small" id="obsJ">Add a family observation</button></div>${jr.length ? jr.map(e => `<div class="journal-item">${journalEntryHtml(e, id, true)}</div>`).join('') : '<p class="muted">Nothing shared with the family yet. Entries marked “Just me” stay private to the child.</p>'}</div>
    <div class="card"><div class="section-head tight"><h3>Recent activity</h3><button class="btn secondary small" id="obsS">Record a skill observation</button></div>${r.sessions.slice(-6).reverse().map(s => `<div class="evrow"><span>${actById[s.exp] ? actById[s.exp].emoji + ' ' + esc(actTitle(actById[s.exp])) : esc(s.exp)}${s.n ? ` · ${s.ok}/${s.n}` : ''}${s.with && s.with.length ? ' · with ' + s.with.map(w => esc((child(w) || {}).name || '')).join(', ') : ''}${s.adult ? ' · with a grown-up' : ''}</span><span class="smallprint">${s.ctx === 'school' ? '🏫' : '🏡'} ${niceTime(s.date)}</span></div>`).join('') || '<p class="muted">No activity yet.</p>'}</div></div>`;
  main().querySelectorAll('[data-obj]').forEach(b => b.onclick = () => showObjective(b.dataset.obj, id));
  main().querySelectorAll('[data-pin]').forEach(b => b.onclick = () => { const a = b.dataset.pin; c.pinned = c.pinned.includes(a) ? c.pinned.filter(x => x !== a) : [...c.pinned, a]; saveH(); renderKid(id); });
  document.getElementById('obsJ').onclick = () => journalForm(id, 'parent', () => renderKid(id));
  document.getElementById('obsS').onclick = () => observationForm(id, '', () => renderKid(id));
  hydrateMedia(main());
}

/* ---------- parent: one child's settings and controls ---------- */
const PRESETS = {
  Guided: { guided: true, independent: false, expandedContent: false, studioInterface: false, screenBoundaries: true, screenLimit: 30, notifications: false, friendConnections: false, collaborativePlay: true, creativeSharing: true },
  Shared: { guided: false, independent: false, expandedContent: true, studioInterface: false, screenBoundaries: true, screenLimit: 45, notifications: true, friendConnections: false, collaborativePlay: true, creativeSharing: true },
  Independent: { guided: false, independent: true, expandedContent: true, studioInterface: true, screenBoundaries: true, screenLimit: 60, notifications: true, friendConnections: true, collaborativePlay: true, creativeSharing: true }
};
const CONTROL_LABELS = [['guided', 'Guided mode', 'Simpler choices and more prompts from characters.'], ['independent', 'Independent exploration', 'Can open any experience and destination on their own.'], ['expandedContent', 'Expanded content', 'Includes older material such as the enterprise lab.'], ['studioInterface', 'Studio interface available', 'The adolescent workspace, projects and portfolio.'], ['screenBoundaries', 'Screen-time limit', 'A break screen appears at the daily limit.'], ['notifications', 'Off-screen ideas', 'Gentle ideas to try away from the screen.'], ['friendConnections', 'Friend connections', 'Approved friends from other families (later phase).'], ['collaborativePlay', 'Play with brothers and sisters', 'Take turns in experiences.'], ['creativeSharing', 'Share creations in the family', 'Siblings can see and react to shared creations.'], ['religion', 'Religion and belief content', 'Off until reviewed. Respectful, factual comparison only.']];
const PLACE_SET = ['ENG-PH-001', 'ENG-RD-001', 'MAT-NUM-020', 'MAT-CAL-001', 'MAT-GEO-001', 'SCI-OBJ-001', 'DIG-OBJ-003', 'PSY-OBJ-001', 'FIN-OBJ-001', 'ART-OBJ-001', 'HLT-OBJ-001', 'HIS-OBJ-001'];
let SET_TAB = 'profile';
function renderSettings(id) {
  const c = child(id); if (!c) return go('family');
  const tabs = [['profile', 'Profile'], ['controls', 'Controls'], ['languages', 'Languages'], ['placement', 'Starting points'], ['days', 'Days, travel and money'], ['access', 'Accessibility'], ['data', 'Data']];
  let body = '';
  if (SET_TAB === 'profile') body = `<div class="two"><div class="card"><div class="kid-head">${childAvatar(c, 72)}<div><h3>${esc(c.name)}</h3><p class="smallprint">${c.birthYear ? 'Born ' + esc(c.birthYear) : 'No birth year'}</p></div></div><div class="row-btns"><button class="btn secondary small" id="editC">Edit name and year</button><button class="btn secondary small" id="editAv">Change avatar</button></div></div>
    <div class="card"><h3>Interface</h3><p>Explorer is the picture-led world. Studio is the adolescent workspace. The learning record is the same in both.</p><div class="mode-switch big"><button data-if="explorer" class="${c.interface === 'explorer' ? 'active' : ''}">Explorer</button><button data-if="studio" class="${c.interface === 'studio' ? 'active' : ''}">Studio</button></div>
    <h3 style="margin-top:14px">Challenge level</h3><p class="smallprint">Automatic uses the birth year as a guide. Experiences adapt inside; nothing is locked.</p><div class="seg">${[['auto', 'Automatic'], ['early', 'Early'], ['middle', 'Growing'], ['older', 'Confident']].map(([v, l]) => `<button data-level="${v}" class="${(c.level || 'auto') === v ? 'on' : ''}">${l}</button>`).join('')}</div><p class="smallprint">Now: ${esc(BANDS[bandOf(c)])}</p>
    <h3 style="margin-top:14px">Interests</h3><div class="tagrow">${INTERESTS.map(([k, l]) => `<button class="chip pick ${c.interests.includes(k) ? 'on' : ''}" data-int="${k}">${l}</button>`).join('')}</div></div></div>`;
  if (SET_TAB === 'controls') body = `<div class="card"><h3>Start from a preset</h3><div class="preset-row">${Object.keys(PRESETS).map(p => `<button class="preset ${c.controls.preset === p ? 'on' : ''}" data-preset="${p}"><strong>${p}</strong><small>${{ Guided: 'Youngest explorers. Simple, guided, short sessions.', Shared: 'Growing independence with a grown-up nearby.', Independent: 'Older children. Studio, projects, longer sessions.' }[p]}</small></button>`).join('')}</div>
    ${CONTROL_LABELS.map(([k, l, d]) => `<div class="toggle-row"><div><strong>${l}</strong><p class="smallprint">${d}</p></div><input class="switch" type="checkbox" data-ctl="${k}" ${c.controls[k] ? 'checked' : ''} aria-label="${l}"></div>`).join('')}
    <div class="toggle-row"><div><strong>Daily limit</strong><p class="smallprint">Minutes of screen time per day. Used today: ${mins(rec(id).usage.date === today() ? rec(id).usage.open : 0)} min.</p></div><select id="lim">${[15, 20, 30, 45, 60, 90, 120].map(v => `<option ${v === +c.controls.screenLimit ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
    <div class="row-btns"><button class="btn secondary small" id="extra">Give 10 extra minutes today</button></div></div>
    <div class="card"><h3>Pinned experiences</h3><div class="tagrow">${ACTS.map(a => `<button class="chip pick ${c.pinned.includes(a.id) ? 'on' : ''}" data-pinact="${a.id}">${a.emoji} ${esc(actTitle(a))}</button>`).join('')}</div></div>`;
  if (SET_TAB === 'languages') body = `<div class="card"><h3>Languages being learned</h3><p class="smallprint">Used by the market and language experiences. Levels set the difficulty.</p>${c.learningLanguages.map((l, i) => `<div class="inline lang-row"><select data-ll="${i}">${LEARN_LANGS.map(x => `<option ${x === l.lang ? 'selected' : ''}>${x}</option>`).join('')}</select><select data-lv="${i}">${LEVELS.map(x => `<option ${x === l.level ? 'selected' : ''}>${x}</option>`).join('')}</select><button class="link-btn" data-lrm="${i}">remove</button></div>`).join('') || '<p class="muted">None.</p>'}
    <button class="btn secondary small" id="addL">+ Add a language</button>
    <div class="field" style="margin-top:14px"><label for="cil">Language for ${esc(c.name)}’s menus and buttons</label><select id="cil"><option value="">Same as household</option>${Object.keys(I18N).map(l => `<option ${l === c.interfaceLanguage ? 'selected' : ''}>${l}</option>`).join('')}</select></div></div>`;
  if (SET_TAB === 'placement') body = `<div class="card"><h3>Where is ${esc(c.name)} starting?</h3><p>Optional. Your answers give a starting point and are labelled “parent-reported” with low confidence. Real play evidence replaces them.</p>
    <div class="list">${PLACE_SET.filter(o => objById[o]).map(o => `<div class="rowcard place-row"><div><span class="chip">${esc(divById[objById[o].division].name)}</span><p>${esc(objById[o].objective)}</p></div><div class="seg">${[['', 'Not sure'], ['notyet', 'Not yet'], ['support', 'With help'], ['independent', 'On their own']].map(([v, l]) => `<button data-pl="${o}" data-v="${v}" class="${(c.placements[o] || '') === v ? 'on' : ''}">${l}</button>`).join('')}</div></div>`).join('')}</div></div>`;
  if (SET_TAB === 'access') body = `<div class="card"><h3>Accessibility for ${esc(c.name)}</h3><p class="smallprint">${esc(c.name)} can change these too, from their settings.</p>
    <div class="toggle-row"><div><strong>Text size</strong></div><select id="ts">${[100, 115, 130, 150].map(v => `<option value="${v}" ${c.a11y.textSize == v ? 'selected' : ''}>${v}%</option>`).join('')}</select></div>
    ${[['contrast', 'High contrast'], ['dyslexia', 'Easy-read font'], ['reduceMotion', 'Less movement'], ['lowStim', 'Calmer screens'], ['autoRead', 'Read everything aloud'], ['captions', 'Captions for spoken words'], ['sound', 'Sound on'], ['ambient', 'Background sounds in places'], ['bigTargets', 'Bigger buttons'], ['simpleNav', 'Simpler menu']].map(([k, l]) => `<div class="toggle-row"><div><strong>${l}</strong></div><input class="switch" type="checkbox" data-a="${k}" ${c.a11y[k] ? 'checked' : ''} aria-label="${l}"></div>`).join('')}<div class="row-btns"><button class="btn secondary" id="soundTest">🔊 Test sound on this device</button></div><p class="smallprint" id="soundOut" aria-live="polite"></p></div>`;
  if (SET_TAB === 'days') body = window.LIFE ? LIFE.settingsHtml(c) : '';
  if (SET_TAB === 'data') body = `<div class="card"><h3>${esc(c.name)}’s data</h3><p>Export everything held for ${esc(c.name)}, or delete the profile and all of its records.</p><div class="row-btns"><button class="btn secondary" id="expC">Export ${esc(c.name)}’s data</button><button class="btn danger" id="delC">Delete ${esc(c.name)}’s profile</button></div></div>`;
  main().innerHTML = `<a class="btn secondary small" href="#family">← Household</a>${header('SETTINGS AND CONTROLS', esc(c.name), '')}
  <div class="tabs">${tabs.map(([k, l]) => `<button class="tab ${k === SET_TAB ? 'active' : ''}" data-tab="${k}">${l}</button>`).join('')}</div>${body}`;
  const save = () => { saveH(); };
  main().querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { SET_TAB = b.dataset.tab; renderSettings(id); });
  if (SET_TAB === 'days' && window.LIFE) { LIFE.bindSettings(c, () => renderSettings(id), main()); return; }
  const $ = s => document.getElementById(s);
  if ($('editC')) $('editC').onclick = () => childForm(c, () => renderSettings(id));
  if ($('editAv')) $('editAv').onclick = () => avatarEditor(c, () => renderSettings(id));
  main().querySelectorAll('[data-if]').forEach(b => b.onclick = () => { c.interface = b.dataset.if; if (c.interface === 'studio') c.controls.studioInterface = true; save(); audit(`${c.name}: interface set to ${c.interface}`); renderSettings(id); });
  main().querySelectorAll('[data-int]').forEach(b => b.onclick = () => { const k = b.dataset.int; c.interests = c.interests.includes(k) ? c.interests.filter(x => x !== k) : [...c.interests, k]; save(); renderSettings(id); });
  main().querySelectorAll('[data-level]').forEach(b => b.onclick = () => { c.level = b.dataset.level; save(); audit(`${c.name}: challenge level ${c.level}`); renderSettings(id); });
  main().querySelectorAll('[data-preset]').forEach(b => b.onclick = () => { Object.assign(c.controls, PRESETS[b.dataset.preset], { preset: b.dataset.preset }); if (!c.controls.studioInterface) c.interface = 'explorer'; save(); audit(`${c.name}: ${b.dataset.preset} preset applied`); renderSettings(id); toast(b.dataset.preset + ' preset applied'); });
  main().querySelectorAll('[data-ctl]').forEach(i => i.onchange = () => { c.controls[i.dataset.ctl] = i.checked; c.controls.preset = 'Custom'; if (i.dataset.ctl === 'studioInterface' && !i.checked) c.interface = 'explorer'; save(); audit(`${c.name}: ${i.dataset.ctl} ${i.checked ? 'on' : 'off'}`); });
  if ($('lim')) $('lim').onchange = e => { c.controls.screenLimit = +e.target.value; c.controls.preset = 'Custom'; save(); };
  if ($('extra')) $('extra').onclick = () => { const u = rec(id).usage; if (u.date !== today()) Object.assign(u, { date: today(), open: 0, active: 0, extra: 0 }); u.extra += 10; saveRec(id); audit(`${c.name}: 10 extra minutes`); toast('10 extra minutes for today'); };
  main().querySelectorAll('[data-pinact]').forEach(b => b.onclick = () => { const a = b.dataset.pinact; c.pinned = c.pinned.includes(a) ? c.pinned.filter(x => x !== a) : [...c.pinned, a]; save(); renderSettings(id); });
  main().querySelectorAll('[data-ll]').forEach(s => s.onchange = () => { c.learningLanguages[+s.dataset.ll].lang = s.value; save(); });
  main().querySelectorAll('[data-lv]').forEach(s => s.onchange = () => { c.learningLanguages[+s.dataset.lv].level = s.value; save(); });
  main().querySelectorAll('[data-lrm]').forEach(b => b.onclick = () => { c.learningLanguages.splice(+b.dataset.lrm, 1); save(); renderSettings(id); });
  if ($('addL')) $('addL').onclick = () => { c.learningLanguages.push({ lang: LEARN_LANGS.find(l => !c.learningLanguages.some(x => x.lang === l)) || 'French', level: 'Beginner' }); save(); renderSettings(id); };
  if ($('cil')) $('cil').onchange = e => { c.interfaceLanguage = e.target.value; save(); };
  main().querySelectorAll('[data-pl]').forEach(b => b.onclick = () => { if (b.dataset.v) c.placements[b.dataset.pl] = b.dataset.v; else delete c.placements[b.dataset.pl]; save(); renderSettings(id); });
  main().querySelectorAll('[data-a]').forEach(i => i.onchange = () => { c.a11y[i.dataset.a] = i.checked; save(); });
  if ($('soundTest')) $('soundTest').onclick = () => soundTest($('soundOut'), c.name);
  if ($('ts')) $('ts').onchange = e => { c.a11y.textSize = +e.target.value; save(); };
  if ($('expC')) $('expC').onclick = () => exportBox({ child: c, record: rec(id), links: H.links.filter(l => l.childId === id) }, c.name);
  if ($('delC')) $('delC').onclick = () => confirmBox(`Delete ${esc(c.name)}’s profile?`, 'Delete for good', () => deleteChild(id), 'This removes the profile, journal, pictures and learning record. It cannot be undone.');
}

async function deleteChild(id) {
  const c = child(id); const r = rec(id);
  for (const j of r.journal) if (j.img && j.img.startsWith('media:')) await STORE.del('media-' + j.img.slice(6));
  await STORE.del('child-' + id); delete REC[id];
  H.children = H.children.filter(x => x.id !== id); H.links = H.links.filter(l => l.childId !== id);
  audit('Child profile deleted: ' + (c ? c.name : id)); await STORE.putNow('household', H); toast('Profile deleted'); go('family');
}

function exportBox(obj, label) {
  const json = JSON.stringify(obj, null, 2);
  openModal(`<h2>Export: ${esc(label)}</h2><p class="smallprint">All the data, in a standard format (JSON). Copy it and save it in a file. Pictures are included as links to stored media.</p><textarea class="export" readonly rows="14">${esc(json)}</textarea><div class="row-btns"><button class="btn" id="cp">Copy</button></div>`, m => {
    m.querySelector('#cp').onclick = async () => { const ta = m.querySelector('textarea'); try { await navigator.clipboard.writeText(json); } catch (e) { ta.select(); document.execCommand && document.execCommand('copy'); } toast('Copied'); };
  }, 'wide');
  audit('Data exported: ' + label);
}

/* ---------- parent: curriculum explorer ---------- */
let CUR = { dom: 'All', div: 'All', q: '', kid: '' };
function renderCurriculum() {
  const kid = CUR.kid && child(CUR.kid) ? CUR.kid : '';
  const q = CUR.q.toLowerCase();
  const objs = C.core_objectives.filter(o => (CUR.div === 'All' || o.division === CUR.div) && (CUR.dom === 'All' || (DOMAIN_MAP[o.division] || []).includes(CUR.dom)) && (!q || (o.objective + ' ' + o.subject + ' ' + o.topic + ' ' + o.id).toLowerCase().includes(q)));
  const byDiv = {}; objs.forEach(o => (byDiv[o.division] = byDiv[o.division] || []).push(o));
  main().innerHTML = `${header('CURRICULUM', 'What children can learn here', `${C.intelligence_domains.length} intelligence domains, ${C.divisions.length} divisions and ${C.core_objectives.length} objectives so far. A draft awaiting independent expert review.`)}
  <div class="domains">${C.intelligence_domains.map(d => `<button class="domain ${CUR.dom === d.id ? 'on' : ''}" data-dom="${d.id}"><strong>${esc(d.name.replace(' Intelligence', ''))}</strong><small>${esc(d.description)}</small></button>`).join('')}</div>
  <div class="filters"><div class="searchbar"><input id="cq" placeholder="Search, for example fractions or feelings" value="${esc(CUR.q)}" aria-label="Search objectives"></div>
    <select id="cdiv" aria-label="Division"><option value="All">All divisions</option>${C.divisions.map(d => `<option value="${d.id}" ${CUR.div === d.id ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}</select>
    <select id="ckid" aria-label="Show progress for"><option value="">No child selected</option>${H.children.map(c => `<option value="${c.id}" ${kid === c.id ? 'selected' : ''}>Progress: ${esc(c.name)}</option>`).join('')}</select>
    ${CUR.dom !== 'All' ? '<button class="btn secondary small" id="clrDom">Clear domain</button>' : ''}</div>
  <p class="smallprint">${objs.length} objectives shown.</p>
  ${Object.entries(byDiv).map(([dv, list]) => { const d = divById[dv]; const subj = {}; list.forEach(o => (subj[o.subject] = subj[o.subject] || []).push(o));
    return `<details class="card div-block" ${CUR.div !== 'All' || q ? 'open' : ''}><summary><span class="div-ico">${DIV_ICON[+dv.slice(4) - 1] || '•'}</span><strong>${esc(d.name)}</strong><span class="smallprint"> · ${esc(d.group)} · ${list.length}</span></summary><p class="smallprint">${esc(d.description)}</p>
    ${Object.entries(subj).map(([s, os]) => `<h4>${esc(s)}</h4><div class="list">${os.map(o => { const p = kid ? progress(kid, o.id) : null; return `<button class="rowcard objbtn" data-obj="${o.id}"><div><span class="chip">${o.id}</span> <span class="smallprint">${esc(o.topic)} · ${esc(o.age_guidance || '')}</span><p style="margin:4px 0 0">${esc(o.objective)}</p></div>${p ? stageChip(p) : ''}</button>`; }).join('')}</div>`).join('')}</details>`; }).join('') || '<p class="muted">Nothing matches.</p>'}`;
  main().querySelectorAll('[data-dom]').forEach(b => b.onclick = () => { CUR.dom = CUR.dom === b.dataset.dom ? 'All' : b.dataset.dom; renderCurriculum(); });
  main().querySelectorAll('[data-obj]').forEach(b => b.onclick = () => showObjective(b.dataset.obj, kid));
  let tmr; document.getElementById('cq').oninput = e => { clearTimeout(tmr); tmr = setTimeout(() => { CUR.q = e.target.value; renderCurriculum(); const i = document.getElementById('cq'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 250); };
  document.getElementById('cdiv').onchange = e => { CUR.div = e.target.value; renderCurriculum(); };
  document.getElementById('ckid').onchange = e => { CUR.kid = e.target.value; renderCurriculum(); };
  const cd = document.getElementById('clrDom'); if (cd) cd.onclick = () => { CUR.dom = 'All'; renderCurriculum(); };
}

/* ---------- parent: school links ---------- */
const PERM_LABELS = { schoolEvidence: ['Learning done in school mode', 'Always shared with a linked school.'], familyEvidence: ['Learning done at home', 'Lets the teacher see progress from family mode too.'], journalShared: ['Journal entries marked “Family and school”', 'Only entries the child or you chose to share.'], a11y: ['Accessibility settings', 'So the teacher can match how the child learns best.'] };
const classCode = () => 'WF-' + Math.random().toString(36).slice(2, 6).toUpperCase() + Math.floor(10 + Math.random() * 89);
function renderSchools() {
  const links = H.links;
  main().innerHTML = `${header('SCHOOL LINKS', 'Family and school, one identity', 'A school can only see a child after you approve the link, and only what you allow. You can change or remove a link at any time.')}
  <div class="two"><div class="card"><h3>Link a child to a class</h3><form id="lf"><div class="field"><label for="lc">Child</label><select id="lc">${H.children.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></div><div class="field"><label for="lk">Class code from the school</label><input id="lk" required placeholder="WF-ABCD12" autocomplete="off"></div><p class="gate-msg smallprint" aria-live="polite"></p><button class="btn">Find class</button></form></div>
  <div class="card soft"><h3>Try it with a demo school</h3><p>Real schools join with their own accounts in a later phase. For now you can create a demo school here to see exactly how linking, permissions and the teacher view work.</p><button class="btn secondary" id="demoSchool">Create a demo school</button>
  ${H.schools.length ? `<div class="list" style="margin-top:10px">${H.schools.map(s => `<div class="rowcard"><div><strong>${esc(s.name)}</strong><p class="smallprint">${s.classes.map(k => `${esc(k.name)}: <code>${k.code}</code>`).join(' · ')}</p></div><button class="link-btn" data-rms="${s.id}">remove</button></div>`).join('')}</div><p class="smallprint">Sign in as the teacher from the “Who’s exploring?” screen.</p>` : ''}</div></div>
  <div class="card"><h3>Links</h3>${links.length ? `<div class="list">${links.map(l => { const c = child(l.childId), s = H.schools.find(x => x.id === l.schoolId), k = s && s.classes.find(x => x.id === l.classId); if (!c || !s) return '';
    return `<div class="rowcard link-row"><div><strong>${esc(c.name)} → ${esc(s.name)}${k ? ', ' + esc(k.name) : ''}</strong><p class="smallprint">${l.status === 'approved' ? '✓ Approved ' + nice(l.date) : '⏳ Waiting for your approval'}</p>
      <div class="perm-list">${Object.entries(PERM_LABELS).map(([p, [lab, d]]) => `<label class="perm"><input type="checkbox" data-perm="${p}" data-link="${l.id}" ${l.perms[p] ? 'checked' : ''} ${p === 'schoolEvidence' ? 'disabled' : ''}> <span><strong>${lab}</strong><small>${d}</small></span></label>`).join('')}</div></div>
      <div class="col-btns">${l.status === 'pending' ? `<button class="btn small" data-approve="${l.id}">Approve</button>` : ''}<button class="btn secondary small" data-unlink="${l.id}">${l.status === 'pending' ? 'Decline' : 'Unlink'}</button></div></div>`; }).join('')}</div>` : '<p class="muted">No school links yet.</p>'}</div>`;
  document.getElementById('lf').onsubmit = e => {
    e.preventDefault(); const code = document.getElementById('lk').value.trim().toUpperCase(); const cid = document.getElementById('lc').value; const msg = document.querySelector('.gate-msg');
    let found = null; H.schools.forEach(s => s.classes.forEach(k => { if (k.code === code) found = { s, k }; }));
    if (!found) { msg.textContent = 'No class with that code. Real school codes work once schools have accounts; for now, create a demo school.'; return; }
    if (H.links.some(l => l.childId === cid && l.classId === found.k.id)) { msg.textContent = 'Already linked to that class.'; return; }
    H.links.push({ id: uid(), childId: cid, schoolId: found.s.id, classId: found.k.id, status: 'pending', date: new Date().toISOString(), perms: { schoolEvidence: true, familyEvidence: false, journalShared: false, a11y: true } });
    audit(`Link requested: ${child(cid).name} → ${found.s.name}`); saveH(); renderSchools(); toast('Review the permissions, then approve');
  };
  document.getElementById('demoSchool').onclick = () => openModal(`<h2>Create a demo school</h2><form id="sf"><div class="field"><label for="sn">School name</label><input id="sn" required value="Maple Grove Primary (demo)"></div><div class="field"><label for="sk">First class</label><input id="sk" required value="Year 2 Oak"></div><div class="field"><label for="sp">Teacher PIN (4 to 8 digits)</label><input id="sp" required type="password" inputmode="numeric" pattern="[0-9]{4,8}"></div><button class="btn">Create</button></form>`, m => m.querySelector('#sf').onsubmit = async e => {
    e.preventDefault(); H.schools.push({ id: uid(), name: m.querySelector('#sn').value.trim(), teacherPinHash: await hashPin(m.querySelector('#sp').value), classes: [{ id: uid(), name: m.querySelector('#sk').value.trim(), code: classCode() }] });
    audit('Demo school created'); saveH(); closeModal(); renderSchools(); shell();
  });
  main().querySelectorAll('[data-rms]').forEach(b => b.onclick = () => confirmBox('Remove this demo school?', 'Remove', () => { H.schools = H.schools.filter(s => s.id !== b.dataset.rms); H.links = H.links.filter(l => l.schoolId !== b.dataset.rms); H.children.forEach(c => { if (!childLinks(c.id).length) c.mode = 'family'; }); audit('Demo school removed'); saveH(); renderSchools(); shell(); }, 'Its links and assignments are removed. Learning done in school mode stays in each child’s own record.'));
  main().querySelectorAll('[data-perm]').forEach(i => i.onchange = () => { const l = H.links.find(x => x.id === i.dataset.link); l.perms[i.dataset.perm] = i.checked; audit(`School permission ${i.dataset.perm} ${i.checked ? 'allowed' : 'removed'} for ${child(l.childId).name}`); saveH(); toast('Permission updated'); });
  main().querySelectorAll('[data-approve]').forEach(b => b.onclick = () => { const l = H.links.find(x => x.id === b.dataset.approve); l.status = 'approved'; l.date = new Date().toISOString(); audit(`Link approved: ${child(l.childId).name}`); saveH(); renderSchools(); toast('Link approved. School mode is now available.'); });
  main().querySelectorAll('[data-unlink]').forEach(b => b.onclick = () => confirmBox('Remove this link?', 'Remove link', () => { const l = H.links.find(x => x.id === b.dataset.unlink); H.links = H.links.filter(x => x.id !== l.id); const c = child(l.childId); if (c && !childLinks(c.id).length) c.mode = 'family'; audit(`Link removed: ${c ? c.name : ''}`); saveH(); renderSchools(); }, 'The school will no longer see anything. Learning already recorded stays in the child’s own record.'));
}

/* ---------- parent: privacy ---------- */
function renderPrivacy() {
  main().innerHTML = `${header('PRIVACY AND DATA', 'Your family’s data', 'Children’s data is kept to what learning needs. Nothing is sold or used for advertising, and there are no public profiles.')}
  <div class="two"><div class="card"><h3>Where it is kept</h3><p>${STORE.mode === 'cloud' ? 'In this site’s database, in a private area that only your signed-in account can read. A copy is kept in this browser so it works if the connection drops.' : 'In this browser on this device only. Clearing browser data removes it.'}</p>
    <h3>What is kept</h3><ul class="plain"><li>Household name, grown-up first names and a scrambled PIN</li><li>Each child’s first name, optional birth year, avatar, settings and controls</li><li>Learning evidence: which experience, which objective, how many answers were right, when</li><li>Journal entries and pictures the child or you add</li><li>An activity log of important changes</li></ul>
    <h3>What is not kept</h3><ul class="plain"><li>No surnames, addresses, school records or contact details</li><li>No voice recordings, location or contacts</li><li>The help panel sends only the activity and the question, never the child’s name</li></ul></div>
  <div class="card"><h3>Export or delete</h3><div class="row-btns"><button class="btn secondary" id="expAll">Export everything</button><button class="btn danger" id="delAll">Delete the whole household</button></div>
    <p class="smallprint">Delete a single child from their Settings → Data tab.</p>
    <h3 style="margin-top:16px">Activity log</h3><div class="list audit">${H.audit.slice(-40).reverse().map(a => `<div class="evrow"><span>${esc(a.what)}</span><span class="smallprint">${esc(a.who)} · ${niceTime(a.t)}</span></div>`).join('') || '<p class="muted">Nothing yet.</p>'}</div></div></div>`;
  document.getElementById('expAll').onclick = () => exportBox({ household: H, records: Object.fromEntries(H.children.map(c => [c.name, rec(c.id)])) }, 'Whole household');
  document.getElementById('delAll').onclick = () => confirmBox('Delete the whole household?', 'Delete everything', async () => {
    for (const c of H.children.slice()) { const r = rec(c.id); for (const j of r.journal) if (j.img && j.img.startsWith('media:')) await STORE.del('media-' + j.img.slice(6)); await STORE.del('child-' + c.id); delete REC[c.id]; }
    await STORE.del('household'); H = null; SESSION = { role: null }; toast('Everything deleted'); go('start');
  }, 'Every child profile, journal, picture and learning record is removed. This cannot be undone.');
}

/* ---------- teacher ---------- */
const mySchool = () => H.schools.find(s => s.id === SESSION.schoolId);
const studentsOf = (classId) => H.links.filter(l => l.status === 'approved' && l.schoolId === SESSION.schoolId && (!classId || l.classId === classId)).map(l => ({ l, c: child(l.childId) })).filter(x => x.c);
function renderSchool() {
  const s = mySchool(); if (!s) return go('start');
  const st = studentsOf();
  main().innerHTML = `${header('SCHOOL SPACE', esc(s.name), 'You see only children whose families approved a link, and only what each family allowed.')}
  <div class="stats"><div class="metric"><b>${s.classes.length}</b><span>classes</span></div><div class="metric"><b>${st.length}</b><span>linked learners</span></div><div class="metric"><b>${H.assignments.filter(a => s.classes.some(k => k.id === a.classId)).length}</b><span>assignments</span></div></div>
  ${s.classes.map(k => { const ks = studentsOf(k.id); const as = H.assignments.filter(a => a.classId === k.id);
    return `<div class="card"><div class="section-head tight"><div><h3>${esc(k.name)}</h3><p class="smallprint">Class code for families: <code>${k.code}</code></p></div><button class="btn small" data-assign="${k.id}">Set an experience</button></div>
    <h4>Learners</h4>${ks.length ? `<div class="who-grid small">${ks.map(({ c }) => `<a class="who" href="#student-${c.id}">${childAvatar(c, 56)}<strong>${esc(c.name)}</strong></a>`).join('')}</div>` : '<p class="muted">No learners yet. Families link with the class code above.</p>'}
    ${window.HW ? HW.teacherBlock(k) : ''}
    <h4>Assignments</h4>${as.length ? `<div class="list">${as.slice().reverse().map(a => { const done = ks.filter(({ c }) => rec(c.id).sessions.some(x => x.exp === a.activity && x.date > a.date && x.ctx === 'school')).length; return `<div class="rowcard"><div><strong>${actById[a.activity].emoji} ${esc(actTitle(actById[a.activity]))}</strong><p class="smallprint">Set ${nice(a.date)}${a.note ? ' · ' + esc(a.note) : ''} · ${done}/${ks.length} done in school mode</p></div><button class="link-btn" data-unassign="${a.id}">remove</button></div>`; }).join('')}</div>` : '<p class="muted">None yet.</p>'}</div>`; }).join('')}
  <div class="row-btns"><button class="btn secondary" id="addClass">+ Add a class</button></div>`;
  main().querySelectorAll('[data-assign]').forEach(b => b.onclick = () => openModal(`<h2>Set an experience</h2><form id="asf"><div class="field"><label for="aa">Experience</label><select id="aa">${ACTS.map(a => `<option value="${a.id}">${a.emoji} ${esc(actTitle(a))} (${esc(a.meta.type)})</option>`).join('')}</select></div><div class="field"><label for="an">Note for learners (optional)</label><input id="an" maxlength="120"></div><p class="smallprint">It appears first in each learner’s suggestions while they are in school mode.</p><button class="btn">Set</button></form>`, m => m.querySelector('#asf').onsubmit = e => { e.preventDefault(); H.assignments.push({ id: uid(), classId: b.dataset.assign, activity: m.querySelector('#aa').value, note: m.querySelector('#an').value.trim(), date: new Date().toISOString() }); audit('Assignment set'); saveH(); closeModal(); renderSchool(); }));
  window.HW && HW.bindTeacher(main(), renderSchool);
  main().querySelectorAll('[data-unassign]').forEach(b => b.onclick = () => { H.assignments = H.assignments.filter(a => a.id !== b.dataset.unassign); saveH(); renderSchool(); });
  document.getElementById('addClass').onclick = () => openModal(`<h2>Add a class</h2><form id="kf"><div class="field"><label for="kn">Class name</label><input id="kn" required maxlength="40"></div><button class="btn">Add</button></form>`, m => m.querySelector('#kf').onsubmit = e => { e.preventDefault(); s.classes.push({ id: uid(), name: m.querySelector('#kn').value.trim(), code: classCode() }); saveH(); closeModal(); renderSchool(); });
}
function renderStudent(id) {
  const c = child(id); const l = c && linkFor(id, SESSION.schoolId); if (!l) return go('school');
  const evs = visibleEvents(id); const objs = [...new Set(evs.map(e => e.o))].filter(o => objById[o]).map(o => [o, progress(id, o, evs)]).sort((a, b) => b[1].stage - a[1].stage);
  const sess = rec(id).sessions.filter(s => s.ctx === 'school' || l.perms.familyEvidence);
  const jr = visibleJournal(id).slice(-4).reverse();
  const summary = `${c.name}: ${objs.length} objectives with evidence. Shown independently: ${objs.filter(([, p]) => p.stage >= 3).map(([o]) => objById[o].objective).slice(0, 5).join('; ') || 'none yet'}. Growing: ${objs.filter(([, p]) => p.stage > 0 && p.stage < 3).map(([o]) => objById[o].objective).slice(0, 5).join('; ') || 'none yet'}.`;
  main().innerHTML = `<a class="btn secondary small" href="#school">← School space</a><div class="kid-head big">${childAvatar(c, 72)}<div>${header('LEARNER', esc(c.name), `Shared by the family: ${Object.entries(PERM_LABELS).filter(([p]) => l.perms[p]).map(([, [lab]]) => lab.toLowerCase()).join(', ')}.`)}</div></div>
  ${l.perms.a11y ? `<div class="notice">♿ Learns best with: ${Object.entries({ contrast: 'high contrast', dyslexia: 'easy-read font', reduceMotion: 'less movement', lowStim: 'calmer screens', autoRead: 'read-aloud', captions: 'captions', bigTargets: 'bigger buttons' }).filter(([k]) => c.a11y[k]).map(([, v]) => v).join(', ') || 'standard settings'}${c.a11y.textSize > 100 ? ', text at ' + c.a11y.textSize + '%' : ''}.</div>` : ''}
  ${H.context ? `<p class="smallprint">Described against: <strong>${esc(H.context.curriculum)}</strong> (a guide, not an official mapping).</p>` : ''}
  <div class="two"><div class="card"><h3>Life skills in the world</h3>${(() => { const sm = SIM.summary(id); const jobs = Object.entries(sm.jobs); return `<div class="list"><div class="rowcard"><div><strong>👛 Pretend money</strong><p class="smallprint">${sm.wallet == null ? 'Not used yet' : SIM.fmt(sm.wallet) + ' · ' + sm.receipts + ' shopping trips'}</p></div></div><div class="rowcard"><div><strong>🍕 Pizza parlour jobs</strong><p class="smallprint">${jobs.length ? jobs.map(([k, n]) => `${k}: ${n} shift${n > 1 ? 's' : ''}`).join(' · ') : 'No shifts yet'}</p></div></div><div class="rowcard"><div><strong>🐾 Pet care</strong><p class="smallprint">${sm.pet ? esc(sm.pet.name) + ' the ' + sm.pet.kind : 'No pet chosen yet'}</p></div></div></div><p class="smallprint">All money is pretend. Nothing can be bought for real.</p>`; })()}</div>
    <div class="card"><h3>Coming back to remember</h3>${(() => { const due = reviewsDue(id, 5); return due.length ? `<div class="list">${due.map(d => `<div class="rowcard"><div><strong>${d.act.emoji} ${esc(actTitle(d.act))}</strong><p class="smallprint">${esc(objById[d.o].objective.slice(0, 90))} · shown on ${d.days} day${d.days > 1 ? 's' : ''}, last ${d.ago} days ago</p></div></div>`).join('')}</div>` : '<p class="smallprint">Nothing due. Skills come back for a quick review after 1, 3, 7, 14 and 30 days, which helps them stick.</p>'; })()}</div></div>
  <div class="two"><div class="card"><h3>Across the seven domains</h3>${coverageBars(id)}</div>
    <div class="card"><div class="section-head tight"><h3>Summary</h3><button class="btn secondary small" id="cpSum">Copy</button></div><p>${esc(summary)}</p><button class="btn secondary small" id="obsT">Record an observation</button></div></div>
  <div class="card"><h3>Objectives with evidence</h3>${objs.length ? `<div class="list">${objs.map(([o, p]) => `<button class="rowcard objbtn" data-obj="${o}"><div><span class="chip">${esc(divById[objById[o].division].name)}</span><p style="margin:4px 0 0">${esc(objById[o].objective)}</p></div>${stageChip(p)}</button>`).join('')}</div>` : '<p class="muted">No shared evidence yet.</p>'}</div>
  <div class="two"><div class="card"><h3>Recent activity</h3>${sess.slice(-8).reverse().map(s => `<div class="evrow"><span>${actById[s.exp] ? actById[s.exp].emoji + ' ' + esc(actTitle(actById[s.exp])) : 'Project'}${s.n ? ` · ${s.ok}/${s.n}` : ''}</span><span class="smallprint">${s.ctx === 'school' ? '🏫' : '🏡'} ${niceTime(s.date)}</span></div>`).join('') || '<p class="muted">Nothing shared yet.</p>'}</div>
    <div class="card"><h3>Shared journal</h3>${jr.length ? jr.map(e => `<div class="journal-item">${journalEntryHtml(e, id, true)}</div>`).join('') : `<p class="muted">${l.perms.journalShared ? 'No entries shared with school yet.' : 'The family has not shared the journal.'}</p>`}</div></div>`;
  main().querySelectorAll('[data-obj]').forEach(b => b.onclick = () => showObjective(b.dataset.obj, id));
  document.getElementById('obsT').onclick = () => observationForm(id, '', () => renderStudent(id));
  document.getElementById('cpSum').onclick = async () => { try { await navigator.clipboard.writeText(summary); toast('Copied'); } catch (e) { toast('Select the text to copy it'); } };
  audit(`Teacher viewed ${c.name}`);
  hydrateMedia(main());
}

/* ---------- about ---------- */
function renderAbout() {
  main().innerHTML = `${header('ABOUT', PRODUCT_NAME + ' (working name)', 'A continuous learning universe from early childhood through adolescence, for families and schools.')}
  <div class="two"><div class="card"><h3>What works now</h3><ul class="plain"><li>Households with several children, a grown-up PIN and saved progress</li><li>Seven environments, three destinations and 21 learning experiences</li><li>Evidence-based progress through five stages with a confidence level</li><li>Family and school mode on one identity, with parent-approved school links</li><li>Journal, room, avatar creator, adolescent workspace and projects</li><li>Accessibility settings, three interface languages and a bounded help panel</li></ul></div>
  <div class="card"><h3>Coming with full accounts</h3><ul class="plain"><li>Separate logins for each grown-up, teacher and older child</li><li>Real schools and friend connections between families</li><li>Expert review of the curriculum, safeguarding and accessibility</li></ul><p class="smallprint">Curriculum: ${esc(C.metadata.title)}, version ${esc(C.metadata.version)}. ${esc(C.safeguarding.messaging)}</p></div></div>`;
}

/* ---------- where the family lives and learns (country, region, language, time zone, curriculum) ---------- */
const PLACES = [
  ['GB-ENG', 'England', 'GBP', 'England: National Curriculum'], ['GB-SCT', 'Scotland', 'GBP', 'Scotland: Curriculum for Excellence'], ['GB-WLS', 'Wales', 'GBP', 'Curriculum for Wales'], ['GB-NIR', 'Northern Ireland', 'GBP', 'Northern Ireland Curriculum'],
  ['IE', 'Ireland', 'EUR', 'Ireland: Primary Curriculum Framework'], ['US', 'United States', 'USD', 'US state standards (Common Core)'], ['CA', 'Canada', 'CAD', 'Canada: provincial curriculum'], ['AU', 'Australia', 'AUD', 'Australian Curriculum'], ['NZ', 'New Zealand', 'NZD', 'New Zealand Curriculum'],
  ['ZA', 'South Africa', 'ZAR', 'South Africa: CAPS'], ['NG', 'Nigeria', 'NGN', 'Nigeria: NERDC Basic Education'], ['IN', 'India', 'INR', 'India: NCERT / CBSE'], ['FR', 'France', 'EUR', 'France: programmes de l’Éducation nationale'], ['ES', 'Spain', 'EUR', 'Spain: LOMLOE'], ['DE', 'Germany', 'EUR', 'Germany: Lehrplan of your Land'], ['XX', 'Somewhere else', 'GBP', 'Other']
];
const EXTRA_CURRICULA = ['International Baccalaureate (PYP / MYP)', 'Cambridge International', 'Montessori', 'Home education (our own plan)'];
function contextForm(after) {
  const c0 = H.context || {}; const tz = c0.tz || (Intl.DateTimeFormat().resolvedOptions().timeZone || '');
  const guess = c0.country || ({ GB: 'GB-ENG', US: 'US', IE: 'IE', CA: 'CA', AU: 'AU', NZ: 'NZ', ZA: 'ZA', NG: 'NG', IN: 'IN', FR: 'FR', ES: 'ES', DE: 'DE' })[(navigator.language.split('-')[1] || '').toUpperCase()] || 'GB-ENG';
  const zones = [...new Set([tz, ...(Intl.supportedValuesOf ? Intl.supportedValuesOf('timeZone') : [])])].filter(Boolean);
  openModal(`<h2>Where you live and learn</h2><p class="smallprint">This shapes money in the shops, which curriculum the learning record is described against, and the time zone for reminders. No street address or GPS is ever asked for.</p>
    <form id="cxf"><div class="two"><div class="field"><label for="cxc">Country or nation</label><select id="cxc">${PLACES.map(p => `<option value="${p[0]}" ${p[0] === guess ? 'selected' : ''}>${p[1]}</option>`).join('')}</select></div>
    <div class="field"><label for="cxt">Town or region (optional)</label><input id="cxt" maxlength="40" value="${esc(c0.town || '')}" placeholder="e.g. Manchester, or North West"></div></div>
    <div class="two"><div class="field"><label for="cxk">Curriculum</label><select id="cxk"></select></div><div class="field"><label for="cxm">Money in the shops</label><select id="cxm">${Object.keys(SIM.CUR).map(k => `<option>${k}</option>`).join('')}</select></div></div>
    <div class="two"><div class="field"><label for="cxz">Time zone</label><select id="cxz">${zones.map(z => `<option ${z === tz ? 'selected' : ''}>${esc(z)}</option>`).join('')}</select></div>
    <div class="field"><label for="cxh">Home setting</label><select id="cxh">${['City', 'Town', 'Village', 'Countryside', 'Island or coast'].map(h => `<option ${h === c0.setting ? 'selected' : ''}>${h}</option>`).join('')}</select></div></div>
    <div class="field"><label for="cxl">Main language at home</label><input id="cxl" maxlength="30" value="${esc(c0.homeLang || (H.interfaceLanguage || 'English'))}"></div>
    <p class="smallprint">Wonderfield’s learning objectives are a general framework. Matching them to your curriculum is a guide, not an official mapping, until education experts review it.</p>
    <div class="row-btns"><button class="btn">Save</button></div></form>`, m => {
    const $ = s2 => m.querySelector(s2); const fill = () => { const pl = PLACES.find(p => p[0] === $('#cxc').value); const opts = [pl[3], ...EXTRA_CURRICULA].filter((v, i, a) => a.indexOf(v) === i); $('#cxk').innerHTML = opts.map(o => `<option ${o === c0.curriculum ? 'selected' : ''}>${esc(o)}</option>`).join(''); if (!c0.currency || $('#cxc').value !== c0.country) $('#cxm').value = pl[2]; else $('#cxm').value = c0.currency; };
    $('#cxc').onchange = fill; fill();
    $('#cxf').onsubmit = e => { e.preventDefault(); H.context = { country: $('#cxc').value, town: $('#cxt').value.trim(), curriculum: $('#cxk').value, currency: $('#cxm').value, tz: $('#cxz').value, setting: $('#cxh').value, homeLang: $('#cxl').value.trim() }; audit('Updated where the family lives and learns'); saveH(); closeModal(); toast('Saved. Shops now use ' + SIM.fmt(150) + '-style prices.'); after && after(); };
  }, 'wide');
}
