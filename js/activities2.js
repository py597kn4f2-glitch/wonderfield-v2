/* More experiences, plus the experience records (the structure every experience must have). */
(function () {
  const { quiz, shuffle, pick, rand, esc, tally } = window.WF_ACT_KIT;
  const A = window.WF_ACTIVITIES;
  const top = (api, i, n) => `<div class="act-top"><span class="chip">${api.t('round', { a: i + 1, b: n })}</span><div class="progress" style="flex:1"><span style="width:${i / n * 100}%"></span></div></div>`;

  A.push(
    { id: 'letter-sounds', emoji: '🔤', cat: 'early', world: 'Home', subject: 'English and Literacy', obj: ['ENG-PH-001', 'ENG-OBJ-003'], palette: 'gold',
      title: ['Letter sounds', 'Les sons des lettres', 'Sonidos de letras'], desc: ['Hear a sound and find the picture that starts with it.', 'Écoute un son et trouve l’image qui commence par ce son.', 'Escucha un sonido y encuentra la imagen que empieza con él.'],
      start(el, api) {
        const W = { s: [['☀️', 'sun'], ['🧦', 'sock'], ['🐍', 'snake']], m: [['🌙', 'moon'], ['🐭', 'mouse'], ['🥭', 'mango']], b: [['⚽', 'ball'], ['🐝', 'bee'], ['🍌', 'banana']], c: [['🐱', 'cat'], ['🎂', 'cake'], ['🥕', 'carrot']], d: [['🐶', 'dog'], ['🦆', 'duck'], ['🥁', 'drum']], f: [['🐟', 'fish'], ['🦊', 'fox'], ['🐸', 'frog']], h: [['🎩', 'hat'], ['🐴', 'horse'], ['🏠', 'house']], p: [['🐷', 'pig'], ['🍐', 'pear'], ['🍕', 'pizza']] };
        const sounds = { s: 'sss', m: 'mmm', b: 'buh', c: 'kuh', d: 'duh', f: 'fff', h: 'hhh', p: 'puh' };
        const letters = pick(Object.keys(W), 6);
        quiz(el, api, letters.map(l => { const right = pick(W[l], 1)[0]; const wrong = pick(Object.keys(W).filter(x => x !== l), 2).map(x => pick(W[x], 1)[0]);
          return { say: `Which picture starts with ${sounds[l]}?`, lang: 'en-GB', hint: `Say each word slowly. Listen for the very first sound: ${sounds[l]}.`, prompt: `<div class="letter-big">${l}</div><p>Which picture starts with the sound <strong>“${sounds[l]}”</strong>?</p>`, choices: shuffle([right, ...wrong]).map(x => ({ html: `<span class="big-emoji">${x[0]}</span><span>${x[1]}</span>`, ok: x === right, why: `“${x[1]}” starts with a different sound.` })), explain: `<strong>${right[1]}</strong> starts with “${sounds[l]}”, the sound of the letter ${l}.` }; }), { autoSay: true, big: true });
      } },
    { id: 'coin-shop', emoji: '🪙', cat: 'thinking', world: 'Town and City', subject: 'Finance, Wealth and Investment', obj: ['FIN-OBJ-001', 'MAT-CAL-001'], palette: 'peach',
      title: ['The grocery store', 'L’épicerie', 'La tienda'], desc: ['Pay for things with coins and work out the change.', 'Paie avec des pièces et calcule la monnaie.', 'Paga con monedas y calcula el cambio.'],
      start(el, api) {
        const COINS = [1, 2, 5, 10, 20, 50]; const items = [['🍎', 'apple'], ['🧃', 'juice'], ['🍪', 'biscuit'], ['🍌', 'banana'], ['🥖', 'roll'], ['🖍️', 'crayon']];
        let r = 0; const total = 5;
        const round = () => {
          if (r >= total) return api.finish({});
          api.turn(r); const it = items[rand(0, items.length - 1)];
          if (r < 3) {
            const price = r === 0 ? rand(2, 9) : rand(11, 48); let paid = []; let first = true, sup = false;
            el.innerHTML = `${top(api, r, total)}<div class="act-prompt"><div class="price-tag"><span class="big-emoji">${it[0]}</span><strong>${price}p</strong></div><p>Tap coins to pay exactly <strong>${price}p</strong> for the ${it[1]}.</p></div>
              <div class="coins">${COINS.map(c => `<button class="coin c${c}" data-c="${c}" aria-label="${c} pence">${c}p</button>`).join('')}</div>
              <div class="paid"><span class="muted">Paid:</span> <span class="paid-coins"></span> <strong class="paid-sum">0p</strong></div>
              <div class="row-btns"><button class="btn secondary small" data-undo>Take back a coin</button><button class="btn" data-pay>Pay</button></div><div class="act-feedback" aria-live="polite"></div>`;
            const sum = () => paid.reduce((a, b) => a + b, 0);
            const show = () => { el.querySelector('.paid-coins').textContent = paid.map(c => c + 'p').join(' + '); el.querySelector('.paid-sum').textContent = '= ' + sum() + 'p'; };
            api.setHelp({ text: `Pay exactly ${price} pence.`, hint: 'Start with the biggest coin that is not more than the price. Then add smaller coins.', onSupport: () => sup = true,
              showMe: () => { sup = true; let left = price; const use = []; [50, 20, 10, 5, 2, 1].forEach(c => { while (left >= c) { use.push(c); left -= c; } }); el.querySelector('.act-feedback').textContent = 'One way: ' + use.map(c => c + 'p').join(' + '); } });
            el.querySelectorAll('.coin').forEach(b => b.onclick = () => { paid.push(+b.dataset.c); show(); });
            el.querySelector('[data-undo]').onclick = () => { paid.pop(); show(); };
            el.querySelector('[data-pay]').onclick = () => { const fb = el.querySelector('.act-feedback');
              if (sum() === price) { tally(api, r, first, sup); fb.innerHTML = `<strong>${api.t('correct')}</strong><p>${paid.map(c => c + 'p').join(' + ')} = ${price}p.</p><button class="btn" data-next>${api.t('next')} →</button>`; fb.querySelector('[data-next]').onclick = () => { r++; round(); }; el.querySelector('[data-pay]').disabled = true; }
              else { first = false; fb.textContent = sum() > price ? `That is ${sum() - price}p too much. Take a coin back.` : `You need ${price - sum()}p more.`; } };
          } else {
            const price = rand(12, 45), given = price < 20 ? 20 : 50, change = given - price;
            const opts = shuffle([change, change + 10, Math.max(1, change - 5)].filter((v, k, a) => a.indexOf(v) === k));
            quizRound(el, api, r, total, `<div class="price-tag"><span class="big-emoji">${it[0]}</span><strong>${price}p</strong></div><p>You pay with a <strong>${given}p</strong> coin. How much change do you get?</p>`, opts.map(o => ({ html: `<span class="big-num">${o}p</span>`, ok: o === change, why: `Count up from ${price}p to ${given}p.` })), `Count on from ${price} to ${given}: that is ${change}p change.`, 'Count up from the price to the coin you paid with.', () => { r++; round(); });
          }
        };
        round();
      } },
    { id: 'story-kite', emoji: '🪁', cat: 'early', world: 'Home', subject: 'English and Literacy', obj: ['ENG-RD-001', 'ENG-OBJ-006'], palette: 'soft',
      title: ['The kite that would not fly', 'Le cerf-volant qui ne volait pas', 'La cometa que no volaba'], desc: ['An interactive story with Connor and Nova. You choose what happens.', 'Une histoire interactive avec Connor et Nova. Tu choisis la suite.', 'Una historia interactiva con Connor y Nova. Tú eliges qué pasa.'],
      start(el, api) {
        const choices = {};
        const pages = [
          { art: '🪁', text: 'Connor made a kite from a cardboard box, string and his best red paint. “It will fly higher than the oak tree!” he said.', q: 'Where should Connor try to fly it?', opts: [['the park', 'He ran to the big, open park.'], ['the garden', 'He ran to the back garden, under the old oak.']] , key: 'place' },
          { art: '😟', text: c => `At ${c.place === 'the park' ? 'the park' : 'the garden'}, Connor ran and ran. The kite bumped along the ground. It would not fly. Connor felt his face go hot.`, q: 'What could Connor do?', opts: [['ask Nova for help', 'Nova fluttered down from the oak. “Hoo! Let’s look closely,” she said.'], ['try again alone', 'Connor tried three more times. Bump, bump, bump. Then he sat down and looked at the kite carefully.']], key: 'help' },
          { art: '🔎', text: 'They noticed the cardboard was heavy and floppy. The tail was tangled. And there was hardly any wind.', q: 'Which idea should they test first?', opts: [['a lighter material', 'They swapped the cardboard for a thin plastic bag and two straight sticks.'], ['waiting for wind', 'They waited by the fence, watching the leaves until they began to wiggle.']], key: 'fix' },
          { art: '🌬️', text: c => `${c.fix === 'a lighter material' ? 'The new kite was light as a leaf.' : 'At last the leaves started to shake.'} A gust of wind came. Connor ran, and the kite lifted, wobbled, and climbed into the sky.`, q: null },
          { art: '🎉', text: 'Connor laughed. “It didn’t work the first time,” he said, “but now I know why.” Nova hooted and did a loop around the string.', q: null }
        ];
        let p = 0;
        const page = () => {
          const pg = pages[p]; const txt = typeof pg.text === 'function' ? pg.text(choices) : pg.text;
          el.innerHTML = `${top(api, p, pages.length + 2)}<div class="story-page"><div class="story-art">${pg.art}</div><p class="story-text">${esc(txt)}</p>${choices['_' + p] ? `<p class="story-text muted">${esc(choices['_' + p])}</p>` : ''}</div>
            ${pg.q ? `<p><strong>${esc(pg.q)}</strong></p><div class="choices">${pg.opts.map((o, k) => `<button class="choice" data-k="${k}"><span>${esc(o[0][0].toUpperCase() + o[0].slice(1))}</span></button>`).join('')}</div>` : `<button class="btn" data-next>${api.t('next')} →</button>`}`;
          api.speak(txt); api.setHelp({ text: txt + (pg.q ? ' ' + pg.q : ''), hint: 'There is no wrong choice in the story. Pick the one you would try.' });
          if (pg.q) el.querySelectorAll('.choice').forEach(b => b.onclick = () => { const o = pg.opts[+b.dataset.k]; choices[pg.key] = o[0]; el.querySelector('.choices').outerHTML = `<p class="story-text">${esc(o[1])}</p><button class="btn" data-next>${api.t('next')} →</button>`; api.speak(o[1]); el.querySelector('[data-next]').onclick = () => { p++; p < pages.length ? page() : questions(); }; });
          else el.querySelector('[data-next]').onclick = () => { p++; p < pages.length ? page() : questions(); };
        };
        const questions = () => quiz(el, api, [
          { say: 'Why did the kite not fly at first?', prompt: '<p><strong>Why did the kite not fly at first?</strong></p>', hint: 'Think back to what Connor and Nova noticed when they looked closely.', choices: [{ html: '<span>It was too heavy and there was little wind</span>', ok: true }, { html: '<span>It was the wrong colour</span>', why: 'The red paint was fine. What did they notice?' }, { html: '<span>Connor did not run</span>', why: 'Connor ran and ran. Look at what they noticed.' }], explain: 'The story says the cardboard was heavy and there was hardly any wind.' },
          { say: 'How did Connor feel at the end?', prompt: '<p><strong>How did Connor feel at the end, and how do you know?</strong></p>', hint: 'Find what Connor did and said on the last page.', choices: [{ html: '<span>Happy, because he laughed</span>', ok: true }, { html: '<span>Cross, because it was windy</span>', why: 'Look at what Connor did on the last page.' }, { html: '<span>Bored, because he sat down</span>', why: 'He sat down earlier in the story, not at the end.' }], explain: 'Connor laughed, which is a clue that he felt happy.' }
        ], {});
        page();
      } },
    { id: 'body-explorer', emoji: '🫀', cat: 'thinking', world: 'Inside the human body', subject: 'Health, Medicine and Human Biology', obj: ['HLT-OBJ-001', 'SCI-OBJ-006'], palette: 'peach',
      title: ['Body job match', 'Le corps et ses rôles', 'Cada órgano y su función'], desc: ['Match each part of the body to the job it does.', 'Associe chaque partie du corps à son rôle.', 'Une cada parte del cuerpo con su función.'],
      start(el, api) {
        const P = [['🫀', 'heart', 'pumps blood around the body'], ['🫁', 'lungs', 'take in oxygen from the air'], ['🧠', 'brain', 'sends messages to control the body'], ['🦴', 'skeleton', 'holds you up and protects organs'], ['💪', 'muscles', 'pull on bones so you can move'], ['🦷', 'teeth', 'cut and grind food']];
        quiz(el, api, shuffle(P).map(p => ({ prompt: `<div class="target"><span class="big-emoji">${p[0]}</span></div><p>What is the main job of the <strong>${p[1]}</strong>?</p>`, say: `What is the main job of the ${p[1]}?`, lang: 'en-GB', hint: `Think about what would happen if you did not have ${p[1]}.`, choices: shuffle([p, ...pick(P.filter(x => x !== p), 2)]).map(x => ({ html: `<span>${esc(x[2])}</span>`, ok: x === p, why: `That is the job of the ${x[1]}.` })) })), {});
      } },
    { id: 'ocean-sort', emoji: '🐠', cat: 'thinking', world: 'The ocean floor', subject: 'Environmental Science and Sustainability', obj: ['ENV-OBJ-007', 'SCI-OBJ-010'], palette: 'soft',
      title: ['Ocean rescue', 'Sauvetage de l’océan', 'Rescate del océano'], desc: ['Decide what belongs in the ocean and what needs to be taken out.', 'Décide ce qui a sa place dans l’océan et ce qu’il faut retirer.', 'Decide qué pertenece al océano y qué hay que sacar.'],
      start(el, api) {
        const I = [['🐢', 'sea turtle', 1, 'Turtles live in the ocean and travel thousands of kilometres.'], ['🪸', 'coral', 1, 'Coral reefs are home to huge numbers of species.'], ['🦀', 'crab', 1, 'Crabs scuttle along the sea floor.'], ['🐙', 'octopus', 1, 'An octopus has eight arms and three hearts.'], ['🛍️', 'plastic bag', 0, 'Turtles can mistake bags for jellyfish. Take it out.'], ['🥤', 'plastic straw', 0, 'Straws can take hundreds of years to break down.'], ['🥫', 'drink can', 0, 'Metal cans can be recycled instead of thrown away.'], ['🪼', 'jellyfish', 1, 'Jellyfish have drifted in the oceans for millions of years.'], ['🎣', 'lost fishing net', 0, 'Lost nets can trap animals. Divers remove them.']];
        quiz(el, api, pick(I, 7).map(x => ({ prompt: `<div class="target"><span class="big-emoji">${x[0]}</span></div><p>Does the <strong>${esc(x[1])}</strong> belong in the ocean?</p>`, hint: 'Is it alive, or was it made by people?', choices: [{ html: '<span class="big-emoji">🌊</span><span>Belongs in the ocean</span>', ok: !!x[2], why: 'Think again: was it made by people?' }, { html: '<span class="big-emoji">🧺</span><span>Take it out</span>', ok: !x[2], why: 'This one lives in the ocean.' }], explain: esc(x[3]) })), { big: true });
      } },
    { id: 'egypt-timeline', emoji: '🏺', cat: 'thinking', world: 'Ancient Egypt', subject: 'History, Archaeology and Civilisation', obj: ['HIS-OBJ-001', 'HIS-OBJ-007'], palette: 'gold',
      title: ['Ancient Egypt timeline', 'Frise de l’Égypte ancienne', 'Línea del tiempo de Egipto'], desc: ['Put events in order, from longest ago to most recent.', 'Range les événements du plus ancien au plus récent.', 'Ordena los hechos del más antiguo al más reciente.'],
      start(el, api) {
        const E = [['Great Pyramid of Giza is built', 'about 2560 BCE'], ['Tutankhamun becomes pharaoh', 'about 1332 BCE'], ['The Rosetta Stone is carved', '196 BCE'], ['Hieroglyphs are deciphered using the Rosetta Stone', '1822'], ['Tutankhamun’s tomb is discovered', '1922']];
        const order = shuffle(E); let placed = [], first = true, sup = false; api.turn(0);
        const draw = () => {
          el.innerHTML = `<div class="act-prompt"><p>Tap the events in order, starting with the one that happened <strong>longest ago</strong>.</p></div>
            <ol class="timeline-out">${placed.map(e => `<li><strong>${esc(e[1])}</strong> ${esc(e[0])}</li>`).join('')}</ol>
            <div class="choices">${order.filter(e => !placed.includes(e)).map(e => `<button class="choice" data-e="${esc(e[0])}"><span>${esc(e[0])}</span></button>`).join('')}</div><div class="act-feedback" aria-live="polite"></div>`;
          api.setHelp({ text: 'Put the Ancient Egypt events in order.', hint: 'Pyramids are some of the oldest buildings on Earth. Discoveries by modern archaeologists come last.', onSupport: () => sup = true,
            showMe: () => { sup = true; const nx = E[placed.length]; const b = [...el.querySelectorAll('.choice')].find(x => x.dataset.e === nx[0]); if (b) { b.classList.add('showme'); setTimeout(() => b.classList.remove('showme'), 1800); } } });
          el.querySelectorAll('.choice').forEach(b => b.onclick = () => { const e = E.find(x => x[0] === b.dataset.e), fb = el.querySelector('.act-feedback');
            if (e === E[placed.length]) { placed.push(e); if (placed.length === E.length) { tally(api, 0, first, sup); el.querySelector('.choices').remove(); draw(); el.querySelector('.act-feedback').innerHTML = `<strong>${api.t('correct')}</strong><p>BCE dates count down towards year 1, so 2560 BCE is longer ago than 196 BCE.</p><button class="btn" data-next>${api.t('wellDone')}</button>`; el.querySelector('[data-next]').onclick = () => api.finish({}); } else draw(); }
            else { first = false; b.classList.add('wrong'); fb.textContent = 'Not yet. Something else happened before that.'; } });
        };
        draw();
      } },
    { id: 'robot-code', emoji: '🤖', cat: 'thinking', world: 'Neighbourhood', subject: 'Computing and Digital Intelligence', obj: ['DIG-OBJ-003', 'DIG-OBJ-004'], palette: 'lav',
      title: ['Program the robot', 'Programme le robot', 'Programa el robot'], desc: ['Build a list of instructions, run it, and fix it if it goes wrong.', 'Crée une suite d’instructions, lance-la et corrige-la si besoin.', 'Crea una lista de instrucciones, ejecútala y corrígela si falla.'],
      start(el, api) {
        const LV = [{ n: 4, start: [0, 3], dir: 0, goal: [3, 3], walls: [] }, { n: 5, start: [0, 4], dir: 0, goal: [4, 0], walls: ['2,4', '2,3', '1,1'] }, { n: 5, start: [0, 0], dir: 1, goal: [4, 4], walls: ['0,2', '1,2', '3,1', '3,3', '4,2'] }];
        const D = [[1, 0], [0, 1], [-1, 0], [0, -1]], arrow = ['➡️', '⬇️', '⬅️', '⬆️'];
        let lv = 0;
        const level = () => {
          const L = LV[lv]; let prog = [], runs = 0, sup = false; api.turn(lv);
          const draw = (pos = L.start, dir = L.dir, trail = []) => {
            let h = ''; for (let y = 0; y < L.n; y++) for (let x = 0; x < L.n; x++) { const k = x + ',' + y; h += `<div class="tile ${trail.includes(k) ? 'trail' : ''}">${pos[0] === x && pos[1] === y ? `<span class="bot">🤖<i>${arrow[dir]}</i></span>` : L.goal.join() === k ? '⭐' : L.walls.includes(k) ? '🧱' : ''}</div>`; }
            el.querySelector('.map').innerHTML = h;
          };
          el.innerHTML = `${top(api, lv, LV.length)}<div class="act-prompt"><p>Get the robot to the ⭐. It starts facing ${['right', 'down', 'left', 'up'][L.dir]}. Build the program, then press Run.</p></div>
            <div class="route-wrap"><div class="map" style="--n:${L.n}"></div><div><div class="row-btns"><button class="btn secondary" data-cmd="F">⬆ Forward</button><button class="btn secondary" data-cmd="L">↺ Turn left</button><button class="btn secondary" data-cmd="R">↻ Turn right</button></div>
            <ol class="program" aria-label="program"></ol><div class="row-btns"><button class="btn secondary small" data-del>Remove last</button><button class="btn secondary small" data-clear>Clear</button><button class="btn" data-run>▶ Run</button></div></div></div><div class="act-feedback" aria-live="polite"></div>`;
          const words = { F: 'Forward', L: 'Turn left', R: 'Turn right' };
          const show = () => el.querySelector('.program').innerHTML = prog.map(c => `<li>${words[c]}</li>`).join('') || '<li class="muted">Empty</li>';
          draw(); show();
          api.setHelp({ text: 'Program the robot to reach the star.', hint: 'Pretend you are the robot. Point your hand the way it faces and say each step out loud.', onSupport: () => sup = true, showMe: () => { sup = true; el.querySelector('.act-feedback').textContent = 'Turning changes which way the robot faces. It does not move it.'; } });
          el.querySelectorAll('[data-cmd]').forEach(b => b.onclick = () => { if (prog.length < 20) { prog.push(b.dataset.cmd); show(); } });
          el.querySelector('[data-del]').onclick = () => { prog.pop(); show(); };
          el.querySelector('[data-clear]').onclick = () => { prog = []; show(); draw(); };
          el.querySelector('[data-run]').onclick = async () => {
            runs++; let pos = L.start.slice(), dir = L.dir; const trail = [], fb = el.querySelector('.act-feedback'); let crash = '';
            el.querySelectorAll('button').forEach(b => b.disabled = true);
            for (const c of prog) {
              if (c === 'L') dir = (dir + 3) % 4; else if (c === 'R') dir = (dir + 1) % 4;
              else { const nx = pos[0] + D[dir][0], ny = pos[1] + D[dir][1]; if (nx < 0 || ny < 0 || nx >= L.n || ny >= L.n || L.walls.includes(nx + ',' + ny)) { crash = 'The robot bumped into something. Find the step where it went wrong.'; break; } trail.push(pos.join()); pos = [nx, ny]; }
              draw(pos, dir, trail); await new Promise(r => setTimeout(r, api.reducedMotion() ? 60 : 350));
              if (!el.isConnected) return;
            }
            el.querySelectorAll('button').forEach(b => b.disabled = false);
            if (!crash && pos.join() === L.goal.join()) { tally(api, lv, runs <= 2, sup); fb.innerHTML = `<strong>The robot reached the star!</strong><p>${runs === 1 ? 'First run. Excellent planning.' : `It took ${runs} runs. Debugging is what programmers do all day.`}</p><button class="btn" data-next>${api.t('next')} →</button>`; fb.querySelector('[data-next]').onclick = () => { lv++; lv < LV.length ? level() : api.finish({}); }; }
            else fb.textContent = crash || 'The robot stopped before the star. Add or change some steps and run it again.';
          };
        };
        level();
      } },
    { id: 'enterprise-lab', emoji: '🧃', cat: 'thinking', world: 'Adolescent Environment', subject: 'Business, Entrepreneurship and Management', obj: ['BUS-OBJ-003', 'FIN-OBJ-005', 'FIN-OBJ-004'], palette: 'gold', teen: true,
      title: ['Juice stall enterprise', 'Entreprise de jus', 'Empresa de zumos'], desc: ['Run a juice stall for five days with fictional money. Set prices, buy stock, track profit.', 'Gère un stand de jus pendant cinq jours avec de l’argent fictif.', 'Gestiona un puesto de zumos cinco días con dinero ficticio.'],
      start(el, api) {
        const COST = 0.4; let day = 1, cash = 20, log = []; api.turn(0);
        const weather = () => ['☀️ Hot', '⛅ Mild', '🌧️ Rainy'][rand(0, 2)];
        const draw = () => {
          const w = weather();
          el.innerHTML = `<div class="act-top"><span class="chip">Day ${day} of 5</span><span class="chip">Cash £${cash.toFixed(2)}</span><span class="chip">Forecast ${w}</span></div>
            <p>Each cup costs <strong>£0.40</strong> to make. Unsold cups are thrown away at the end of the day. All money here is fictional.</p>
            <div class="two-fields"><div class="field"><label for="cups">Cups to make</label><input id="cups" type="number" min="0" max="80" value="20"></div><div class="field"><label for="price">Price per cup (£)</label><input id="price" type="number" min="0.5" max="3" step="0.1" value="1.0"></div></div>
            <button class="btn" data-open>Open the stall</button>
            ${log.length ? `<table class="tbl"><thead><tr><th>Day</th><th>Weather</th><th>Made</th><th>Sold</th><th>Price</th><th>Revenue</th><th>Costs</th><th>Profit</th></tr></thead><tbody>${log.map(l => `<tr><td>${l.day}</td><td>${l.w}</td><td class="num">${l.made}</td><td class="num">${l.sold}</td><td class="num">£${l.price.toFixed(2)}</td><td class="num">£${l.rev.toFixed(2)}</td><td class="num">£${l.cost.toFixed(2)}</td><td class="num ${l.profit < 0 ? 'neg' : ''}">£${l.profit.toFixed(2)}</td></tr>`).join('')}</tbody></table>${(l => `<div class="working"><strong>How day ${l.day} worked out</strong><p>Money in (revenue): ${l.sold} cups sold × £${l.price.toFixed(2)} = <b>£${l.rev.toFixed(2)}</b></p><p>Costs: ${l.made} cups made × £${COST.toFixed(2)} = <b>£${l.cost.toFixed(2)}</b></p><p>Profit = revenue − costs = £${l.rev.toFixed(2)} − £${l.cost.toFixed(2)} = <b>£${l.profit.toFixed(2)}</b>${l.profit < 0 ? ' (a loss)' : ''}</p><p class="muted">${l.demand > l.made ? `You ran out: ${l.demand - l.made} more people wanted juice. Could you make more?` : l.made - l.sold > 0 ? `${l.made - l.sold} cups were left over and wasted. Could you make fewer, or lower the price?` : 'You sold every cup!'}</p></div>`)(log[log.length - 1])}` : ''}<div class="plan muted" data-plan></div><div class="act-feedback" aria-live="polite"></div>`;
          const plan = () => { const m = Math.round(+el.querySelector('#cups').value || 0), pr = +el.querySelector('#price').value || 0; el.querySelector('[data-plan]').innerHTML = `Plan it: making ${m} cups costs ${m} × £${COST.toFixed(2)} = £${(m * COST).toFixed(2)}. If you sell them all at £${pr.toFixed(2)}, you take ${m} × £${pr.toFixed(2)} = £${(m * pr).toFixed(2)}, so profit would be £${(m * pr - m * COST).toFixed(2)}.`; }; el.querySelectorAll('#cups, #price').forEach(x => x.oninput = plan); plan();
          api.setHelp({ text: 'Choose how many cups to make and a price.', hint: 'Profit is revenue minus costs. Hot days bring more customers, and lower prices bring more buyers.' });
          el.querySelector('[data-open]').onclick = () => {
            const made = Math.max(0, Math.min(80, Math.round(+el.querySelector('#cups').value || 0))), price = Math.max(0.5, Math.min(3, +el.querySelector('#price').value || 1));
            const cost = +(made * COST).toFixed(2); if (cost > cash) { el.querySelector('.act-feedback').textContent = `Making ${made} cups costs £${cost.toFixed(2)}, but you only have £${cash.toFixed(2)}.`; return; }
            const base = w.includes('Hot') ? 60 : w.includes('Mild') ? 35 : 14; const demand = Math.max(0, Math.round(base * (1.6 - price * 0.45) + rand(-4, 4)));
            const sold = Math.min(made, demand), rev = +(sold * price).toFixed(2), profit = +(rev - cost).toFixed(2); cash = +(cash + profit).toFixed(2);
            log.push({ day, w, made, sold, price, rev, cost, profit, demand }); day++;
            if (day <= 5) draw(); else end();
          };
        };
        const end = () => {
          const best = log.slice().sort((a, b) => b.profit - a.profit)[0]; const total = log.reduce((a, l) => a + l.profit, 0);
          const q = log[rand(0, log.length - 1)];
          el.innerHTML = `<h3>Week finished. Total profit £${total.toFixed(2)}</h3><p>Your best day was day ${best.day} (${best.w}), with £${best.profit.toFixed(2)} profit.</p>`;
          const right = q.profit.toFixed(2);
          const wrong = [(q.rev).toFixed(2), (q.rev + q.cost).toFixed(2)].filter(x => x !== right);
          quiz(el.appendChild(document.createElement('div')), api, [{ prompt: `<p>On day ${q.day} you made ${q.made} cups (costs £${q.cost.toFixed(2)}) and earned £${q.rev.toFixed(2)} in sales. What was the profit?</p>`, hint: 'Profit = revenue − costs.', choices: shuffle([right, ...wrong]).map(v => ({ html: `<span>£${v}</span>`, ok: v === right, why: 'Remember to take the costs away from the revenue.' })), explain: `£${q.rev.toFixed(2)} − £${q.cost.toFixed(2)} = £${right}.` }], {});
          api.note(`Ran a juice stall for 5 days. Total fictional profit £${total.toFixed(2)}.`);
        };
        draw();
      } },
    { id: 'song-time', emoji: '🎶', cat: 'early', world: 'Home', subject: 'English and Literacy', obj: ['ENG-SL-001'], palette: 'peach', coView: true,
      title: ['Song time together', 'Comptines ensemble', 'Canciones juntos'], desc: ['A gentle song for a grown-up and a baby to share. Then sing it again without the screen.', 'Une comptine douce à partager entre un adulte et un bébé.', 'Una canción suave para compartir entre un adulto y un bebé.'],
      start(el, api) {
        const lines = ['Little star, little star, sleepy in the sky,', 'Blink your light, blink your light, as the clouds go by.', 'Little moon, little moon, round and soft and bright,', 'Rock the boat, rock the boat, all the way to night.'];
        let i = -1; api.turn(0);
        el.innerHTML = `<div class="notice">For a grown-up and baby together. Hold your baby close, sing along and let them watch your face more than the screen. It takes about two minutes.</div>
          <div class="songstage"><div class="songshape ${api.reducedMotion() ? '' : 'drift'}">⭐</div><div class="songshape two ${api.reducedMotion() ? '' : 'drift'}">🌙</div></div>
          <p class="song-line" aria-live="polite">Press “Sing the next line”.</p><div class="row-btns center"><button class="btn" data-next>Sing the next line</button><button class="btn secondary" data-clap>👏 Clap along</button></div>`;
        api.setHelp({ text: lines.join(' '), hint: 'Point at the star and the moon as you sing each word.' });
        el.querySelector('[data-clap]').onclick = () => api.speak('Clap, clap, clap!');
        el.querySelector('[data-next]').onclick = () => { i++; if (i < lines.length) { el.querySelector('.song-line').textContent = lines[i]; api.speak(lines[i]); } else { el.innerHTML = `<div class="result"><div class="big-emoji">🌙</div><h2>Now sing it together without the screen</h2><p>Put the device away and sing the song once more while you rock or cuddle.</p><button class="btn" data-done>We’re finished</button></div>`; el.querySelector('[data-done]').onclick = () => api.finish({ noScore: true, note: 'Shared song time with a grown-up.' }); } };
      } }
  );

  /* quick one-question round used by coin-shop's change rounds */
  function quizRound(el, api, r, total, promptHtml, choices, explain, hint, next) {
    let first = true, sup = false;
    el.innerHTML = `${top(api, r, total)}<div class="act-prompt">${promptHtml}</div><div class="choices big">${choices.map((c, k) => `<button class="choice" data-k="${k}">${c.html}</button>`).join('')}</div><div class="act-feedback" aria-live="polite"></div>`;
    api.setHelp({ text: el.querySelector('.act-prompt').textContent, hint, onSupport: () => sup = true, showMe: () => { sup = true; const k = choices.findIndex(c => c.ok); el.querySelector(`.choice[data-k="${k}"]`).classList.add('showme'); } });
    el.querySelectorAll('.choice').forEach(b => b.onclick = () => { const c = choices[+b.dataset.k], fb = el.querySelector('.act-feedback');
      if (c.ok) { tally(api, r, first, sup); b.classList.add('right'); el.querySelectorAll('.choice').forEach(x => x.disabled = true); fb.innerHTML = `<strong>${api.t('correct')}</strong><p>${explain}</p><button class="btn" data-next>${api.t('next')} →</button>`; fb.querySelector('[data-next]').onclick = next; }
      else { first = false; b.classList.add('wrong'); b.disabled = true; fb.textContent = c.why || api.t('notQuite'); } });
  }

  /* ---------- experience records ---------- */
  const META = {
    'sound-match': { type: 'Game', chars: ['rafi'], skills: ['auditory discrimination', 'sound–image association'], suit: 'Early years; also useful for older learners new to English.', diff: 1, a11y: ['Read-aloud', 'Captions show every sound as words', 'Large targets'], evidence: 'Choosing the matching image on the first try.', done: 'Six sounds matched.', related: ['letter-sounds'] },
    'count-garden': { type: 'Game', chars: ['ife'], skills: ['one-to-one counting', 'cardinality'], suit: 'Early number, at any age.', diff: 1, a11y: ['Counted items are numbered as you tap', 'Read-aloud counting', 'No timer'], evidence: 'Tapping each item once and choosing the last number counted.', done: 'Five gardens counted.', related: ['coin-shop', 'shape-match'] },
    'nature-detective': { type: 'Challenge', chars: ['nova'], skills: ['observation', 'visual memory'], suit: 'Early years upward.', diff: 1, a11y: ['Self-paced: no timer', 'Large targets'], evidence: 'Spotting the changed item on the first try.', done: 'Four scenes checked.', related: ['ocean-sort'] },
    'shape-match': { type: 'Game', chars: ['rafi'], skills: ['shape recognition', 'matching'], suit: 'Early years.', diff: 1, a11y: ['Shapes are named in words', 'Colour is never the only clue'], evidence: 'Matching shape regardless of colour.', done: 'Six shapes matched.', related: ['count-garden'] },
    'bike-route': { type: 'Problem-solving', chars: ['ama'], skills: ['spatial language', 'route planning'], suit: 'From about age 4.', diff: 2, a11y: ['Keyboard arrows', 'Every move is announced in words'], evidence: 'Reaching the destination within two moves of the shortest route.', done: 'Three routes ridden.', related: ['robot-code'] },
    'safe-online': { type: 'Role-play', chars: ['ama'], skills: ['help-seeking', 'privacy'], suit: 'Any child who uses or watches screens.', diff: 2, a11y: ['Read-aloud', 'Every answer explained'], evidence: 'Choosing the safe response first time.', done: 'Five scenarios.', related: ['persuasion'] },
    'persuasion': { type: 'Problem-solving', chars: ['mei'], skills: ['recognising influence', 'evidence vs opinion'], suit: 'From about age 6.', diff: 2, a11y: ['Read-aloud', 'Explanations after each answer'], evidence: 'Identifying the technique or the evidence-based claim.', done: 'Five fictional adverts.', related: ['safe-online'] },
    'feelings': { type: 'Reflection', chars: ['rafi'], skills: ['emotional vocabulary', 'self-regulation strategies'], suit: 'Any age.', diff: 1, a11y: ['Feelings shown as faces and words', 'No right or wrong answers'], evidence: 'Naming feelings in context and choosing a strategy. Never scored.', done: 'Four situations.', related: ['story-kite'] },
    'language-market': { type: 'Game', chars: ['ife'], skills: ['listening', 'vocabulary'], suit: 'By language proficiency, not age.', diff: 1, a11y: ['Native-language audio', 'Text shown with audio'], evidence: 'Understanding words or phrases in the learning language.', done: 'Six items.', related: ['letter-sounds'] },
    'recycle-sort': { type: 'Game', chars: ['ama'], skills: ['classification', 'environmental responsibility'], suit: 'From about age 4.', diff: 1, a11y: ['Large targets', 'Items named in words'], evidence: 'Sorting by material and reuse.', done: 'Seven items sorted.', related: ['ocean-sort'] },
    'rhythm-maker': { type: 'Creative activity', chars: ['rafi'], skills: ['rhythm', 'composition'], suit: 'Any age.', diff: 1, a11y: ['Visual beat highlight', 'Adjustable speed'], evidence: 'A rhythm created and saved. Not marked right or wrong.', done: 'The learner decides.', related: ['drawing-studio'] },
    'drawing-studio': { type: 'Creative activity', chars: ['rafi'], skills: ['mark-making', 'expressing ideas'], suit: 'Any age.', diff: 1, a11y: ['Touch, mouse or pen', 'Undo'], evidence: 'A creation saved to the journal. Not marked right or wrong.', done: 'The learner decides.', related: ['rhythm-maker'] },
    'first-lines': { type: 'Creative practice', chars: ['rafi', 'ife'], skills: ['fine-motor control', 'visual-motor integration', 'mark-making', 'symbol familiarity'], suit: 'Sensory exploration with a grown-up in infancy; guided tracing when the child shows interest. No age gate.', diff: 1, a11y: ['Touch, stylus or mouse', 'Large high-contrast guide', 'Repeat freely', 'No scoring or speed requirement'], evidence: 'Exploration only; tracing is not treated as proof of letter, number or quantity understanding.', done: 'The child chooses when to move to another guide.', related: ['drawing-studio', 'letter-sounds'] },
    'little-routines': { type: 'Life skills and co-viewing', chars: ['ife', 'nova'], skills: ['self-care routines', 'sequencing', 'body awareness', 'help-seeking', 'growing independence'], suit: 'Parent or carer co-viewing from infancy; routines adapt to readiness and family practice.', diff: 1, a11y: ['Read-aloud songs and stories', 'One step at a time', 'No shame or penalties', 'Adult supervision and assistance highlighted'], evidence: 'Shared exploration only; the platform does not infer toileting readiness or hygiene competence from taps.', done: 'The learner and grown-up explore a routine together.', related: ['body-explorer', 'feelings'] },
    'letter-sounds': { type: 'Game', chars: ['rafi'], skills: ['initial sounds', 'phoneme–grapheme links'], suit: 'Playful from about 24 months with a grown-up; systematic from 4.', diff: 1, a11y: ['Read-aloud', 'Pictures named in words'], evidence: 'Picking the picture with the target initial sound.', done: 'Six letters.', related: ['sound-match', 'story-kite'] },
    'coin-shop': { type: 'Simulation', chars: ['mei'], skills: ['coin values', 'addition', 'change'], suit: 'From about age 5.', diff: 2, a11y: ['Running total shown', 'Coins labelled in text'], evidence: 'Paying exact amounts and calculating change.', done: 'Five purchases.', related: ['enterprise-lab', 'count-garden'] },
    'story-kite': { type: 'Interactive story', chars: ['rafi', 'nova'], skills: ['listening comprehension', 'inference'], suit: 'From about age 3, read aloud.', diff: 1, a11y: ['Every page read aloud', 'Choices are words, not timing'], evidence: 'Answering comprehension questions after the story.', done: 'Story finished and two questions answered.', related: ['feelings'] },
    'body-explorer': { type: 'Game', chars: ['ama'], skills: ['body structures and functions'], suit: 'From about age 5.', diff: 2, a11y: ['Read-aloud'], evidence: 'Matching body parts to functions.', done: 'Six body parts.', related: ['feelings'] },
    'ocean-sort': { type: 'Challenge', chars: ['nova'], skills: ['habitats', 'pollution awareness'], suit: 'From about age 4.', diff: 1, a11y: ['Large targets', 'Every answer explained'], evidence: 'Distinguishing living things from pollution.', done: 'Seven items.', related: ['recycle-sort'] },
    'egypt-timeline': { type: 'Challenge', chars: ['rafi'], skills: ['chronology', 'BCE and CE dates'], suit: 'From about age 7.', diff: 3, a11y: ['Tap order, no dragging needed'], evidence: 'Ordering events correctly on the first attempt.', done: 'Five events in order.', related: ['robot-code'] },
    'robot-code': { type: 'Problem-solving', chars: ['ama'], skills: ['sequencing', 'debugging'], suit: 'From about age 5; harder levels later.', diff: 2, a11y: ['Buttons, not dragging', 'Program listed as text'], evidence: 'Reaching the goal within two runs.', done: 'Three levels.', related: ['bike-route'] },
    'enterprise-lab': { type: 'Simulation', chars: ['mei'], skills: ['costs, revenue and profit', 'pricing decisions'], suit: 'From about age 10; available earlier with support.', diff: 3, a11y: ['Results kept in a table', 'Fictional money only'], evidence: 'Profit calculation and a week of decisions.', done: 'Five trading days and one question.', related: ['coin-shop'] },
    'song-time': { type: 'Co-viewing', chars: [], skills: ['attention to voices and songs'], suit: '0–24 months with a grown-up. Short by design.', diff: 1, a11y: ['Grown-up led', 'Gentle motion, off with reduced motion'], evidence: 'Shared participation. Not scored.', done: 'Four lines, then sung again off-screen.', related: ['sound-match'] }
  };
  A.forEach(a => { a.meta = Object.assign({ type: 'Game', chars: [], skills: [], suit: '', diff: 1, a11y: [], evidence: '', done: '', related: [] }, META[a.id] || {}, { langs: ['English', 'Français', 'Español'], status: 'Draft for editorial review' }); });
  const ENV_OF = { Home: 'home', Garden: 'garden', Neighbourhood: 'neighbourhood', Village: 'village', 'Town and City': 'town', 'Adolescent Environment': 'studio', 'Inside the human body': 'body', 'The ocean floor': 'ocean', 'Ancient Egypt': 'egypt' };
  A.forEach(a => a.env = ENV_OF[a.world] || 'home');
})();
