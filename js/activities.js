/* Wonderfield playable experiences. Each experience links to curriculum objective ids and a world setting. */
(function () {
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a, n) => shuffle(a).slice(0, n);
  const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* A reusable multiple-choice round runner with turn-taking, hints and "show me". */
  function quiz(el, api, rounds, opts) {
    let i = 0; const CH = (typeof PLAY !== 'undefined' && PLAY && PLAY.challenge) || 0;
    if (CH) { const extra = shuffle(rounds).slice(0, Math.ceil(rounds.length * 0.5 * CH)); rounds = rounds.concat(extra.map(r => Object.assign({}, r, { choices: shuffle(r.choices) }))); setTimeout(() => { const sm = document.querySelector('[data-help="show"]'); if (sm && CH >= 2) sm.hidden = true; const ex = document.querySelector('[data-help="explain"]'); if (ex && CH >= 3) ex.hidden = true; }, 0); }
    let clock = null;
    const draw = () => {
      const r = rounds[i]; let firstTry = true, supported = false;
      const who = api.turn(i);
      el.innerHTML = `<div class="act-top"><span class="chip">${api.t('round', { a: i + 1, b: rounds.length })}</span><div class="progress" style="flex:1"><span style="width:${(i / rounds.length) * 100}%"></span></div>${who ? `<span class="turn">${esc(who.name)}’s turn</span>` : ''}</div>
        <div class="act-prompt">${r.prompt}</div>
        ${r.say ? `<button class="btn secondary small" data-say>🔊 ${api.t('readAloud')}</button>` : ''}
        <div class="choices ${opts.big ? 'big' : ''}">${r.choices.map((c, k) => `<button class="choice" data-k="${k}">${c.html}</button>`).join('')}</div>
        <div class="act-feedback" aria-live="polite"></div>`;
      const fb = el.querySelector('.act-feedback');
      if (CH) { clearInterval(clock); let left = 25 - CH * 5; const tb = document.createElement('span'); tb.className = 'chip timer'; el.querySelector('.act-top').appendChild(tb); const tk = () => { tb.textContent = left > 0 ? `⏱ ${left}s` : '⏱ Time!'; if (left-- <= 0 || !el.isConnected) { clearInterval(clock); firstTry = false; } }; tk(); clock = setInterval(tk, 1000); }
      api.setHelp({ text: (r.say || el.querySelector('.act-prompt').textContent).trim(), hint: r.hint || opts.hint || 'Look at each choice slowly. Say each one out loud, then choose.', onSupport: () => { supported = true; },
        showMe: () => { supported = true; const k = r.choices.findIndex(c => c.ok); const b = el.querySelector(`.choice[data-k="${k}"]`); if (b) { b.classList.add('showme'); setTimeout(() => b.classList.remove('showme'), 1800); } } });
      if (r.say) { el.querySelector('[data-say]').onclick = () => api.speak(r.say + '. ' + [...el.querySelectorAll('.choice')].map(x => x.textContent.trim()).filter(Boolean).join('. '), r.lang); if (opts.autoSay) api.speak(r.say, r.lang); }
      el.querySelectorAll('.choice').forEach(b => b.onclick = () => {
        const c = r.choices[+b.dataset.k];
        if (c.ok) { clearInterval(clock);
          api.score(who, firstTry, supported);
          b.classList.add('right'); el.querySelectorAll('.choice').forEach(x => x.disabled = true);
          fb.innerHTML = `<strong>${api.t('correct')}</strong>${r.explain ? `<p>${r.explain}</p>` : ''}<button class="btn" data-next>${i + 1 < rounds.length ? api.t('next') + ' →' : api.t('wellDone')}</button>`;
          if (opts.speakRight !== false) api.speak(api.t('correct') + ' ' + (r.explain ? r.explain.replace(/<[^>]+>/g, ' ') : '')); setTimeout(() => fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 50);
          fb.querySelector('[data-next]').onclick = () => { i++; i < rounds.length ? draw() : api.finish({}); };
        } else {
          firstTry = false; b.classList.add('wrong'); b.disabled = true;
          fb.innerHTML = `<span>${c.why || api.t('notQuite')}</span>`; api.speak((c.why || api.t('notQuite')).replace(/<[^>]+>/g, ' '));
        }
      });
    };
    draw();
  }
  /* For hand-built rounds: tell the app about a round result. */
  const tally = (api, i, ok, supported) => api.score(api.turn(i), ok, supported);

  const SOUNDS = [['🐶', 'dog', 'Woof woof!'], ['🐱', 'cat', 'Meow!'], ['🐮', 'cow', 'Moo!'], ['🦆', 'duck', 'Quack quack!'], ['🐑', 'sheep', 'Baa!'], ['🐷', 'pig', 'Oink oink!'], ['🐸', 'frog', 'Ribbit!'], ['🐝', 'bee', 'Buzzzz!'], ['🚗', 'car', 'Beep beep!'], ['🔔', 'bell', 'Ding dong!'], ['🦉', 'owl', 'Hoo hoo!'], ['🚂', 'train', 'Choo choo!']];

  const SHAPES = {
    circle: '<circle cx="50" cy="50" r="38"/>', square: '<rect x="14" y="14" width="72" height="72" rx="6"/>', triangle: '<polygon points="50,10 90,86 10,86"/>',
    star: '<polygon points="50,6 62,38 96,38 69,58 79,92 50,72 21,92 31,58 4,38 38,38"/>', heart: '<path d="M50 88 C10 60 6 34 24 20 C36 11 47 18 50 28 C53 18 64 11 76 20 C94 34 90 60 50 88Z"/>', diamond: '<polygon points="50,6 92,50 50,94 8,50"/>'
  };
  const COLOURS = ['#d9644a', '#4c8fb5', '#e3b23c', '#6aa36f', '#9a6fb0', '#e0849a'];
  const shapeSvg = (s, c) => `<svg viewBox="0 0 100 100" width="64" height="64" aria-label="${s}" fill="${c}">${SHAPES[s]}</svg>`;

  const LANG_WORDS = {
    French: { code: 'fr-FR', words: [['🍎', 'une pomme', 'an apple'], ['🍞', 'du pain', 'bread'], ['🥛', 'du lait', 'milk'], ['🧀', 'du fromage', 'cheese'], ['🍌', 'une banane', 'a banana'], ['🥕', 'une carotte', 'a carrot'], ['🍓', 'une fraise', 'a strawberry'], ['🥚', 'un œuf', 'an egg'], ['🐟', 'du poisson', 'fish'], ['🍊', 'une orange', 'an orange']] },
    Spanish: { code: 'es-ES', words: [['🍎', 'una manzana', 'an apple'], ['🍞', 'el pan', 'bread'], ['🥛', 'la leche', 'milk'], ['🧀', 'el queso', 'cheese'], ['🍌', 'un plátano', 'a banana'], ['🥕', 'una zanahoria', 'a carrot'], ['🍓', 'una fresa', 'a strawberry'], ['🥚', 'un huevo', 'an egg'], ['🐟', 'el pescado', 'fish'], ['🍊', 'una naranja', 'an orange']] },
    German: { code: 'de-DE', words: [['🍎', 'ein Apfel', 'an apple'], ['🍞', 'das Brot', 'bread'], ['🥛', 'die Milch', 'milk'], ['🧀', 'der Käse', 'cheese'], ['🍌', 'eine Banane', 'a banana'], ['🥕', 'eine Karotte', 'a carrot'], ['🍓', 'eine Erdbeere', 'a strawberry'], ['🥚', 'ein Ei', 'an egg'], ['🐟', 'der Fisch', 'fish'], ['🍊', 'eine Orange', 'an orange']] }
  };
  /* Phrases for learners past beginner level: hear a sentence, pick its meaning. */
  const LANG_PHRASES = {
    French: [['Je voudrais une pomme, s’il vous plaît.', 'I would like an apple, please.'], ['C’est combien ?', 'How much is it?'], ['Le pain est chaud.', 'The bread is warm.'], ['Je n’aime pas le fromage.', 'I don’t like cheese.'], ['Avez-vous des fraises ?', 'Do you have strawberries?'], ['Merci, au revoir !', 'Thank you, goodbye!']],
    Spanish: [['Quiero una manzana, por favor.', 'I want an apple, please.'], ['¿Cuánto cuesta?', 'How much is it?'], ['El pan está caliente.', 'The bread is warm.'], ['No me gusta el queso.', 'I don’t like cheese.'], ['¿Tiene fresas?', 'Do you have strawberries?'], ['¡Gracias, adiós!', 'Thank you, goodbye!']],
    German: [['Ich möchte einen Apfel, bitte.', 'I would like an apple, please.'], ['Wie viel kostet das?', 'How much is it?'], ['Das Brot ist warm.', 'The bread is warm.'], ['Ich mag keinen Käse.', 'I don’t like cheese.'], ['Haben Sie Erdbeeren?', 'Do you have strawberries?'], ['Danke, tschüss!', 'Thank you, goodbye!']]
  };

  const ACTIVITIES = [
    { id: 'sound-match', emoji: '🔊', cat: 'early', world: 'Home', subject: 'English and Literacy', obj: ['ENG-PA-001'], palette: 'soft',
      title: ['Sound and picture discovery', 'Sons et images', 'Sonidos e imágenes'], desc: ['Listen to a sound and find the picture that makes it.', 'Écoute un son et trouve l’image qui le fait.', 'Escucha un sonido y encuentra la imagen que lo hace.'],
      start(el, api) {
        const rounds = pick(SOUNDS, 6).map(s => { const others = pick(SOUNDS.filter(x => x !== s), 2); return { say: s[2], lang: 'en-GB', prompt: `<div class="bubble">“${esc(s[2])}”</div><p>Who makes this sound?</p>`, choices: shuffle([s, ...others]).map(x => ({ html: `<span class="big-emoji">${x[0]}</span><span>${x[1]}</span>`, ok: x === s, why: `A ${x[1]} does not say “${s[2]}”. Listen again.` })) }; });
        quiz(el, api, rounds, { autoSay: true, big: true });
      } },
    { id: 'count-garden', emoji: '🌼', cat: 'early', world: 'Garden', subject: 'Mathematics', obj: ['MAT-NUM-020', 'MAT-OBJ-001'], palette: 'peach',
      title: ['Count the garden', 'Compte le jardin', 'Cuenta el jardín'], desc: ['Tap each thing to count it. The last number you say is how many there are.', 'Touche chaque objet pour le compter. Le dernier nombre dit combien il y en a.', 'Toca cada cosa para contarla. El último número dice cuántas hay.'],
      start(el, api) {
        const items = ['🌼', '🐞', '🍓', '🦋', '🐌', '🍄', '🐝', '🌷'];
        let r = 0, score = 0; const total = 5;
        const round = () => {
          api.turn(r); const n = rand(2, r < 2 ? 6 : 10), e = items[rand(0, items.length - 1)]; let counted = 0, first = true;
          const opts = shuffle([n, ...pick([n - 2, n - 1, n + 1, n + 2].filter(x => x > 0), 2)]);
          el.innerHTML = `<div class="act-top"><span class="chip">${api.t('round', { a: r + 1, b: total })}</span><div class="progress" style="flex:1"><span style="width:${r / total * 100}%"></span></div></div>
            <div class="act-prompt"><p>Tap each ${e} to count it.</p></div><div class="garden-bed">${Array.from({ length: n }, (_, k) => `<button class="count-item" style="--r:${rand(-12, 12)}deg" aria-label="item ${k + 1}">${e}<b></b></button>`).join('')}</div>
            <p class="counted muted">Counted: 0</p><div class="choices hidden">${opts.map(o => `<button class="choice" data-v="${o}"><span class="big-num">${o}</span></button>`).join('')}</div><div class="act-feedback" aria-live="polite"></div>`;
          el.querySelectorAll('.count-item').forEach(b => b.onclick = () => {
            if (b.classList.contains('done')) return; counted++; b.classList.add('done'); b.querySelector('b').textContent = counted; api.speak(String(counted));
            el.querySelector('.counted').textContent = 'Counted: ' + counted;
            if (counted === n) { el.querySelector('.counted').textContent = `You counted ${n}. How many ${e} are there?`; el.querySelector('.choices').classList.remove('hidden'); }
          });
          el.querySelectorAll('.choice').forEach(b => b.onclick = () => {
            const fb = el.querySelector('.act-feedback');
            if (+b.dataset.v === n) { tally(api, r, first, false); b.classList.add('right'); fb.innerHTML = `<strong>${api.t('correct')}</strong><p>The last number you counted, ${n}, tells you how many there are.</p><button class="btn" data-next>${api.t('next')} →</button>`; fb.querySelector('[data-next]').onclick = () => { r++; r < total ? round() : api.finish({}); }; el.querySelectorAll('.choice').forEach(x => x.disabled = true); }
            else { first = false; b.classList.add('wrong'); b.disabled = true; fb.textContent = 'Look at the last number you counted.'; }
          });
        };
        round();
      } },
    { id: 'nature-detective', emoji: '🔎', cat: 'early', world: 'Garden', subject: 'Science', obj: ['SCI-ENQ-001', 'SCI-OBJ-001'], palette: 'lav',
      title: ['Little nature detectives', 'Petits détectives de la nature', 'Pequeños detectives de la naturaleza'], desc: ['Look closely at the garden. Something will change. Can you spot it?', 'Regarde bien le jardin. Quelque chose va changer. Le trouveras-tu ?', 'Mira bien el jardín. Algo va a cambiar. ¿Lo encontrarás?'],
      start(el, api) {
        const pool = ['🌳', '🌻', '🍄', '🐞', '🐦', '🌷', '🐛', '🪨', '🌿', '🦔', '🐿️', '🌸', '🍂', '🐌', '🦋', '🌾'];
        let r = 0, score = 0; const total = 4;
        const round = () => {
          api.turn(r); const size = r < 2 ? 6 : 9; const scene = pick(pool, size); const spare = pool.filter(p => !scene.includes(p));
          el.innerHTML = `<div class="act-top"><span class="chip">${api.t('round', { a: r + 1, b: total })}</span><div class="progress" style="flex:1"><span style="width:${r / total * 100}%"></span></div></div>
            <div class="act-prompt"><p>Look carefully at everything in the garden. When you are ready, press the button.</p></div>
            <div class="scene s${size}">${scene.map(s => `<div class="cell">${s}</div>`).join('')}</div><button class="btn" data-ready>I’m ready</button><div class="act-feedback" aria-live="polite"></div>`;
          el.querySelector('[data-ready]').onclick = () => {
            const k = rand(0, size - 1), changed = scene.slice(); changed[k] = pick(spare, 1)[0]; let first = true;
            el.querySelector('.act-prompt').innerHTML = '<p><strong>Something changed!</strong> Tap the thing that is new.</p>';
            el.querySelector('[data-ready]').remove();
            el.querySelector('.scene').innerHTML = changed.map((s, j) => `<button class="cell" data-j="${j}">${s}</button>`).join('');
            el.querySelectorAll('.scene .cell').forEach(c => c.onclick = () => {
              const fb = el.querySelector('.act-feedback');
              if (+c.dataset.j === k) { tally(api, r, first, false); c.classList.add('right'); fb.innerHTML = `<strong>Great noticing!</strong><p>The ${scene[k]} became ${changed[k]}.</p><button class="btn" data-next>${api.t('next')} →</button>`; fb.querySelector('[data-next]').onclick = () => { r++; r < total ? round() : api.finish({}); }; }
              else { first = false; c.classList.add('wrong'); fb.textContent = 'That one was there before. Keep looking!'; }
            });
          };
        };
        round();
      } },
    { id: 'shape-match', emoji: '🔷', cat: 'early', world: 'Home', subject: 'Mathematics', obj: ['MAT-NUM-011', 'MAT-NUM-010'], palette: 'gold',
      title: ['Shape sorting', 'Trier les formes', 'Ordenar formas'], desc: ['Find the shape that matches, even when the colour is different.', 'Trouve la forme identique, même si la couleur change.', 'Encuentra la forma igual, aunque cambie el color.'],
      start(el, api) {
        const names = Object.keys(SHAPES);
        const rounds = Array.from({ length: 6 }, () => { const s = pick(names, 1)[0], others = pick(names.filter(x => x !== s), 3); const tc = pick(COLOURS, 1)[0];
          return { prompt: `<p>Find the same shape:</p><div class="target">${shapeSvg(s, tc)}</div>`, choices: shuffle([s, ...others]).map(x => ({ html: shapeSvg(x, pick(COLOURS, 1)[0]) + `<span>${x}</span>`, ok: x === s, why: `That is a ${x}. Look at the edges and corners.` })) }; });
        quiz(el, api, rounds, { big: true });
      } },
    { id: 'bike-route', emoji: '🚲', cat: 'thinking', world: 'Neighbourhood', subject: 'Mathematics', obj: ['MAT-GEO-001', 'MAT-OBJ-007'], palette: 'soft',
      title: ['Find the way', 'Trouve le chemin', 'Encuentra el camino'], desc: ['Ride your bike around the neighbourhood using up, down, left and right.', 'Fais du vélo dans le quartier avec haut, bas, gauche et droite.', 'Pasea en bici por el barrio con arriba, abajo, izquierda y derecha.'],
      start(el, api) {
        const N = 6, places = [['📚', 'library'], ['🥐', 'bakery'], ['🌳', 'park'], ['📮', 'post office'], ['☕', 'café']];
        let r = 0, score = 0; const total = 3; let onKey;
        const bfs = (start, goal, walls) => { const q = [[start, 0]], seen = new Set([start.join()]); while (q.length) { const [[x, y], d] = q.shift(); if (x === goal[0] && y === goal[1]) return d; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = nx + ',' + ny; if (nx < 0 || ny < 0 || nx >= N || ny >= N || walls.has(k) || seen.has(k)) continue; seen.add(k); q.push([[nx, ny], d + 1]); } } return -1; };
        const round = () => {
          api.turn(r); let pos, goal, walls, best;
          do { pos = [rand(0, N - 1), rand(0, N - 1)]; goal = [rand(0, N - 1), rand(0, N - 1)]; walls = new Set(); for (let k = 0; k < 6 + r * 2; k++) { const w = [rand(0, N - 1), rand(0, N - 1)]; if (w.join() !== pos.join() && w.join() !== goal.join()) walls.add(w.join()); } best = bfs(pos, goal, walls); } while (best < 3 + r);
          const place = places[r % places.length]; let moves = 0;
          el.innerHTML = `<div class="act-top"><span class="chip">${api.t('round', { a: r + 1, b: total })}</span><div class="progress" style="flex:1"><span style="width:${r / total * 100}%"></span></div></div>
            <div class="act-prompt"><p>Ride the 🚲 to the <strong>${place[1]}</strong> ${place[0]}. Houses 🏠 are in the way. Shortest route: ${best} moves.</p></div>
            <div class="route-wrap"><div class="map" style="--n:${N}"></div><div class="pad"><button data-d="0,-1" aria-label="up">↑</button><div><button data-d="-1,0" aria-label="left">←</button><button data-d="1,0" aria-label="right">→</button></div><button data-d="0,1" aria-label="down">↓</button><p class="muted moves">Moves: 0</p></div></div><div class="act-feedback" aria-live="polite"></div>`;
          const map = el.querySelector('.map');
          const paint = () => { let h = ''; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const k = x + ',' + y; h += `<div class="tile">${pos.join() === k ? '🚲' : goal.join() === k ? place[0] : walls.has(k) ? '🏠' : ''}</div>`; } map.innerHTML = h; };
          paint();
          const words = { '0,-1': 'up', '0,1': 'down', '-1,0': 'left', '1,0': 'right' };
          const move = d => { const [dx, dy] = d.split(',').map(Number); const nx = pos[0] + dx, ny = pos[1] + dy; const fb = el.querySelector('.act-feedback');
            if (nx < 0 || ny < 0 || nx >= N || ny >= N || walls.has(nx + ',' + ny)) { fb.textContent = `You can’t go ${words[d]} there.`; return; }
            pos = [nx, ny]; moves++; el.querySelector('.moves').textContent = 'Moves: ' + moves; fb.textContent = `You moved ${words[d]}.`; paint();
            if (pos.join() === goal.join()) { const good = moves <= best + 2; tally(api, r, good, false); document.removeEventListener('keydown', onKey);
              el.querySelectorAll('.pad button').forEach(b => b.disabled = true);
              fb.innerHTML = `<strong>You reached the ${place[1]} in ${moves} moves!</strong><p>${moves === best ? 'That is the shortest route.' : good ? 'Very close to the shortest route.' : `The shortest route was ${best} moves. Try planning ahead next time.`}</p><button class="btn" data-next>${api.t('next')} →</button>`;
              fb.querySelector('[data-next]').onclick = () => { r++; r < total ? round() : api.finish({}); }; } };
          el.querySelectorAll('.pad button').forEach(b => b.onclick = () => move(b.dataset.d));
          document.removeEventListener('keydown', onKey);
          onKey = e => { const m = { ArrowUp: '0,-1', ArrowDown: '0,1', ArrowLeft: '-1,0', ArrowRight: '1,0' }[e.key]; if (m && el.isConnected) { e.preventDefault(); move(m); } else if (!el.isConnected) document.removeEventListener('keydown', onKey); };
          document.addEventListener('keydown', onKey);
        };
        round();
      } },
    { id: 'safe-online', emoji: '🛡️', cat: 'thinking', world: 'Home', subject: 'Computing and Digital Intelligence', obj: ['DIG-CYB-001'], palette: 'gold',
      title: ['The safe online explorer', 'L’explorateur prudent en ligne', 'El explorador seguro en línea'], desc: ['Decide what to do when something online feels confusing or unsafe.', 'Décide quoi faire quand quelque chose en ligne semble bizarre ou dangereux.', 'Decide qué hacer cuando algo en línea parece raro o peligroso.'],
      start(el, api) {
        const S = [
          ['A pop-up says: “You won a prize! Type your home address to get it.”', [['Close it and tell a trusted grown-up', 1, 'Yes. Prizes that ask for your address are a trick. A grown-up can help you check.'], ['Type my address quickly', 0, 'Your address is private information. Never share it with a pop-up.'], ['Click it to see what happens', 0, 'Clicking unknown pop-ups can be risky. Close it and ask a grown-up.']]],
          ['Someone you don’t know in a game asks for your real name and school.', [['Don’t answer, and tell a trusted grown-up', 1, 'Right. Your name and school are private. A grown-up can help block or report.'], ['Tell them, they seem friendly', 0, 'People online are not always who they say. Keep personal details private.'], ['Tell them only my school', 0, 'Your school is personal information too. Keep it private.']]],
          ['You see a video that makes you feel upset or scared.', [['Stop watching and tell a trusted grown-up', 1, 'Yes. It is always OK to stop and talk to someone you trust.'], ['Keep watching until it ends', 0, 'You don’t have to keep watching. Stopping is a good choice.'], ['Keep it secret', 0, 'You will never be in trouble for telling a trusted grown-up.']]],
          ['A message says: “Don’t tell your parents about our chat.”', [['Tell a trusted grown-up straight away', 1, 'Exactly. Safe people don’t ask you to keep secrets from your family.'], ['Keep the secret', 0, 'Secrets like this are a warning sign. Tell a trusted grown-up.'], ['Reply asking why', 0, 'It is safer not to reply. Show a trusted grown-up instead.']]],
          ['You want to download a new game you found.', [['Ask a grown-up first', 1, 'Great choice. A grown-up can check the game is safe and right for you.'], ['Download it now', 0, 'Some downloads are not safe. Ask a grown-up first.'], ['Give the game my password', 0, 'Passwords are private. Only share them with a parent or carer.']]]
        ];
        quiz(el, api, shuffle(S).map(([q, o]) => ({ say: q, lang: 'en-GB', prompt: `<div class="bubble">${esc(q)}</div><p>What should you do?</p>`, choices: shuffle(o).map(([t, ok, why]) => ({ html: `<span>${esc(t)}</span>`, ok: !!ok, why })), explain: esc(o.find(x => x[1])[2]) })), {});
      } },
    { id: 'persuasion', emoji: '🧩', cat: 'thinking', world: 'Town and City', subject: 'Psychology and Human Behaviour', obj: ['PSY-SOC-001', 'PSY-OBJ-007'], palette: 'lav',
      title: ['The persuasion puzzle', 'L’énigme de la persuasion', 'El enigma de la persuasión'], desc: ['Read made-up adverts. Spot the trick and find the real reasons.', 'Lis des publicités inventées. Repère l’astuce et les vraies raisons.', 'Lee anuncios inventados. Descubre el truco y las razones reales.'],
      start(el, api) {
        const S = [
          ['“ZOOM sneakers! Everyone in your class already has them!”', 'What trick is this advert using?', [['Everyone else has it, so you should too', 1, 'Yes. This is called a “bandwagon” trick. It doesn’t tell you if the shoes are good.'], ['Facts about how long the shoes last', 0, 'There are no facts here about the shoes themselves.'], ['A fair comparison with other shoes', 0, 'Nothing is being compared fairly here.']]],
          ['“Only 2 minutes left to buy SPARKLE slime! Hurry!”', 'What trick is this advert using?', [['Making you rush so you don’t think', 1, 'Right. Hurry-up messages try to stop you thinking it through.'], ['Showing test results', 0, 'There are no test results here.'], ['Telling you the price', 0, 'It doesn’t even say the price.']]],
          ['“Famous footballer Max Star drinks FIZZ-UP!”', 'Does this prove FIZZ-UP is healthy?', [['No, a famous person liking it is not evidence', 1, 'Correct. Being famous doesn’t make someone an expert on drinks.'], ['Yes, footballers are healthy', 0, 'Max may be healthy, but that doesn’t tell us about the drink.'], ['Yes, because it is on TV', 0, 'Being on TV doesn’t make something true.']]],
          ['Two lunchbox adverts. Which gives a reason with evidence?', 'Pick the stronger reason.', [['“Tested: keeps food cool for 6 hours”', 1, 'Yes. It gives a fact that could be checked.'], ['“The coolest lunchbox ever!!!”', 0, 'This is an opinion with lots of excitement, but no evidence.'], ['“Kids love it!”', 0, 'Which kids? How many? This can’t be checked.']]],
          ['“Buy one SUPER-BALL, get a free sticker! Stickers are SO fun!”', 'Why might the advert offer a free sticker?', [['To make you want the ball because of the gift', 1, 'Exactly. Free gifts can make us choose things we don’t really need.'], ['Because the ball is the best ball', 0, 'The sticker doesn’t tell us anything about the ball.'], ['Because stickers are evidence', 0, 'A sticker is a gift, not evidence.']]]
        ];
        quiz(el, api, shuffle(S).map(([ad, q, o]) => ({ say: ad + ' ' + q, lang: 'en-GB', prompt: `<div class="advert">${esc(ad)}</div><p>${esc(q)}</p>`, choices: shuffle(o).map(([t, ok, why]) => ({ html: `<span>${esc(t)}</span>`, ok: !!ok, why })), explain: esc(o.find(x => x[1])[2]) })), {});
      } },
    { id: 'feelings', emoji: '💛', cat: 'thinking', world: 'Home', subject: 'Psychology and Human Behaviour', obj: ['PSY-OBJ-004'], palette: 'peach',
      title: ['Feelings explorer', 'Explorateur des émotions', 'Explorador de emociones'], desc: ['Think about how you might feel, and choose something kind to help.', 'Pense à ce que tu pourrais ressentir et choisis une façon douce de t’aider.', 'Piensa en cómo te sentirías y elige algo amable para ayudarte.'],
      start(el, api) {
        const F = [['😊', 'happy'], ['😢', 'sad'], ['😠', 'cross'], ['😟', 'worried'], ['😮', 'surprised'], ['😌', 'calm'], ['😖', 'frustrated'], ['🥰', 'loved']];
        const S = [['Your block tower falls down just before you finish.', ['Take three slow breaths', 'Ask someone to help build it again', 'Have a little break and try later']],
          ['Your friend can’t come to play today.', ['Tell someone how you feel', 'Draw a picture for your friend', 'Find something cosy to do']],
          ['You are starting at a new club tomorrow.', ['Talk about it with a grown-up', 'Imagine a friendly first hello', 'Pack something comforting']],
          ['Someone shares their snack with you.', ['Say thank you', 'Share something back another time', 'Notice the warm feeling']]];
        let i = 0; const log = [];
        const step = () => {
          const [sit, strategies] = S[i];
          el.innerHTML = `<div class="act-top"><span class="chip">${api.t('round', { a: i + 1, b: S.length })}</span><div class="progress" style="flex:1"><span style="width:${i / S.length * 100}%"></span></div></div>
            <div class="act-prompt"><div class="bubble">${esc(sit)}</div><p>How might you feel? There is no wrong answer. You can choose more than one.</p></div>
            <div class="feel-grid">${F.map(f => `<button class="feel" data-f="${f[1]}" aria-pressed="false"><span class="big-emoji">${f[0]}</span>${f[1]}</button>`).join('')}</div>
            <div class="strategies hidden"><p><strong>What could help?</strong></p><div class="choices">${strategies.map(s => `<button class="choice" data-s="${esc(s)}"><span>${esc(s)}</span></button>`).join('')}</div></div><div class="act-feedback"></div>`;
          api.speak(sit);
          const chosen = new Set();
          el.querySelectorAll('.feel').forEach(b => b.onclick = () => { const f = b.dataset.f; chosen.has(f) ? chosen.delete(f) : chosen.add(f); b.setAttribute('aria-pressed', chosen.has(f)); b.classList.toggle('on', chosen.has(f)); el.querySelector('.strategies').classList.toggle('hidden', !chosen.size); });
          el.querySelectorAll('.strategies .choice').forEach(b => b.onclick = () => {
            log.push(`${sit} I might feel ${[...chosen].join(' and ')}. ${b.dataset.s}.`);
            el.querySelectorAll('.strategies .choice').forEach(x => x.disabled = true); b.classList.add('right');
            const fb = el.querySelector('.act-feedback'); fb.innerHTML = `<strong>That is a kind way to look after yourself.</strong><p>All feelings are OK. What we do with them matters.</p><button class="btn" data-next>${api.t('next')} →</button>`;
            fb.querySelector('[data-next]').onclick = () => { i++; i < S.length ? step() : api.finish({ score: S.length, total: S.length, noScore: true, note: log.join(' ') }); };
          });
        };
        step();
      } },
    { id: 'language-market', emoji: '🧺', cat: 'thinking', world: 'Village', subject: 'Languages and Linguistics', obj: ['LAN-OBJ-003', 'LAN-OBJ-001'], palette: 'sage',
      title: ['Market words', 'Les mots du marché', 'Palabras del mercado'], desc: ['Hear a word in your learning language and fill the basket.', 'Écoute un mot dans ta langue d’apprentissage et remplis le panier.', 'Escucha una palabra en tu idioma de aprendizaje y llena la cesta.'],
      start(el, api) {
        const ll = api.learningLanguage(), L = LANG_WORDS[ll.lang] || LANG_WORDS.French, name = LANG_WORDS[ll.lang] ? ll.lang : 'French';
        let rounds;
        if (ll.level === 'Beginner') rounds = pick(L.words, 6).map(w => { const others = pick(L.words.filter(x => x !== w), 3); return { say: w[1], lang: L.code, hint: 'Listen to the first sound of the word. Does it sound like a word you know?', prompt: `<p>The shopkeeper says:</p><div class="bubble">“${esc(w[1])}”</div><p class="muted">Find it for your basket. (${name}, beginner)</p>`, choices: shuffle([w, ...others]).map(x => ({ html: `<span class="big-emoji">${x[0]}</span>`, ok: x === w, why: `That is ${x[2]}: “${x[1]}”.` })), explain: `“${esc(w[1])}” means ${esc(w[2])}.` }; });
        else { const P = LANG_PHRASES[name]; rounds = shuffle(P).map(p => { const others = pick(P.filter(x => x !== p), 2); return { say: p[0], lang: L.code, hint: 'Pick out one word you recognise, then think about what the whole sentence could mean.', prompt: `<p>The shopkeeper says:</p><div class="bubble">“${esc(p[0])}”</div><p class="muted">What does it mean? (${name}, ${esc(ll.level.toLowerCase())})</p>`, choices: shuffle([p, ...others]).map(x => ({ html: `<span>${esc(x[1])}</span>`, ok: x === p, why: 'Not quite. Listen again for the key word.' })) }; }); }
        quiz(el, api, rounds, { autoSay: true, big: true, speakRight: false });
      } },
    { id: 'recycle-sort', emoji: '♻️', cat: 'thinking', world: 'Neighbourhood', subject: 'Environmental Science and Sustainability', obj: ['ENV-OBJ-006'], palette: 'soft',
      title: ['Reuse, recycle, compost', 'Réutiliser, recycler, composter', 'Reutilizar, reciclar, compostar'], desc: ['Help the neighbourhood sort things so less goes to waste.', 'Aide le quartier à trier pour moins gaspiller.', 'Ayuda al barrio a clasificar para desperdiciar menos.'],
      start(el, api) {
        const B = { compost: ['🌱', 'Compost', 'Food scraps and peelings can become soil for the garden.'], recycle: ['♻️', 'Recycle', 'Clean cans, paper, card and bottles can be made into new things.'], reuse: ['🎁', 'Reuse or give away', 'Things that still work can be used again or passed on.'] };
        const items = [['🍌', 'banana peel', 'compost'], ['🍎', 'apple core', 'compost'], ['🥚', 'egg shells', 'compost'], ['🥫', 'clean tin can', 'recycle'], ['📰', 'old newspaper', 'recycle'], ['📦', 'cardboard box', 'recycle'], ['🍾', 'glass bottle', 'recycle'], ['🧸', 'teddy you’ve outgrown', 'reuse'], ['👕', 't-shirt that’s too small', 'reuse'], ['📚', 'books you’ve finished', 'reuse']];
        const rounds = pick(items, 7).map(it => ({ prompt: `<div class="target"><span class="big-emoji">${it[0]}</span></div><p>Where should the <strong>${esc(it[1])}</strong> go?</p>`, choices: Object.entries(B).map(([k, b]) => ({ html: `<span class="big-emoji">${b[0]}</span><span>${b[1]}</span>`, ok: k === it[2], why: `Not this time. Think about what the ${it[1]} is made of.` })), explain: B[it[2]][2] }));
        quiz(el, api, rounds, { big: true });
      } },
    { id: 'first-lines', emoji: '✍️', cat: 'early', world: 'Home', subject: 'English and Literacy', obj: ['ENG-WR-001', 'MAT-NUM-011'], palette: 'peach',
      title: ['First lines: letters, shapes and numbers', 'Mes premiers tracés', 'Mis primeros trazos'], desc: ['Explore big, friendly tracing paths for early mark-making. No rush and no scores.', 'Explore des tracés simples, sans pression.', 'Explora trazos sencillos, sin prisas.'],
      start(el, api) {
        const sets = { Letters: ['A','B','C','D','E','F','L','M','O','S'], Shapes: ['○','□','△','◇','☆','♡'], Numbers: ['1','2','3','4','5','6','7','8','9','0'] };
        let group = 'Letters', index = 0, strokes = 0, drawing = false, last = null;
        el.innerHTML = `<div class="act-prompt"><p>Choose what you would like to explore. Follow the dotted guide with your finger, a stylus or a mouse. A grown-up can help.</p></div><div class="trace-tabs">${Object.keys(sets).map(k=>`<button class="btn secondary small" data-group="${k}">${k}</button>`).join('')}</div><div class="trace-card"><div class="trace-name" data-name>A</div><canvas class="trace-canvas" width="520" height="420" aria-label="Tracing practice area"></canvas><p class="muted" data-trace-help>Follow the pale dotted shape. You can try again as often as you like.</p></div><div class="trace-actions"><button class="btn secondary" data-clear>Try again</button><button class="btn" data-next>Next shape →</button></div><p class="smallprint" data-trace-status aria-live="polite">Exploration, not a test. Tracing is only one part of learning to write.</p>`;
        const cv=el.querySelector('canvas'),ctx=cv.getContext('2d');
        const drawGuide=()=>{const val=sets[group][index%sets[group].length];el.querySelector('[data-name]').textContent=val;ctx.clearRect(0,0,cv.width,cv.height);ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=group==='Shapes'?'300 260px Arial':'700 270px Arial';ctx.fillStyle='#eef3f7';ctx.fillText(val,260,210);ctx.lineWidth=9;ctx.strokeStyle='#8fb0c6';ctx.setLineDash([2,16]);ctx.lineCap='round';ctx.strokeText(val,260,210);ctx.restore();strokes=0;el.querySelector('[data-trace-status]').textContent='Follow the dotted guide. There is no score.';};
        const point=e=>{const b=cv.getBoundingClientRect();return [(e.clientX-b.left)*cv.width/b.width,(e.clientY-b.top)*cv.height/b.height];};
        cv.addEventListener('pointerdown',e=>{drawing=true;cv.setPointerCapture(e.pointerId);last=point(e);strokes++;ctx.beginPath();ctx.moveTo(...last);});
        cv.addEventListener('pointermove',e=>{if(!drawing)return;const q=point(e);ctx.strokeStyle='#d9644a';ctx.lineWidth=13;ctx.lineCap='round';ctx.lineJoin='round';ctx.setLineDash([]);ctx.lineTo(...q);ctx.stroke();last=q;});
        ['pointerup','pointercancel','pointerleave'].forEach(n=>cv.addEventListener(n,()=>drawing=false));
        el.querySelectorAll('[data-group]').forEach(b=>b.onclick=()=>{group=b.dataset.group;index=0;el.querySelectorAll('[data-group]').forEach(x=>x.classList.toggle('on',x===b));drawGuide();api.speak(group);});
        el.querySelector('[data-clear]').onclick=drawGuide;
        el.querySelector('[data-next]').onclick=()=>{index++;if(index>=sets[group].length){index=0;api.finish({score:1,total:1,noScore:true,title:'My first tracing explorations',note:`Explored ${group.toLowerCase()} through finger tracing and mark-making.`});return;}drawGuide();};
        el.querySelector('[data-group="Letters"]').classList.add('on');drawGuide();
      } },
    { id: 'little-routines', emoji: '🫧', cat: 'early', world: 'Home', subject: 'Health, Medicine and Human Biology', obj: ['HLT-OBJ-004'], palette: 'sage',
      title: ['My little routines', 'Mes petites routines', 'Mis pequeñas rutinas'], desc: ['Songs, stories and playful practice for caring for yourself, one small step at a time.', 'Des chansons et des histoires pour prendre soin de soi.', 'Canciones e historias para aprender a cuidarse.'],
      start(el, api) {
        const routines=[
          {id:'potty',name:'Potty and toilet time',icon:'🚽',song:'When my body tells me, I can stop and go. A grown-up can help me, then wash my hands before I go.',story:'Pip the bear notices a wee feeling. Pip tells a trusted grown-up, takes time on the potty, gets help with wiping if needed, flushes when ready and washes hands. Accidents happen; Pip is never told off.',steps:[['👂','Notice the feeling'],['🧑‍🧑‍🧒','Tell a trusted grown-up'],['🚽','Sit comfortably and take your time'],['🧻','Wipe with help if needed'],['🧼','Wash and dry your hands']]},
          {id:'teeth',name:'Brushing my teeth',icon:'🪥',song:'Top and bottom, front and back, little circles keep teeth on track. Morning and night, brush gently bright.',story:'Milo the mouse brushes with a grown-up. The grown-up helps use the right amount of fluoride toothpaste and makes sure every tooth gets cleaned. Children need adult help and supervision.',steps:[['🪥','Get your toothbrush ready'],['🦷','Brush every surface gently'],['⏱️','Keep brushing for two minutes'],['🫧','Spit out; do not swallow'],['🧑‍🧑‍🧒','Let a grown-up help and check']]},
          {id:'bath',name:'Bath and body care',icon:'🛁',song:'Wash my hands and wash my toes, bubbles on my tummy and water on my nose. A grown-up stays close while the warm water flows.',story:'A bath is a time to get clean with a grown-up close by. Water should be safely prepared by an adult, and a young child is never left alone in or near water.',steps:[['🧑‍🧑‍🧒','A grown-up gets the bath ready'],['🧽','Wash body parts gently'],['🧴','Rinse away the bubbles'],['🧺','Get out with grown-up help'],['🧻','Dry off and get dressed']]},
          {id:'dressing',name:'Getting dressed',icon:'👕',song:'Find my top and find my toes, socks go on and off I go. One small step, then one step more, I can practise every day.',story:'Nia chooses clothes for the weather. She practises putting on socks and a top. Some fastenings are tricky, so she asks for help and keeps practising.',steps:[['🌦️','Think about the weather'],['👕','Find a top and bottoms'],['🧦','Put on socks'],['👟','Try shoes on the right feet'],['🧥','Ask for help with tricky fastenings']]},
          {id:'hands',name:'Washing my hands',icon:'🧼',song:'Wet, soap, rub, rinse and dry. Clean little hands, give it a try!',story:'After the toilet and before food, Jo washes hands with soap and water, rubbing palms, backs, between fingers and around thumbs before rinsing and drying.',steps:[['💧','Wet hands with water'],['🧼','Add soap'],['👏','Rub palms, backs and between fingers'],['🚿','Rinse well'],['🧻','Dry hands']]}
        ];
        let current=routines[0],step=0;
        el.innerHTML=`<div class="act-prompt"><p>Choose a routine. Listen to its song, hear a little story and practise the steps. These activities support real-life routines with a grown-up; they do not replace adult care.</p></div><div class="routine-picks">${routines.map(r=>`<button class="routine-pick" data-routine="${r.id}"><span>${r.icon}</span><strong>${r.name}</strong></button>`).join('')}</div><div class="routine-panel"><div class="routine-title" data-title></div><div class="routine-story" data-story></div><div class="routine-song"><span>♪ Song</span><p data-song></p><button class="btn secondary small" data-sing>🔊 Sing it</button></div><h3>Let's practise the steps</h3><div class="routine-step" data-step></div><div class="routine-controls"><button class="btn secondary" data-prev>← Back</button><button class="btn" data-step-next>Next step →</button></div><p class="smallprint" data-routine-status aria-live="polite"></p></div>`;
        const render=()=>{el.querySelector('[data-title]').textContent=current.icon+' '+current.name;el.querySelector('[data-story]').textContent=current.story;el.querySelector('[data-song]').textContent=current.song;el.querySelector('[data-step]').innerHTML=`<span>${current.steps[step][0]}</span><strong>${step+1}. ${current.steps[step][1]}</strong><small>Step ${step+1} of ${current.steps.length}</small>`;el.querySelector('[data-prev]').disabled=step===0;el.querySelector('[data-step-next]').textContent=step===current.steps.length-1?'Finish routine':'Next step →';el.querySelector('[data-routine-status]').textContent='Practise together in real life. Children learn at different speeds.';};
        el.querySelectorAll('[data-routine]').forEach(b=>b.onclick=()=>{current=routines.find(r=>r.id===b.dataset.routine);step=0;el.querySelectorAll('[data-routine]').forEach(x=>x.classList.toggle('on',x===b));render();api.speak(current.name);});
        el.querySelector('[data-sing]').onclick=()=>api.speak(current.song);
        el.querySelector('[data-prev]').onclick=()=>{step=Math.max(0,step-1);render();};
        el.querySelector('[data-step-next]').onclick=()=>{if(step<current.steps.length-1){step++;render();api.speak(current.steps[step][1]);}else{api.finish({score:1,total:1,noScore:true,title:current.name,note:`Explored the ${current.name.toLowerCase()} routine with a story, song and step sequence.`});}};
        el.querySelector('[data-routine="potty"]').classList.add('on');render();
      } },
    { id: 'rhythm-maker', emoji: '🥁', cat: 'creative', world: 'Village', subject: 'Arts, Culture and Creative Expression', obj: ['ART-OBJ-002', 'ART-OBJ-003'], palette: 'peach',
      title: ['Music studio', 'Studio de musique', 'Estudio de música'], desc: ['Compose real songs: melody, chords, bassline, drum kit and percussion on 18 instruments playing together, with sections, recording and saved songs', 'Touche la grille pour créer un rythme, puis écoute-le et modifie-le.', 'Toca la cuadrícula para crear un ritmo, escúchalo y cámbialo.'],
      start(el, api) { return window.WF_MUSIC(el, api); } },
    { id: 'drawing-studio', emoji: '🎨', cat: 'creative', world: 'Home', subject: 'Arts, Culture and Creative Expression', obj: ['ART-OBJ-004'], palette: 'lav',
      title: ['Drawing studio', 'Atelier de dessin', 'Estudio de dibujo'], desc: ['Draw anything you like and keep it in your journal.', 'Dessine ce que tu veux et garde-le dans ton journal.', 'Dibuja lo que quieras y guárdalo en tu diario.'],
      start(el, api) {
        const cols = ['#20313a', '#7a7a7a', '#d9644a', '#c0392b', '#ef8a2c', '#e3b23c', '#f2e27a', '#6aa36f', '#2f7a4a', '#4c8fb5', '#1f4e8c', '#9a6fb0', '#e0849a', '#8a5a3c', '#f1c7a1', '#ffffff'];
        const TOOLS = [['brush', '🖌', 'Brush'], ['eraser', '🧽', 'Eraser'], ['fill', '🪣', 'Bucket fill'], ['line', '📏', 'Line'], ['rect', '⬛', 'Rectangle'], ['circle', '⚪', 'Circle'], ['tri', '🔺', 'Triangle'], ['star', '⭐', 'Star'], ['heart', '❤️', 'Heart']];
        const R0 = rec(); R0.artLevel = R0.artLevel || 0;
        const PROMPTS = ['Draw anything you like!', 'Draw a house using at least 3 different shapes (rectangle, triangle, circle).', 'Draw a garden. Use bucket fill to colour the sky and the grass.', 'Draw a face that shows a feeling. Can someone guess the feeling?', 'Draw something symmetrical: the left side matches the right, like a butterfly.', 'Draw a scene with something near (big) and something far away (small).', 'Make a pattern that repeats at least 4 times across the page.', 'Draw a map of your street or school with a key.', 'Draw an object from real life, looking carefully at its shape and shadows.'];
        let colour = cols[2], size = 8, tool = 'brush', filled = true, drawing = false, last = null, start = null, snap = null; const undo = [];
        el.innerHTML = `<div class="act-prompt"><p><strong>Challenge ${R0.artLevel + 1}:</strong> <span data-prompt>${PROMPTS[Math.min(R0.artLevel, PROMPTS.length - 1)]}</span></p></div>
          <div class="draw-tools tools-row">${TOOLS.map(([k, e, n]) => `<button class="tool-btn ${k === tool ? 'on' : ''}" data-tool="${k}" title="${n}" aria-label="${n}">${e}<small>${n}</small></button>`).join('')}<label class="smallprint"><input type="checkbox" data-filled checked> Filled shapes</label></div>
          <div class="draw-tools">${cols.map(c => `<button class="swatch ${c === colour ? 'on' : ''}" style="background:${c}" data-c="${c}" aria-label="colour ${c}"></button>`).join('')}<input type="color" data-pick value="${colour}" aria-label="pick any colour">
          <select data-size aria-label="brush size"><option value="3">Thin</option><option value="8" selected>Medium</option><option value="18">Thick</option><option value="36">Huge</option></select>
          <button class="btn secondary small" data-undo>Undo</button><button class="btn secondary small" data-clear>Clear</button></div>
          <canvas class="canvas" width="800" height="520" aria-label="drawing canvas" style="touch-action:none"></canvas>
          <div class="field"><label>Name your picture</label><input data-title placeholder="My picture"></div><div class="row-btns"><button class="btn" data-done>I’ve finished my picture</button>${R0.artLevel < PROMPTS.length - 1 ? '<button class="btn secondary" data-harder>Done the challenge: give me a harder one</button>' : ''}</div>`;
        const cv = el.querySelector('canvas'), ctx = cv.getContext('2d', { willReadFrequently: true }); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.lineCap = ctx.lineJoin = 'round';
        api.setHelp({ text: el.querySelector('[data-prompt]').textContent, hint: 'Pick a tool along the top. Shapes: press and drag. Bucket: tap inside a closed shape to fill it.' });
        const pt = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * cv.width / b.width, (e.clientY - b.top) * cv.height / b.height]; };
        const hex = c => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
        const flood = (x, y) => { x |= 0; y |= 0; const W = cv.width, H = cv.height, img = ctx.getImageData(0, 0, W, H), d = img.data, i0 = (y * W + x) * 4, t = [d[i0], d[i0 + 1], d[i0 + 2]], f = hex(colour);
          if (Math.abs(t[0] - f[0]) + Math.abs(t[1] - f[1]) + Math.abs(t[2] - f[2]) < 10) return; const same = i => Math.abs(d[i] - t[0]) + Math.abs(d[i + 1] - t[1]) + Math.abs(d[i + 2] - t[2]) < 90;
          const st = [[x, y]]; while (st.length) { let [cx, cy] = st.pop(); let i = (cy * W + cx) * 4; while (cx >= 0 && same(i)) { cx--; i -= 4; } cx++; i += 4; let up = false, dn = false;
            while (cx < W && same(i)) { d[i] = f[0]; d[i + 1] = f[1]; d[i + 2] = f[2]; d[i + 3] = 255; if (cy > 0) { const u = same(i - W * 4); if (u && !up) { st.push([cx, cy - 1]); up = true; } else if (!u) up = false; } if (cy < H - 1) { const v = same(i + W * 4); if (v && !dn) { st.push([cx, cy + 1]); dn = true; } else if (!v) dn = false; } cx++; i += 4; } }
          ctx.putImageData(img, 0, 0); };
        const shape = (a, b) => { const [x0, y0] = a, [x1, y1] = b, w = x1 - x0, h = y1 - y0; ctx.beginPath(); ctx.strokeStyle = ctx.fillStyle = colour; ctx.lineWidth = size;
          if (tool === 'line') { ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); return; }
          if (tool === 'rect') ctx.rect(x0, y0, w, h);
          if (tool === 'circle') ctx.ellipse(x0 + w / 2, y0 + h / 2, Math.abs(w / 2), Math.abs(h / 2), 0, 0, 7);
          if (tool === 'tri') { ctx.moveTo(x0 + w / 2, y0); ctx.lineTo(x1, y1); ctx.lineTo(x0, y1); ctx.closePath(); }
          if (tool === 'star') { const cx = x0 + w / 2, cy = y0 + h / 2; for (let k = 0; k < 10; k++) { const r = k % 2 ? 0.45 : 1, an = -Math.PI / 2 + k * Math.PI / 5; ctx.lineTo(cx + Math.cos(an) * w / 2 * r, cy + Math.sin(an) * h / 2 * r); } ctx.closePath(); }
          if (tool === 'heart') { ctx.moveTo(x0 + w / 2, y0 + h * 0.3); ctx.bezierCurveTo(x0 + w / 2, y0, x0, y0, x0, y0 + h * 0.3); ctx.bezierCurveTo(x0, y0 + h * 0.6, x0 + w / 2, y0 + h * 0.8, x0 + w / 2, y1); ctx.bezierCurveTo(x0 + w / 2, y0 + h * 0.8, x1, y0 + h * 0.6, x1, y0 + h * 0.3); ctx.bezierCurveTo(x1, y0, x0 + w / 2, y0, x0 + w / 2, y0 + h * 0.3); }
          filled ? ctx.fill() : ctx.stroke(); };
        const save = () => { undo.push(ctx.getImageData(0, 0, cv.width, cv.height)); if (undo.length > 25) undo.shift(); };
        cv.addEventListener('pointerdown', e => { const p = pt(e); save(); if (tool === 'fill') { flood(p[0], p[1]); return; } drawing = true; cv.setPointerCapture(e.pointerId); last = start = p;
          if (tool === 'brush' || tool === 'eraser') { ctx.beginPath(); ctx.fillStyle = tool === 'eraser' ? '#fff' : colour; ctx.arc(p[0], p[1], size / 2, 0, 7); ctx.fill(); } else snap = ctx.getImageData(0, 0, cv.width, cv.height); });
        cv.addEventListener('pointermove', e => { if (!drawing) return; const p = pt(e);
          if (tool === 'brush' || tool === 'eraser') { ctx.strokeStyle = tool === 'eraser' ? '#fff' : colour; ctx.lineWidth = tool === 'eraser' ? size * 2 : size; ctx.beginPath(); ctx.moveTo(...last); ctx.lineTo(...p); ctx.stroke(); last = p; }
          else { ctx.putImageData(snap, 0, 0); shape(start, p); } });
        ['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, () => { drawing = false; snap = null; }));
        el.querySelectorAll('[data-tool]').forEach(b => b.onclick = () => { tool = b.dataset.tool; el.querySelectorAll('[data-tool]').forEach(x => x.classList.toggle('on', x === b)); });
        el.querySelector('[data-filled]').onchange = e => filled = e.target.checked;
        el.querySelectorAll('.swatch').forEach(b => b.onclick = () => { colour = b.dataset.c; el.querySelectorAll('.swatch').forEach(x => x.classList.toggle('on', x === b)); });
        el.querySelector('[data-pick]').oninput = e => { colour = e.target.value; el.querySelectorAll('.swatch').forEach(x => x.classList.remove('on')); };
        el.querySelector('[data-size]').onchange = e => size = +e.target.value;
        el.querySelector('[data-undo]').onclick = () => { const u = undo.pop(); if (u) ctx.putImageData(u, 0, 0); };
        el.querySelector('[data-clear]').onclick = () => { save(); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height); };
        const hb = el.querySelector('[data-harder]'); if (hb) hb.onclick = () => { R0.artLevel++; saveRec(); el.querySelector('[data-prompt]').textContent = PROMPTS[Math.min(R0.artLevel, PROMPTS.length - 1)]; el.querySelector('.act-prompt strong').textContent = `Challenge ${R0.artLevel + 1}:`; speak('New challenge: ' + PROMPTS[R0.artLevel]); if (R0.artLevel >= PROMPTS.length - 1) hb.remove(); };
        el.querySelector('[data-done]').onclick = () => { const s = document.createElement('canvas'); s.width = 400; s.height = 260; s.getContext('2d').drawImage(cv, 0, 0, 400, 260);
          api.finish({ score: 1, total: 1, noScore: true, title: el.querySelector('[data-title]').value.trim() || 'My picture', note: 'Challenge: ' + PROMPTS[Math.min(R0.artLevel, PROMPTS.length - 1)], image: s.toDataURL('image/jpeg', 0.7) }); };
      } }
  ];

  window.WF_ACTIVITIES = ACTIVITIES;
  window.WF_ACT_KIT = { quiz, shuffle, pick, rand, esc, tally };
})();
