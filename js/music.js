/* Wonderfield music studio: a multi-track composer. Several instruments play together in one song:
   melody, chords, bassline, drum kit and percussion tracks, each with its own instrument, volume,
   mute and solo. Songs have sections (A and B) and an arrangement, tempo and time signature.
   Live keyboard, strum pad and drum pads, recording into a track, saved songs that reopen intact,
   short lessons on rhythm, pitch, melody, harmony, timbre, dynamics, tempo and structure, and challenges. */
(function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const KIT = [['kick', '🥁', 'Kick drum'], ['snare', '🪘', 'Snare'], ['hat', '🎩', 'Hi-hat'], ['ohat', '🔆', 'Open hi-hat'], ['clap', '👏', 'Clap'], ['tomhi', '🛢', 'High tom'], ['tomlo', '🛢', 'Low tom'], ['crash', '💥', 'Crash cymbal']];
  const PERC = [['conga', '🪘', 'Conga'], ['bongo', '🥥', 'Bongo'], ['shaker', '🧂', 'Shaker'], ['tamb', '🪇', 'Tambourine'], ['cowbell', '🔔', 'Cowbell'], ['triangle', '🔺', 'Triangle'], ['wood', '🪵', 'Woodblock'], ['clave', '🥢', 'Claves']];
  // instrument, emoji, name, family, which track roles it suits
  const INSTR = [['piano', '🎹', 'Piano', 'Keyboards', 'mcb'], ['epiano', '🎹', 'Electric piano', 'Keyboards', 'mc'], ['aguitar', '🎸', 'Acoustic guitar', 'Guitars', 'mc'], ['eguitar', '🎸', 'Electric guitar', 'Guitars', 'mc'], ['bass', '🎸', 'Bass guitar', 'Bass', 'b'], ['synthbass', '🎛', 'Synth bass', 'Bass', 'b'],
    ['strings', '🎻', 'String section', 'Strings', 'mcb'], ['violin', '🎻', 'Violin', 'Strings', 'm'], ['cello', '🎻', 'Cello', 'Strings', 'mb'], ['synth', '🎛', 'Synth lead', 'Synths', 'm'], ['pad', '🌫', 'Synth pad', 'Synths', 'c'], ['flute', '🪈', 'Flute', 'Woodwind', 'm'], ['clarinet', '🎷', 'Clarinet', 'Woodwind', 'm'],
    ['trumpet', '🎺', 'Trumpet', 'Brass', 'm'], ['brass', '📯', 'Brass section', 'Brass', 'mcb'], ['marimba', '🪵', 'Marimba', 'Tuned percussion', 'mc'], ['xylo', '🎼', 'Xylophone', 'Tuned percussion', 'm'], ['bells', '🛎', 'Glockenspiel', 'Tuned percussion', 'm'],
    ['kit', '🥁', 'Drum kit', 'Drums', 'd'], ['perc', '🪇', 'Percussion', 'Drums', 'p']];
  const inst = id => INSTR.find(i => i[0] === id) || INSTR[0];
  const ROLES = { melody: ['🎵', 'Melody'], chords: ['🎶', 'Chords'], bass: ['🎸', 'Bassline'], drums: ['🥁', 'Drum kit'], perc: ['🪇', 'Percussion'] };
  const MAJOR = [0, 2, 4, 5, 7, 9, 11], PENTA = [0, 2, 4, 7, 9];
  const NAMES = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  const CHORDS = [['I', 0, 'C'], ['ii', 1, 'Dm'], ['iii', 2, 'Em'], ['IV', 3, 'F'], ['V', 4, 'G'], ['vi', 5, 'Am']];
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  const degMidi = (deg, base) => base + 12 * Math.floor(deg / 7) + MAJOR[((deg % 7) + 7) % 7];
  let AC = null, MASTER = null;
  async function audio() {
    try {
      if (AC && AC.state === 'closed') AC = null;
      if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); MASTER = null; }
      if (AC.state !== 'running') await Promise.race([AC.resume(), new Promise(r => setTimeout(r, 400))]);
      if (AC.state !== 'running') { try { AC.close(); } catch (e) { } AC = new (window.AudioContext || window.webkitAudioContext)(); MASTER = null; await Promise.race([AC.resume(), new Promise(r => setTimeout(r, 400))]); }
      if (AC.state !== 'running') return null;
      if (!MASTER) { const comp = AC.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(AC.destination); MASTER = AC.createGain(); MASTER.gain.value = 0.8; MASTER.connect(comp); }
      return AC;
    } catch (e) { return null; }
  }
  // iOS suspends audio when you leave the screen: wake it again on return
  document.addEventListener('visibilitychange', () => { if (!document.hidden && AC && AC.state !== 'running') AC.resume().catch(() => { }); });
  const noise = (ac, dur) => { const len = Math.max(1, Math.floor(ac.sampleRate * dur)), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(); s.buffer = buf; return s; };

  /* ---------- drum kit and percussion ---------- */
  function hit(ac, k, t, out, vel = 1) {
    const g = ac.createGain(); g.gain.value = vel; g.connect(out);
    const osc = (type, f0, f1, dur, vol) => { const o = ac.createOscillator(), og = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur); og.gain.setValueAtTime(vol, t); og.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(og); og.connect(g); o.start(t); o.stop(t + dur + 0.02); };
    const nz = (dur, vol, type, f, q) => { const n = noise(ac, dur), fl = ac.createBiquadFilter(), ng = ac.createGain(); fl.type = type; fl.frequency.value = f; if (q) fl.Q.value = q; ng.gain.setValueAtTime(vol, t); ng.gain.exponentialRampToValueAtTime(0.001, t + dur); n.connect(fl); fl.connect(ng); ng.connect(g); n.start(t); n.stop(t + dur); };
    switch (k) {
      case 'kick': osc('sine', 150, 42, 0.45, 1.0); osc('triangle', 90, 40, 0.12, 0.4); break;
      case 'snare': nz(0.2, 0.55, 'highpass', 1400); osc('triangle', 200, 120, 0.12, 0.35); break;
      case 'hat': nz(0.05, 0.28, 'highpass', 7500); break;
      case 'ohat': nz(0.35, 0.22, 'highpass', 7000); break;
      case 'clap': [0, 0.012, 0.024].forEach(d => { const n = noise(ac, 0.12), fl = ac.createBiquadFilter(), ng = ac.createGain(); fl.type = 'bandpass'; fl.frequency.value = 1500; ng.gain.setValueAtTime(0.45, t + d); ng.gain.exponentialRampToValueAtTime(0.001, t + d + 0.12); n.connect(fl); fl.connect(ng); ng.connect(g); n.start(t + d); n.stop(t + d + 0.13); }); break;
      case 'tomhi': osc('sine', 300, 170, 0.28, 0.8); break;
      case 'tomlo': osc('sine', 170, 90, 0.38, 0.85); break;
      case 'crash': nz(1.3, 0.3, 'highpass', 4500); nz(0.6, 0.15, 'bandpass', 9000); break;
      case 'conga': osc('sine', 260, 200, 0.3, 0.7); nz(0.02, 0.2, 'bandpass', 1800); break;
      case 'bongo': osc('sine', 420, 340, 0.18, 0.6); break;
      case 'shaker': nz(0.08, 0.3, 'bandpass', 5500, 1.5); break;
      case 'tamb': nz(0.18, 0.3, 'highpass', 6500); osc('sine', 2600, 0, 0.08, 0.06); break;
      case 'cowbell': osc('square', 540, 0, 0.3, 0.1); osc('square', 800, 0, 0.3, 0.1); break;
      case 'triangle': osc('sine', 3100, 0, 1.0, 0.12); osc('sine', 4900, 0, 0.6, 0.05); break;
      case 'wood': osc('sine', 900, 700, 0.06, 0.6); break;
      case 'clave': osc('sine', 2500, 0, 0.05, 0.5); break;
    }
  }
  /* ---------- pitched instruments (all made with Web Audio, nothing downloaded) ---------- */
  function play(ac, id, midi, t, dur, out, vel = 1) {
    const f = mtof(midi), g = ac.createGain(); g.connect(out); const end = t + dur;
    const env = (a, peak, sustain, rel) => { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak * vel, t + a); g.gain.setTargetAtTime(sustain * vel, t + a, Math.max(0.02, dur / 3)); g.gain.setTargetAtTime(0.0001, end, rel); };
    const pluck = (peak, decay) => { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak * vel, t + 0.004); g.gain.exponentialRampToValueAtTime(0.001, t + decay); };
    const o = (type, freq, dest, detune = 0, stop = end + 1.5) => { const x = ac.createOscillator(); x.type = type; x.frequency.value = freq; x.detune.value = detune; x.connect(dest); x.start(t); x.stop(stop); return x; };
    const lp = (freq, q = 0.7, dest = g) => { const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = freq; fl.Q.value = q; fl.connect(dest); return fl; };
    const mix = (v, dest = g) => { const m = ac.createGain(); m.gain.value = v; m.connect(dest); return m; };
    const vib = (x, rate, depth, delay = 0.15) => { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = rate; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(depth, t + delay + 0.2); l.connect(lg); lg.connect(x.frequency); l.start(t); l.stop(end + 1); };
    switch (id) {
      case 'piano': { pluck(0.55, 1.4 + 200 / f); const f1 = lp(Math.min(6000, f * 8)); o('triangle', f, f1); o('sine', f * 2, mix(0.3, f1)); o('sine', f * 3, mix(0.08, f1)); break; }
      case 'epiano': { pluck(0.5, 1.8); o('sine', f, g); o('sine', f * 4, mix(0.12)); const tr = ac.createOscillator(), tg = ac.createGain(); tr.frequency.value = 5; tg.gain.value = 0.15; tr.connect(tg); tg.connect(g.gain); tr.start(t); tr.stop(end + 2); break; }
      case 'aguitar': { pluck(0.45, 1.2); const fl = lp(3500); fl.frequency.setValueAtTime(4000, t); fl.frequency.exponentialRampToValueAtTime(600, t + 0.6); o('sawtooth', f, fl); o('triangle', f * 2, mix(0.15, fl)); break; }
      case 'eguitar': { env(0.005, 0.35, 0.22, 0.15); const ws = ac.createWaveShaper(), cv = new Float32Array(256); for (let i = 0; i < 256; i++) { const x = i / 128 - 1; cv[i] = Math.tanh(x * 3); } ws.curve = cv; ws.connect(lp(2400, 1.5)); o('sawtooth', f, ws); o('square', f * 1.003, mix(0.5, ws)); break; }
      case 'bass': { pluck(0.8, 0.9); const fl = lp(700); o('triangle', f, fl); o('sine', f, mix(0.6, fl)); break; }
      case 'synthbass': { env(0.005, 0.6, 0.4, 0.08); const fl = lp(900, 6); fl.frequency.setValueAtTime(1800, t); fl.frequency.exponentialRampToValueAtTime(300, t + 0.25); o('sawtooth', f, fl); break; }
      case 'strings': { env(0.18, 0.22, 0.2, 0.35); const fl = lp(2200); [-9, 0, 8].forEach(d => o('sawtooth', f, fl, d)); break; }
      case 'violin': { env(0.08, 0.3, 0.26, 0.2); const fl = ac.createBiquadFilter(); fl.type = 'bandpass'; fl.frequency.value = 2200; fl.Q.value = 0.6; fl.connect(g); const x = o('sawtooth', f, fl); vib(x, 5.5, 5); break; }
      case 'cello': { env(0.1, 0.4, 0.34, 0.25); const fl = lp(1400); const x = o('sawtooth', f, fl); vib(x, 5, 3); break; }
      case 'synth': { env(0.01, 0.2, 0.16, 0.1); const fl = lp(2000, 3); o('square', f, fl); o('sawtooth', f, mix(0.5, fl), 7); break; }
      case 'pad': { env(0.4, 0.18, 0.16, 0.6); const fl = lp(1600); [-12, 0, 12].forEach(d => o('sawtooth', f, fl, d)); o('sine', f / 2, mix(0.5)); break; }
      case 'flute': { env(0.07, 0.42, 0.36, 0.12); const x = o('sine', f, g); vib(x, 5, 4); const n = noise(ac, dur + 0.3), nf = ac.createBiquadFilter(), ng = ac.createGain(); nf.type = 'bandpass'; nf.frequency.value = f * 2; ng.gain.value = 0.04; n.connect(nf); nf.connect(ng); ng.connect(g); n.start(t); n.stop(end + 0.3); break; }
      case 'clarinet': { env(0.05, 0.3, 0.26, 0.1); o('square', f, lp(1500)); break; }
      case 'trumpet': { env(0.03, 0.42, 0.3, 0.1); const fl = lp(1200, 2); fl.frequency.setValueAtTime(700, t); fl.frequency.linearRampToValueAtTime(2600, t + 0.08); o('sawtooth', f, fl); break; }
      case 'brass': { env(0.05, 0.3, 0.24, 0.15); const fl = lp(1300, 1.5); fl.frequency.setValueAtTime(500, t); fl.frequency.linearRampToValueAtTime(1800, t + 0.12); [-6, 6].forEach(d => o('sawtooth', f, fl, d)); o('sawtooth', f / 2, mix(0.5, fl)); break; }
      case 'marimba': { pluck(0.7, 0.6); o('sine', f, g); o('sine', f * 4, mix(0.1)); break; }
      case 'xylo': { pluck(0.6, 0.35); o('sine', f * 2, g); o('sine', f * 6, mix(0.05)); break; }
      case 'bells': { pluck(0.4, 1.6); o('sine', f * 2, g); o('sine', f * 5.4, mix(0.25)); break; }
      default: { pluck(0.4, 1); o('triangle', f, g); }
    }
  }

  /* ---------- the song model ---------- */
  const PAD_OF = role => role === 'drums' ? KIT : PERC;
  const stepsPer = s => s.meter * 2;                      // quavers (eighth notes) per bar
  const secLen = s => stepsPer(s) * s.bars;
  const emptyPat = (s, role) => role === 'drums' || role === 'perc' ? Object.fromEntries(PAD_OF(role).map(p => [p[0], Array(secLen(s)).fill(0)])) : role === 'chords' ? Array(s.bars).fill('') : Array(secLen(s)).fill(-1);
  const track = (s, role, id) => ({ id: Math.random().toString(36).slice(2, 8), role, inst: id || { melody: 'piano', chords: 'strings', bass: 'bass', drums: 'kit', perc: 'perc' }[role], vol: 0.8, mute: false, solo: false, pat: Object.fromEntries(s.sections.map(x => [x.id, emptyPat(s, role)])) });
  function blank(early) {
    const s = { id: uid(), v: 2, name: '', tempo: 100, meter: 4, bars: early ? 2 : 4, sections: [{ id: 'A', name: 'Verse' }, { id: 'B', name: 'Chorus' }], order: ['A', 'B'], tracks: [] };
    const d = track(s, 'drums'); d.pat.A.kick = d.pat.A.kick.map((_, i) => i % 4 === 0 ? 1 : 0); d.pat.B.kick = d.pat.A.kick.slice(); d.pat.B.snare = d.pat.B.snare.map((_, i) => i % 8 === 4 ? 1 : 0);
    s.tracks.push(track(s, 'melody'), d); return s;
  }
  // songs made in the old one-instrument studio open as a melody track plus a drum kit track
  function upgrade(o) {
    if (o.v === 2) return o; const n = o.steps || 16, bars = Math.max(1, Math.round(n / 8)); const s = { id: o.id || uid(), v: 2, name: o.name || '', tempo: o.tempo || 100, meter: 4, bars, sections: [{ id: 'A', name: 'Verse' }], order: ['A'], tracks: [] };
    const OLD = [0, 1, 2, 4, 5, 7, 8, 9]; const m = track(s, 'melody', ({ trumpet: 'trumpet', guitar: 'aguitar', xylo: 'xylo', bass: 'cello' })[o.inst] || o.inst || 'piano');
    m.pat.A = Array.from({ length: secLen(s) }, (_, i) => { const col = (o.melody || [])[i] || []; let top = -1; col.forEach((on, k) => { if (on) top = k; }); return top >= 0 ? OLD[top] : -1; });
    const d = track(s, 'drums'); const map = { kick: 'kick', snare: 'snare', hat: 'hat', clap: 'clap', tom: 'tomlo' }; Object.entries(o.drums || {}).forEach(([k, row]) => { if (map[k]) d.pat.A[map[k]] = Array.from({ length: secLen(s) }, (_, i) => row[i] ? 1 : 0); });
    const p = track(s, 'perc'); ['cowbell', 'shaker', 'tamb'].forEach(k => { if (o.drums && o.drums[k]) p.pat.A[k] = Array.from({ length: secLen(s) }, (_, i) => o.drums[k][i] ? 1 : 0); });
    s.tracks.push(m, d); if (Object.values(p.pat.A).some(r => r.some(Boolean))) s.tracks.push(p); return s;
  }
  function resize(s, meter, bars) { const old = { per: stepsPer(s), bars: s.bars }; s.meter = meter; s.bars = bars; const per = stepsPer(s), L = per * bars;
    s.tracks.forEach(tr => s.sections.forEach(sec => { const p = tr.pat[sec.id]; if (!p) { tr.pat[sec.id] = emptyPat(s, tr.role); return; }
      if (tr.role === 'chords') tr.pat[sec.id] = Array.from({ length: bars }, (_, b) => p[b % old.bars] || '');
      else { const map = row => Array.from({ length: L }, (_, i) => { const b = Math.floor(i / per), st = i % per; return st < old.per ? row[(b % old.bars) * old.per + st] : (Array.isArray(row) && typeof row[0] === 'number' && row[0] < 0 ? -1 : 0); });
        if (Array.isArray(p)) tr.pat[sec.id] = map(p).map(v => v == null ? -1 : v); else Object.keys(p).forEach(k => { tr.pat[sec.id][k] = map(p[k]).map(v => v ? 1 : 0); }); } })); }
  const notesIn = s => s.tracks.reduce((a, tr) => a + s.sections.reduce((b, sec) => { const p = tr.pat[sec.id]; if (!p) return b; return b + (Array.isArray(p) ? p.filter(v => v !== -1 && v !== '').length : Object.values(p).reduce((c, r) => c + r.filter(Boolean).length, 0)); }, 0), 0);

  /* ---------- lessons: short, with something to hear ---------- */
  const LESSONS = [['rhythm', '🥁 Rhythm', 'Rhythm is the pattern of long and short sounds in time. The steady pulse underneath is the beat. Clap along!'],
    ['pitch', '📶 Pitch', 'Pitch is how high or low a sound is. Small instruments and short strings make higher notes.'],
    ['melody', '🎵 Melody', 'A melody is a tune: notes one after another that you can sing. Melodies step up and down, or leap.'],
    ['harmony', '🎶 Harmony', 'Harmony is notes played together. Three notes together make a chord. Chords make a melody sound fuller.'],
    ['timbre', '🎨 Timbre', 'Timbre (say “tam-ber”) is the colour of a sound. A flute and a trumpet can play the same note but sound different.'],
    ['dynamics', '🔊 Dynamics', 'Dynamics are how loud or quiet music is. Musicians say piano for quiet and forte for loud.'],
    ['tempo', '⏱ Tempo', 'Tempo is the speed of the beat, counted in beats per minute (bpm). Fast music can feel exciting; slow music calm.'],
    ['structure', '🧩 Structure', 'Songs are built from sections. A verse tells the story, the chorus comes back again and again. A A B A is a classic shape.']];
  async function demo(k) { const ac = await audio(); if (!ac) return; const t0 = ac.currentTime + 0.05, q = 0.3;
    if (k === 'rhythm') [0, 1, 2, 3, 4, 4.5, 5, 6].forEach((b, i) => hit(ac, i % 4 === 0 ? 'kick' : 'clap', t0 + b * q, MASTER));
    if (k === 'pitch') [48, 60, 72, 84].forEach((m, i) => play(ac, 'piano', m, t0 + i * 0.5, 0.4, MASTER));
    if (k === 'melody') [0, 1, 2, 4, 3, 1, 0].forEach((d, i) => play(ac, 'flute', degMidi(d, 60), t0 + i * q, q * 0.9, MASTER));
    if (k === 'harmony') { play(ac, 'piano', 60, t0, 0.6, MASTER); [60, 64, 67].forEach(m => play(ac, 'piano', m, t0 + 0.8, 1.0, MASTER)); [65, 69, 72].forEach(m => play(ac, 'strings', m, t0 + 1.9, 1.0, MASTER)); }
    if (k === 'timbre') ['flute', 'trumpet', 'violin', 'marimba'].forEach((id, i) => play(ac, id, 67, t0 + i * 0.7, 0.55, MASTER));
    if (k === 'dynamics') [0.15, 0.35, 0.6, 1].forEach((v, i) => play(ac, 'piano', 64, t0 + i * 0.5, 0.4, MASTER, v));
    if (k === 'tempo') { for (let i = 0; i < 4; i++) hit(ac, 'wood', t0 + i * 0.6, MASTER); for (let i = 0; i < 8; i++) hit(ac, 'wood', t0 + 2.6 + i * 0.25, MASTER); }
    if (k === 'structure') { const A = [0, 2, 4, 2], B = [5, 4, 3, 1]; ['A', 'A', 'B', 'A'].forEach((sec, j) => (sec === 'A' ? A : B).forEach((d, i) => play(ac, sec === 'A' ? 'piano' : 'trumpet', degMidi(d, 60), t0 + (j * 4 + i) * 0.22, 0.2, MASTER))); }
  }

  /* ---------- challenges that get harder ---------- */
  const T = (s, role) => s.tracks.filter(t => t.role === role);
  const CHALLENGES = [
    ['Make a drum beat: a kick drum on every beat (steps 1, 3, 5, 7…) in section A.', s => T(s, 'drums').some(t => t.pat.A && t.pat.A.kick.every((v, i) => !!v === (i % 2 === 0)))],
    ['Write a melody of at least 6 notes that goes up, then comes back down.', s => T(s, 'melody').some(t => { const seq = (t.pat.A || []).filter(v => v >= 0); if (seq.length < 6) return false; const top = seq.indexOf(Math.max(...seq)); return top > 0 && top < seq.length - 1; })],
    ['Layer two instruments: add a second melody or chords track (try strings) so two instruments play together.', s => s.tracks.filter(t => t.role !== 'drums' && t.role !== 'perc' && Object.values(t.pat).some(p => p.some(v => v !== -1 && v !== ''))).length >= 2 && new Set(s.tracks.map(t => t.inst)).size >= 3],
    ['Add a chords track that plays I, IV, V and back to I.', s => T(s, 'chords').some(t => Object.values(t.pat).some(p => p.join(',').includes('I,IV,V,I')))],
    ['Write a bassline: a bass track with at least 6 notes, playing with the drums and melody.', s => T(s, 'bass').some(t => Object.values(t.pat).some(p => p.filter(v => v >= 0).length >= 6)) && T(s, 'drums').length && T(s, 'melody').length],
    ['Build a whole song: arrangement A A B A, at least 4 tracks, and a chorus (B) that is different from the verse (A).', s => s.order.join('') === 'AABA' && s.tracks.length >= 4 && s.tracks.some(t => JSON.stringify(t.pat.A) !== JSON.stringify(t.pat.B))]
  ];

  window.WF_MUSIC = function (el, api) {
    const R = rec(); R.songs = (R.songs || []).map(upgrade); R.musicLevel = R.musicLevel || 0;
    const early = typeof bandOf === 'function' && bandOf(child()) === 'early';
    let song = blank(early), sec = 'A', sel = song.tracks[0].id, tab = 'compose', dirty = false, playing = null, recording = false, liveInst = 'piano';
    const status = m => { const n = el.querySelector('[data-status]'); if (n) n.textContent = m; };
    const cur = () => song.tracks.find(t => t.id === sel) || song.tracks[0];
    const ROWS = role => role === 'bass' ? (early ? [0, 2, 4, 7] : [0, 1, 2, 3, 4, 5, 6, 7]) : (early ? [0, 1, 2, 4, 5, 7, 8, 9] : Array.from({ length: 15 }, (_, i) => i));
    const base = role => role === 'bass' ? 36 : role === 'chords' ? 60 : 60;
    const nm = (role, d) => NAMES[((d % 7) + 7) % 7] + (role === 'bass' ? (d >= 7 ? '3' : '2') : d >= 14 ? '6' : d >= 7 ? '5' : '4');
    /* mixer gains: built per play, updated live when volume, mute or solo change */
    let gains = {};
    const level = tr => { const anySolo = song.tracks.some(t => t.solo); return tr.mute || (anySolo && !tr.solo) ? 0 : tr.vol; };
    const applyMix = () => song.tracks.forEach(tr => { const g = gains[tr.id]; if (g && AC) g.gain.setTargetAtTime(level(tr), AC.currentTime, 0.02); });
    function voice(ac, tr, i, t, stepDur) { const p = tr.pat[i.sec]; if (!p) return; const out = gains[tr.id]; if (!out) return;
      if (tr.role === 'drums' || tr.role === 'perc') { Object.entries(p).forEach(([k, row]) => { if (row[i.step]) hit(ac, k, t, out, i.step % song.meter * 2 === 0 ? 1 : 0.8); }); return; }
      if (tr.role === 'chords') { const per = stepsPer(song), bar = Math.floor(i.step / per), st = i.step % per, ch = p[bar]; if (!ch) return; const c = CHORDS.find(x => x[0] === ch); if (!c) return;
        const strum = tr.inst === 'aguitar' || tr.inst === 'eguitar', sustained = ['strings', 'pad', 'brass'].includes(tr.inst);
        const hitNow = sustained ? st === 0 : strum ? st % 2 === 0 : st % song.meter === 0 || st === 0; if (!hitNow) return; const dur = sustained ? stepDur * per * 0.98 : strum ? stepDur * 1.8 : stepDur * song.meter * 0.9;
        [0, 2, 4].forEach((d, n) => play(ac, tr.inst, degMidi(c[1] + d, 60) - (c[1] + d >= 5 ? 12 : 0), t + (strum ? n * 0.018 : 0), dur, out, 0.55)); return; }
      const d = p[i.step]; if (d == null || d < 0) return; let len = 1; while (i.step + len < p.length && p[i.step + len] === -2) len++;
      play(ac, tr.inst, degMidi(d, base(tr.role)), t, stepDur * len * 0.92, out, tr.role === 'bass' ? 0.9 : 0.75); }
    const timeline = () => song.order.flatMap(sid => Array.from({ length: secLen(song) }, (_, step) => ({ sec: sid, step })));
    async function start(loopSec) { stop(); const ac = await audio(); if (!ac) return status('Sound could not start. Tap Play again, and check your phone is not on silent.');
      gains = {}; song.tracks.forEach(tr => { const g = ac.createGain(); g.gain.value = level(tr); g.connect(MASTER); gains[tr.id] = g; });
      const tl = loopSec ? Array.from({ length: secLen(song) }, (_, step) => ({ sec: loopSec, step })) : timeline(); const stepDur = 60 / song.tempo / 2; let n = 0, next = ac.currentTime + 0.08;
      const pump = () => { if (!el.isConnected) return stop(); while (next < ac.currentTime + 0.12) { const i = tl[n % tl.length]; song.tracks.forEach(tr => voice(ac, tr, i, next, stepDur)); if (recording && i.step % 2 === 0) hit(ac, 'clave', next, MASTER, i.step % stepsPer(song) === 0 ? 0.5 : 0.25);
          const at = next, ii = i; setTimeout(() => { if (!playing) return; playing.now = ii; el.querySelectorAll('.step.now').forEach(x => x.classList.remove('now')); if (ii.sec === sec) el.querySelectorAll(`.step[data-c="${ii.step}"]`).forEach(x => x.classList.add('now')); const ps = el.querySelector('[data-pos]'); if (ps) ps.textContent = `Playing ${(song.sections.find(x => x.id === ii.sec) || {}).name || ii.sec} · bar ${Math.floor(ii.step / stepsPer(song)) + 1}`; }, Math.max(0, (at - ac.currentTime) * 1000));
          next += stepDur; n++; if (!loopSec && n >= tl.length && !recording) { setTimeout(stop, (next - ac.currentTime) * 1000 + 300); playing.ending = true; break; } } };
      playing = { id: setInterval(() => { if (playing && !playing.ending) pump(); }, 25), now: null, stepDur, t0: next }; pump();
      const b = el.querySelector('[data-play]'); if (b) b.textContent = '■ Stop'; }
    function stop() { if (playing) clearInterval(playing.id); playing = null; recording = false; const b = el.querySelector('[data-play]'); if (b) b.textContent = '▶ Play song'; const r = el.querySelector('[data-rec]'); if (r) r.classList.remove('on'); el.querySelectorAll('.step.now').forEach(x => x.classList.remove('now')); const ps = el.querySelector('[data-pos]'); if (ps) ps.textContent = ''; }

    const editor = () => { const tr = cur(); if (!tr) return '<p>Add a track to start.</p>'; const p = tr.pat[sec]; const per = stepsPer(song);
      const head = `<p class="smallprint">Editing <strong>${ROLES[tr.role][0]} ${ROLES[tr.role][1]}</strong> on <strong>${inst(tr.inst)[1]} ${esc(inst(tr.inst)[2])}</strong> in section <strong>${sec} · ${esc(song.sections.find(x => x.id === sec).name)}</strong>.</p>`;
      if (tr.role === 'drums' || tr.role === 'perc') return head + `<div class="seq-scroll"><div class="seq">${PAD_OF(tr.role).map(([k, e, n]) => `<div class="seq-row"><span class="seq-name">${e} ${n}</span>${p[k].map((on, c) => `<button type="button" class="step ${on ? 'on' : ''} ${c % per === 0 ? 'bar' : c % 2 === 0 ? 'beat' : ''}" data-d="${k}" data-c="${c}" aria-label="${n}, step ${c + 1}${on ? ', on' : ''}"></button>`).join('')}</div>`).join('')}</div></div>`;
      if (tr.role === 'chords') return head + `<div class="chord-bars">${p.map((ch, b) => `<div class="chord-bar"><span class="smallprint">Bar ${b + 1}</span><div class="choices">${CHORDS.slice(0, early ? 4 : 6).map(([r2, , nmC]) => `<button class="choice ${ch === r2 ? 'on' : ''}" data-ch="${b}" data-v="${r2}">${r2}<small> ${nmC}</small></button>`).join('')}<button class="choice ${!ch ? 'on' : ''}" data-ch="${b}" data-v="">rest</button></div></div>`).join('')}</div><p class="smallprint">Roman numerals count up the scale: I is built on C, IV on F, V on G. Many songs use just I, IV and V.</p>`;
      const rows = ROWS(tr.role).slice().reverse();
      return head + `<div class="seq-scroll"><div class="seq">${rows.map(d => `<div class="seq-row"><span class="seq-name">${nm(tr.role, d)}</span>${p.map((v, c) => `<button type="button" class="step mel ${v === d ? 'on' : ''} ${v === -2 && p.slice(0, c).reverse().find(x => x !== -2) === d ? 'hold' : ''} ${c % per === 0 ? 'bar' : c % 2 === 0 ? 'beat' : ''}" data-n="${d}" data-c="${c}" aria-label="${nm(tr.role, d)}, step ${c + 1}${v === d ? ', on' : ''}"></button>`).join('')}</div>`).join('')}</div></div><p class="smallprint">Tap a square for a note. Tap the square just after a note on the same row to make the note last longer.</p>`; };
    const mixer = () => `<div class="mixer">${song.tracks.map(tr => `<div class="mix-row ${tr.id === sel ? 'sel' : ''}"><button class="mix-name" data-sel="${tr.id}" aria-pressed="${tr.id === sel}">${ROLES[tr.role][0]} <strong>${esc(ROLES[tr.role][1])}</strong><small>${inst(tr.inst)[1]} ${esc(inst(tr.inst)[2])}</small></button>
        ${tr.role === 'drums' || tr.role === 'perc' ? '' : `<select data-inst="${tr.id}" aria-label="Instrument for ${ROLES[tr.role][1]}">${INSTR.filter(i => i[4].includes(tr.role[0])).map(i => `<option value="${i[0]}" ${i[0] === tr.inst ? 'selected' : ''}>${i[1]} ${i[2]}</option>`).join('')}</select>`}
        <label class="mix-vol">🔊<input type="range" min="0" max="1" step="0.05" value="${tr.vol}" data-vol="${tr.id}" aria-label="Volume for ${ROLES[tr.role][1]}"></label>
        <button class="mix-b ${tr.mute ? 'on' : ''}" data-mute="${tr.id}" aria-pressed="${tr.mute}" title="Mute">M</button><button class="mix-b ${tr.solo ? 'on' : ''}" data-solo="${tr.id}" aria-pressed="${tr.solo}" title="Solo">S</button><button class="mix-b" data-rmtr="${tr.id}" aria-label="Remove track">✕</button></div>`).join('')}
      <div class="row-btns add-tr"><span class="smallprint">Add a track:</span>${Object.entries(ROLES).map(([r2, [e, n]]) => `<button class="btn small secondary" data-add="${r2}">${e} ${n}</button>`).join('')}</div></div>`;
    const songBar = () => `<div class="seq-controls"><button type="button" class="btn" data-play>${playing ? '■ Stop' : '▶ Play song'}</button><button type="button" class="btn secondary" data-loop>🔁 Loop section ${sec}</button>
        <label class="muted">Tempo <input type="range" min="60" max="180" value="${song.tempo}" data-tempo aria-label="Tempo"> <span data-bpm>${song.tempo}</span> bpm</label>
        <label class="muted">Time <select data-meter><option value="4" ${song.meter === 4 ? 'selected' : ''}>4/4</option><option value="3" ${song.meter === 3 ? 'selected' : ''}>3/4</option></select></label>
        <label class="muted">Bars <select data-bars>${[1, 2, 4].map(n => `<option ${n === song.bars ? 'selected' : ''}>${n}</option>`).join('')}</select></label><span class="smallprint" data-pos aria-live="off"></span></div>
      <div class="seq-controls"><span class="smallprint">Sections:</span>${song.sections.map(x => `<button class="chip ${x.id === sec ? 'on' : ''}" data-sec="${x.id}">${x.id} · ${esc(x.name)}</button>`).join('')}
        <span class="smallprint">Arrangement:</span><span class="arr">${song.order.map((x, i) => `<button class="chip" data-arr="${i}" title="Remove">${x}</button>`).join('')}</span>${song.sections.map(x => `<button class="btn small secondary" data-addarr="${x.id}">+${x.id}</button>`).join('')}</div>`;
    const liveUi = () => { const keys = Array.from({ length: early ? 8 : 15 }, (_, i) => i); const tr = cur();
      return `<p>Play live. Pick an instrument, or press ⏺ Record to play into the <strong>${ROLES[tr.role][1]}</strong> track while the song plays (you’ll hear a click).</p>
        <div class="tagrow">${INSTR.filter(i => i[4] !== 'd' && i[4] !== 'p').map(([k, e, n]) => `<button class="chip ${liveInst === k ? 'on' : ''}" data-live="${k}">${e} ${n}</button>`).join('')}</div>
        <div class="keys">${keys.map(d => `<button class="key" data-key="${d}" aria-label="${nm('melody', d)}">${nm('melody', d)}</button>`).join('')}</div>
        <p class="smallprint">Strum a chord like a guitar:</p><div class="choices">${CHORDS.map(([r2, d, n]) => `<button class="choice" data-strum="${d}">${n}</button>`).join('')}</div>
        <p class="smallprint">Drum and percussion pads:</p><div class="dpads">${[...KIT, ...PERC].map(([k, e, n]) => `<button class="dpad" data-pad="${k}">${e}<small>${n}</small></button>`).join('')}</div>
        <div class="row-btns"><button class="btn ${recording ? '' : 'secondary'}" data-rec>⏺ ${recording ? 'Recording… tap to stop' : 'Record into this track'}</button></div>`; };
    const draw = () => { const lv = R.musicLevel;
      el.innerHTML = `<div class="studio studio2">
        <div class="tabs">${[['compose', '🎼 Compose'], ['live', '🎹 Play live'], ['learn', '💡 Learn'], ['songs', '💾 My songs']].map(([k2, l]) => `<button class="tab ${tab === k2 ? 'on' : ''}" data-tab="${k2}">${l}</button>`).join('')}</div>
        ${tab === 'songs' ? `<div class="song-list">${R.songs.length ? R.songs.map(s => `<div class="song-row"><strong>${esc(s.name || 'Untitled')}</strong><span class="smallprint">${s.tracks.length} tracks: ${[...new Set(s.tracks.map(t => inst(t.inst)[2]))].map(esc).join(', ')} · ${s.order.join(' ')} · ${s.tempo} bpm · ${s.meter}/4</span><span class="row-btns"><button class="btn small" data-load="${s.id}">Open</button><button class="btn small secondary" data-dup="${s.id}">Copy</button><button class="btn small secondary" data-ren="${s.id}">Rename</button><button class="btn small secondary" data-del="${s.id}">Delete</button></span></div>`).join('') : '<p class="muted">No saved songs yet. Make one and press Save.</p>'}</div>`
        : tab === 'learn' ? `<div class="learn-grid">${LESSONS.map(([k2, t2, d]) => `<div class="card learn-card"><h3>${t2}</h3><p>${esc(d)}</p><button class="btn small" data-demo="${k2}">▶ Hear it</button></div>`).join('')}</div>`
        : `${songBar()}${mixer()}${tab === 'live' ? liveUi() : editor()}`}
        <div class="seq-controls"><label>Name <input data-name maxlength="40" value="${esc(song.name)}" placeholder="Name your song"></label><button type="button" class="btn" data-save>💾 Save</button><button type="button" class="btn secondary" data-finish>Finish and add to journal</button><button type="button" class="btn secondary" data-new>New song</button></div>
        <div class="challenge"><strong>🏆 Challenge ${Math.min(lv + 1, CHALLENGES.length)} of ${CHALLENGES.length}</strong>${lv < CHALLENGES.length ? `<p>${CHALLENGES[lv][0]}</p><button class="btn small" data-check>Check my song</button>` : '<p>You’ve finished every challenge. You are a composer!</p>'}</div>
        <p class="smallprint" data-status aria-live="polite">${dirty ? 'Changes not saved yet.' : ''}</p></div>`;
      api.setHelp && api.setHelp({ text: tab === 'compose' ? 'Each row in the mixer is one instrument. They all play together. Pick a track to edit it.' : tab === 'live' ? 'Tap keys, chords or pads. Record to put what you play into a track.' : 'Tap Hear it to listen.', hint: lv < CHALLENGES.length ? CHALLENGES[lv][0] : '' });
      const $$ = (q, f) => el.querySelectorAll(q).forEach(f);
      $$('[data-tab]', b => b.onclick = () => { tab = b.dataset.tab; draw(); });
      $$('[data-sel]', b => b.onclick = () => { sel = b.dataset.sel; draw(); });
      $$('[data-inst]', s2 => s2.onchange = async () => { const tr = song.tracks.find(t => t.id === s2.dataset.inst); tr.inst = s2.value; dirty = true; const ac = await audio(); if (ac) play(ac, tr.inst, tr.role === 'bass' ? 36 : 64, ac.currentTime, 0.5, MASTER); if (playing) start(); });
      $$('[data-vol]', s2 => s2.oninput = () => { song.tracks.find(t => t.id === s2.dataset.vol).vol = +s2.value; dirty = true; applyMix(); });
      $$('[data-mute]', b => b.onclick = () => { const tr = song.tracks.find(t => t.id === b.dataset.mute); tr.mute = !tr.mute; applyMix(); draw(); });
      $$('[data-solo]', b => b.onclick = () => { const tr = song.tracks.find(t => t.id === b.dataset.solo); tr.solo = !tr.solo; applyMix(); draw(); });
      $$('[data-rmtr]', b => b.onclick = () => { if (song.tracks.length < 2) return status('A song needs at least one track.'); song.tracks = song.tracks.filter(t => t.id !== b.dataset.rmtr); if (sel === b.dataset.rmtr) sel = song.tracks[0].id; dirty = true; if (playing) start(); draw(); });
      $$('[data-add]', b => b.onclick = () => { if (song.tracks.length >= 8) return status('Eight tracks is the most for one song.'); const tr = track(song, b.dataset.add); song.tracks.push(tr); sel = tr.id; dirty = true; if (playing) start(); draw(); status(`Added a ${ROLES[tr.role][1].toLowerCase()} track. It plays together with the others.`); });
      $$('[data-d]', b => b.onclick = async () => { const tr = cur(), k = b.dataset.d, c = +b.dataset.c; tr.pat[sec][k][c] = tr.pat[sec][k][c] ? 0 : 1; b.classList.toggle('on'); dirty = true; if (tr.pat[sec][k][c]) { const ac = await audio(); if (ac) hit(ac, k, ac.currentTime, MASTER); } });
      $$('[data-n]', b => b.onclick = async () => { const tr = cur(), d = +b.dataset.n, c = +b.dataset.c, p = tr.pat[sec]; if (p[c] === d) { p[c] = -1; let j = c + 1; while (j < p.length && p[j] === -2) p[j++] = -1; } else if (c > 0 && p[c] === -1 && (p[c - 1] === d || (p[c - 1] === -2 && p.slice(0, c).reverse().find(x => x !== -2) === d))) p[c] = -2; else { p[c] = d; const ac = await audio(); if (ac) play(ac, tr.inst, degMidi(d, base(tr.role)), ac.currentTime, 0.4, MASTER); } dirty = true; draw(); });
      $$('[data-ch]', b => b.onclick = async () => { const tr = cur(); tr.pat[sec][+b.dataset.ch] = b.dataset.v; dirty = true; const c = CHORDS.find(x => x[0] === b.dataset.v); if (c) { const ac = await audio(); if (ac) [0, 2, 4].forEach(d => play(ac, tr.inst, degMidi(c[1] + d, 60), ac.currentTime, 0.8, MASTER, 0.5)); } draw(); });
      $$('[data-sec]', b => b.onclick = () => { sec = b.dataset.sec; draw(); });
      $$('[data-arr]', b => b.onclick = () => { if (song.order.length < 2) return; song.order.splice(+b.dataset.arr, 1); dirty = true; draw(); });
      $$('[data-addarr]', b => b.onclick = () => { if (song.order.length >= 8) return status('Eight sections is the longest arrangement.'); song.order.push(b.dataset.addarr); dirty = true; draw(); });
      const pl = el.querySelector('[data-play]'); if (pl) pl.onclick = () => playing ? stop() : start();
      const lp2 = el.querySelector('[data-loop]'); if (lp2) lp2.onclick = () => start(sec);
      const tp = el.querySelector('[data-tempo]'); if (tp) tp.oninput = e => { song.tempo = +e.target.value; el.querySelector('[data-bpm]').textContent = song.tempo; dirty = true; if (playing) { const l = playing.loop; start(l); } };
      const mt = el.querySelector('[data-meter]'); if (mt) mt.onchange = e => { stop(); resize(song, +e.target.value, song.bars); dirty = true; draw(); };
      const br = el.querySelector('[data-bars]'); if (br) br.onchange = e => { stop(); resize(song, song.meter, +e.target.value); dirty = true; draw(); };
      $$('[data-live]', b => b.onclick = () => { liveInst = b.dataset.live; draw(); });
      const recNote = (d, isChord) => { if (!recording || !playing || !playing.now) return; const tr = cur(), i = playing.now, p = tr.pat[i.sec]; if (!p) return;
        if (tr.role === 'chords' && isChord != null) { p[Math.floor(i.step / stepsPer(song))] = CHORDS.find(c => c[1] === isChord)[0]; }
        else if (Array.isArray(p) && tr.role !== 'chords' && d != null) p[i.step] = tr.role === 'bass' ? d % 8 : d;
        else if (!Array.isArray(p) && isChord == null && typeof d === 'string' && p[d]) p[d][i.step] = 1; dirty = true; };
      $$('[data-key]', b => b.onpointerdown = async () => { const d = +b.dataset.key; const ac = await audio(); if (ac) play(ac, liveInst, degMidi(d, 60), ac.currentTime, 0.6, MASTER); recNote(d); b.classList.add('down'); setTimeout(() => b.classList.remove('down'), 160); });
      $$('[data-strum]', b => b.onclick = async () => { const d = +b.dataset.strum; const ac = await audio(); if (ac) [0, 2, 4, 7].forEach((x, n) => play(ac, ['aguitar', 'eguitar'].includes(liveInst) ? liveInst : 'aguitar', degMidi(d + x, 48), ac.currentTime + n * 0.025, 1.2, MASTER, 0.6)); recNote(null, d); });
      $$('[data-pad]', b => b.onclick = async () => { const ac = await audio(); if (ac) hit(ac, b.dataset.pad, ac.currentTime, MASTER); recNote(b.dataset.pad); });
      const rc = el.querySelector('[data-rec]'); if (rc) rc.onclick = async () => { if (recording) { stop(); draw(); return; } await start(); recording = true; draw(); status('Recording: play along with the click. Tap the button again to stop.'); };
      $$('[data-demo]', b => b.onclick = () => demo(b.dataset.demo));
      el.querySelector('[data-name]').oninput = e => { song.name = e.target.value; dirty = true; };
      el.querySelector('[data-new]').onclick = () => { stop(); song = blank(early); sec = 'A'; sel = song.tracks[0].id; dirty = false; tab = 'compose'; draw(); };
      const saveSong = () => { if (!song.name.trim()) { status('Give your song a name first.'); el.querySelector('[data-name]').focus(); return false; } const copy = JSON.parse(JSON.stringify(song)); copy.tracks.forEach(t => { t.solo = false; }); copy.saved = new Date().toISOString(); const i = R.songs.findIndex(s => s.id === song.id); if (i >= 0) R.songs[i] = copy; else R.songs.push(copy); saveRec(); dirty = false; status(`Saved “${song.name}” with ${song.tracks.length} tracks.`); return true; };
      el.querySelector('[data-save]').onclick = saveSong;
      el.querySelector('[data-finish]').onclick = () => { if (!saveSong()) return; stop(); const ins = [...new Set(song.tracks.map(t => inst(t.inst)[2]))]; api.finish({ score: 1, total: 1, noScore: true, title: song.name, note: `Composed “${song.name}”: ${song.tracks.length} tracks (${ins.join(', ')}), arrangement ${song.order.join(' ')}, ${song.meter}/4 at ${song.tempo} bpm, ${notesIn(song)} notes and hits.` }); };
      const ck = el.querySelector('[data-check]'); if (ck) ck.onclick = () => { if (CHALLENGES[R.musicLevel][1](song)) { R.musicLevel++; saveRec(); if (window.WF_FX) WF_FX.confetti(40); speak('Challenge complete! On to the next one.'); draw(); } else status('Not yet. Read the challenge again and keep going!'); };
      $$('[data-load]', b => b.onclick = () => { stop(); song = upgrade(JSON.parse(JSON.stringify(R.songs.find(s => s.id === b.dataset.load)))); sec = song.sections[0].id; sel = song.tracks[0].id; tab = 'compose'; dirty = false; draw(); status(`Opened “${song.name}”. Press Save to keep changes.`); });
      $$('[data-dup]', b => b.onclick = () => { const s = JSON.parse(JSON.stringify(R.songs.find(x => x.id === b.dataset.dup))); s.id = uid(); s.name = (s.name || 'Song') + ' (copy)'; R.songs.push(s); saveRec(); draw(); });
      $$('[data-ren]', b => b.onclick = () => { const s = R.songs.find(x => x.id === b.dataset.ren); const row = b.closest('.song-row'); row.innerHTML = `<input value="${esc(s.name)}" maxlength="40" data-rn aria-label="New name"><button class="btn small" data-ok>OK</button>`; row.querySelector('[data-ok]').onclick = () => { s.name = row.querySelector('[data-rn]').value.trim() || s.name; saveRec(); draw(); }; });
      $$('[data-del]', b => b.onclick = () => { R.songs = R.songs.filter(x => x.id !== b.dataset.del); saveRec(); draw(); });
    };
    draw();
    return { stop };
  };
  window.WF_MUSIC.INSTR = INSTR; window.WF_MUSIC._test = { upgrade, blank, resize, CHALLENGES, play, hit, audio };
})();
