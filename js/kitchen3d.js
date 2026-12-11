/* Wonderfield KITCHEN3D: a close-up, hands-on kitchen bench.
   You handle real-looking food with your finger or mouse: drag it onto the board, into the bowl or under the tap,
   swipe across it to slice it (it really splits), stir in circles, rub marinade in, knead and shape dough,
   put the pan on the heat, push the probe in, and lift the food onto the plate.
   KITCHEN3D.open({ mode: 'prep'|'cook'|'finish', title, steps, items, ING, ... }, done) */
window.KITCHEN3D = (function () {
  const X = () => window.WF3D, T = () => WF3D.T, K = () => WF3D.kit;
  const sfx = n => { try { window.WF_SOUND && WF_SOUND.fx(n); } catch (e) {} };
  const cl = m => { const c = m.clone(); if (m.onBeforeCompile) { c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; } return c; };
  const say = t => { try { if (typeof speak === 'function') speak(t); } catch (e) {} };

  /* ---------- what each ingredient looks like ---------- */
  const SHAPE = {
    yeast: 'tub', water: 'bottle', hotwater: 'bottle', espresso: 'jar', teabag: 'tub', cream: 'tub', marsh: 'chunks', cinnamon: 'shaker', chips: 'tub', blueb: 'berries', icing: 'tub',
    chicken: 'thigh', beef: 'patty', vpatty: 'patty', mince: 'mince', goat: 'cubes', snapper: 'fish', saltfish: 'slab', cchicken: 'strips', ham: 'slices', pepperoni: 'discs', sausage: 'sausage', tofu: 'cube',
    onion: 'onion', spring: 'scallion', garlicc: 'garlic', ginger: 'ginger', scotch: 'bonnet', pepper: 'bell', tomato: 'tomato', lime: 'lime', thyme: 'sprig', basil: 'leaves', oregano: 'sprig', rocket: 'leafy',
    callaloo: 'leafy', lettuce: 'leafy', cabbage: 'leafy', pakchoi: 'leafy', carrot: 'carrot', potato: 'potato', plantain: 'plantain', banana: 'plantain', ackee: 'ackee', mush: 'mushroom', olive: 'olives', corn: 'corncob',
    pine: 'chunks', cucumber: 'cucumber', straw: 'berries', sprouts: 'sprouts', egg: 'egg',
    kidney: 'beans', chickpea: 'beans', rawrice: 'grains', rice: 'grains', pimento: 'peppercorns', crushedpn: 'grains', macaroni: 'pasta', noodles: 'nest', ricen: 'nest',
    coconut: 'can', broth: 'carton', milk: 'carton', oatmilk: 'carton', sauce: 'jar', bbq: 'bottle', ketchup: 'bottle', mustard: 'bottle', soy: 'bottle', tamari: 'bottle', fishsauce: 'bottle', browning: 'bottle', vinegar: 'bottle', maple: 'bottle', choc: 'bottle', cocoa: 'bottle', dressing: 'bottle', oil: 'bottle',
    tamarind: 'jar', miso: 'tub', katsu: 'jar', peanut: 'jar', jerk: 'jar', pickle: 'jar', icecream: 'tub', garlic: 'tub', butter: 'block', mozz: 'ball', vcheese: 'ball', cheddar: 'wedge', parm: 'wedge', gorg: 'wedge',
    flour: 'bag', sugar: 'bag', salt: 'shaker', bakingp: 'tub', curry: 'jar', cornmeal: 'bag', panko: 'bag', crumbs: 'bag', seaweed: 'sheets',
    dough: 'dough', gfbase: 'dough', pastry: 'sheet', roti: 'dough', dumpw: 'wrappers', srwrap: 'wrappers', wrap: 'sheet', bun: 'bun', gfbun: 'bun', hdbun: 'roll'
  };
  function food(key, ING, opts = {}) {
    const k = K(), Tt = T(), g = k.grp(); const col = (ING[key] || [, , '#c9a56a'])[2]; const sh = SHAPE[key] || 'lump';
    const { B, C, S, K: Cone, CAP } = k; const M = (c, o) => { const m = k.M(c, o || { pat: 'none', rough: 0.55 }); return m; };
    switch (sh) {
      case 'thigh': S(0.075, M('#f2c2a6', { pat: 'noise', rough: 0.45 }), 0, 0.04, 0, g, { s: [1.3, 0.55, 1] }); S(0.06, M('#f6d6c0', { pat: 'noise', rough: 0.5 }), 0.03, 0.05, 0.01, g, { s: [1.2, 0.5, 0.9] }); C(0.012, 0.012, 0.09, '#f4efe2', -0.11, 0.035, 0, g, { rz: Math.PI / 2, seg: 8 }); break;
      case 'patty': C(0.07, 0.07, 0.03, M(col, { pat: 'noise', rough: 0.7 }), 0, 0, 0, g, { seg: 20 }); break;
      case 'mince': for (let i = 0; i < 9; i++) S(0.03, M(col, { pat: 'noise', rough: 0.8 }), (i % 3 - 1) * 0.035, 0.025 + (i > 5 ? 0.02 : 0), (Math.floor(i / 3) - 1) * 0.035, g, { seg: 8 }); break;
      case 'cubes': for (let i = 0; i < 6; i++) B(0.04, 0.035, 0.04, M(col, { pat: 'noise', rough: 0.6 }), (i % 3 - 1) * 0.05, 0, (i > 2 ? 0.025 : -0.025), g, { ry: i }); break;
      case 'fish': S(0.07, M(col, { pat: 'noise', rough: 0.3, metal: 0.2 }), 0, 0.035, 0, g, { s: [2.2, 0.55, 0.8] }); Cone(0.05, 0.06, M(col), -0.17, 0.035, 0, g, { rz: Math.PI / 2, seg: 4 }); S(0.01, '#20313a', 0.12, 0.05, 0.03, g); break;
      case 'slab': B(0.16, 0.025, 0.09, M('#ede6d6', { pat: 'noise', rough: 0.8 }), 0, 0, 0, g); break;
      case 'strips': for (let i = 0; i < 5; i++) B(0.1, 0.015, 0.02, M(col), 0, 0.008 * i, (i - 2) * 0.025, g, { ry: i * 0.3 }); break;
      case 'slices': for (let i = 0; i < 3; i++) C(0.06, 0.06, 0.006, M(col), i * 0.02, i * 0.007, i * 0.01, g, { seg: 18 }); break;
      case 'discs': for (let i = 0; i < 6; i++) C(0.025, 0.025, 0.008, M(col, { pat: 'noise' }), (i % 3 - 1) * 0.055, 0, (i > 2 ? 0.03 : -0.03), g, { seg: 14 }); break;
      case 'sausage': for (let i = 0; i < 2; i++) CAP(0.018, 0.12, M(col, { pat: 'noise', rough: 0.4 }), 0, 0.02, (i - 0.5) * 0.05, g, { rz: Math.PI / 2 }); break;
      case 'cube': B(0.08, 0.06, 0.08, M(col, { pat: 'noise', rough: 0.6 }), 0, 0, 0, g); break;
      case 'onion': S(0.05, M('#e8d0b0', { pat: 'noise', rough: 0.5 }), 0, 0.05, 0, g, { s: [1, 0.95, 1] }); Cone(0.018, 0.04, '#c9a070', 0, 0.09, 0, g, { seg: 8 }); break;
      case 'scallion': for (let i = 0; i < 3; i++) { const q = k.grp(0, 0.012, (i - 1) * 0.022, g); C(0.008, 0.008, 0.06, '#f4f0e6', -0.11, 0, 0, q, { rz: Math.PI / 2, seg: 6 }); C(0.007, 0.006, 0.17, '#4f9a4a', 0.01, 0, 0, q, { rz: Math.PI / 2, seg: 6 }); } break;
      case 'garlic': S(0.035, M('#f4efe2', { pat: 'noise', rough: 0.6 }), 0, 0.03, 0, g, { s: [1, 0.85, 1] }); for (let i = 0; i < 5; i++) S(0.02, M('#ebe4d2'), Math.cos(i * 1.25) * 0.022, 0.03, Math.sin(i * 1.25) * 0.022, g, { s: [0.8, 1.2, 0.8], seg: 8 }); Cone(0.008, 0.025, '#d9cdb0', 0, 0.06, 0, g, { seg: 6 }); break;
      case 'ginger': for (let i = 0; i < 4; i++) CAP(0.016, 0.04, M('#d9b46a', { pat: 'noise', rough: 0.8 }), i * 0.03 - 0.04, 0.018, (i % 2) * 0.02, g, { rz: Math.PI / 2 + i * 0.4 }); break;
      case 'bonnet': { const rc = col || '#e85a2a'; [-0.045, 0.01, 0.06].forEach((x, i) => { const p = k.grp(x, 0, i === 1 ? 0.03 : -0.01, g); for (let j = 0; j < 4; j++) S(0.016, M(i === 1 ? '#f2a43a' : rc, { pat: 'none', rough: 0.25 }), Math.cos(j * 1.57) * 0.01, 0.022, Math.sin(j * 1.57) * 0.01, p, { seg: 10 }); C(0.003, 0.003, 0.015, '#3f7a3a', 0, 0.035, 0, p, { seg: 5 }); }); break; }
      case 'bell': S(0.045, M(col, { pat: 'none', rough: 0.2 }), 0, 0.045, 0, g, { s: [1, 1.1, 1] }); C(0.006, 0.006, 0.02, '#3f7a3a', 0, 0.09, 0, g, { seg: 6 }); break;
      case 'tomato': [-0.035, 0.035].forEach(x => { S(0.035, M('#d9433b', { pat: 'none', rough: 0.2 }), x, 0.033, 0, g, { s: [1, 0.85, 1] }); Cone(0.015, 0.006, '#3f7a3a', x, 0.062, 0, g, { seg: 5 }); }); break;
      case 'lime': [-0.03, 0.03].forEach(x => S(0.03, M('#7ab03a', { pat: 'noise', rough: 0.35 }), x, 0.028, 0, g, { s: [1.25, 0.95, 0.95] })); break;
      case 'sprig': for (let i = 0; i < 3; i++) { const q = k.grp(0, 0.006, (i - 1) * 0.02, g, (i - 1) * 0.25); C(0.002, 0.002, 0.14, '#6a5a3a', 0, 0, 0, q, { rz: Math.PI / 2, seg: 4 }); for (let j = 0; j < 7; j++) S(0.007, M(col), -0.06 + j * 0.02, 0.004, (j % 2 ? 0.006 : -0.006), q, { s: [1.4, 0.5, 0.9], seg: 6 }); } break;
      case 'leaves': for (let i = 0; i < 4; i++) S(0.025, M(col, { pat: 'none', rough: 0.4 }), (i - 1.5) * 0.03, 0.006, (i % 2) * 0.02, g, { s: [1.5, 0.2, 0.9], seg: 8 }); break;
      case 'leafy': for (let i = 0; i < 6; i++) S(0.05, M(i % 2 ? col : WF3D.kit.shade(col, 1.15), { pat: 'fabric', rough: 0.5 }), (i - 2.5) * 0.02, 0.02 + (i % 3) * 0.01, (i % 2) * 0.02, g, { s: [1.6, 0.25, 0.9], seg: 10, ry: i * 0.5 }); C(0.006, 0.006, 0.08, '#c9d9a0', 0.07, 0.01, 0, g, { rz: Math.PI / 2, seg: 6 }); break;
      case 'carrot': [-0.02, 0.02].forEach(z => { Cone(0.018, 0.15, M('#ef8a2c', { pat: 'noise' }), 0, 0.018, z, g, { rz: Math.PI / 2, seg: 10 }); }); break;
      case 'potato': [-0.035, 0.035].forEach(x => S(0.034, M('#b8925a', { pat: 'noise', rough: 0.8 }), x, 0.03, 0, g, { s: [1.3, 0.9, 1] })); break;
      case 'plantain': { const cv = new Tt.TorusGeometry(0.12, 0.022, 8, 16, 1.4); const m = new Tt.Mesh(cv, M(key === 'banana' ? '#f2d14b' : '#d9b03a', { pat: 'noise', rough: 0.5 })); m.rotation.x = Math.PI / 2; m.position.set(0, 0.022, 0.08); g.add(m); S(0.012, '#2a2010', 0.0, 0.022, -0.04, g); break; }
      case 'ackee': for (let i = 0; i < 5; i++) S(0.02, M('#f2e08a', { pat: 'none', rough: 0.5 }), (i - 2) * 0.03, 0.02, (i % 2) * 0.02, g, { s: [1.2, 0.9, 1], seg: 10 }); break;
      case 'mushroom': for (let i = 0; i < 3; i++) { S(0.025, M('#d9c8a8'), (i - 1) * 0.05, 0.035, 0, g, { s: [1, 0.6, 1], seg: 10 }); C(0.008, 0.01, 0.03, '#efe6d0', (i - 1) * 0.05, 0, 0, g, { seg: 6 }); } break;
      case 'olives': for (let i = 0; i < 6; i++) S(0.012, '#3a3a2a', (i % 3 - 1) * 0.03, 0.012, (i > 2 ? 0.015 : -0.015), g, { s: [1.3, 1, 1], seg: 8 }); break;
      case 'corncob': CAP(0.025, 0.1, M('#f2d14b', { pat: 'noise' }), 0, 0.025, 0, g, { rz: Math.PI / 2 }); break;
      case 'chunks': for (let i = 0; i < 6; i++) B(0.025, 0.02, 0.025, key === 'pine' ? '#f2d14b' : col, (i % 3 - 1) * 0.035, 0, (i > 2 ? 0.02 : -0.02), g, { ry: i }); break;
      case 'cucumber': CAP(0.022, 0.13, M('#3f7a3a', { pat: 'noise' }), 0, 0.022, 0, g, { rz: Math.PI / 2 }); break;
      case 'berries': if (key === 'blueb') { for (let i = 0; i < 7; i++) S(0.016, M('#3f4a8a', { pat: 'none', rough: 0.4 }), (i % 4 - 1.5) * 0.03, 0.016, (i > 3 ? 0.02 : -0.015), g, { seg: 10 }); break; } for (let i = 0; i < 5; i++) { Cone(0.015, 0.03, M('#d9433b', { pat: 'noise', rough: 0.3 }), (i - 2) * 0.03, 0.0, (i % 2) * 0.02, g, { rx: Math.PI, seg: 8 }); } break;
      case 'sprouts': C(0.06, 0.05, 0.03, '#f4f0e6', 0, 0, 0, g, { seg: 16 }); for (let i = 0; i < 10; i++) C(0.003, 0.003, 0.06, '#f4f0d0', (Math.random() - 0.5) * 0.08, 0.035, (Math.random() - 0.5) * 0.06, g, { rz: Math.PI / 2, ry: i, seg: 4 }); break;
      case 'egg': [-0.03, 0.03].forEach(x => S(0.022, M('#f2e0c0', { pat: 'none', rough: 0.4 }), x, 0.028, 0, g, { s: [1, 1.3, 1], seg: 12 })); break;
      case 'beans': case 'grains': case 'peppercorns': case 'pasta': { C(0.06, 0.045, 0.035, '#f4f0e6', 0, 0, 0, g, { seg: 18 }); const n = sh === 'grains' ? 1 : 14; if (n === 1) C(0.055, 0.055, 0.01, M(col, { pat: 'noise', rough: 0.9 }), 0, 0.03, 0, g, { seg: 18 }); else for (let i = 0; i < n; i++) S(sh === 'peppercorns' ? 0.006 : 0.011, M(col, { pat: 'none', rough: 0.3 }), Math.cos(i * 2.4) * 0.035 * Math.sqrt(i / n), 0.035, Math.sin(i * 2.4) * 0.035 * Math.sqrt(i / n), g, { s: sh === 'pasta' ? [1.6, 0.8, 0.8] : [1.4, 0.9, 1], seg: 6 }); break; }
      case 'nest': C(0.06, 0.06, 0.025, M(col, { pat: 'fabric', rough: 0.7 }), 0, 0, 0, g, { seg: 20 }); break;
      case 'can': C(0.035, 0.035, 0.09, M('#c9cfd4', { pat: 'none', metal: 0.7, rough: 0.3 }), 0, 0, 0, g, { seg: 16 }); C(0.036, 0.036, 0.05, M(key === 'coconut' ? '#5a3a2a' : '#d9433b', { pat: 'none' }), 0, 0.02, 0, g, { seg: 16 }); break;
      case 'carton': B(0.06, 0.13, 0.06, M('#ffffff', { pat: 'none' }), 0, 0, 0, g); B(0.061, 0.04, 0.061, M(key === 'oatmilk' ? '#c9a56a' : key === 'broth' ? '#c98a4b' : '#4c8fb5', { pat: 'none' }), 0, 0.05, 0, g); break;
      case 'bottle': C(0.025, 0.028, 0.1, M(col, { pat: 'none', rough: 0.2 }), 0, 0, 0, g, { seg: 12 }); C(0.01, 0.018, 0.04, M(col, { pat: 'none', rough: 0.2 }), 0, 0.1, 0, g, { seg: 10 }); C(0.011, 0.011, 0.015, '#20313a', 0, 0.14, 0, g, { seg: 8 }); break;
      case 'jar': C(0.035, 0.035, 0.07, M(col, { pat: 'none', rough: 0.3 }), 0, 0, 0, g, { seg: 14 }); C(0.037, 0.037, 0.018, '#c9a227', 0, 0.07, 0, g, { seg: 14 }); break;
      case 'tub': C(0.045, 0.04, 0.05, M('#ffffff', { pat: 'none' }), 0, 0, 0, g, { seg: 16 }); C(0.046, 0.046, 0.01, M(col, { pat: 'none' }), 0, 0.05, 0, g, { seg: 16 }); break;
      case 'block': B(0.08, 0.03, 0.05, M('#f7e08a', { pat: 'none', rough: 0.4 }), 0, 0, 0, g); break;
      case 'ball': S(0.04, M('#f7f2e2', { pat: 'none', rough: 0.4 }), 0, 0.035, 0, g, { s: [1, 0.85, 1] }); break;
      case 'wedge': { const m = Cone(0.06, 0.04, M(col, { pat: 'noise', rough: 0.6 }), 0, 0, 0, g, { seg: 3 }); m.rotation.y = 0.5; break; }
      case 'bag': B(0.07, 0.1, 0.045, M('#efe6d0', { pat: 'fabric' }), 0, 0, 0, g); B(0.071, 0.035, 0.046, M(col === '#ffffff' ? '#4c8fb5' : col, { pat: 'none' }), 0, 0.035, 0, g); break;
      case 'shaker': C(0.018, 0.02, 0.07, '#ffffff', 0, 0, 0, g, { seg: 10 }); C(0.019, 0.019, 0.015, '#c9cfd4', 0, 0.07, 0, g, { seg: 10 }); break;
      case 'sheets': for (let i = 0; i < 3; i++) B(0.1, 0.003, 0.08, '#1f3a2a', 0, i * 0.004, 0, g); break;
      case 'dough': S(0.06, M(col, { pat: 'noise', rough: 0.8 }), 0, 0.04, 0, g, { s: [1, 0.7, 1] }); break;
      case 'sheet': C(0.09, 0.09, 0.006, M(col, { pat: 'noise', rough: 0.8 }), 0, 0, 0, g, { seg: 22 }); break;
      case 'wrappers': for (let i = 0; i < 4; i++) B(0.08, 0.003, 0.08, '#f4ecd8', 0, i * 0.004, 0, g, { ry: i * 0.2 }); break;
      case 'bun': S(0.045, M('#d9a35b', { pat: 'noise', rough: 0.5 }), 0, 0.025, 0, g, { s: [1, 0.6, 1] }); break;
      case 'roll': CAP(0.022, 0.09, M('#d9a35b', { pat: 'noise' }), 0, 0.022, 0, g, { rz: Math.PI / 2 }); break;
      default: S(0.05, M(col, { pat: 'noise' }), 0, 0.035, 0, g, { s: [1.2, 0.7, 1] });
    }
    // each food gets its own materials so it can change colour as it cooks or gets coated
    g.traverse(m => { if (m.isMesh) { m.material = cl(m.material); m.userData.base = m.material.color.clone(); } });
    g.userData.key = key; g.userData.col = col; return g;
  }
  /* turn a food into N cut pieces, laid next to each other with gaps, like a sliced onion or chopped chicken */
  function slice(ent, n) { const g = ent.obj, k = K(); const old = g.children.slice(); old.forEach(c => g.remove(c)); const col = ent.cutCol || ent.col; const ln = 0.16, w = ln / n;
    for (let i = 0; i < n; i++) { const piece = k.B(w * 0.82, ent.flat ? 0.02 : 0.04, 0.07, k.M(col, { pat: 'noise', rough: 0.6 }), -ln / 2 + w * (i + 0.5) + (i - n / 2) * 0.006, 0, 0, g); piece.material = cl(piece.material); piece.userData.base = piece.material.color.clone(); } }

  /* ---------- which ingredients a step is talking about ---------- */
  function aliases(key, ING) { const nm = (ING[key] ? ING[key][0] : key).toLowerCase().replace(/\(.*?\)/g, '').replace(/^(raw|fresh|ripe|cooked|whole|plain|gluten-free|dairy-free|patty|vanilla)\s+/g, '').trim(); const out = [nm, nm.replace(/(es|s)$/, '')]; const last = nm.split(' ').pop().replace(/(es|s)$/, ''); if (last.length >= 3 && !/^(meat|sauce|paste|leave|ball|base|dough|milk|syrup|powder|stock|wrap)$/.test(last)) out.push(last);
    const extra = { spring: ['spring onion', 'scallion'], scotch: ['scotch bonnet'], pimento: ['pimento', 'allspice'], garlicc: ['garlic'], kidney: ['kidney bean', 'peas'], rawrice: ['rice'], coconut: ['coconut milk'], mozz: ['mozzarella'], dough: ['dough'], saltfish: ['salt fish', 'fish'], snapper: ['fish', 'snapper'], beef: ['patty', 'beef'], vpatty: ['patty'], callaloo: ['callaloo'], icecream: ['ice cream'], choc: ['chocolate'], crumbs: ['breadcrumb'], cheddar: ['cheddar', 'cheese'], vcheese: ['cheese'], curry: ['curry powder', 'curry'], browning: ['browning'], cchicken: ['chicken'], chicken: ['chicken'], egg: ['egg'], sprouts: ['beansprout'], crushedpn: ['peanut'], goat: ['goat'], bun: ['bun'], gfbun: ['bun'], hdbun: ['roll'], mince: ['mince'], broth: ['stock', 'broth'], panko: ['panko'], roti: ['roti'], gfbase: ['base', 'dough'], sauce: ['tomato sauce', 'sauce'], bbq: ['bbq'], garlic: ['garlic butter'], katsu: ['katsu', 'curry sauce', 'sauce'], peanut: ['satay'], tamarind: ['tamarind'], miso: ['miso'], pastry: ['pastry'], srwrap: ['wrapper'], dumpw: ['wrapper'], wrap: ['wrap'], cocoa: ['chocolate'], maple: ['maple'], oil: ['olive oil', 'oil'], milk: ['milk'], oatmilk: ['milk'] }[key] || []; return out.concat(extra).filter(Boolean); }
  // the ingredients a step talks about, in the order the step says them
  const mentions = (text, keys, ING) => { const t = text.toLowerCase(); const pos = key => Math.min(...aliases(key, ING).map(a => { const i = a ? t.indexOf(a) : -1; return i < 0 ? 1e9 : i; })); return keys.filter(key => pos(key) < 1e9).sort((a, b) => pos(a) - pos(b)); };

  /* ---------- what kind of hand movement a step needs ---------- */
  const KINDS = [[/^(take out|pick out|remove)/i, 'remove'], [/^(rest |let it|leave|use rice|choose|dry them|shake off)/i, 'wait'],
    [/^(wash|rinse|clean)|wash the|in cold water/i, 'wash'], [/^soak/i, 'soak'], [/^(chop|slice|cut|grate|shred|score|peel|dice|flake|strip|shave|flatten|cube)/i, 'cut'],
    [/into the blender|into a bowl|in a bowl|into the pot|in the pot\b/i, 'mix'],
    [/^(stir|mix|whisk|blend|beat|toss|fluff|fold in|melt butter)/i, 'mix'], [/^(rub|brush|coat|season|spread)/i, 'spread'],
    [/^(add|top|scatter|dot|lay|tear|sprinkle|drizzle|dust|finish with|pour .* over)/i, 'top'],
    [/^(fry|brown|soften|simmer|heat|boil|cook|toast|warm|burn|soft-boil|melt|pour in)/i, 'heat'], [/^(serve|spoon|pile|arrange|put|plate|tip|slide|stack|build|fill|wrap|pour|take|drain)/i, 'plate'],
    [/./, 'shape']];
  const kindOf = text => KINDS.find(k2 => k2[0].test(text.trim()))[1];

  /* ================= the bench ================= */
  let CUR = null;
  function open(o, done) {
    if (!(window.WF3D && WF3D.ok)) return done && done({ skipped: true });
    if (CUR) CUR.close(true);
    const Tt = T(), k = K(), ING = o.ING || {};
    const wrap = document.createElement('div'); wrap.className = 'k3d';
    wrap.innerHTML = `<div class="k3d-stage"></div><div class="k3d-card"><div class="k3d-title"></div><ol class="k3d-steps"></ol></div><div class="k3d-hint"></div><div class="k3d-meter"><i></i></div><div class="k3d-btns"><button class="btn small secondary k3d-away">Step away</button></div>`;
    document.body.appendChild(wrap); document.body.classList.add('k3d-on');
    const el = wrap.querySelector('.k3d-stage'), hintEl = wrap.querySelector('.k3d-hint'), meter = wrap.querySelector('.k3d-meter i');
    const r = X().makeRenderer(el, { shadows: false }); const scene = new Tt.Scene(); scene.background = new Tt.Color('#e9e2d6');
    const cam = new Tt.PerspectiveCamera(45, 1, 0.02, 20);
    scene.add(new Tt.HemisphereLight(0xfff6e8, 0x8a7a6a, 1.25)); const sun = new Tt.DirectionalLight(0xfff4e0, 1.9); sun.position.set(0.5, 2.2, 0.9); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); const sc0 = sun.shadow.camera; sc0.left = -1.2; sc0.right = 1.2; sc0.top = 1.2; sc0.bottom = -1.2; sc0.near = 0.5; sc0.far = 5; sun.shadow.bias = -0.0008; sun.shadow.radius = 4; scene.add(sun);
    const fill = new Tt.DirectionalLight(0xdfe8ff, 0.5); fill.position.set(-1, 1, 1.5); scene.add(fill);
    // where things go: a tall layout for phones held upright, a wide one for tablets and computers
    const PORT = (el.clientWidth || innerWidth) / (el.clientHeight || innerHeight) < 0.85;
    const LAY = PORT ? { halfW: 0.52, near: 0.56, far: -0.62, tap: [-0.34, -0.5], tray: [-0.46, 0.46, -0.31, -0.17], board: [-0.2, 0.06], bowl: [0.28, 0.06], plate: [0.27, 0.4], side: [-0.46, 0.34, 4, 0.11], pan: [-0.04, 0.0], fe: [-0.3, -0.27], probe: [0.3, -0.27] }
      : { halfW: 0.98, near: 0.45, far: -0.55, tap: [-0.78, -0.25], tray: [-0.62, 0.95, -0.33, -0.33], board: [-0.15, 0.12], bowl: [0.42, 0.12], plate: [0.74, 0.2], side: [-0.88, 0.3, 5, 0.11], pan: [0.1, 0.05], fe: [-0.45, 0.15], probe: [-0.72, 0.28] };
    // bench, wall tiles
    k.B(2.4, 0.06, 1.6, o.mode === 'table' ? k.M('#a0703f', { pat: 'wood', rough: 0.55 }) : k.M(o.top || '#b9c2c8', { pat: 'metal', metal: 0.45, rough: 0.38 }), 0, -0.06, -0.05, scene); k.B(2.4, 0.9, 0.04, k.M('#f6f3ec', { pat: 'tiles', rough: 0.3 }), 0, -0.02, LAY.far - 0.06, scene);
    const ents = []; // draggable things on the bench
    const zones = {}; // places you drop things
    const add = (key, x, z, extra = {}) => { const obj = food(key, ING); obj.position.set(x, 0, z); obj.traverse(m => { if (m.isMesh) m.castShadow = true; }); scene.add(obj); const e = Object.assign({ key, obj, col: obj.userData.col, home: [x, z], place: 'tray', done: {} }, extra); ents.push(e); return e; };
    const zone = (name, x, z, r2, mesh) => { zones[name] = { x, z, r: r2, mesh }; return zones[name]; };
    // board, bowl, pan/pot and sink
    const raw = !!o.raw; const [bx, bz] = LAY.board; const board = k.B(0.46, 0.02, 0.3, raw ? '#d9433b' : '#6aa36f', bx, 0, bz, scene); board.material = cl(board.material); zone('board', bx, bz, 0.25, board);
    const [ox, oz] = LAY.bowl; const bowlG = k.grp(ox, 0, oz, scene); k.C(0.13, 0.085, 0.09, k.M('#f4f0e6', { pat: 'none', rough: 0.25 }), 0, 0, 0, bowlG, { seg: 28 }); k.TOR(0.128, 0.008, k.M('#e8e2d4', { pat: 'none', rough: 0.25 }), 0, 0.09, 0, bowlG, { rx: Math.PI / 2 }); const bowlFill = k.C(0.115, 0.115, 0.012, k.M('#e9e2d6', { pat: 'none' }), 0, 0.07, 0, bowlG, { seg: 24 }); bowlFill.material = cl(bowlFill.material); bowlFill.visible = false; zone('bowl', ox, oz, 0.16, bowlG); if (o.vessel === 'cup') { bowlG.scale.set(0.62, 1.55, 0.62); k.TOR(0.05, 0.012, k.M('#f4f0e6', { pat: 'none', rough: 0.25 }), 0.15, 0.06, 0, bowlG, { s: [1, 0.65, 1] }); if (o.potCol) { bowlFill.visible = true; bowlFill.material.color.set(o.potCol); bowlFill.userData.n = 1; } }
    const spoon = k.grp(ox, 0.12, oz, scene); k.C(0.007, 0.007, 0.24, '#8a6a4a', 0.05, 0, 0, spoon, { rz: 0.6, seg: 6 }); k.S(0.022, '#8a6a4a', -0.04, -0.06, 0, spoon, { s: [1, 0.4, 1.4] }); spoon.visible = false;
    const [tx, tz] = LAY.tap; const tapG = k.grp(tx, 0, tz, scene); const steel = k.M('#c9cfd4', { pat: 'metal', metal: 0.8, rough: 0.25 });
    k.B(0.3, 0.025, 0.24, steel, 0, 0, 0, tapG); k.B(0.26, 0.004, 0.2, k.M('#6f7c84', { pat: 'metal', metal: 0.6, rough: 0.35 }), 0, 0.024, 0, tapG); k.C(0.014, 0.014, 0.012, '#3a4248', 0, 0.026, 0.02, tapG, { seg: 10 });
    k.C(0.013, 0.015, 0.26, steel, 0, 0, -0.11, tapG, { seg: 10 }); k.TOR(0.06, 0.012, steel, 0, 0.26, -0.05, tapG, { arc: Math.PI, ry: Math.PI / 2 }); k.C(0.016, 0.012, 0.03, steel, 0, 0.2, 0.01, tapG, { seg: 10 }); k.B(0.07, 0.012, 0.015, '#d9433b', 0.05, 0.2, -0.11, tapG);
    const water = k.C(0.006, 0.006, 0.19, k.M('#9fd4ff', { pat: 'none', rough: 0.05, emissive: '#5fa8e8', emissiveIntensity: 0.4 }), 0, 0.02, 0.01, tapG, { seg: 8 }); water.visible = false; zone('tap', tx, tz + 0.02, 0.15, tapG);
    const flame = k.grp(ox, 0, oz, scene); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; k.S(0.014, k.M('#3a8cff', { pat: 'none', emissive: '#3a8cff', emissiveIntensity: 2 }), Math.cos(a) * 0.09, -0.005, Math.sin(a) * 0.09, flame, { seg: 6 }); } flame.visible = false;
    const [px0, pz0] = LAY.plate; const plateG = k.grp(px0, 0, pz0, scene); zone('plate', px0, pz0, 0.17, plateG); k.C(0.15, 0.13, 0.016, k.M('#ffffff', { pat: 'none', rough: 0.2 }), 0, 0, 0, plateG, { seg: 32 }); k.TOR(0.135, 0.006, k.M('#2f6f8a', { pat: 'none' }), 0, 0.017, 0, plateG, { rx: Math.PI / 2 }); plateG.visible = false;
    // the food you brought, along the back of the bench (two rows on a phone)
    const items = (o.items || []).slice(0, 12); const [t0x, t1x, rz1, rz2] = LAY.tray; const rows = PORT && items.length > 5 ? 2 : 1; const per = Math.ceil(items.length / rows);
    items.forEach((key, i) => { const row = Math.floor(i / per), col = i % per, n = Math.min(per, items.length - row * per); const w = Math.min(t1x - t0x, n * (PORT ? 0.16 : 0.15)); add(key, (t0x + t1x) / 2 - w / 2 + (col + 0.5) * (w / n), row ? rz2 : (rows === 2 ? rz1 : (rz1 + rz2) / 2)); });
    // labels under the things you need right now, so the bench never gets cluttered
    const labels = []; const lab = (e) => { const d = document.createElement('div'); d.className = 'k3d-lab'; d.textContent = (ING[e.key] ? ING[e.key][0] : e.key).replace(/^(Raw|Fresh|Ripe|Vanilla) /, '').replace(/ \(.*\)/, ''); if (e.key === 'dough' && o.main === 'dough' && !/pizza/i.test(o.title || '')) d.textContent = 'Dough'; wrap.appendChild(d); labels.push([d, e]); };
    ents.forEach(lab);
    // camera: looks down at the bench and fits it to the screen
    const fitCam = () => { X().fit(r, cam, el); const asp = cam.aspect || 1; const vf = cam.fov * Math.PI / 180, hf = 2 * Math.atan(Math.tan(vf / 2) * asp); const pitch = PORT ? 1.05 : 0.95; const depth = (LAY.near - LAY.far) / 2 * Math.sin(pitch) * 1.45; const d = Math.max(LAY.halfW / Math.tan(hf / 2), depth / Math.tan(vf / 2)); const cz = (LAY.near + LAY.far) / 2 + (PORT ? 0.0 : 0.02); cam.position.set(0, Math.sin(pitch) * d, cz + Math.cos(pitch) * d); cam.lookAt(0, 0, cz); };
    // ---- pointer: pick, drag, swipe, circle ----
    const ray = new Tt.Raycaster(), ndc = new Tt.Vector2(), plane = new Tt.Plane(new Tt.Vector3(0, 1, 0), -0.04), hit = new Tt.Vector3();
    let drag = null, ptr = null, last = null; const trail = [];
    const toNdc = ev => { const rc = r.domElement.getBoundingClientRect(); ndc.set(((ev.clientX - rc.left) / rc.width) * 2 - 1, -((ev.clientY - rc.top) / rc.height) * 2 + 1); ray.setFromCamera(ndc, cam); };
    const onBench = () => ray.ray.intersectPlane(plane, hit) ? hit.clone() : null;
    const pickEnt = () => { const objs = ents.filter(e => !e.gone).map(e => e.obj); const h = ray.intersectObjects(objs, true)[0]; if (!h) { const p = onBench(); if (!p) return null; let best = null, bd = 0.09; ents.forEach(e => { if (e.gone) return; const d = Math.hypot(e.obj.position.x - p.x, e.obj.position.z - p.z); if (d < bd) { bd = d; best = e; } }); return best; } let q = h.object; while (q && !ents.some(e => e.obj === q)) q = q.parent; return ents.find(e => e.obj === q); };
    const inZone = (p, name) => zones[name] && Math.hypot(p.x - zones[name].x, p.z - zones[name].z) < zones[name].r;
    const cv = r.domElement; cv.style.touchAction = 'none';
    const down = ev => { ev.preventDefault(); cv.setPointerCapture && cv.setPointerCapture(ev.pointerId); toNdc(ev); const p = onBench(); ptr = p; last = p; trail.length = 0; if (p) trail.push([p.x, p.z]); const e = pickEnt(); if (e && S.canDrag(e)) { drag = e; e.obj.position.y = 0.06; sfx('tap'); } else { if (e && !S.press && !S.stroke && steps[si]) hint(`Not that one yet. ${steps[si].text}.`); S.press && S.press(p); } };
    const move = ev => { if (!ptr) return; toNdc(ev); const p = onBench(); if (!p) return; if (drag) { drag.obj.position.x = Math.max(-1.0, Math.min(1.0, p.x)); drag.obj.position.z = Math.max(-0.5, Math.min(0.5, p.z)); S.dragging && S.dragging(drag, p); } else { S.stroke && S.stroke(last, p); trail.push([p.x, p.z]); } last = p; };
    const up = ev => { if (drag) { const e = drag; drag = null; e.obj.position.y = 0; S.drop(e, e.obj.position); } else if (ptr) { S.release && S.release(trail.slice()); } ptr = null; };
    cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); window.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    // ---- the step engine ----
    const steps = o.steps || []; let si = 0; let prog = 0; let slips = 0; const card = wrap.querySelector('.k3d-steps'); wrap.querySelector('.k3d-title').textContent = o.title || 'Cook';
    const hint = t => { hintEl.textContent = t; };
    const drawCard = () => { card.innerHTML = steps.map((s2, i) => `<li class="${i < si ? 'done' : i === si ? 'now' : ''}">${i < si ? '✓ ' : ''}${s2.text.replace(/[<>&]/g, '')}</li>`).join(''); const now = card.querySelector('.now'); now && now.scrollIntoView && now.scrollIntoView({ block: 'nearest' }); };
    const S = { canDrag: () => false, drop: e => goHome(e) };
    const goHome = e => { e.obj.position.set(e.home[0], e.homeY || 0, e.home[1]); };
    const setMeter = v => { prog = Math.max(0, Math.min(1, v)); meter.style.width = (prog * 100).toFixed(0) + '%'; };
    const oops = (msg) => { slips++; sfx('tap'); hint('🙃 ' + msg); say(msg); };
    const working = []; // the food you are working on this step
    const findEnt = key => ents.find(e => e.key === key && !e.gone);
    const CONT = /jar|bottle|bag|tub|shaker|can|carton/; const isCont = e => CONT.test(SHAPE[e.key] || '');
    const isRaw = e => !!(e && ING[e.key] && ING[e.key][3] && ING[e.key][3].raw) && !e.cookedLook;
    const live = () => ents.filter(e => !e.gone && e.key !== 'probe');
    let wp = null, prevW = [], cookInfo = null; const potOn = () => bowlFill.visible;
    const mainEnt = () => (wp && !wp.gone ? wp : null) || findEnt(o.main) || live().find(e => !isCont(e));
    const nm = e => (ING[e.key] ? ING[e.key][0] : e.key).replace(/^(Raw|Fresh|Ripe|Cooked|Vanilla) /, '').toLowerCase();
    const BOARD = [LAY.board[0], 0.012, LAY.board[1]];
    const toBoard = e => { if (!e) return; if (e.place !== 'board') { clearBoard(e); e.place = 'board'; } e.obj.position.set(...BOARD); e.obj.scale.setScalar(e.sc || 1); };
    const setBoard = rawNow => { board.material.color.set(rawNow ? '#d9433b' : '#6aa36f'); board.userData.raw = rawNow; };
    const near = (e, p, r2) => Math.hypot(p.x - e.obj.position.x, p.z - e.obj.position.z) < r2;
    const dab = (on, col, n = 3) => { for (let i = 0; i < n; i++) { const d = k.S(0.011 + Math.random() * 0.008, col, (Math.random() - 0.5) * 0.12, 0.045 + Math.random() * 0.01, (Math.random() - 0.5) * 0.09, on.obj, { seg: 6 }); d.scale.y *= 0.45; const sx = on.obj.scale; d.scale.x /= sx.x; d.scale.z /= sx.z; } };
    const coat = (e, col, f) => e.obj.traverse(m => { if (m.isMesh && m.userData.base) m.material.color.copy(m.userData.base).lerp(new Tt.Color(col), Math.min(0.7, f * 0.7)); });
    const remake = (e, kind2) => { const g = e.obj; g.children.slice().forEach(c => g.remove(c)); const col = e.col; const mm = () => { const m = cl(k.M(col, { pat: 'noise', rough: 0.7 })); return m; };
      if (kind2 === 'balls') for (let i = 0; i < 6; i++) { const b = k.S(0.03, mm(), (i % 3 - 1) * 0.07, 0.028, (i > 2 ? 0.04 : -0.04), g, { seg: 12 }); b.userData.base = b.material.color.clone(); }
      else if (kind2 === 'sticks') for (let i = 0; i < 4; i++) { const b = k.CAP(0.016, 0.1, mm(), 0, 0.017, (i - 1.5) * 0.04, g, { rz: Math.PI / 2 }); b.userData.base = b.material.color.clone(); }
      else if (kind2 === 'disc') { const b = k.C(0.15, 0.15, 0.014, mm(), 0, 0, 0, g, { seg: 32 }); b.userData.base = b.material.color.clone(); const rim = k.TOR(0.145, 0.012, mm(), 0, 0.012, 0, g, { rx: Math.PI / 2 }); rim.userData.base = rim.material.color.clone(); }
      else if (kind2 === 'half') { const geo = new Tt.CylinderGeometry(0.13, 0.13, 0.04, 24, 1, false, 0, Math.PI); const b = new Tt.Mesh(geo, mm()); b.position.y = 0.02; g.add(b); b.userData.base = b.material.color.clone(); }
      e.obj.scale.setScalar(1); e.sc = 1; };
    /* ---- clearing a restaurant table: dishes into the tub, wipe it clean, lay fresh cutlery ---- */
    const TB = { tub: null, stains: [], spots: [] };
    function setupTable() { board.visible = false; bowlG.visible = false; tapG.visible = false; plateG.visible = false;
      const TP = PORT ? { tub: [0.28, 0.4], cloth: [-0.38, 0.44], caddy: [-0.22, 0.44] } : { tub: [0.75, 0.25], cloth: [-0.78, 0.3], caddy: [-0.4, 0.33] }; const tub = k.grp(TP.tub[0], 0, TP.tub[1], scene); k.B(0.3, 0.1, 0.22, k.M('#5f6b73', { pat: 'none', rough: 0.5 }), 0, 0, 0, tub); k.B(0.27, 0.005, 0.19, '#3c454b', 0, 0.02, 0, tub); zone('tub', tub.position.x, tub.position.z, 0.18, tub); TB.tub = tub;
      const mk = (key, x, z, build) => { const g = k.grp(x, 0, z, scene); build(g); g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.material = cl(m.material); m.userData.base = m.material.color.clone(); } }); const e = { key, obj: g, col: '#ffffff', home: [x, z], place: 'table', done: {} }; ents.push(e); return e; };
      const plate = g => { k.C(0.13, 0.11, 0.014, k.M('#ffffff', { pat: 'none', rough: 0.2 }), 0, 0, 0, g, { seg: 28 }); for (let i = 0; i < 4; i++) k.S(0.014, ['#c98a3a', '#8a3a1a', '#e8d070', '#6a9a3a'][i], (Math.random() - 0.5) * 0.1, 0.016, (Math.random() - 0.5) * 0.08, g, { s: [1.4, 0.4, 1], seg: 6 }); k.B(0.12, 0.004, 0.012, '#c9cfd4', 0.02, 0.016, 0.04, g, { ry: 0.6 }); };
      const glass = g => { k.C(0.035, 0.03, 0.11, k.M('#cfe6ee', { pat: 'none', rough: 0.05, metal: 0.1 }), 0, 0, 0, g, { seg: 16 }); k.C(0.031, 0.028, 0.025, '#e8b04a', 0, 0.004, 0, g, { seg: 16 }); };
      const n = o.diners || 2; const xs = PORT ? [-0.28, 0.12, -0.08] : [-0.5, -0.05, 0.4];
      for (let i = 0; i < n; i++) { const x = xs[i % 3], z = PORT ? (i % 2 ? 0.12 : -0.22) : (i % 2 ? 0.1 : -0.12); mk('plate', x, z, plate); mk('glass', x + 0.15, z - 0.1, glass); TB.spots.push([x, z]); }
      // crumbs and sauce spills to wipe off
      for (let i = 0; i < 5; i++) { const sx = (Math.random() - 0.5) * (LAY.halfW * 1.4), sz = (Math.random() - 0.5) * 0.6; const s2 = k.C(0.05 + Math.random() * 0.03, 0.05, 0.003, k.M(i % 2 ? '#8a3a1a' : '#c9a56a', { pat: 'noise', rough: 0.9 }), sx, 0.001, sz, scene, { seg: 14 }); s2.material = cl(s2.material); s2.material.transparent = true; s2.userData.dirt = 1; TB.stains.push(s2); }
      // the cloth and the cutlery caddy
      const cloth = mk('cloth', TP.cloth[0], TP.cloth[1], g => { k.B(0.12, 0.012, 0.1, k.M('#4c8fb5', { pat: 'fabric' }), 0, 0, 0, g); }); cloth.place = 'tray'; TB.cloth = cloth;
      TB.caddy = []; for (let i = 0; i < n; i++) { const c = mk('cutlery', TP.caddy[0] + i * 0.08, TP.caddy[1], g => { k.B(0.012, 0.004, 0.16, '#c9cfd4', -0.015, 0, 0, g); k.B(0.012, 0.004, 0.16, '#c9cfd4', 0.015, 0, 0, g); k.B(0.06, 0.003, 0.1, '#f4f0e6', 0, -0.002, 0, g); }); c.place = 'tray'; TB.caddy.push(c); }
    }
    function tableStep(st, kind) {
      if (kind === 'tub') { const L = ents.filter(e => (e.key === 'plate' || e.key === 'glass') && !e.gone); st.left = L.slice(); st.used = L;
        S.canDrag = e => st.left.includes(e); S.drop = (e, p) => { if (!inZone(p, 'tub')) return goHome(e); e.gone = true; e.obj.position.set(TB.tub.position.x + (Math.random() - 0.5) * 0.12, 0.05 + (L.length - st.left.length) * 0.012, TB.tub.position.z + (Math.random() - 0.5) * 0.08); e.obj.scale.setScalar(0.8); sfx('pop'); st.left = st.left.filter(x => x !== e); setMeter(1 - st.left.length / L.length); if (!st.left.length) nextStep(); else hint(`${st.left.length} more to go in the tub.`); };
        return hint('Drag the dirty plates and glasses into the grey tub.'); }
      if (kind === 'wipe') { const cloth = TB.cloth; st.left = [cloth]; st.used = [cloth]; S.canDrag = e => e === cloth; S.drop = e => goHome(e);
        const total = TB.stains.length; S.dragging = (e, p) => { let left = 0; TB.stains.forEach(s2 => { if (!s2.visible) return; if (Math.hypot(p.x - s2.position.x, p.z - s2.position.z) < 0.09) { s2.material.opacity -= 0.06; if (s2.material.opacity <= 0.05) { s2.visible = false; sfx('pop'); } } if (s2.visible) left++; }); setMeter(1 - left / total); if (!left) { drag = null; goHome(cloth); nextStep(); } };
        return hint('Pick up the cloth and rub it over every crumb and spill until the table is clean.'); }
      if (kind === 'lay') { const L = TB.caddy.slice(); st.left = L.slice(); st.used = L; const spots = TB.spots.slice(); const marks = spots.map(([x, z]) => { const m = k.TOR(0.06, 0.004, '#2f8a4a', x, 0.004, z, scene, { rx: Math.PI / 2 }); return m; });
        S.canDrag = e => st.left.includes(e); S.drop = (e, p) => { const i = spots.findIndex(([x, z]) => Math.hypot(p.x - x, p.z - z) < 0.12); if (i < 0) return goHome(e); const [x, z] = spots.splice(i, 1)[0]; marks.splice(i, 1)[0].visible = false; e.obj.position.set(x, 0, z); e.place = 'laid'; sfx('pop'); st.left = st.left.filter(q => q !== e); setMeter(1 - st.left.length / L.length); if (!st.left.length) nextStep(); else hint('Now the next place.'); };
        return hint('Lay a clean knife, fork and napkin at each green ring.'); }
    }
    function begin() { setMeter(0); drawCard(); if (si >= steps.length) return finish(); const st = steps[si]; let kind = st.kind || kindOf(st.text); const t = st.text.toLowerCase();
      if (kind === 'top' && /knead/.test(t)) kind = 'knead';
      st.kind = kind; S.dragging = null; S.stroke = null; S.press = null; S.release = null; S.tick = null;
      const keys = live().map(e => e.key); const W = mentions(st.text, keys, ING).map(findEnt).filter(Boolean); st.used = W.slice();
      const W2 = W.filter(e => !isCont(e)); const prev = prevW.filter(e => !e.gone);
      bowlG.visible = o.mode !== 'table'; flame.visible = kind === 'heat' || (potOn() && o.mode !== 'finish' && bowlG.userData.hot); spoon.visible = false;
      const anyRaw = list => list.some(isRaw); setBoard(anyRaw(W) || (!W.length && isRaw(mainEnt())));
      const bname = () => board.userData.raw ? 'red' : 'green';
      if (kind === 'tub' || kind === 'wipe' || kind === 'lay') return tableStep(st, kind);
      if (kind === 'cut') { const L = (W2.length ? W2 : prev.filter(e => !isCont(e)).length ? prev.filter(e => !isCont(e)) : [mainEnt()]).filter(Boolean); st.used = L; st.left = L.slice(); setBoard(anyRaw(L));
        const mode = /^score|hole/.test(t) ? 'score' : /^flatten/.test(t) ? 'flat' : 'slice'; const need = o.band === 'early' ? 3 : 5; let cutsDone = 0;
        const ready = () => { const e = st.left[0]; if (!e) return nextStep(); if (e.place === 'board') hint(`Swipe across the ${nm(e)} to ${mode === 'score' ? 'score it' : mode === 'flat' ? 'flatten it' : 'cut it'}. Keep going!`); else hint(`Drag the ${nm(e)} onto the ${bname()} board.`); };
        if (st.left[0] && (st.left[0] === wp || st.left[0].place === 'plate')) toBoard(st.left[0]);
        S.canDrag = e => st.left.includes(e) && e.place !== 'board'; S.drop = (e, p) => { if (inZone(p, 'board')) { toBoard(e); e.cuts = 0; ready(); } else goHome(e); };
        S.stroke = (a, b) => { const e = st.left.find(x => x.place === 'board'); if (!e || !a) return; const c = e.obj.position; const crossed = (a.x - c.x) * (b.x - c.x) < 0 && Math.abs((a.z + b.z) / 2 - c.z) < 0.13 || (a.z - c.z) * (b.z - c.z) < 0 && Math.abs((a.x + b.x) / 2 - c.x) < 0.16;
          if (!crossed || performance.now() - (e.lastCut || 0) < 130) return; e.lastCut = performance.now(); e.cuts = (e.cuts || 0) + 1; sfx('tap'); knife(c);
          if (mode === 'slice') { if (e !== wp) slice(e, e.cuts + 1); else { const ln = k.B(0.3, 0.003, 0.004, '#5a3a1a', 0, 0.035, 0, e.obj); ln.rotation.y = e.cuts * Math.PI / 4; } } else if (mode === 'flat') { e.obj.scale.set(1 + e.cuts * 0.12, Math.max(0.4, 1 - e.cuts * 0.13), 1 + e.cuts * 0.1); } else { const sc = k.B(0.1, 0.004, 0.006, '#6a2a1a', 0, 0.06, (e.cuts - 3) * 0.018, e.obj); sc.rotation.y = 0.3; }
          cutsDone++; setMeter(cutsDone / (need * L.length)); if (e.cuts >= need) { st.left = st.left.filter(x => x !== e); e.cutDone = true; if (e !== wp && !/^(score|flatten)/.test(t) && st.left.length) clearBoard(); ready(); } };
        return ready(); }
      if (kind === 'mix' || kind === 'heat') { const heat = kind === 'heat'; if (heat) { bowlG.userData.hot = true; flame.visible = true; }
        let L = W.filter(e => e.place !== 'pot'); if (!L.length && !potOn()) L = prev.length ? prev : /bun|roll|roti|wrap|noodle|egg/.test(t) ? [mainEnt()].filter(Boolean) : []; st.used = L.length ? L : st.used; st.left = L.slice();
        const turns = o.band === 'early' ? 2 : 3; st.ang = 0;
        const stirNow = () => { spoon.visible = true; hint(heat ? `Stir it round and round while it ${/brown|fry|burn/.test(t) ? 'fries' : /toast|warm/.test(t) ? 'warms' : 'cooks'}.` : `Now stir: move your finger round and round in the ${o.vessel === 'cup' ? 'cup' : 'bowl'}.`); };
        st.inPan = []; const keepOut = e => heat && !isCont(e) && (e === mainEnt() || /toast|warm|melt .* on|cook the|soft-boil|boil the/.test(t));
        S.canDrag = e => st.left.includes(e); S.drop = (e, p) => { if (inZone(p, 'bowl')) { if (keepOut(e)) { e.place = 'pan'; e.obj.position.set(zones.bowl.x, 0.07, zones.bowl.z); st.inPan.push(e); } else into(e); st.left = st.left.filter(x => x !== e); sfx('pop'); if (st.left.length) hint(`Now add the ${nm(st.left[0])}.`); else stirNow(); } else goHome(e); };
        S.stroke = (a, b) => { if (st.left.length || !a) return; const c = zones.bowl; const a1 = Math.atan2(a.z - c.z, a.x - c.x), a2 = Math.atan2(b.z - c.z, b.x - c.x); let d = a2 - a1; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; if (Math.hypot(b.x - c.x, b.z - c.z) < 0.26) { st.ang += Math.abs(d); spoon.rotation.y -= d; if (heat && bowlFill.visible) bowlFill.material.color.lerp(new Tt.Color('#a8622a'), 0.004); setMeter(st.ang / (Math.PI * 2 * turns)); if (st.ang > Math.PI * 2 * turns) { st.inPan.forEach(e => { coat(e, /toast|warm|roti/.test(t) ? '#c98a3a' : '#e8c070', 0.5); e.place = 'board'; clearBoard(); }); nextStep(); } } };
        if (!st.left.length) stirNow(); else hint(`Drag the ${nm(st.left[0])} into the ${heat ? 'pan on the hob' : /blender/.test(t) ? 'blender' : o.vessel === 'cup' ? 'cup' : 'bowl'}.`); return; }
      if (kind === 'spread') { const tgt = W2.find(e => isRaw(e) || e === wp || e.key === o.main) || (wp && !wp.gone ? wp : null) || W2[0] || mainEnt(); const src = W.filter(e => e !== tgt); st.used = [tgt].filter(Boolean); toBoard(tgt); setBoard(isRaw(tgt));
        st.left = src.slice(); st.t = 0;
        if (src.length) { S.canDrag = e => st.left.includes(e); S.dragging = (e, p) => { if (!tgt || !near(tgt, p, 0.16)) return; e.ct = (e.ct || 0) + 0.06; st.t += 0.06 / src.length; coat(tgt, e.col, Math.min(1, st.t)); if (Math.random() < 0.3) dab(tgt, e.col, 1); setMeter(st.t); if (e.ct >= 1) { st.left = st.left.filter(x => x !== e); drag = null; goHome(e); sfx('pop'); if (st.left.length) hint(`Now the ${nm(st.left[0])}: drag it over and around the ${nm(tgt)}.`); else nextStep(); } }; S.drop = e => goHome(e);
          hint(`Drag the ${nm(src[0])} over the ${tgt ? nm(tgt) : 'food'} and move it around to cover it.`); }
        else { const col = bowlFill.visible ? '#' + bowlFill.material.color.getHexString() : '#8a6a3a'; S.canDrag = () => false; S.drop = e => goHome(e); S.stroke = (a, b) => { if (!a || !tgt || !near(tgt, b, 0.17)) return; st.t += 0.03; coat(tgt, col, st.t); if (Math.random() < 0.25) dab(tgt, col, 1); setMeter(st.t); if (st.t >= 1) nextStep(); }; hint(`Rub it in: move your finger back and forth over the ${tgt ? nm(tgt) : 'food'}.`); }
        return; }
      if (kind === 'top') { const dest = (o.mode === 'finish' && plateG.visible && !wp) ? 'plate' : potOn() && !(wp && wp.place === 'board') ? 'pot' : 'wp'; const base = dest === 'wp' ? (wp && !wp.gone ? wp : mainEnt()) : null; if (base) toBoard(base);
        const src = W.filter(e => e !== base); st.left = src.slice(); st.used = base ? [base] : src; st.dest = dest; st.base = base;
        if (!src.length) { S.canDrag = () => false; S.press = p => { if (!p) return; st.t = (st.t || 0) + 0.5; setMeter(st.t); sfx('pop'); if (st.t >= 1) nextStep(); }; hint(`Tap the ${dest === 'pot' ? 'pan' : base ? nm(base) : 'plate'} to ${(t.match(/^\w+/) || ['add'])[0]} it.`); return; }
        S.canDrag = e => st.left.includes(e);
        S.drop = (e, p) => { const ok = dest === 'pot' ? inZone(p, 'bowl') : dest === 'plate' ? inZone(p, 'plate') : base && near(base, p, 0.17); if (!ok) return goHome(e);
          if (dest === 'pot') into(e); else { dab(dest === 'plate' ? { obj: plateG } : base, e.col, isCont(e) ? 6 : 8); goHome(e); if (!isCont(e)) { e.gone = true; e.obj.visible = false; } }
          st.left = st.left.filter(x => x !== e); sfx('pop'); setMeter(1 - st.left.length / src.length); if (st.left.length) hint(`Now the ${nm(st.left[0])}.`); else nextStep(); };
        hint(`Drag the ${nm(src[0])} onto the ${dest === 'pot' ? 'pan' : dest === 'plate' ? 'plate' : base ? nm(base) : 'food'}.`); return; }
      if (kind === 'wash' || kind === 'soak') { let L = W.filter(e => !isCont(e) || kind === 'soak'); if (!L.length) L = prev.length ? prev : live().filter(e => /leafy|tomato|cucumber|carrot|potato|bell|onion|scallion|lime|berries|sprig|leaves/.test(SHAPE[e.key] || '')); st.used = L; st.left = L.slice(); let n = 0;
        S.canDrag = e => st.left.includes(e); S.drop = e => goHome(e); S.stroke = null;
        S.hold = (e, p, dt) => { if (!inZone(p, 'tap')) return; e.wt = (e.wt || 0) + dt / 1.4; drip(); setMeter((n + Math.min(1, e.wt)) / L.length); if (e.wt >= 1) { st.left = st.left.filter(x => x !== e); n++; drag = null; goHome(e); e.washed = true; sfx('pop'); if (!st.left.length) nextStep(); else hint(`Clean! Now the ${nm(st.left[0])}.`); } };
        if (!L.length) { S.press = p => { if (p && inZone(p, 'tap')) { st.t = (st.t || 0) + 0.25; drip(); setMeter(st.t); if (st.t >= 1) nextStep(); } }; hint('Tap under the tap to wash.'); }
        else hint(`Drag the ${nm(L[0])} under the tap and hold it there.`); return; }
      if (kind === 'plate') { plateG.visible = true; let L = W.filter(e => e.place !== 'plate'); if (o.mode === 'finish' && !/^(take|drain)/.test(t)) { const m = mainEnt(); if (m && m.place !== 'plate' && !L.includes(m) && !isCont(m)) L.unshift(m); }
        if (!L.length) L = (prev.length ? prev : [mainEnt()]).filter(e => e && e.place !== 'plate'); const stack = /^(build|stack)/.test(t); st.used = L; st.left = L.slice(); let h = 0.02;
        if (!L.length) { S.press = p => { if (!p) return; nextStep(); }; hint('Tap the plate.'); return; }
        S.canDrag = e => st.left.includes(e); S.drop = (e, p) => { if (!inZone(p, 'plate')) return goHome(e); if (stack && e !== st.left[0]) { oops(`Not yet: it goes ${st.left.map(nm).join(', ')}.`); return goHome(e); }
          e.obj.scale.setScalar(Math.min(e.sc || 1, 0.9)); e.obj.position.set(zones.plate.x + (stack ? 0 : (Math.random() - 0.5) * 0.12), h, zones.plate.z + (stack ? 0 : (Math.random() - 0.5) * 0.08)); if (stack) h += 0.035; e.place = 'plate'; e.home = [e.obj.position.x, e.obj.position.z]; e.homeY = e.obj.position.y;
          st.left = st.left.filter(x => x !== e); sfx('pop'); setMeter(1 - st.left.length / L.length); if (!st.left.length) nextStep(); else hint(`Now the ${nm(st.left[0])}.`); };
        hint(`Drag the ${nm(L[0])} onto the ${o.plateName || 'plate'}${stack ? ' first' : ''}.`); return; }
      if (kind === 'remove') { const L = W.slice(); if (!potOn()) { bowlFill.visible = true; bowlFill.material.color.set(o.potCol || '#8a5a3a'); }
        L.forEach((e, i) => { e.obj.position.set(zones.bowl.x - 0.04 + i * 0.07, 0.1, zones.bowl.z); e.place = 'pot'; }); st.left = L.slice();
        if (!L.length) return nextStep();
        S.canDrag = e => st.left.includes(e); S.drop = (e, p) => { if (inZone(p, 'bowl')) { e.obj.position.set(zones.bowl.x, 0.1, zones.bowl.z); return; } e.gone = true; e.obj.visible = false; st.left = st.left.filter(x => x !== e); sfx('pop'); setMeter(1 - st.left.length / L.length); if (!st.left.length) nextStep(); else hint(`Now fish out the ${nm(st.left[0])}.`); };
        hint(`Lift the ${nm(L[0])} out of the pan and drop it on the side.`); return; }
      if (kind === 'wait') { const tg = W2[0]; if (/^choose/.test(t) && tg) { S.canDrag = () => false; S.press = p => { if (p && near(tg, p, 0.14)) { sfx('pop'); hint('Good choice: black skins mean it’s ripe and sweet.'); setMeter(1); setTimeout(nextStep, 600); S.press = null; } }; hint(`Tap the ${nm(tg)} that is ready.`); return; }
        st.t = 0; S.tick = dt => { st.t += dt / 2.5; setMeter(st.t); if (st.t >= 1) { S.tick = null; nextStep(); } }; hint(/rest|cool|leave/.test(t) ? '⏳ Leave it a moment…' : '⏳ ' + st.text); return; }
      // shape and knead: push back and forth with your finger
      let e = W2[0] || (kind === 'knead' || /dough|knead/.test(t) ? null : null) || (wp && !wp.gone ? wp : null) || prev.find(x => !isCont(x)) || mainEnt();
      if ((kind === 'knead' || /knead|shape it|roll it into|into round/.test(t)) && potOn() && (!e || e.gone || isCont(e))) { const dg = add('dough', BOARD[0], BOARD[2]); dg.col = '#' + bowlFill.material.color.getHexString(); dg.obj.traverse(m => { if (m.isMesh && m.userData.base) { m.material.color.set(dg.col); m.userData.base.set(dg.col); } }); bowlFill.visible = false; bowlFill.userData.n = 0; e = dg; }
      st.used = [e].filter(Boolean); if (e) { toBoard(e); if (/dough|sheet|wrappers|ball|tofu|cube/.test(SHAPE[e.key] || '') || kind === 'knead') wp = e; } st.flip = 0; let dir = 0; S.canDrag = () => false; S.drop = x => goHome(x);
      const flips = o.band === 'early' ? 6 : 8;
      S.stroke = (a, b) => { if (!a || !e) return; const dx = b.x - a.x; if (Math.abs(dx) < 0.004) return; const nd = Math.sign(dx); if (nd !== dir && near(e, b, 0.26)) { dir = nd; st.flip++; sfx('tap'); const f = Math.min(1, st.flip / flips); e.obj.scale.set(1 + f * 0.25 * Math.sin(st.flip), 1 - f * 0.25, 1 + f * 0.25 * Math.cos(st.flip)); setMeter(f); if (f >= 1) { const r2 = /stretch|circle|press .*flat|flat/.test(t) ? 'disc' : /ball|round/.test(t) ? 'balls' : /finger|long/.test(t) ? 'sticks' : /fold/.test(t) ? 'half' : null; if (r2) remake(e, r2); else e.obj.scale.setScalar(1); nextStep(); } } };
      hint(`Use your finger: push back and forth over the ${e ? nm(e) : 'dough'} to ${(st.text.match(/^\w+/) || ['work'])[0].toLowerCase()} it.`);
    }
    function clearBoard(except) { ents.forEach(e => { if (e.place === 'board' && e !== except) { e.place = 'side'; const n = ents.filter(x => x.place === 'side').length; const [sx0, sz0, scol, sst] = LAY.side; const x = sx0 + (n % scol) * sst, z = sz0 + (PORT ? 1 : -1) * Math.floor(n / scol) * 0.1; e.obj.position.set(x, 0, z); e.home = [x, z]; e.homeY = 0; e.sc = 0.7; e.obj.scale.setScalar(0.7); } }); }
    function into(e) { e.gone = true; e.place = 'pot'; e.obj.visible = false; bowlFill.visible = true; const c = new Tt.Color(e.col); if (!bowlFill.userData.n) { bowlFill.material.color.copy(c); bowlFill.userData.n = 1; } else { bowlFill.userData.n++; bowlFill.material.color.lerp(c, 1 / bowlFill.userData.n); } const bit = k.S(0.016, e.col, (Math.random() - 0.5) * 0.12, 0.08, (Math.random() - 0.5) * 0.12, bowlG, { seg: 6 }); bit.scale.y *= 0.5; }
    const fx = []; function knife(c) { const kn = k.grp(c.x + 0.05, 0.08, c.z, scene); k.B(0.18, 0.004, 0.035, '#d9dee2', 0, 0, 0, kn); k.B(0.08, 0.014, 0.022, '#3a2a1a', 0.13, 0, 0, kn); fx.push([kn, 0.25, 'knife']); }
    function drip() { if (Math.random() < 0.5) { water.visible = true; clearTimeout(water.t); water.t = setTimeout(() => { water.visible = false; }, 250); const d = k.S(0.008, '#7fc4ff', tx + (Math.random() - 0.5) * 0.04, 0.2, tz + 0.01, scene, { seg: 6 }); fx.push([d, 0.4, 'drop']); } }
    function nextStep() { const st = steps[si]; if (!st || st.ok) return; st.ok = true; S.hold = null; prevW = (st.used || []).filter(Boolean); S.dragging = null; S.stroke = null; S.press = null; sfx('pop'); si++; setTimeout(begin, 350); }
    function finish() { hint('✅ All done! Well done.'); sfx('bell'); setMeter(1); setTimeout(() => close(false), 900); }
    // ---- cook mode: the pan on the heat, live colour and the probe ----
    if (o.mode === 'cook') { bowlG.visible = false; board.visible = false; const c = o.cook; const [PX, PZ] = LAY.pan; const vb0 = c.verb || ''; if (/bake|oven/.test(vb0)) { const ov = k.grp(PX, 0, PZ - 0.02, scene); k.B(0.5, 0.012, 0.36, '#20262a', 0, -0.002, 0, ov); k.B(0.5, 0.3, 0.02, '#2b3238', 0, 0, -0.18, ov); [-1, 1].forEach(sd => k.B(0.02, 0.3, 0.36, '#2b3238', sd * 0.25, 0, 0, ov)); } else { k.B(0.42, 0.008, 0.36, k.M('#15191c', { pat: 'none', rough: 0.15, metal: 0.2 }), PX, -0.004, PZ, scene); }
      const heat = k.grp(PX, 0, PZ, scene); const ring = k.grp(0, 0, 0, heat); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; k.S(0.016, k.M('#ff7a2a', { pat: 'none', emissive: '#ff6a00', emissiveIntensity: 2 }), Math.cos(a) * 0.13, 0.0, Math.sin(a) * 0.13, ring, { seg: 6 }); }
      const vb = c.verb || ''; const pan = k.grp(PX, 0.02, PZ, scene); if (/bake|oven/.test(vb)) k.B(0.36, 0.02, 0.26, '#7a8a95', 0, 0, 0, pan); else if (/grill|jerk/.test(vb)) for (let i = 0; i < 7; i++) k.B(0.4, 0.012, 0.012, '#2b2b2b', 0, 0, -0.12 + i * 0.04, pan); else { k.C(0.17, 0.15, /fry|griddle/.test(vb) ? 0.035 : 0.12, '#3a3a3a', 0, 0, 0, pan, { seg: 24 }); k.B(0.2, 0.015, 0.03, '#20313a', 0.27, 0.03, 0, pan); }
      zone('pan', PX, PZ, 0.2, pan); plateG.visible = true;
      const fe = add(o.main || 'chicken', LAY.fe[0], LAY.fe[1], { cooking: true }); if (o.mainShape) remake(fe, o.mainShape); else if (o.prepLook === 'pieces') slice(fe, 5); if (o.coatCol) { coat(fe, o.coatCol, 0.9); dab(fe, o.coatCol, 6); fe.obj.traverse(m => { if (m.isMesh && m.userData.base) m.userData.base.copy(m.material.color); }); } if (o.dabs) o.dabs.forEach(c2 => dab(fe, c2, 4)); fe.obj.scale.setScalar(o.mainShape ? 1 : 1.3); const probe = k.grp(LAY.probe[0], 0.01, LAY.probe[1], scene); k.C(0.004, 0.003, 0.16, '#c9cfd4', 0, 0, 0, probe, { rz: Math.PI / 2, seg: 6 }); k.B(0.05, 0.02, 0.03, '#2f8a86', -0.1, 0, 0, probe); const pe = { key: 'probe', obj: probe, home: [LAY.probe[0], LAY.probe[1]], place: 'tray', done: {} }; if (c.temp) ents.push(pe); else probe.visible = false;
      const tempLab = document.createElement('div'); tempLab.className = 'k3d-temp'; wrap.appendChild(tempLab);
      const cooked = new Tt.Color(o.doneCol || '#a8622a'), burnt = new Tt.Color('#1a1410'); const st0 = o.state || {}; cookInfo = { fe, pe, st0, c }; // shared with the world timer
      card.innerHTML = `<li class="now">Put it on the heat</li><li>${c.temp ? 'Check it with the probe: 75°C or more' : 'Watch it cook'}</li><li>Lift it onto the plate when it’s ready</li>`;
      S.canDrag = e => e === fe || e === pe; hint(st0.t0 ? 'It’s cooking. Watch the colour, and use the probe to check.' : 'Drag the food onto the ' + (/bake/.test(vb) ? 'tray in the oven' : /grill|jerk/.test(vb) ? 'grill' : 'pan') + '.');
      if (st0.t0) { fe.obj.position.set(PX, 0.03, PZ); fe.place = 'pan'; }
      const elNow = () => st0.t0 ? (performance.now() - st0.t0) / 1000 * (window.WF_TIMESCALE || 1) : 0;
      S.drop = (e, p) => { if (e === pe) { if (fe.place === 'pan' && inZone(p, 'pan')) { const t = Math.round(Math.min(96, 6 + 72 * elNow() / c.secs)); tempLab.textContent = `🌡 ${t}°C`; tempLab.className = 'k3d-temp ' + (t >= 75 ? 'ok' : 'low'); hint(t >= 75 ? `${t}°C in the middle: safe to eat.` : `${t}°C: not safe yet. Meat must reach 75°C.`); say(`${t} degrees`); st0.probed = t; } goHome(e); return; }
        if (e === fe) { if (fe.place !== 'pan') { if (inZone(p, 'pan')) { fe.place = 'pan'; fe.obj.position.set(PX, 0.03, PZ); st0.t0 = performance.now(); o.onStart && o.onStart(st0); sfx('portal'); hint('Sizzle! Watch it change colour. Don’t walk off for too long.'); card.children[0].className = 'done'; card.children[1].className = 'now'; } else goHome(e); return; }
          if (inZone(p, 'plate')) { const el2 = elNow(); if (el2 > c.secs + c.win) { oops('It’s burnt! It goes in the bin. Start that one again.'); close(false, { burnt: true }); return; } if (el2 < c.secs) { if (c.temp) { const t = Math.round(6 + 72 * el2 / c.secs); oops(`The probe says ${t}°C. Raw meat can make people ill: it must reach 75°C. Back on the heat.`); } else oops('It’s still pale: it isn’t cooked yet. Back on the heat.'); fe.obj.position.set(PX, 0.03, PZ); return; }
            if (c.temp && !st0.probed) { oops('Check it with the probe first, so you know it’s safe.'); fe.obj.position.set(PX, 0.03, PZ); return; }
            fe.obj.position.set(zones.plate.x, 0.02, zones.plate.z); fe.place = 'plate'; sfx('bell'); hint('Perfectly cooked! 👨‍🍳'); setTimeout(() => close(false, { cooked: true }), 900); return; }
          fe.obj.position.set(PX, 0.03, PZ); } };
      S.tick = dt => { const on = fe.place === 'pan' && st0.t0; ring.visible = !!on; if (!on) return; const el2 = elNow(), f = el2 / c.secs; fe.obj.traverse(m => { if (m.isMesh && m.userData.base) { if (f <= 1) m.material.color.copy(m.userData.base).lerp(cooked, f); else m.material.color.copy(cooked).lerp(burnt, Math.min(1, (el2 - c.secs) / c.win)); } }); setMeter(Math.min(1, f)); meter.style.background = f > 1 + 0.6 * c.win / c.secs ? '#c0392b' : f >= 1 ? '#2f8a4a' : '#e3b23c';
        if (Math.random() < 0.25) { const s2 = k.S(0.012, f > 1.3 ? '#666666' : '#ffffff', PX + (Math.random() - 0.5) * 0.2, 0.06, PZ + (Math.random() - 0.5) * 0.15, scene, { seg: 6 }); s2.material = s2.material.clone(); s2.material.transparent = true; s2.material.opacity = 0.6; fx.push([s2, 0.8, 'steam']); } if (Math.random() < 0.05) sfx('tap'); };
    } else { if (o.mode === 'table') setupTable(); if (o.mode === 'finish') { plateG.visible = true; const m = findEnt(o.main); if (m && o.mainShape) remake(m, o.mainShape); else if (m && o.prepLook === 'pieces') slice(m, 5); if (m && o.coatCol) { coat(m, o.coatCol, 0.9); m.obj.traverse(q => { if (q.isMesh && q.userData.base) q.userData.base.copy(q.material.color); }); } if (m && o.dabs) o.dabs.forEach(c2 => dab(m, c2, 4)); if (m && o.doneCol) { coat(m, o.doneCol, 1.3); m.cookedLook = true; wp = m; } if (o.potCol) { bowlFill.visible = true; bowlFill.material.color.set(o.potCol); bowlFill.userData.n = 1; } } begin(); }
    // ---- frame loop ----
    let closed = false;
    const view = { el, frame(dt) { if (closed) return; fitCam(); S.tick && S.tick(dt); if (drag && S.hold) S.hold(drag, drag.obj.position, dt);
        for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i]; f[1] -= dt; if (f[2] === 'knife') f[0].position.y = 0.02 + Math.max(0, f[1]) * 0.4; if (f[2] === 'drop') f[0].position.y -= dt * 0.8; if (f[2] === 'steam') { f[0].position.y += dt * 0.15; f[0].material.opacity = Math.max(0, f[1]); } if (f[1] <= 0) { scene.remove(f[0]); fx.splice(i, 1); } }
        const rc = el.getBoundingClientRect(); const v = new Tt.Vector3(); const stN = steps[si], want = stN ? (stN.left && stN.left.length ? stN.left : stN.used || []) : []; labels.forEach(([d, e]) => { if (e.gone || e.place === 'pot' || e.place === 'pan' || drag === e || (labels.length > 4 && !want.includes(e))) { d.style.display = 'none'; return; } e.obj.getWorldPosition(v); v.y -= 0.01; v.z += 0.06; v.project(cam); d.style.display = ''; d.style.transform = `translate(${((v.x + 1) / 2 * rc.width).toFixed(0)}px,${((1 - v.y) / 2 * rc.height + rc.top - wrap.getBoundingClientRect().top).toFixed(0)}px) translate(-50%,0)`; });
        r.render(scene, cam); }, dispose: () => close(true) };
    X().addView(view);
    function close(silent, res) { if (closed) return; closed = true; X().views.delete(view); cv.removeEventListener('pointerdown', down); cv.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); try { X().disposeTree(scene); r.dispose(); } catch (e) {} wrap.remove(); document.body.classList.remove('k3d-on'); CUR = null; if (!silent) done && done(Object.assign({ slips }, res || {})); }
    wrap.querySelector('.k3d-away').onclick = () => close(false, { away: true });
    CUR = { mode: o.mode, cookInfo: () => cookInfo, cam, zones, ents, canvas: cv, wp: () => wp, step: () => steps[si], close, auto: () => { /* for tests: finish the current step */ const st = steps[si]; if (st) nextStep(); } , S, ents, steps: () => steps, si: () => si };
    return CUR;
  }
  return { open, food, kindOf, mentions, get current() { return CUR; } };
})();
