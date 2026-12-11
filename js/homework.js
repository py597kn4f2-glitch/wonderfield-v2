/* Homework: set by Ms Rivera at the end of a school day in the world, or by a linked teacher in the school space.
   The child does it at home, hands it in (Ms Rivera: in the classroom tray next school day; a real class: Submit),
   and gets it back marked with stars and a comment. Grown-ups see the status in Household. */
window.HW = (function () {
  const X = () => SIM._;
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const gameDay = id => { try { return iso(LIFE.now(id ? child(id) : child())); } catch (e) { return iso(new Date()); } };
  const isMe = id => SESSION.role === 'child' && child() && child().id === id;
  const realDay = () => iso(new Date());
  const nextSchoolDay = from => { const d = new Date(from + 'T12:00:00'); do d.setDate(d.getDate() + 1); while (d.getDay() === 0 || d.getDay() === 6); return iso(d); };
  const dayName = ds => new Date(ds + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' });
  const stars = n => '⭐'.repeat(n) + '☆'.repeat(3 - n);
  const KIND = { quiz: 'Questions', written: 'Writing task', reading: 'Reading log' };
  const SUBJ_EMOJI = { Maths: '🔢', English: '📚', Reading: '📖', Science: '🔬', Topic: '🌍', Other: '📁' };

  /* ---------- storage ---------- */
  const mine = () => { const s = X().S(); s.hw = s.hw || []; return s; };
  const hwH = () => { H.homework = H.homework || []; H.hwSubs = H.hwSubs || []; return H; };
  const classIdsOf = id => childLinks(id).map(l => l.classId);
  const classHw = id => { hwH(); const ks = classIdsOf(id); return H.homework.filter(h => ks.includes(h.classId)); };
  const subOf = (hwId, id) => hwH().hwSubs.find(x => x.hwId === hwId && x.childId === id);
  const teacherName = h => { const sc = H.schools.find(s => s.classes.some(k => k.id === h.classId)); const k = sc && sc.classes.find(k => k.id === h.classId); return (k ? k.name : 'your class') + (sc ? ', ' + sc.name : ''); };

  /* Ms Rivera marks work the school day after it is handed in */
  function riveraMark(h, today) { const sb = h.sub; if (!sb || !sb.handed || sb.mark || sb.handedDay === today) return false;
    const r = sb.n ? sb.ok / sb.n : 1, st = r >= 0.8 ? 3 : r >= 0.5 ? 2 : 1, wrong = (sb.answers || []).filter(a => !a.right);
    const praise = st === 3 ? ['Brilliant work', 'Super effort', 'Fantastic', 'Excellent thinking'] : st === 2 ? ['Good work', 'Nice try', 'Well done for having a go'] : ['Thank you for trying', 'Good effort'];
    let fb = `${praise[Math.random() * praise.length | 0]} on ${h.topic.toLowerCase()}!`;
    if (wrong.length) fb += ` Have another look at: ${wrong.slice(0, 2).map(a => `“${(q0 => q0.length > 80 ? q0.slice(0, 78) + '…' : q0)(a.q.split('\n')[0])}” (answer: ${a.right_a})`).join(' and ')}.`;
    else fb += ' Every answer was right.';
    if (sb.late) fb += ' Thank you for bringing it in. Try to hand it in on time next time.';
    sb.mark = st; sb.feedback = fb; sb.markedAt = new Date().toISOString(); sb.by = 'Ms Rivera'; return true; }

  /* everything for this child, newest first, with a status */
  function list(id) { id = id || child().id; const out = [], today = gameDay(id), rToday = realDay();
    let changed = 0; const s = isMe(id) ? mine() : (rec(id).sim || {}); (s.hw || []).forEach(h => { if (riveraMark(h, today)) changed++; out.push({ ...h, src: 'rivera', from: 'Ms Rivera', today }); });
    if (changed && isMe(id)) { X().save(); toast(`📁 Ms Rivera gave back ${changed} marked homework.`); }
    classHw(id).forEach(h => out.push({ ...h, src: 'class', from: teacherName(h), sub: subOf(h.id, id), today: rToday }));
    out.forEach(h => { const sb = h.sub; h.status = !sb || !sb.at ? (h.today > h.due ? 'late' : sb && sb.draft ? 'draft' : 'todo') : sb.mark ? 'marked' : sb.handed ? 'handed' : 'done'; });
    return out.sort((a, b) => (b.setOn || '').localeCompare(a.setOn || '')); }
  const STATUS = { todo: ['To do', 'chip'], draft: ['Started', 'chip'], late: ['Late: please do it', 'chip warn'], done: ['Done: hand it in at school', 'chip'], handed: ['Handed in', 'chip ok'], marked: ['Marked', 'chip ok'] };
  const open = id => list(id).filter(h => ['todo', 'draft', 'late', 'done'].includes(h.status));

  /* ---------- Ms Rivera sets homework at home time from today's lessons ---------- */
  function fromSchool(topics) { const s = mine(), today = gameDay(); if (s.hwSetDay === today) return 0; const b = X().band(); let n = 0;
    Object.entries(topics || {}).forEach(([subj, topic]) => { if (!['Maths', 'English'].includes(subj)) return;
      s.hw.push({ id: uid(), subj, topic, band: b, kind: 'quiz', title: `${subj}: ${topic}`, prompt: `Practise what we learned today. Five questions on ${topic.toLowerCase()}.`, setOn: today, due: nextSchoolDay(today) }); n++; });
    if (n) { s.hwSetDay = today; s.hw = s.hw.slice(-40); X().save(); }
    return n; }

  /* ---------- handing in at school (register or the homework tray) ---------- */
  function handIn() { const s = mine(), today = gameDay(); let n = 0, missing = 0;
    s.hw.forEach(h => { const sb = h.sub; if (sb && sb.at && !sb.handed) { sb.handed = true; sb.handedDay = today; sb.late = today > h.due; n++; } else if ((!sb || !sb.at) && h.due <= today) missing++; });
    if (n) X().save(); return { n, missing }; }
  function tray() { const { n, missing } = handIn(); const msg = n ? `You put ${n} piece${n > 1 ? 's' : ''} of homework in the tray. Ms Rivera says: “Thank you! I’ll mark ${n > 1 ? 'them' : 'it'} tonight.”` : missing ? `Your homework isn’t done yet. Ms Rivera says: “Please do it at home tonight and bring it in tomorrow.”` : 'There’s no homework to hand in right now.';
    openModal(`${X().head('SCHOOL · HOMEWORK TRAY', '📥 Hand in homework', msg)}<div class="row-btns"><button class="btn" data-hwf>Open my homework folder</button><button class="btn secondary" data-x>Close</button></div>`, m => { m.querySelector('[data-hwf]').onclick = () => folder(); m.querySelector('[data-x]').onclick = closeModal; }); if (n) { sfx('pop'); } }

  /* ---------- the child's homework folder ---------- */
  function folder() { const L = list(), today = gameDay();
    const row = h => { const [lab, cls] = STATUS[h.status]; const sb = h.sub || {};
      return `<div class="rowcard hw-row"><div><strong>${SUBJ_EMOJI[h.subj] || '📁'} ${esc(h.title)}</strong><p class="smallprint">From ${esc(h.from)} · ${KIND[h.kind] || 'Task'} · due ${esc(dayName(h.due))}${h.due === h.today ? ' (today)' : ''}</p>${h.prompt ? `<p class="smallprint">${esc(h.prompt)}</p>` : ''}
        ${sb.at && sb.n ? `<p class="smallprint">You got ${sb.ok} of ${sb.n}.</p>` : ''}${h.status === 'marked' ? `<div class="hw-fb"><strong>${stars(sb.mark)} ${esc(sb.by || 'Your teacher')} says:</strong> ${esc(sb.feedback || '')}</div>` : ''}<span class="${cls}">${lab}</span></div>
        <div class="row-btns">${['todo', 'draft', 'late'].includes(h.status) ? `<button class="btn small" data-do="${h.id}">${h.status === 'draft' ? 'Carry on' : 'Do it'}</button>` : ''}${h.status === 'done' && h.src === 'rivera' ? '<span class="smallprint">🎒 In your book bag</span>' : ''}${sb.at ? `<button class="btn secondary small" data-see="${h.id}">See my work</button>` : ''}</div></div>`; };
    const todo = L.filter(h => ['todo', 'draft', 'late', 'done'].includes(h.status)), back = L.filter(h => ['handed', 'marked'].includes(h.status)).slice(0, 12);
    openModal(`${X().head('MY HOMEWORK FOLDER', '📁 Homework', todo.length ? `${todo.filter(h => h.status !== 'done').length} to do. Homework is done at home, then handed in.` : 'All done! Nothing to do right now.')}
      <h3>To do</h3>${todo.length ? `<div class="list">${todo.map(row).join('')}</div>` : '<p class="muted">Nothing to do. 🎉</p>'}
      <h3>Handed in and marked</h3>${back.length ? `<div class="list">${back.map(row).join('')}</div>` : '<p class="muted">Nothing handed in yet.</p>'}
      <p class="smallprint">Ms Rivera’s homework goes in your book bag and you hand it in at school, in the tray on her desk. Homework from a real class link is sent to your teacher when you press Submit.</p>`, m => {
      m.querySelectorAll('[data-do]').forEach(b => b.onclick = () => doIt(b.dataset.do));
      m.querySelectorAll('[data-see]').forEach(b => b.onclick = () => seeWork(L.find(h => h.id === b.dataset.see))); }, 'wide'); }

  function seeWork(h) { const sb = h.sub || {};
    openModal(`${X().head('MY HOMEWORK', esc(h.title), `Done ${sb.at ? niceTime(sb.at) : ''}${sb.late ? ' (late)' : ''}`)}${sb.answers ? `<ol class="hw-ans">${sb.answers.map(a => `<li><span>${esc(a.q)}</span><strong class="${a.right ? 'ok' : 'no'}">${a.right ? '✓' : '✗'} ${esc(a.a)}</strong>${a.right ? '' : `<small>Answer: ${esc(a.right_a)}</small>`}</li>`).join('')}</ol>` : ''}${sb.text ? `<div class="hw-text">${esc(sb.text)}</div>` : ''}${sb.book ? `<p><strong>Book:</strong> ${esc(sb.book)}${sb.pages ? ' · ' + esc(sb.pages) + ' pages' : ''}</p>` : ''}
      ${sb.mark ? `<div class="hw-fb"><strong>${stars(sb.mark)} ${esc(sb.by || 'Your teacher')} says:</strong> ${esc(sb.feedback || '')}</div>` : ''}<div class="row-btns"><button class="btn secondary" data-back>← My folder</button></div>`, m => m.querySelector('[data-back]').onclick = folder, 'wide'); }

  function find(id) { return list().find(h => h.id === id); }
  function saveSub(h, sub) { if (h.src === 'rivera') { const s = mine(); const it = s.hw.find(x => x.id === h.id); it.sub = { ...(it.sub || {}), ...sub }; X().save(); }
    else { hwH(); let sb = subOf(h.id, child().id); if (!sb) { sb = { id: uid(), hwId: h.id, childId: child().id }; H.hwSubs.push(sb); } Object.assign(sb, sub); saveH(); } }
  const finishBtn = h => h.src === 'rivera' ? '🎒 Put it in my book bag' : '📤 Submit to my teacher';
  function finished(h, sub) { const late = h.today > h.due; saveSub(h, { ...sub, at: new Date().toISOString(), draft: false, ...(h.src === 'class' ? { handed: true, late } : {}) });
    try { X().journal(`Homework: ${h.title}`, sub.n ? `Did my homework: ${sub.ok} of ${sub.n}.` : 'Did my homework.', 'Homework', h.obj ? [h.obj] : [], sub.n ? { ok: sub.ok, n: sub.n } : null, '📁'); } catch (e) {}
    X().celebrate(h.src === 'rivera' ? 'Homework done!' : 'Homework submitted!');
    openModal(`${X().head('HOMEWORK', h.src === 'rivera' ? '🎒 In your book bag' : '📤 Sent to your teacher', h.src === 'rivera' ? `Hand it in at school ${h.due === h.today ? 'today' : 'on ' + dayName(h.due)}: put it in the tray on Ms Rivera’s desk. She’ll mark it and give it back.` : `${esc(h.from)} can now see your work. You’ll see their stars and comment in your folder.`)}<div class="row-btns"><button class="btn" data-f>My homework folder</button><button class="btn secondary" data-x>Close</button></div>`, m => { m.querySelector('[data-f]').onclick = folder; m.querySelector('[data-x]').onclick = closeModal; }); }

  function doIt(id) { const h = find(id); if (!h) return; const c = child();
    if (h.kind === 'quiz') { const G = window.LESSONS_GEN; const band = h.band || X().band(); const L = G ? G.byTopic(h.subj === 'English' ? 'English' : 'Maths', band, h.topic, X().S(), 5) : { Q: [], teach: '' }; h.obj = L.obj;
      let i = 0, ok = 0; const answers = [];
      openModal(`${X().head('HOMEWORK · ' + h.subj.toUpperCase(), `${SUBJ_EMOJI[h.subj] || '📁'} ${esc(h.topic)}`, `${esc(L.teach || '')} From ${esc(h.from)}.`)}<div data-body></div>`, m => { const body = m.querySelector('[data-body]');
        const ask = () => { const [q, opts, a] = L.Q[i]; body.innerHTML = `<p class="smallprint">Question ${i + 1} of ${L.Q.length}</p><p class="quiz-q"><strong>${esc(q)}</strong></p><div class="choices">${X().shuffle(opts.map((o, j) => [o, j])).map(([o, j]) => `<button class="choice" data-j="${j}">${esc(o)}</button>`).join('')}</div><p class="smallprint">Homework is your own work: have a go, and you’ll see the answers when it comes back.</p>`;
          body.querySelectorAll('[data-j]').forEach(x => x.onclick = () => { const right = +x.dataset.j === a; if (right) ok++; answers.push({ q, a: opts[+x.dataset.j], right, right_a: opts[a] }); sfx('tap'); i++;
            if (i < L.Q.length) ask(); else { L.done && L.done(); body.innerHTML = `<p class="big-emoji">📁</p><p><strong>All ${L.Q.length} answered.</strong> Ready to hand it in?</p><div class="row-btns"><button class="btn" data-fin>${finishBtn(h)}</button></div>`; body.querySelector('[data-fin]').onclick = () => finished(h, { ok, n: L.Q.length, answers }); } }); };
        if (!L.Q.length) { body.innerHTML = '<p>Sorry, this homework could not load.</p>'; return; } ask(); }, 'wide'); return; }
    // writing task or reading log
    const sb = h.sub || {}, reading = h.kind === 'reading';
    openModal(`${X().head('HOMEWORK · ' + (KIND[h.kind] || 'TASK').toUpperCase(), `${SUBJ_EMOJI[h.subj] || '📁'} ${esc(h.title)}`, `From ${esc(h.from)} · due ${esc(dayName(h.due))}`)}<p>${esc(h.prompt || '')}</p>
      ${reading ? `<div class="field"><label for="hwb">Book I read</label><input id="hwb" maxlength="80" value="${esc(sb.book || '')}"></div><div class="field"><label for="hwp">How many pages?</label><input id="hwp" type="number" min="0" max="999" value="${esc(sb.pages || '')}"></div>` : ''}
      <div class="field"><label for="hwt">${reading ? 'What happened? What did you think?' : 'My answer'}</label><textarea id="hwt" rows="7" maxlength="3000">${esc(sb.text || '')}</textarea></div><p class="smallprint" data-wc></p>
      <div class="row-btns"><button class="btn" data-sub>${finishBtn(h)}</button><button class="btn secondary" data-draft>Save and finish later</button></div>`, m => {
      const t = m.querySelector('#hwt'), wc = m.querySelector('[data-wc]'); const upd = () => { const n = (t.value.trim().match(/\S+/g) || []).length; wc.textContent = `${n} word${n === 1 ? '' : 's'}`; }; t.oninput = upd; upd();
      const val = () => ({ text: t.value.trim(), ...(reading ? { book: m.querySelector('#hwb').value.trim(), pages: m.querySelector('#hwp').value } : {}) });
      m.querySelector('[data-draft]').onclick = () => { saveSub(h, { ...val(), draft: true }); toast('Saved. Carry on later from your homework folder.'); folder(); };
      m.querySelector('[data-sub]').onclick = () => { const v = val(); if ((v.text.match(/\S+/g) || []).length < 3) { toast('Write a little more first.'); t.focus(); return; } if (reading && !v.book) { toast('Write the name of your book.'); return; } finished(h, v); }; }, 'wide'); }

  /* a small card for the child's Today page */
  function todayCard() { try { const o = open(); if (!o.length) return ''; const late = o.filter(h => h.status === 'late').length, todo = o.filter(h => h.status !== 'done').length, bag = o.filter(h => h.status === 'done').length;
    return `<div class="card hw-card"><div class="section-head tight"><div><h3>📁 Homework</h3><p class="smallprint">${todo ? `${todo} to do${late ? `, ${late} late` : ''}.` : ''} ${bag ? `${bag} in your book bag to hand in.` : ''}</p></div><button class="btn small" id="hwOpen">Open my folder</button></div></div>`; } catch (e) { return ''; } }

  /* ---------- grown-up view ---------- */
  function parentCard(id) { const L = list(id).slice(0, 8); if (!L.length) return '';
    return `<div class="card"><h3>📁 Homework</h3><div class="list">${L.map(h => { const sb = h.sub || {}; return `<div class="rowcard"><div><strong>${SUBJ_EMOJI[h.subj] || '📁'} ${esc(h.title)}</strong><p class="smallprint">From ${esc(h.from)} · due ${esc(dayName(h.due))}${sb.n ? ` · ${sb.ok}/${sb.n}` : ''}${sb.mark ? ` · ${stars(sb.mark)} “${esc(sb.feedback.slice(0, 90))}”` : ''}</p></div><span class="${STATUS[h.status][1]}">${STATUS[h.status][0]}</span></div>`; }).join('')}</div></div>`; }

  /* ---------- teacher: set homework, see and mark what came in ---------- */
  function teacherBlock(k) { hwH(); const hs = H.homework.filter(h => h.classId === k.id).slice().reverse(); const ks = studentsOf(k.id);
    return `<div class="section-head tight"><h4>Homework</h4><button class="btn small secondary" data-sethw="${k.id}">Set homework</button></div>${hs.length ? `<div class="list">${hs.map(h => { const subs = H.hwSubs.filter(x => x.hwId === h.id && x.handed); const unm = subs.filter(x => !x.mark).length;
      return `<div class="rowcard"><div><strong>${SUBJ_EMOJI[h.subj] || '📁'} ${esc(h.title)}</strong><p class="smallprint">${KIND[h.kind]} · set ${esc(dayName(h.setOn))} · due ${esc(dayName(h.due))} · ${subs.length}/${ks.length} handed in${unm ? ` · <strong>${unm} to mark</strong>` : ''}</p></div><div class="row-btns"><button class="btn small" data-hwsubs="${h.id}">See work</button><button class="link-btn" data-rmhw="${h.id}">remove</button></div></div>`; }).join('')}</div>` : '<p class="muted">No homework set.</p>'}`; }

  function setForm(classId, done) { const bands = { early: 'Early (about 4 to 6)', middle: 'Middle (about 7 to 9)', older: 'Older (about 10 to 11)' }; const G = window.LESSONS_GEN;
    const tomorrow = nextSchoolDay(realDay());
    openModal(`<h2>Set homework</h2><form id="hwf"><div class="field"><label for="hk">Type</label><select id="hk"><option value="quiz">Maths or English questions (marked automatically)</option><option value="written">Writing task</option><option value="reading">Reading log</option></select></div>
      <div data-q><div class="field"><label for="hs">Subject</label><select id="hs"><option>Maths</option><option>English</option></select></div><div class="field"><label for="hb">Level</label><select id="hb">${Object.entries(bands).map(([k, v]) => `<option value="${k}" ${k === 'middle' ? 'selected' : ''}>${v}</option>`).join('')}</select></div><div class="field"><label for="ht">Topic</label><select id="ht"></select></div></div>
      <div data-w hidden><div class="field"><label for="hsw">Subject</label><select id="hsw">${['English', 'Maths', 'Science', 'Topic', 'Reading', 'Other'].map(x => `<option>${x}</option>`).join('')}</select></div><div class="field"><label for="hti">Title</label><input id="hti" maxlength="60"></div></div>
      <div class="field"><label for="hp">Instructions for learners</label><textarea id="hp" rows="3" maxlength="500"></textarea></div><div class="field"><label for="hd">Due</label><input id="hd" type="date" value="${tomorrow}" min="${realDay()}"></div>
      <p class="smallprint">Learners see it in their homework folder and press Submit when done. You’ll see their work here to mark.</p><button class="btn">Set homework</button></form>`, m => {
      const kind = m.querySelector('#hk'), subj = m.querySelector('#hs'), band = m.querySelector('#hb'), top = m.querySelector('#ht');
      const fill = () => { top.innerHTML = (G ? G.topics(subj.value, band.value) : []).map(t => `<option>${esc(t)}</option>`).join(''); }; subj.onchange = band.onchange = fill; fill();
      kind.onchange = () => { m.querySelector('[data-q]').hidden = kind.value !== 'quiz'; m.querySelector('[data-w]').hidden = kind.value === 'quiz'; if (kind.value === 'reading') { m.querySelector('#hsw').value = 'Reading'; m.querySelector('#hti').value = m.querySelector('#hti').value || 'Reading log'; } };
      m.querySelector('#hwf').onsubmit = e => { e.preventDefault(); const k = kind.value, q = k === 'quiz'; const title = q ? `${subj.value}: ${top.value}` : m.querySelector('#hti').value.trim(); if (!title) { toast('Give it a title'); return; }
        hwH().homework.push({ id: uid(), classId, kind: k, subj: q ? subj.value : m.querySelector('#hsw').value, topic: q ? top.value : '', band: q ? band.value : '', title, prompt: m.querySelector('#hp').value.trim() || (q ? `Five questions on ${top.value.toLowerCase()}.` : ''), setOn: realDay(), due: m.querySelector('#hd').value || tomorrow });
        audit('Homework set'); saveH(); closeModal(); toast('Homework set'); done && done(); }; }); }

  function subsView(hwId, done) { hwH(); const h = H.homework.find(x => x.id === hwId); if (!h) return; const ks = studentsOf(h.classId);
    const row = ({ c }) => { const sb = H.hwSubs.find(x => x.hwId === h.id && x.childId === c.id && x.handed);
      if (!sb) return `<div class="rowcard"><div><strong>${esc(c.name)}</strong><p class="smallprint">${realDay() > h.due ? 'Not handed in (late)' : 'Not handed in yet'}</p></div></div>`;
      return `<div class="card soft hw-sub"><strong>${esc(c.name)}</strong> <span class="smallprint">handed in ${niceTime(sb.at)}${sb.late ? ' · late' : ''}${sb.n ? ` · ${sb.ok}/${sb.n} right` : ''}</span>
        ${sb.answers ? `<ol class="hw-ans">${sb.answers.map(a => `<li><span>${esc(a.q)}</span><strong class="${a.right ? 'ok' : 'no'}">${a.right ? '✓' : '✗'} ${esc(a.a)}</strong></li>`).join('')}</ol>` : ''}${sb.book ? `<p><strong>Book:</strong> ${esc(sb.book)}${sb.pages ? ' · ' + esc(sb.pages) + ' pages' : ''}</p>` : ''}${sb.text ? `<div class="hw-text">${esc(sb.text)}</div>` : ''}
        <div class="hw-markrow"><select data-st="${sb.id}" aria-label="Stars">${[3, 2, 1].map(n => `<option value="${n}" ${sb.mark === n ? 'selected' : ''}>${stars(n)}</option>`).join('')}</select><input data-fbt="${sb.id}" maxlength="300" placeholder="Comment for ${esc(c.name)}" value="${esc(sb.feedback || '')}"><button class="btn small" data-mk="${sb.id}">${sb.mark ? 'Update' : 'Send back'}</button></div>${sb.mark ? '<p class="smallprint">✓ Marked and returned</p>' : ''}</div>`; };
    openModal(`<h2>${esc(h.title)}</h2><p class="smallprint">${KIND[h.kind]} · due ${esc(dayName(h.due))}${h.prompt ? ' · ' + esc(h.prompt) : ''}</p>${ks.length ? ks.map(row).join('') : '<p class="muted">No learners linked yet.</p>'}`, m => {
      m.querySelectorAll('[data-mk]').forEach(b => b.onclick = () => { const sb = H.hwSubs.find(x => x.id === b.dataset.mk); sb.mark = +m.querySelector(`[data-st="${sb.id}"]`).value; sb.feedback = m.querySelector(`[data-fbt="${sb.id}"]`).value.trim() || 'Well done.'; sb.by = 'Your teacher'; sb.markedAt = new Date().toISOString(); audit('Homework marked'); saveH(); toast('Returned to the learner'); subsView(hwId, done); done && done(); }); }, 'wide'); }

  function bindTeacher(root, redraw) { root.querySelectorAll('[data-sethw]').forEach(b => b.onclick = () => setForm(b.dataset.sethw, redraw)); root.querySelectorAll('[data-hwsubs]').forEach(b => b.onclick = () => subsView(b.dataset.hwsubs, redraw));
    root.querySelectorAll('[data-rmhw]').forEach(b => b.onclick = () => { hwH(); H.homework = H.homework.filter(h => h.id !== b.dataset.rmhw); H.hwSubs = H.hwSubs.filter(x => x.hwId !== b.dataset.rmhw); saveH(); redraw(); }); }

  return { list, open, folder, doIt, fromSchool, handIn, tray, todayCard, parentCard, teacherBlock, bindTeacher, setForm, subsView, nextSchoolDay, _gameDay: gameDay };
})();
