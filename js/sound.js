/* Sound: spoken words, sound effects and gentle background sounds for each place.
   Everything is generated in the browser, so nothing needs downloading. Browsers only allow sound after a tap or key press,
   so the first interaction unlocks it. */
window.WF_SOUND = (function () {
  let ctx = null, master = null, amb = null, ambGain = null, ambId = null, unlocked = false, voices = [];
  const st = { sound: true, ambient: true, volume: 0.8 };
  const silentWav = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';

  function ensure() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = st.volume; master.connect(ctx.destination);
    ambGain = ctx.createGain(); ambGain.gain.value = 0; ambGain.connect(master);
    return ctx;
  }
  function unlock() {
    if (unlocked) return; unlocked = true;
    try { const a = new Audio(silentWav); a.loop = false; a.play().catch(() => { }); } catch (e) { } // lets iPhones play sound with the ring switch off
    ensure(); if (ctx && ctx.state === 'suspended') ctx.resume();
    try { if ('speechSynthesis' in window) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } } catch (e) { }
    if (ambId) { const id = ambId; ambId = null; ambient(id); }
    if (wxKind) setTimeout(() => weather(wxKind), 0);
  }
  ['pointerdown', 'keydown', 'touchend'].forEach(ev => window.addEventListener(ev, unlock, { capture: true, passive: true }));
  function loadVoices() { try { voices = speechSynthesis.getVoices() || []; } catch (e) { voices = []; } }
  if ('speechSynthesis' in window) { loadVoices(); try { speechSynthesis.addEventListener('voiceschanged', loadVoices); } catch (e) { speechSynthesis.onvoiceschanged = loadVoices; } }
  function pickVoice(lang) {
    if (!voices.length) loadVoices(); const L = (lang || 'en-GB').toLowerCase(), base = L.slice(0, 2);
    const pref = ['google uk english female', 'samantha', 'serena', 'martha', 'libby', 'sonia', 'microsoft libby', 'google us english', 'karen', 'daniel'];
    const same = voices.filter(v => v.lang && v.lang.toLowerCase().replace('_', '-') === L), fam = voices.filter(v => v.lang && v.lang.toLowerCase().startsWith(base));
    const pool = same.length ? same : fam; if (!pool.length) return null;
    return pool.find(v => pref.some(p => v.name.toLowerCase().includes(p))) || pool.find(v => /natural|neural|enhanced|premium/i.test(v.name)) || pool[0];
  }
  const canSpeak = () => 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
  /* Speak straight away, inside the tap that asked for it: iPhones and iPads stay silent if speech starts later.
     If nothing starts within a few seconds, or the browser reports an error, onFail is called so the page can say so. */
  let speechWorks = null, watch = 0;
  function say(text, lang, rate = 0.95, onFail) {
    if (!st.sound || !text) return false;
    if (!canSpeak()) { speechWorks = false; onFail && onFail('unsupported'); return false; }
    try {
      unlock(); if (ctx && ctx.state === 'suspended') ctx.resume();
      const u = new SpeechSynthesisUtterance(text); u.lang = lang || 'en-GB'; const v = pickVoice(u.lang); if (v) u.voice = v; u.rate = rate; u.pitch = 1.05; u.volume = 1;
      let started = false, failed = false; const fail = why => { if (started || failed) return; failed = true; speechWorks = false; onFail && onFail(why); };
      u.onstart = () => { started = true; speechWorks = true; };
      u.onerror = e => { const er = e && e.error; if (er === 'interrupted' || er === 'canceled') return; fail(er || 'error'); };
      if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel();
      if (speechSynthesis.paused) speechSynthesis.resume();
      speechSynthesis.speak(u);
      clearTimeout(watch); watch = setTimeout(() => { if (!started && !speechSynthesis.speaking) fail('timeout'); }, 3000);
      return true;
    } catch (e) { speechWorks = false; onFail && onFail('error'); return false; }
  }
  /* ---------- effects ---------- */
  function tone(freq, start, dur, type = 'sine', vol = 0.25, dest) {
    const c = ensure(); if (!c || !st.sound) return; const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(freq, c.currentTime + start);
    g.gain.setValueAtTime(0.0001, c.currentTime + start); g.gain.exponentialRampToValueAtTime(vol, c.currentTime + start + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur);
    o.connect(g); g.connect(dest || master); o.start(c.currentTime + start); o.stop(c.currentTime + start + dur + 0.05);
  }
  const FX = {
    tap: () => tone(660, 0, 0.08, 'triangle', 0.12),
    alarm: () => { for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) tone(1320, r * 0.9 + i * 0.13, 0.08, 'square', 0.09); },
    bell: () => [880, 1108, 880, 1108].forEach((f, i) => tone(f, i * 0.22, 0.5, 'sine', 0.18)),
    pop: () => { tone(520, 0, 0.12, 'sine', 0.25); tone(880, 0.06, 0.18, 'sine', 0.2); },
    discover: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.08, 0.35, 'triangle', 0.18)),
    right: () => { tone(784, 0, 0.18, 'triangle', 0.22); tone(1047, 0.1, 0.3, 'triangle', 0.22); },
    tryAgain: () => { tone(392, 0, 0.18, 'sine', 0.18); tone(349, 0.14, 0.25, 'sine', 0.16); },
    finish: () => [523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.3, 'triangle', 0.2)),
    portal: () => { const c = ensure(); if (!c || !st.sound) return; const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(220, c.currentTime); o.frequency.exponentialRampToValueAtTime(1200, c.currentTime + 0.6); g.gain.setValueAtTime(0.15, c.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.7); o.connect(g); g.connect(master); o.start(); o.stop(c.currentTime + 0.75); }
  };
  function fx(name) { try { unlocked && FX[name] && FX[name](); } catch (e) { } }

  /* ---------- background sound for each place ---------- */
  function noiseBuf() { const c = ensure(); const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = b.getChannelData(0); let last = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } return b; }
  function ambient(id) {
    if (id === ambId) return; ambId = id;
    const c = ensure(); if (!c || !unlocked) return;
    if (amb) { const old = amb; ambGain.gain.cancelScheduledValues(c.currentTime); ambGain.gain.setTargetAtTime(0, c.currentTime, 0.4); setTimeout(() => old.stop(), 1500); amb = null; }
    if (!id || !st.sound || !st.ambient) return;
    const nodes = [], timers = []; const out = c.createGain(); out.gain.value = 1; out.connect(ambGain);
    const bed = (freq, q, vol, lfo) => { const s = c.createBufferSource(); s.buffer = noiseBuf(); s.loop = true; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; const g = c.createGain(); g.gain.value = vol; s.connect(f); f.connect(g); g.connect(out); s.start(); nodes.push(s); if (lfo) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = lfo; lg.gain.value = vol * 0.8; l.connect(lg); lg.connect(g.gain); l.start(); nodes.push(l); } };
    const every = (ms, f) => { const tick = () => { if (ambId !== id) return; f(); timers.push(setTimeout(tick, ms * (0.6 + Math.random() * 0.8))); }; timers.push(setTimeout(tick, 400 + Math.random() * ms)); };
    const bird = () => { const n = 2 + (Math.random() * 3 | 0), base = 2200 + Math.random() * 1600; for (let i = 0; i < n; i++) { const o = c.createOscillator(), g = c.createGain(), t0 = c.currentTime + i * 0.12; o.frequency.setValueAtTime(base, t0); o.frequency.exponentialRampToValueAtTime(base * (1.3 + Math.random() * 0.4), t0 + 0.07); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.05, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.1); o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + 0.12); } };
    const note = (scale, vol = 0.05, len = 1.6) => { const f = scale[Math.random() * scale.length | 0]; tone(f, 0, len, 'sine', vol, out); tone(f * 2, 0, len * 0.6, 'sine', vol * 0.25, out); };
    const PENT = [392, 440, 523, 587, 659, 784];
    switch (id) {
      case 'home': every(1300, () => note(PENT, 0.04, 2.2)); break;
      case 'garden': bed(600, 0.4, 0.05, 0.1); every(1800, bird); break;
      case 'neighbourhood': bed(300, 0.5, 0.06, 0.05); every(3500, bird); every(9000, () => { tone(1568, 0, 0.25, 'triangle', 0.05, out); tone(1568, 0.3, 0.25, 'triangle', 0.05, out); }); break;
      case 'village': bed(1400, 0.6, 0.05, 0.3); every(1500, bird); every(12000, () => { tone(220, 0, 0.6, 'sawtooth', 0.02, out); }); break;
      case 'town': bed(200, 0.4, 0.09, 0.04); every(6000, () => { tone(440, 0, 0.3, 'square', 0.015, out); tone(349, 0.35, 0.4, 'square', 0.015, out); }); break;
      case 'world': bed(400, 0.3, 0.07, 0.12); every(2400, () => note([262, 330, 392, 523], 0.035, 2.4)); break;
      case 'studio': every(2000, () => { note([220, 262, 330, 392], 0.035, 2.8); }); every(500, () => tone(110, 0, 0.12, 'sine', 0.05, out)); break;
      case 'body': every(900, () => { tone(60, 0, 0.18, 'sine', 0.22, out); tone(55, 0.22, 0.2, 'sine', 0.16, out); }); bed(150, 0.6, 0.04); break;
      case 'ocean': bed(250, 0.5, 0.08, 0.08); every(1400, () => { const t0 = 0; tone(600 + Math.random() * 600, t0, 0.15, 'sine', 0.04, out); }); break;
      case 'egypt': bed(900, 0.4, 0.05, 0.1); every(3000, () => note([294, 311, 370, 392, 440], 0.035, 2.0)); break;
      case 'space': every(3000, () => note([131, 196, 262, 330], 0.03, 4)); break;
      case 'resto-pizza': bed(900, 0.5, 0.035, 0.25); every(2600, () => [523, 659, 784, 659, 587, 698].forEach((f, i) => tone(f, i * 0.17, 0.22, 'triangle', 0.028, out))); break;
      case 'resto-noodle': bed(900, 0.5, 0.035, 0.25); every(1500, () => { const sc = [294, 330, 392, 440, 523, 587]; tone(sc[Math.random() * 6 | 0], 0, 1.4, 'triangle', 0.035, out); }); break;
      case 'resto-burger': bed(900, 0.5, 0.035, 0.25); every(1700, () => { [98, 123, 147, 165].forEach((f, i) => tone(f, i * 0.38, 0.32, 'triangle', 0.05, out)); [392, 494, 587].forEach((f, i) => tone(f, 0.38 + i * 0.38, 0.18, 'square', 0.012, out)); }); break;
      case 'resto-caribbean': bed(900, 0.5, 0.035, 0.25); every(900, () => { const sc = [523, 587, 659, 784, 880]; [0, 0.22, 0.44].forEach(d => tone(sc[Math.random() * 5 | 0], d, 0.45, 'sine', 0.045, out)); tone(131, 0.11, 0.2, 'triangle', 0.05, out); }); break;
      default: bed(500, 0.4, 0.04, 0.1); every(2600, bird);
    }
    amb = { stop() { nodes.forEach(n => { try { n.stop(); } catch (e) { } }); timers.forEach(clearTimeout); out.disconnect(); } };
    ambGain.gain.cancelScheduledValues(c.currentTime); ambGain.gain.setValueAtTime(0, c.currentTime); ambGain.gain.linearRampToValueAtTime(0.6, c.currentTime + 1.5);
  }
  /* a soft weather layer over the place sound: rain hiss or wind */
  let wx = null, wxKind = null;
  function weather(kind) {
    wxKind = kind; const c = ensure(); if (wx) { try { wx.s.stop(); } catch (e) { } wx = null; }
    if (!c || !unlocked || !st.sound || !st.ambient || (kind !== 'rain' && kind !== 'wind')) return;
    const s = c.createBufferSource(); s.buffer = noiseBuf(); s.loop = true; const f = c.createBiquadFilter(); f.type = kind === 'rain' ? 'highpass' : 'lowpass'; f.frequency.value = kind === 'rain' ? 1800 : 420; const g = c.createGain(); g.gain.value = 0; g.gain.linearRampToValueAtTime(kind === 'rain' ? 0.05 : 0.09, c.currentTime + 1.2);
    s.connect(f); f.connect(g); g.connect(master); if (kind === 'wind') { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 0.15; lg.gain.value = 0.05; l.connect(lg); lg.connect(g.gain); l.start(); } s.start(); wx = { s };
  }
  /* traffic: engine hum and tyre noise that grows as vehicles come close, and the crossing's beeping */
  let tr = null;
  function traffic(v) {
    const c = ensure(); if (!c || !unlocked) return; const on = st.sound && st.ambient && v > 0.01;
    if (!tr) { if (!on) return; const out = c.createGain(); out.gain.value = 0; out.connect(master);
      const s = c.createBufferSource(); s.buffer = noiseBuf(); s.loop = true; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700; const g1 = c.createGain(); g1.gain.value = 0.9; s.connect(f); f.connect(g1); g1.connect(out); s.start();
      const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 48; const f2 = c.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = 160; const g2 = c.createGain(); g2.gain.value = 0.35; o.connect(f2); f2.connect(g2); g2.connect(out); o.start();
      tr = { out, s, o, f }; }
    tr.out.gain.setTargetAtTime(on ? Math.min(1, v) * 0.16 : 0, c.currentTime, 0.25); tr.f.frequency.setTargetAtTime(500 + v * 900, c.currentTime, 0.3); tr.o.frequency.setTargetAtTime(42 + v * 22, c.currentTime, 0.3);
  }
  function trafficStop() { if (!tr) return; try { tr.s.stop(); tr.o.stop(); tr.out.disconnect(); } catch (e) { } tr = null; }
  function beep() { const c = ensure(); if (!c || !unlocked || !st.sound || !st.ambient) return; tone(1050, 0, 0.09, 'square', 0.03); }
  function horn() { const c = ensure(); if (!c || !unlocked || !st.sound || !st.ambient) return; tone(392, 0, 0.35, 'sawtooth', 0.025); tone(494, 0, 0.35, 'sawtooth', 0.02); }
  function configure(o) { Object.assign(st, o || {}); if (master) master.gain.value = st.volume; if (!st.sound || !st.ambient) { trafficStop(); if (wx) { try { wx.s.stop(); } catch (e) { } wx = null; } const id = ambId; ambient(null); ambId = st.sound && st.ambient ? id : null; } }
  function check() {
    unlock(); ensure(); const out = { webAudio: !!ctx, state: ctx ? ctx.state : 'none', speech: canSpeak(), voices: voices.length };
    FX.finish(); return out;
  }
  return { say, fx, ambient, weather, traffic, trafficStop, beep, horn, configure, check, unlock, canSpeak, get speechWorks() { return speechWorks; }, get unlocked() { return unlocked; }, get voices() { return voices.length; } };
})();
