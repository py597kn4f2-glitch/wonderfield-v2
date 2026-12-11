/* Celebration effects for activities: confetti, sparkle bursts and a friendly coach.
   Everything respects reduced motion: with it on, nothing flies about. */
window.WF_FX = (function () {
  const COLS = ['#f2c94c', '#e2725b', '#5aa9e6', '#7bc47f', '#b48ee0', '#f28fb0', '#ffffff'];
  let cv = null, ctx = null, parts = [], raf = 0;
  const reduced = () => (typeof child === 'function' && child() && child().a11y && child().a11y.reduceMotion) || matchMedia('(prefers-reduced-motion: reduce)').matches;
  function ensure() {
    if (cv && cv.isConnected) return;
    cv = document.createElement('canvas'); cv.className = 'fx-layer'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv); ctx = cv.getContext('2d');
  }
  function size() { const d = Math.min(2, window.devicePixelRatio || 1); cv.width = innerWidth * d; cv.height = innerHeight * d; ctx.setTransform(d, 0, 0, d, 0, 0); }
  function tick() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    parts = parts.filter(p => p.life > 0);
    for (const p of parts) {
      p.vy += p.g; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life -= 1;
      ctx.save(); ctx.globalAlpha = Math.min(1, p.life / 30); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.c;
      if (p.kind === 'star') { star(ctx, p.s); } else if (p.kind === 'dot') { ctx.beginPath(); ctx.arc(0, 0, p.s / 2, 0, 6.3); ctx.fill(); } else ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
      ctx.restore();
    }
    if (parts.length) raf = requestAnimationFrame(tick); else { raf = 0; ctx.clearRect(0, 0, innerWidth, innerHeight); }
  }
  function star(g, s) { g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? s * 0.22 : s * 0.55, a = i / 10 * Math.PI * 2 - Math.PI / 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); }
  function run() { if (!raf) raf = requestAnimationFrame(tick); }
  /* a small sparkle burst from an element (a right answer) */
  function burst(el, n = 26) {
    if (reduced()) return; ensure(); size();
    const b = el && el.getBoundingClientRect ? el.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
    const x = b.left + b.width / 2, y = b.top + b.height / 2;
    for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = 3 + Math.random() * 5; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, g: 0.18, s: 8 + Math.random() * 8, c: COLS[i % COLS.length], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, life: 50 + Math.random() * 25, kind: i % 3 ? 'star' : 'dot' }); }
    run();
  }
  /* confetti rain across the screen (finishing an activity) */
  function confetti(n = 160) {
    if (reduced()) return; ensure(); size();
    for (let i = 0; i < n; i++) parts.push({ x: Math.random() * innerWidth, y: -20 - Math.random() * innerHeight * 0.5, vx: (Math.random() - 0.5) * 3, vy: 2 + Math.random() * 3, g: 0.06, s: 8 + Math.random() * 9, c: COLS[i % COLS.length], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.25, life: 160 + Math.random() * 90, kind: i % 5 === 0 ? 'star' : 'rect' });
    run();
  }
  const RIGHT = ['Brilliant!', 'You got it!', 'Super thinking!', 'Yes, spot on!', 'Great work!', 'Nailed it!', 'That’s it!'];
  const WRONG = ['Nearly! Have another look.', 'Good try. Which other one could it be?', 'Not that one. You can do this!', 'Hmm, look again carefully.'];
  const pick = l => l[Math.floor(Math.random() * l.length)];
  function stars(n, total = 3) { return `<div class="stars-row" role="img" aria-label="${n} out of ${total} stars">${Array.from({ length: total }, (_, i) => `<span class="star ${i < n ? 'on' : ''}" style="animation-delay:${0.25 + i * 0.22}s">★</span>`).join('')}</div>`; }
  return { burst, confetti, stars, RIGHT, WRONG, pick, reduced };
})();
