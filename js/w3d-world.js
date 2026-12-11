/* The walkable 3D world: one continuous town and village, destination worlds, and the bedroom.
   Original art built from simple shapes. Controls: WASD or arrows, click or tap to walk, drag to look, E to interact. */
(function () {
  const X = window.WF3D;
  let T, k;
  const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647);

  /* ---------- props: one maker per discovery spot, local coordinates, facing +z ---------- */
  function tree(p, x, z, s = 1, col = '#5f9a4e') { const { C, S, grp } = k; const g = grp(x, 0, z, p); C(0.18 * s, 0.25 * s, 1.6 * s, '#7a5a3c', 0, 0, 0, g, { seg: 7 }); S(1.1 * s, col, 0, 2.1 * s, 0, g, { seg: 7 }); S(0.8 * s, k.shade(col, 1.1), 0.5 * s, 2.6 * s, 0.2 * s, g, { seg: 7 }); S(0.75 * s, k.shade(col, 0.9), -0.5 * s, 2.4 * s, -0.2 * s, g, { seg: 7 }); return g; }
  function person(p, cfg, x, z, ry, adult) { const a = X.avatarMesh(cfg, { adult }); a.position.set(x, 0, z); a.rotation.y = ry || 0; p.add(a); return a; }
  function flower(p, x, z, c) { const { C, S } = k; C(0.02, 0.02, 0.35, '#4d7a42', x, 0, z, p, { seg: 5 }); S(0.09, c, x, 0.4, z, p, { seg: 8 }); S(0.04, '#f2d14a', x, 0.42, z + 0.06, p, { seg: 6 }); }
  function prism() { return k.G('prism', () => { const g = new T.CylinderGeometry(1, 1, 1, 3); g.rotateZ(Math.PI / 2); g.rotateX(-Math.PI / 2); g.translate(0, 0.5, 0); g.scale(1, 1 / 1.5, 1 / 1.732); g.computeVertexNormals(); return g; }); }
  const GLASS = () => k.M('#8fbdd6', { pat: 'none', rough: 0.05, metal: 0.35 });
  function windowAt(g, x, y, z, o, ry = 0) {
    const { B, S } = k; const w = k.grp(x, y, z, g, ry); const trim = k.M(o.trim || '#fbf8f2', { pat: 'noise' });
    B(1.3, 1.2, 0.1, trim, 0, 0, 0, w); B(1.06, 0.98, 0.12, GLASS(), 0, 0.11, 0.01, w); B(1.52, 0.17, 0.2, o.lintel ? k.M(o.lintel, { pat: 'noise' }) : trim, 0, 1.2, 0.04, w);
    B(0.06, 0.98, 0.16, trim, 0, 0.11, 0.01, w); B(1.06, 0.06, 0.16, trim, 0, 0.56, 0.01, w); B(1.5, 0.1, 0.26, trim, 0, -0.06, 0.06, w);
    if (o.shutters) [-1, 1].forEach(sd => B(0.42, 1.16, 0.08, k.M(o.shutters, { pat: 'siding' }), sd * 0.9, 0.02, 0, w));
    if (o.flowerBox && y < 1.5) { B(1.2, 0.22, 0.26, k.M('#8a5a3c', { pat: 'wood' }), 0, -0.3, 0.18, w); ['#e0849a', '#f2d14a', '#d9644a', '#fff', '#9a6fb0'].forEach((c, i) => S(0.09, k.M(c, { pat: 'none', rough: 0.6 }), -0.44 + i * 0.22, -0.02, 0.2, w, { seg: 8 })); [-0.3, 0.1, 0.4].forEach(xx => S(0.1, '#4d8a3e', xx, -0.06, 0.16, w, { seg: 6 })); }
    return w;
  }
  /* the outdoors looks like home: walls, roofs, trees, grass, post boxes and buses follow the family's country */
  const REGIONS = {
    uk: { trees: 'temperate', postbox: '#c0392b', bus: '#c8322b' },
    ie: { trees: 'temperate', postbox: '#2e7d4f', bus: '#f2c94c', walls: ['#f2e6d0', '#e9dcc5', '#f4d8a0', '#cfe0ea', '#efc7b8'] },
    us: { trees: 'temperate', postbox: '#2b4f8c', bus: '#f2b632', walls: ['#e8eef2', '#cfe0ea', '#f3ead8', '#d9e4d0', '#f2f2ee'], wallPat: 'planks', roof: '#5a5f66' },
    ca: { trees: 'conifer', postbox: '#c0392b', bus: '#f2b632', walls: ['#e8eef2', '#c9a48a', '#f3ead8', '#b85c4a', '#f2f2ee'], wallPat: 'planks', roof: '#4a4f57' },
    au: { trees: 'gum', postbox: '#c0392b', bus: '#f2efe6', walls: ['#f2e6d0', '#e9d6b8', '#f4efe4', '#d9c2a0'], roof: '#b5523b', grass: '#a3b35e', sun: 1.25 },
    nz: { trees: 'mixed', postbox: '#c0392b', bus: '#3f8f6f', walls: ['#f2f2ee', '#e8eef2', '#f3ead8'], roof: '#8a3a32' },
    za: { trees: 'jacaranda', postbox: '#c0392b', bus: '#e3b23c', walls: ['#f2e8d8', '#e9dcc5', '#f4f0e6', '#e8d0b0'], roof: '#7a7f85', grass: '#a3b35e', sun: 1.25 },
    ng: { trees: 'palm', postbox: '#2e7d4f', bus: '#f2c94c', walls: ['#f2d14a', '#7fc4a3', '#f08a5d', '#e9dcc5', '#9fd0e8'], roof: '#8d949b', grass: '#9cb04f', earth: '#b8683f', sun: 1.3 },
    in: { trees: 'palm', postbox: '#c0392b', bus: '#e07b39', walls: ['#f2b6c6', '#f2c94c', '#8fd0c0', '#f08a5d', '#f4efe4'], roof: '#b5523b', grass: '#9cb04f', earth: '#c08a5a', sun: 1.3 },
    fr: { trees: 'temperate', postbox: '#f2c94c', bus: '#2f6f9f', walls: ['#efe6d4', '#e9dcc5', '#f2ead8', '#dcd3c2'], roof: '#5d6672' },
    es: { trees: 'med', postbox: '#f2c94c', bus: '#d9433b', walls: ['#f6f2ea', '#f2ead8', '#efe1c6', '#f4e2c4'], roof: '#c8643c', grass: '#a9b866', sun: 1.3 },
    de: { trees: 'mixed', postbox: '#f2c94c', bus: '#f2c94c', walls: ['#f2ead8', '#e7d7c0', '#efe6d4', '#dfe6e9'], roof: '#a34a32' }
  };
  const regionFor = cc => { cc = cc || ''; if (cc.startsWith('GB') || cc === 'XX') return REGIONS.uk; return REGIONS[cc.toLowerCase()] || REGIONS.uk; };
  let REG = REGIONS.uk;
  const hash2 = (x, z) => Math.abs(Math.floor(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453));
  /* each business shows its own goods in the window, so you can tell a bakery from a bank from the street */
  const EST_OF = { bakery: 'bakery', coffee: 'coffee', apparel: 'apparel', salon: 'salon', bank: 'bank', post: 'post', interiors: 'interiors', dentist: 'dentist', pizza: 'pizza', grocery: 'shop', library: 'library', vet: 'vet', clinic: 'clinic' }; let SHOPS_BUILT = [];
  const goodsFor = (sign = '') => /BAKERY|CRUST/.test(sign) ? 'bakery' : /CUP|COFFEE|CAFE/.test(sign) ? 'coffee' : /OUTFIT|CLOTH/.test(sign) ? 'apparel' : /CURL|SALON|HAIR/.test(sign) ? 'salon' : /BANK/.test(sign) ? 'bank' : /POST/.test(sign) ? 'post' : /LIVING|FURNIT/.test(sign) ? 'interiors' : /DENT|SMILE/.test(sign) ? 'dentist' : /PIZZA/.test(sign) ? 'pizza' : /GROCER|MARKET/.test(sign) ? 'grocery' : /LIBRARY/.test(sign) ? 'library' : /VET/.test(sign) ? 'vet' : /HOSPITAL|CLINIC/.test(sign) ? 'clinic' : /FIRE/.test(sign) ? 'fire' : /SCHOOL/.test(sign) ? 'school' : 'hall';
  function shopDisplay(g, kind, cx, ww, fz, side) {
    const { B, C, S, K, TOR, CAP } = k; const z = fz + 0.2, y = 0.55, L = cx - ww / 2, n = Math.max(2, Math.floor(ww / 0.5)), at = i => L + (i + 0.5) * ww / n, two = side < 0;
    const poster = (txt, bg, fg, x, yy, w, h) => k.sign(txt, w || Math.min(ww * 0.8, 1.6), h || 0.3, x, yy, fz + 0.06, g, { bg, fg });
    const shelf = (yy, col = '#c9a77a') => B(ww - 0.1, 0.04, 0.32, k.M(col, { pat: 'wood' }), cx, yy, z, g);
    const M2 = (c, o) => k.M(c, Object.assign({ pat: 'none', rough: 0.55 }, o || {}));
    switch (kind) {
      case 'bakery': shelf(1.3);
        for (let i = 0; i < n; i++) { const x = at(i); if (i % 3 === 0) { S(0.13, M2('#c98a4b'), x, y + 0.1, z, g, { s: [1.7, 0.8, 1], seg: 12 }); [-0.07, 0, 0.07].forEach(dx => B(0.02, 0.02, 0.2, '#9a5a2c', x + dx, y + 0.19, z, g, { ry: 0.5 })); } else if (i % 3 === 1) { TOR(0.08, 0.045, M2('#d9a35b'), x, y + 0.06, z, g, { arc: Math.PI * 1.25, rx: Math.PI / 2 }); TOR(0.08, 0.045, M2('#c98a4b'), x, y + 0.06, z + 0.12, g, { arc: Math.PI * 1.25, rx: Math.PI / 2 }); } else { C(0.07, 0.055, 0.09, M2('#f2e3c7'), x, y, z, g, { seg: 10 }); S(0.08, M2(['#f2b6c6', '#fbf8f2', '#9a6f50'][i % 3]), x, y + 0.12, z, g, { seg: 10 }); S(0.025, M2('#d9433b'), x, y + 0.21, z, g, { seg: 6 }); } }
        if (two) { C(0.02, 0.02, 0.14, M2('#fbfbf8'), cx, 1.34, z, g); C(0.24, 0.24, 0.02, M2('#fbfbf8'), cx, 1.48, z, g, { seg: 20 }); C(0.2, 0.2, 0.2, M2('#f6e1c6'), cx, 1.5, z, g, { seg: 20 }); C(0.205, 0.205, 0.05, M2('#f2b6c6'), cx, 1.68, z, g, { seg: 20 }); [-0.1, 0, 0.1].forEach(dx => S(0.03, M2('#c0392b'), cx + dx, 1.76, z, g, { seg: 6 })); }
        else { C(0.22, 0.18, 0.18, k.M('#b08a60', { pat: 'fabric' }), cx, 1.34, z, g, { seg: 14 }); [-0.08, 0, 0.08].forEach((dx, j) => C(0.035, 0.035, 0.55, M2('#d9a35b'), cx + dx, 1.36, z, g, { rz: (j - 1) * 0.2, seg: 8 })); }
        poster(two ? 'Fresh bread every morning' : 'Birthday cakes to order', '#f6ead6', '#7a4a2e', cx, 2.05); break;
      case 'coffee': shelf(1.3, '#5a3d2b');
        for (let i = 0; i < n; i++) { const x = at(i); if (two) { C(0.06, 0.05, 0.1, M2('#fbfbf8'), x, y, z, g, { seg: 12 }); C(0.09, 0.09, 0.01, M2('#fbfbf8'), x, y, z, g, { seg: 14 }); C(0.055, 0.055, 0.01, M2('#6b4a30'), x, y + 0.095, z, g, { seg: 12 }); TOR(0.03, 0.008, M2('#fbfbf8'), x + 0.07, y + 0.05, z, g); } else { B(0.16, 0.26, 0.1, k.M(['#5a3d2b', '#8a5a32', '#2f4a45'][i % 3], { pat: 'fabric' }), x, y, z, g); B(0.12, 0.08, 0.01, M2('#efe3d6'), x, y + 0.12, z + 0.055, g); } }
        S(0.17, M2('#dfeef2', { transparent: true, opacity: 0.45, rough: 0.05 }), cx, 1.34, z, g, { s: [1, 1, 1] }); C(0.14, 0.14, 0.06, M2('#9a6f50'), cx, 1.32, z, g, { seg: 14 }); C(0.18, 0.18, 0.02, M2('#fbfbf8'), cx, 1.32, z, g, { seg: 16 });
        poster(two ? '☕ Hot chocolate · Smoothies' : 'Coffee beans to take home', '#2b2b2b', '#f4efe4', cx, 2.05); break;
      case 'apparel': { const cols = two ? ['#4c8fb5', '#e3b23c'] : ['#d9644a', '#6aa36f']; [-ww * 0.25, ww * 0.25].forEach((dx, j) => { const x = cx + dx; C(0.1, 0.12, 0.03, M2('#2b2b2b'), x, y, z, g, { seg: 12 }); C(0.015, 0.015, 0.6, M2('#2b2b2b'), x, y, z, g, { seg: 6 }); CAP(0.13, 0.28, k.M(cols[j], { pat: 'fabric' }), x, y + 0.85, z, g); B(0.36, 0.1, 0.16, k.M(cols[j], { pat: 'fabric' }), x, y + 0.98, z, g); S(0.09, M2('#e8d8c8'), x, y + 1.2, z, g, { seg: 12 }); C(0.11, 0.09, 0.2, k.M(j ? '#3b4a6b' : '#7a6a5a', { pat: 'fabric' }), x, y + 0.6, z, g, { seg: 10 }); });
        [['#f2efe6', 0], ['#9a6fb0', 0.06], ['#4c8fb5', 0.12]].forEach(([c, yy]) => B(0.3, 0.06, 0.22, k.M(c, { pat: 'fabric' }), cx, y + yy, z + 0.02, g)); [-0.06, 0.06].forEach(dx => B(0.07, 0.06, 0.18, M2(two ? '#f2efe6' : '#d9644a'), cx + dx, y + 0.2, z, g));
        poster(two ? 'New season · Kids & adults' : 'School uniform in stock', '#f4e6ea', '#7a3b5a', cx, 2.05); break; }
      case 'salon': [0, 1, 2].forEach(j => { const x = L + (j + 0.5) * ww / 3; C(0.03, 0.05, 0.42, M2('#20313a'), x, y, z, g, { seg: 8 }); S(0.12, M2(['#7a4a2e', '#e8c4a6', '#a86a45'][j]), x, y + 0.55, z, g, { seg: 14 });
        if ((j + (two ? 0 : 1)) % 3 === 0) S(0.19, k.M('#20313a', { pat: 'noise' }), x, y + 0.62, z - 0.02, g, { seg: 12 }); else if ((j + (two ? 0 : 1)) % 3 === 1) { S(0.13, M2('#8b5b3d'), x, y + 0.6, z - 0.02, g, { s: [1.05, 0.8, 1.05], seg: 12 }); S(0.06, M2('#8b5b3d'), x, y + 0.72, z - 0.1, g, { seg: 8 }); } else for (let q = 0; q < 6; q++) C(0.015, 0.015, 0.32, M2('#20313a'), x - 0.1 + q * 0.04, y + 0.34, z - 0.08, g, { seg: 5 }); });
        for (let i = 0; i < 5; i++) { const x = cx - 0.4 + i * 0.2; C(0.04, 0.04, 0.16, M2(['#7a5aa6', '#e0849a', '#2f8a86', '#e3b23c', '#fbf8f2'][i]), x, 1.32, z + 0.06, g, { seg: 8 }); C(0.015, 0.015, 0.04, M2('#20313a'), x, 1.48, z + 0.06, g, { seg: 6 }); } shelf(1.3, '#ece6f4');
        poster(two ? 'Cuts · Braids · Locs · Twists' : 'Kids’ cuts every Saturday', '#ece6f4', '#4a2f6b', cx, 2.05); break;
      case 'bank': { const pig = k.grp(cx - ww * 0.2, y, z, g); S(0.16, M2('#f2a6b8'), 0, 0.17, 0, pig, { s: [1.25, 1, 1], seg: 14 }); C(0.05, 0.05, 0.05, M2('#e78fa5'), 0.2, 0.15, 0, pig, { rz: Math.PI / 2, seg: 10 }); [-0.07, 0.07].forEach(e => K(0.04, 0.06, M2('#e78fa5'), 0.12, 0.3, e, pig, { seg: 6 })); [[-0.1, -0.08], [-0.1, 0.08], [0.1, -0.08], [0.1, 0.08]].forEach(([a, b2]) => C(0.03, 0.03, 0.06, M2('#e78fa5'), a, 0, b2, pig, { seg: 6 })); B(0.08, 0.01, 0.015, M2('#20313a'), 0, 0.33, 0, pig);
        for (let i = 0; i < 4; i++) C(0.07, 0.07, 0.02, k.M('#e3b23c', { pat: 'none', metal: 0.8, rough: 0.3 }), cx + ww * 0.15, y + i * 0.022, z, g, { seg: 14 }); C(0.12, 0.1, 0.18, k.M('#b5523b', { pat: 'noise' }), cx + ww * 0.35, y, z, g, { seg: 10 }); S(0.16, k.M('#4d8a3e', { pat: 'leaves' }), cx + ww * 0.35, y + 0.3, z, g, { seg: 8 });
        poster(two ? 'Save for your goals' : 'Open a young saver account', '#e4ebf2', '#1f4e8c', cx, 1.6, Math.min(ww * 0.8, 1.6), 0.36); poster('Interest 3% a year', '#1f4e8c', '#ffffff', cx, 2.05, Math.min(ww * 0.6, 1.2), 0.24); break; }
      case 'post': for (let i = 0; i < n; i++) { const x = at(i), w2 = 0.24 + (i % 2) * 0.08, h2 = 0.16 + (i % 3) * 0.06; const pk = B(w2, h2, 0.2, k.M('#c49a6c', { pat: 'fabric' }), x, y, z, g); B(w2 + 0.005, 0.03, 0.205, M2('#d9c08a'), x, y + h2 / 2, z, g); B(0.1, 0.06, 0.005, M2('#fbfbf8'), x, y + h2 * 0.6, z + 0.105, g); if (i % 2) B(w2 * 0.9, h2 * 0.8, 0.18, k.M('#c49a6c', { pat: 'fabric' }), x, y + h2, z, g, { ry: 0.2 }); }
        for (let i = 0; i < 4; i++) B(0.3, 0.2, 0.01, M2(['#fbfbf8', '#f4e6c8', '#dfeef2', '#fbfbf8'][i]), cx - 0.15 + i * 0.1, 1.35 + i * 0.03, z + 0.05, g, { rz: (i - 1.5) * 0.12 });
        poster(two ? 'Send a parcel anywhere' : 'Stamps · Letters · Parcels', '#f4e2e2', '#a82e22', cx, 2.05); break;
      case 'interiors': { const sc = two ? '#6aa36f' : '#d9644a', so = k.M(sc, { pat: 'fabric' }); B(0.8, 0.22, 0.32, so, cx - 0.2, y + 0.06, z, g); B(0.8, 0.28, 0.08, so, cx - 0.2, y + 0.2, z - 0.13, g); [-1, 1].forEach(e => B(0.08, 0.3, 0.32, so, cx - 0.2 + e * 0.4, y + 0.06, z, g)); [-0.6, 0.2].forEach(dx => B(0.14, 0.14, 0.05, k.M(two ? '#e3b23c' : '#f2efe6', { pat: 'fabric' }), cx + dx * 0.4, y + 0.3, z - 0.05, g, { rz: 0.2 }));
        C(0.07, 0.08, 0.02, M2('#20313a'), cx + ww * 0.35, y, z, g, { seg: 10 }); C(0.012, 0.012, 0.9, M2('#20313a'), cx + ww * 0.35, y, z, g, { seg: 5 }); K(0.13, 0.17, k.M('#f4e6c8', { pat: 'fabric', emissive: '#ffe2a8', emissiveIntensity: 0.6 }), cx + ww * 0.35, y + 0.86, z, g, { seg: 14 });
        C(0.09, 0.07, 0.16, k.M('#e9e2d6', { pat: 'noise' }), cx - ww * 0.38, y, z, g, { seg: 10 }); S(0.15, k.M('#4d8a3e', { pat: 'leaves' }), cx - ww * 0.38, y + 0.3, z, g, { seg: 7, s: [1, 1.4, 1] });
        poster(two ? 'Sofas · Beds · Lamps' : 'Make your room your own', '#eef0e6', '#3f5a2f', cx, 2.05); break; }
      case 'dentist': { const tw = M2('#fbfbf8', { rough: 0.25 }); S(0.2, tw, cx - ww * 0.2, y + 0.45, z, g, { s: [1, 0.9, 0.8], seg: 16 }); [-0.08, 0.08].forEach(dx => C(0.07, 0.04, 0.3, tw, cx - ww * 0.2 + dx, y + 0.12, z, g, { seg: 10 }));
        C(0.06, 0.06, 0.16, M2('#7fd3c4'), cx + ww * 0.2, y, z, g, { seg: 10 }); [['#4c8fb5', -0.02], ['#e0849a', 0.02]].forEach(([c, dx]) => { B(0.02, 0.28, 0.02, M2(c), cx + ww * 0.2 + dx, y + 0.1, z, g, { rz: dx * 6 }); B(0.04, 0.05, 0.03, M2('#fbfbf8'), cx + ww * 0.2 + dx * 3, y + 0.36, z, g); }); B(0.3, 0.06, 0.08, M2('#fbfbf8'), cx + ww * 0.38, y, z, g); B(0.1, 0.06, 0.081, M2('#2f8a86'), cx + ww * 0.45, y, z, g);
        poster(two ? 'Brush twice a day' : 'Check-ups for all the family', '#e2f2f0', '#1f6a66', cx, 1.9); break; }
      case 'pizza': for (let i = 0; i < Math.min(3, n); i++) { const x = L + (i + 0.5) * ww / Math.min(3, n), py = y + 0.25 + (i % 2) * 0.35; B(0.03, py - y, 0.03, M2('#20313a'), x, y, z - 0.08, g); const pz = k.grp(x, py, z, g); pz.rotation.x = Math.PI / 2 - 0.35; C(0.2, 0.2, 0.025, M2('#e3b25b'), 0, 0, 0, pz, { seg: 20 }); C(0.17, 0.17, 0.03, M2('#c0392b'), 0, 0, 0, pz, { seg: 20 }); C(0.15, 0.15, 0.035, M2('#f6e6b4'), 0, 0, 0, pz, { seg: 18 }); for (let q = 0; q < 5; q++) C(0.03, 0.03, 0.045, M2(two ? '#a82e22' : '#3f6f2f'), Math.cos(q * 1.3) * 0.09, 0, Math.sin(q * 1.3) * 0.09, pz, { seg: 8 }); }
        [0, 1].forEach(j => { C(0.035, 0.04, 0.22, M2('#6b7a2f', { transparent: true, opacity: 0.8, rough: 0.1 }), cx + ww * 0.42 - j * 0.1, y, z + 0.08, g, { seg: 8 }); }); [0, 1, 2].forEach(j => S(0.05, M2('#d9433b'), cx - ww * 0.4 + j * 0.08, y + 0.05, z + 0.08, g, { seg: 8 }));
        poster(two ? 'Stone-baked pizza' : 'Kids’ meal deal', '#fbf6ea', '#a82e22', cx, 2.05); break;
      case 'grocery': for (let i = 0; i < Math.min(4, n); i++) { const m4 = Math.min(4, n), x = L + (i + 0.5) * ww / m4, cw = ww / m4 - 0.06; B(cw, 0.18, 0.3, k.M('#a8794f', { pat: 'wood' }), x, y, z, g); const fc = [['#c0392b', 0.05], ['#ef8a2c', 0.055], ['#f2d14a', 0], ['#4d8a3e', 0.07]][(i + (two ? 0 : 2)) % 4];
          if (fc[1]) for (let q = 0; q < 6; q++) S(fc[1], M2(fc[0]), x - cw / 2 + 0.08 + (q % 3) * (cw - 0.16) / 2, y + 0.22, z - 0.07 + Math.floor(q / 3) * 0.14, g, { seg: 8 }); else for (let q = 0; q < 3; q++) CAP(0.025, 0.14, M2('#f2d14a'), x - 0.06 + q * 0.06, y + 0.22, z, g, { rz: Math.PI / 2 + 0.3, rx: 0.4 }); }
        shelf(1.25, '#a8794f'); for (let i = 0; i < n; i++) { const x = at(i); C(0.06, 0.06, 0.18, M2(['#c0392b', '#4c8fb5', '#e3b23c', '#6aa36f'][i % 4]), x, 1.29, z, g, { seg: 10 }); }
        poster(two ? 'Fresh fruit & veg' : 'Local and in season', '#e8f2e6', '#2f6f4f', cx, 2.05); break;
      case 'library': for (let i = 0; i < n; i++) { const x = at(i); for (let q = 0; q < 3 + (i % 3); q++) B(0.3 - q * 0.02, 0.05, 0.22, M2(['#d9644a', '#4c8fb5', '#e3b23c', '#6aa36f', '#9a6fb0'][(i + q) % 5]), x, y + q * 0.05, z, g, { ry: (q % 2) * 0.2 }); }
        { const ob = k.grp(cx, 1.3, z, g); [-1, 1].forEach(e => B(0.22, 0.01, 0.3, M2('#fbfbf8'), e * 0.11, 0, 0, ob, { rz: e * -0.15 })); B(0.46, 0.02, 0.32, M2('#5b3d6b'), 0, -0.02, 0, ob); B(0.04, 0.3, 0.2, M2('#20313a'), 0, -0.32, -0.05, ob); }
        poster(two ? 'Story time · Saturday 10am' : 'Borrow up to 10 books', '#f2ece2', '#5b3d6b', cx, 2.05); break;
      case 'vet': for (let i = 0; i < 3; i++) B(0.22, 0.34, 0.12, k.M(['#2f8a86', '#e3b23c', '#d9644a'][i], { pat: 'fabric' }), cx - ww * 0.35 + i * 0.26, y, z, g); TOR(0.16, 0.06, k.M('#9a6fb0', { pat: 'fabric' }), cx + ww * 0.25, y + 0.06, z, g, { rx: Math.PI / 2 }); C(0.15, 0.15, 0.04, k.M('#c9b8e0', { pat: 'fabric' }), cx + ww * 0.25, y, z, g, { seg: 14 }); S(0.05, M2('#d9433b'), cx + ww * 0.25 + 0.05, y + 0.08, z + 0.02, g, { seg: 8 });
        poster(two ? '🐾 Pet check-ups' : 'Puppy & kitten clinic', '#e2f2f0', '#1f6a66', cx, 2.0); break;
      default: { const corkM = k.M('#c49a6c', { pat: 'noise' }); B(ww * 0.8, 1.0, 0.05, corkM, cx, 0.95, fz + 0.1, g); B(ww * 0.8 + 0.08, 1.08, 0.04, M2('#7a5a3c'), cx, 0.91, fz + 0.08, g);
        const notes = { clinic: ['Opening hours 8am–6pm', 'Flu jabs this week'], fire: ['Test your smoke alarm', 'Open day Saturday'], school: ['School trip Friday', 'Book fair next week'], hall: ['Toddler group Mon', 'Bake sale Sat'] }[kind] || ['Notices', 'Events'];
        notes.forEach((t, i) => k.sign(t, ww * 0.34, 0.36, cx + (i ? 1 : -1) * ww * 0.2, 1.45 - i * 0.05, fz + 0.14, g, { bg: ['#fbf6ea', '#dfeef2'][i], fg: '#20313a' })); for (let i = 0; i < 4; i++) B(0.18, 0.22, 0.01, M2(['#f2d14a', '#e0849a', '#7fd3c4', '#fbfbf8'][i]), cx - ww * 0.3 + i * ww * 0.2, 1.0, fz + 0.13, g, { rz: (i - 1.5) * 0.1 }); }
    }
  }
  function building(p, o) {
    if (REG.walls && !o.keepCol) { o = Object.assign({}, o, { col: REG.walls[hash2(o.x, o.z) % REG.walls.length], pat: REG.wallPat && o.roof !== 'flat' ? REG.wallPat : o.pat }); if (REG.roof) o.roofCol = o.roof === 'flat' ? o.roofCol : REG.roof; }
    /* a solid building with a door on its +z face, optional sign */
    const { B, K, C, S, sign, grp } = k; const g = grp(o.x, 0, o.z, p, o.ry || 0);
    const wallM = k.M(o.col || '#e9dcc5', { pat: o.pat || 'plaster' }), trim = k.M(o.trim || '#fbf8f2', { pat: 'noise' });
    const roofM = k.M(o.roofCol || '#b5523b', { pat: 'tiles', rough: 0.7 });
    B(o.w, o.h, o.d, wallM, 0, 0, 0, g);
    B(o.w + 0.24, 0.42, o.d + 0.24, k.M(o.base || '#a19a8f', { pat: 'cobble' }), 0, 0, 0, g);
    [-1, 1].forEach(sx => [-1, 1].forEach(sz => B(0.24, o.h, 0.24, trim, sx * o.w / 2, 0, sz * o.d / 2, g)));
    if (o.roof === 'gable') {
      const ang = 0.6, rise = Math.tan(ang) * o.d / 2, L = (o.d / 2) / Math.cos(ang) + 0.6, th = 0.2;
      const gab = new T.Mesh(prism(), wallM); gab.scale.set(o.w, rise, o.d); gab.position.y = o.h; gab.castShadow = gab.receiveShadow = true; g.add(gab);
      [-1, 1].forEach(sd => { const sl = B(o.w + 0.7, th, L, roofM, 0, o.h + rise / 2 + 0.02, sd * (o.d / 4 + 0.12), g, { rx: sd * ang }); sl.position.y = o.h + rise / 2 + 0.1; });
      C(0.14, 0.14, o.w + 0.75, roofM, 0, 0, 0, g, { rz: -Math.PI / 2, seg: 8 }).position.set(0, o.h + rise + 0.12, 0);
      B(o.w + 0.3, 0.16, 0.2, trim, 0, o.h - 0.05, o.d / 2 + 0.05, g); B(o.w + 0.3, 0.16, 0.2, trim, 0, o.h - 0.05, -o.d / 2 - 0.05, g);
      if (o.chimney !== false) { B(0.7, rise + 1.1, 0.7, k.M(o.chimneyCol || '#9a5a44', { pat: 'brick' }), o.w * 0.28, o.h, -o.d * 0.18, g); B(0.85, 0.15, 0.85, trim, o.w * 0.28, o.h + rise + 1.1, -o.d * 0.18, g); }
    }
    else if (o.roof === 'hip') { B(o.w + 0.5, 0.16, o.d + 0.5, trim, 0, o.h - 0.06, 0, g); K(Math.max(o.w, o.d) * 0.75, o.d * 0.35, roofM, 0, o.h + 0.1, 0, g, { seg: 4, ry: Math.PI / 4, s: [o.w * 0.78, o.d * 0.38, o.d * 0.78] }); if (o.chimney !== false) B(0.6, o.d * 0.4, 0.6, k.M('#9a5a44', { pat: 'brick' }), o.w * 0.22, o.h, -o.d * 0.12, g); }
    else { B(o.w + 0.3, 0.45, o.d + 0.3, k.M(o.roofCol || '#cfc4b2', { pat: 'paving' }), 0, o.h, 0, g); B(o.w - 0.4, 0.06, o.d - 0.4, k.M('#7a7f85', { pat: 'road' }), 0, o.h + 0.45, 0, g, { cast: false }); if (o.w > 7) { B(1.4, 0.9, 1.1, k.M('#c3c9cf', { pat: 'metal' }), -o.w * 0.25, o.h + 0.45, -o.d * 0.2, g); B(0.9, 0.7, 0.9, k.M('#aeb6bd', { pat: 'metal' }), o.w * 0.2, o.h + 0.45, -o.d * 0.15, g); } }
    // door with frame, step and canopy
    const doorM = k.M(o.door || '#7a4a2e', { pat: 'wood', rough: 0.55 });
    B(1.75, 2.42, 0.1, trim, 0, 0, o.d / 2 + 0.02, g); B(1.36, 2.15, 0.14, doorM, 0, 0.02, o.d / 2 + 0.04, g);
    B(1.0, 0.7, 0.16, k.M(k.shade(o.door || '#7a4a2e', 0.85), { pat: 'wood' }), 0, 1.15, o.d / 2 + 0.05, g); S(0.07, k.M('#d9b24a', { pat: 'none', rough: 0.25, metal: 0.9 }), 0.48, 1.05, o.d / 2 + 0.15, g, { seg: 10 });
    B(2.1, 0.16, 0.8, k.M('#bdb6aa', { pat: 'paving' }), 0, 0, o.d / 2 + 0.42, g, { cast: false });
    if (o.awning !== false) B(2.1, 0.12, 0.85, o.awning ? k.M(o.awning, { pat: 'fabric' }) : roofM, 0, 2.55, o.d / 2 + 0.42, g, { rx: 0.18 });
    const wins = o.windows !== false; if (wins) { const rows = Math.max(1, Math.floor((o.h - 0.5) / 2.6)); for (let r = 0; r < rows; r++) { let xs = []; if (r === 0 && o.sign && o.w >= 6 && o.shopfront !== false) xs = []; else if (r === 0) { const n = Math.max(1, Math.floor(o.w / 6)); for (let j = 0; j < n; j++) { const wx = 0.9 + (j + 0.5) * (o.w / 2 - 0.9) / n; xs.push(-wx, wx); } } else { const m = Math.max(2, Math.floor((o.w - 0.6) / 2.4)); for (let j = 0; j < m; j++) xs.push(-o.w / 2 + o.w / m * (j + 0.5)); } const oo = r === 0 ? o : Object.assign({}, o, { shutters: o.w / Math.max(2, Math.floor((o.w - 0.6) / 2.4)) > 2.4 ? o.shutters : null }); xs.forEach(wx => { windowAt(g, wx, 0.95 + r * 2.6, o.d / 2 + 0.03, oo); if (o.backWindows !== false && o.h < 6) windowAt(g, wx, 0.95 + r * 2.6, -o.d / 2 - 0.03, oo, Math.PI); }); } }
    // architectural detail: bands between floors, a cornice, a drainpipe and gutter, a house number by the door
    { const band = k.M(k.shade(o.trim || '#fbf8f2', 0.94), { pat: 'noise' }), floors = Math.max(1, Math.floor((o.h - 0.5) / 2.6));
      for (let r2 = 1; r2 < floors; r2++) B(o.w + 0.1, 0.14, o.d + 0.1, band, 0, r2 * 2.6 + 0.15, 0, g, { cast: false });
      if (o.roof === 'flat' || !o.roof) { B(o.w + 0.44, 0.18, o.d + 0.44, band, 0, o.h - 0.32, 0, g); B(o.w + 0.3, 0.1, o.d + 0.3, trim, 0, o.h - 0.42, 0, g, { cast: false }); }
      const pipe = k.M('#3a3f44', { pat: 'metal', metal: 0.4, rough: 0.5 }); C(0.055, 0.055, o.h - 0.1, pipe, o.w / 2 - 0.32, 0.05, o.d / 2 + 0.09, g, { seg: 8 }); B(0.18, 0.08, 0.16, pipe, o.w / 2 - 0.32, 0.02, o.d / 2 + 0.12, g);
      if (o.roof === 'gable') B(o.w + 0.6, 0.1, 0.14, pipe, 0, o.h - 0.12, o.d / 2 + 0.2, g, { cast: false });
      if (!o.sign) { const num = String(1 + hash2(o.x, o.z) % 98); sign(num, 0.32, 0.24, 1.15, 1.75, o.d / 2 + 0.07, g, { bg: '#20313a', fg: '#f4ead8' }); } }
    if (o.sign) sign(o.sign, Math.min(o.w * 0.8, o.sign.length * 0.45 + 1), 0.8, 0, Math.min(o.h - 0.5, 2.95), o.d / 2 + 0.1, g, { bg: o.signBg || '#18333d', fg: '#fff' });
    // shops get proper display windows with goods behind the glass, a stall riser and a lit interior glow
    const estId = o.sign ? EST_OF[o.goods || goodsFor(o.sign)] : null; let shopRec = null;
    if (estId) { shopRec = { est: estId, glow: k.M('#fff1cf', { pat: 'none', emissive: '#ffe2a8', emissiveIntensity: 0.35 }).clone() }; SHOPS_BUILT.push(shopRec);
      shopRec.openS = sign('OPEN', 0.5, 0.2, 0.3, 1.55, o.d / 2 + 0.13, g, { bg: '#2f6f4f', fg: '#fff' }); shopRec.closedS = sign('CLOSED', 0.5, 0.2, 0.3, 1.55, o.d / 2 + 0.13, g, { bg: '#a82e22', fg: '#fff' }); shopRec.closedS.visible = false; }
    if (o.sign && o.w >= 6 && o.shopfront !== false) { const gl = k.M('#cfe6f2', { pat: 'none', rough: 0.04, metal: 0.1, transparent: true, opacity: 0.28 }), frame = k.M(k.shade(o.signBg || '#18333d', 1.1), { pat: 'none', rough: 0.4 }), glow = shopRec ? shopRec.glow : k.M('#fff1cf', { pat: 'none', emissive: '#ffe2a8', emissiveIntensity: 0.35 });
      const goods = ['#d9644a', '#e3b23c', '#4c8fb5', '#6aa36f', '#9a6fb0', '#e0849a', '#f2efe6']; const fz = o.d / 2;
      [-1, 1].forEach(sd => { const ww = Math.min(3.2, (o.w / 2 - 1.3) * 0.9), cx = sd * (1.15 + ww / 2); if (ww < 1.2) return;
        B(ww + 0.2, 0.55, 0.42, frame, cx, 0, fz + 0.2, g); B(ww, 1.75, 0.04, glow, cx, 0.55, fz + 0.03, g, { cast: false });
        shopDisplay(g, o.goods || goodsFor(o.sign), cx, ww, fz, sd);
        B(ww, 1.75, 0.03, gl, cx, 0.55, fz + 0.4, g, { cast: false }); B(ww + 0.2, 0.1, 0.44, frame, cx, 2.3, fz + 0.2, g); [-1, 1].forEach(e => B(0.1, 1.85, 0.44, frame, cx + e * (ww / 2 + 0.05), 0.5, fz + 0.2, g)); B(0.05, 1.75, 0.05, frame, cx, 0.55, fz + 0.41, g); });
      if (!o.awning) B(o.w - 0.4, 0.08, 1.0, k.M(o.signBg || '#18333d', { pat: 'fabric' }), 0, 2.45, fz + 0.5, g, { rx: 0.22, cast: true }); }
    return g;
  }

  const PROPS = {
    /* home */
    bed(g) { const { B } = k; B(1.6, 0.4, 2.4, '#8a6a4a', 0, 0, 0, g); B(1.5, 0.25, 2.3, '#ffffff', 0, 0.4, 0, g); B(1.52, 0.18, 1.5, g.userData.duvet || '#4c8fb5', 0, 0.55, 0.38, g); B(1.0, 0.2, 0.45, '#fff', 0, 0.62, -0.85, g); B(1.6, 1.0, 0.12, '#8a6a4a', 0, 0, -1.2, g); },
    books(g) { const { B } = k; B(1.8, 2.0, 0.45, '#a77b52', 0, 0, 0, g); [0.35, 0.95, 1.55].forEach(y => { B(1.7, 0.05, 0.42, '#8a6a4a', 0, y - 0.05, 0.01, g); let x = -0.75; ['#d9644a', '#4c8fb5', '#e3b23c', '#6aa36f', '#9a6fb0', '#e0849a', '#4c8fb5'].forEach((c, i) => { const w = 0.14 + (i % 3) * 0.04; B(w, 0.4 + (i % 2) * 0.08, 0.32, c, x + w / 2, y, 0.02, g); x += w + 0.04; }); }); },
    speaker(g) { const { B, C } = k; B(0.6, 1.0, 0.5, '#2b2b2b', 0, 0, 0, g); C(0.18, 0.18, 0.04, '#555', 0, 0.62, 0.25, g, { rx: Math.PI / 2 }); C(0.1, 0.1, 0.04, '#555', 0, 0.25, 0.25, g, { rx: Math.PI / 2 }); },
    blocks(g) { const { B, C, K } = k; B(0.5, 0.5, 0.5, '#d9644a', -0.5, 0, 0, g); B(0.5, 0.5, 0.5, '#4c8fb5', 0.1, 0, 0.1, g, { ry: 0.4 }); K(0.3, 0.5, '#e3b23c', 0.1, 0.5, 0.1, g, { seg: 4 }); C(0.25, 0.25, 0.5, '#6aa36f', 0.6, 0, -0.3, g); },
    easel(g) { const { B } = k; B(0.08, 1.8, 0.08, '#7a5a3c', -0.4, 0, 0, g, { rz: 0.12 }); B(0.08, 1.8, 0.08, '#7a5a3c', 0.4, 0, 0, g, { rz: -0.12 }); B(0.08, 1.7, 0.08, '#7a5a3c', 0, 0, -0.35, g, { rx: -0.2 }); const cv = B(1.0, 0.8, 0.05, '#ffffff', 0, 0.85, 0.06, g); B(0.25, 0.25, 0.06, '#e0849a', -0.2, 1.1, 0.08, g); B(0.3, 0.2, 0.06, '#4c8fb5', 0.2, 1.0, 0.08, g); },
    drum(g) { const { C } = k; C(0.4, 0.4, 0.45, '#d9644a', 0, 0, 0, g, { seg: 20 }); C(0.41, 0.41, 0.03, '#f2efe6', 0, 0.45, 0, g, { seg: 20 }); },
    tablet(g) { const { B } = k; B(1.2, 0.06, 0.8, '#a77b52', 0, 0.7, 0, g); [[-0.5, -0.3], [0.5, -0.3], [-0.5, 0.3], [0.5, 0.3]].forEach(([x, z]) => B(0.06, 0.7, 0.06, '#8a6a4a', x, 0, z, g)); B(0.5, 0.03, 0.35, '#20313a', 0, 0.76, 0, g); B(0.44, 0.01, 0.29, '#7fb7d6', 0, 0.79, 0, g); },
    fruit(g) { const { B, C, S } = k; B(1.8, 0.06, 1.0, k.M('#c9a77a', { pat: 'wood' }), 0, 0.75, 0, g); [[-0.8, -0.4], [0.8, -0.4], [-0.8, 0.4], [0.8, 0.4]].forEach(([x, z]) => B(0.07, 0.75, 0.07, '#a77b52', x, 0, z, g));
      [[-0.5, 0.85, 0], [0.5, 0.85, 0], [-0.5, -0.85, Math.PI], [0.5, -0.85, Math.PI]].forEach(([x, z, r]) => { const ch = k.grp(x, 0, z, g, r); B(0.44, 0.06, 0.42, k.M('#8a5a32', { pat: 'wood' }), 0, 0.44, 0, ch); B(0.44, 0.5, 0.05, k.M('#8a5a32', { pat: 'wood' }), 0, 0.47, 0.2, ch); [[-0.18, -0.17], [0.18, -0.17], [-0.18, 0.17], [0.18, 0.17]].forEach(([a, b]) => B(0.04, 0.44, 0.04, '#6b4a30', a, 0, b, ch)); C(0.17, 0.17, 0.015, '#ffffff', 0, 0.78, -0.55, ch, { seg: 18 }); });
      g.userData.cols = []; g.userData.boxes = [[-0.95, -0.5, 0.95, 0.5]]; C(0.3, 0.2, 0.15, '#ffffff', 0, 0.81, 0, g); S(0.11, '#d9644a', -0.1, 1.0, 0, g); S(0.1, '#e3b23c', 0.1, 1.0, 0.05, g, { s: [1.6, 0.8, 0.8] }); S(0.1, '#6aa36f', 0.05, 1.0, -0.12, g); },
    poster(g) { const { B, sign } = k; B(1.3, 1.0, 0.04, '#fff', 0, 1.2, 0, g); sign('😀 😢 😠 😨', 1.2, 0.5, 0, 1.75, 0.03, g, { bg: '#f7eee7', fg: '#20313a' }); sign('How do I feel?', 1.2, 0.3, 0, 1.4, 0.03, g, { bg: '#f7eee7', fg: '#20313a' }); },
    cot(g) { const { B } = k; B(2.2, 0.45, 0.9, '#6b8fb5', 0, 0, 0, g); B(2.2, 0.7, 0.25, '#5b7ea3', 0, 0.45, -0.35, g); B(0.25, 0.3, 0.9, '#5b7ea3', -1.0, 0.45, 0, g); B(0.25, 0.3, 0.9, '#5b7ea3', 1.0, 0.45, 0, g); B(0.9, 0.08, 0.7, '#e3b23c', 0.3, 0.46, 0.05, g, { ry: 0.2 }); },
    clock(g) { const { C, B } = k; C(0.4, 0.4, 0.08, '#fff', 0, 1.6, 0, g, { rx: Math.PI / 2, seg: 24 }); B(0.03, 0.25, 0.02, '#20313a', 0, 1.6, 0.06, g); B(0.18, 0.03, 0.02, '#20313a', 0.08, 1.6, 0.06, g); C(0.42, 0.42, 0.06, '#20313a', 0, 1.6, -0.03, g, { rx: Math.PI / 2, seg: 24 }); },
    letters(g) { const { B } = k; B(1.3, 0.9, 0.04, '#fbfbf8', 0, 1.0, 0.04, g); B(1.38, 0.98, 0.03, '#b08a60', 0, 0.96, 0.02, g); B(1.2, 0.05, 0.08, '#b08a60', 0, 0.95, 0.08, g); [['#d9644a', -0.4, 1.6], ['#4c8fb5', -0.2, 1.55], ['#6aa36f', 0, 1.62], ['#e3b23c', 0.2, 1.5], ['#9a6fb0', 0.4, 1.58], ['#d9644a', -0.3, 1.25], ['#e3b23c', 0.1, 1.3]].forEach(([c, x, y]) => B(0.12, 0.14, 0.03, c, x, y - 0.1, 0.07, g)); },
    hygiene(g) { const { B, C, S } = k; B(1.8, 0.16, 1.0, '#dce9ed', 0, 0.25, 0, g); B(1.7, 0.7, 0.08, '#ffffff', 0, 0.65, -0.42, g); C(0.12, 0.12, 0.55, '#4c8fb5', 0, 1.15, 0, g); S(0.16, '#e0849a', -0.42, 1.0, 0.1, g); S(0.16, '#e3b23c', 0.42, 1.0, 0.1, g); },
    tracing(g) { const { B, sign } = k; B(1.2, 0.12, 0.9, '#a77b52', 0, 0.55, 0, g); B(1.0, 0.05, 0.72, '#fffdf7', 0, 0.64, 0, g); sign('A  ○  3', 0.85, 0.42, 0, 0.69, 0.03, g, { bg: '#fffdf7', fg: '#4c8fb5' }); },
    /* garden */
    flowers(g) { const { B } = k; B(3, 0.25, 1.4, '#7a5a3c', 0, 0, 0, g); ['#e0849a', '#e3b23c', '#9a6fb0', '#d9644a', '#fff'].forEach((c, i) => { for (let j = 0; j < 3; j++) flower(g, -1.2 + i * 0.6, -0.4 + j * 0.4, c); }); },
    hotel(g) { const { B, K } = k; B(1.0, 1.3, 0.5, '#a77b52', 0, 0, 0, g); K(0.8, 0.4, '#8a6a4a', 0, 1.3, 0, g, { seg: 4, ry: Math.PI / 4 }); for (let i = 0; i < 6; i++) B(0.25, 0.25, 0.05, i % 2 ? '#c9a46a' : '#6b4a2e', -0.3 + (i % 3) * 0.3, 0.3 + Math.floor(i / 3) * 0.5, 0.25, g); },
    veg(g) { const { B, S, K } = k; B(3.4, 0.3, 1.6, '#6b4a2e', 0, 0, 0, g); for (let i = 0; i < 5; i++) { S(0.22, '#4d7a42', -1.3 + i * 0.65, 0.45, -0.35, g, { seg: 7 }); K(0.07, 0.3, '#e08a3c', -1.3 + i * 0.65, 0.3, 0.35, g, { rx: Math.PI }); S(0.12, '#6aa36f', -1.3 + i * 0.65, 0.42, 0.35, g, { seg: 6 }); } },
    gauge(g) { const { C, B } = k; B(0.06, 1.0, 0.06, '#7a5a3c', 0, 0, 0, g); C(0.12, 0.1, 0.4, '#bfe0ee', 0, 1.0, 0, g, { mat: { transparent: true, opacity: 0.75 } }); C(0.09, 0.09, 0.15, '#4c8fb5', 0, 1.02, 0, g); },
    compost(g) { const { B } = k; B(1.4, 1.0, 1.2, '#3f5a3a', 0, 0, 0, g); B(1.5, 0.12, 1.3, '#2f4a2c', 0, 1.0, 0, g); },
    pond(g) { const { C, S } = k; C(2.4, 2.4, 0.05, '#6fa8c7', 0, 0.02, 0, g, { seg: 28, mat: { transparent: true, opacity: 0.9 } }); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; S(0.3, '#9aa0a6', Math.cos(a) * 2.5, 0.08, Math.sin(a) * 2.5, g, { seg: 6, s: [1, 0.5, 1] }); } C(0.35, 0.35, 0.02, '#4d7a42', 0.8, 0.07, 0.4, g); C(0.3, 0.3, 0.02, '#4d7a42', -0.9, 0.07, -0.6, g); g.userData.duck = S(0.18, '#f2efe6', 0, 0.2, 0, g); S(0.1, '#f2efe6', 0.15, 0.36, 0, g.userData.duck.parent); },
    oak(g) { tree(g, 0, 0, 1.9, '#4f8a43'); },
    /* neighbourhood */
    bike(g) { const { TOR, B } = k; TOR(0.36, 0.03, k.M('#8d949b', { pat: 'metal', metal: 0.6 }), 0.1, 0, -0.12, g, { arc: Math.PI }); B(0.9, 0.04, 0.4, k.M('#b9b4aa', { pat: 'noise' }), 0.1, 0, -0.05, g, { cast: false }); [-0.45, 0.45].forEach(x => TOR(0.32, 0.04, '#20313a', x, 0.34, 0, g, { ry: Math.PI / 2 })); B(0.9, 0.05, 0.05, '#d9644a', 0, 0.55, 0, g, { rz: 0.2 }); B(0.05, 0.5, 0.05, '#d9644a', -0.1, 0.34, 0, g); B(0.2, 0.06, 0.12, '#2b2b2b', -0.1, 0.85, 0, g); B(0.05, 0.5, 0.05, '#d9644a', 0.42, 0.4, 0, g, { rz: -0.2 }); B(0.4, 0.04, 0.04, '#2b2b2b', 0.46, 0.92, 0, g, { ry: Math.PI / 2 }); g.rotation.y += Math.PI / 2; },
    bins(g) { const { B } = k; [['#4c8fb5', -0.9], ['#6aa36f', 0], ['#e3b23c', 0.9]].forEach(([c, x]) => { B(0.75, 1.1, 0.75, c, x, 0, 0, g); B(0.8, 0.08, 0.8, k.shade(c, 0.8), x, 1.1, 0, g); }); },
    firestation(g) { building(g, { x: 0, z: -6, w: 10, h: 5, d: 8, col: '#b5523b', pat: 'brick', roof: 'flat', sign: 'FIRE STATION', signBg: '#20313a' }); const { B } = k; [-2.4, 2.4].forEach(x => B(3.4, 3.2, 0.08, k.M('#d9433b', { pat: 'none', rough: 0.4 }), x, 0, -1.78, g)); [-2.4, 2.4].forEach(x => { for (let i = 0; i < 6; i++) B(3.3, 0.04, 0.1, '#a82e22', x, 0.4 + i * 0.5, -1.72, g); }); },
    wardrobe(g) { const { B, S } = k; const wd = k.M('#c49a6c', { pat: 'wood' }); B(1.6, 2.1, 0.65, wd, 0, 0, 0, g); B(0.02, 1.9, 0.02, '#6b4f36', 0, 0.1, 0.33, g); [-0.12, 0.12].forEach(x => S(0.04, '#d4a93c', x, 1.05, 0.34, g)); B(1.64, 0.1, 0.68, '#a67c52', 0, 2.1, 0, g); },
    computer(g) { const { B, C } = k; B(1.4, 0.75, 0.7, k.M('#e9e2d6', { pat: 'wood' }), 0, 0, 0, g); B(0.7, 0.45, 0.05, '#20313a', 0, 0.95, -0.15, g); B(0.64, 0.39, 0.02, k.M('#7fd3c4', { pat: 'none', emissive: '#7fd3c4', emissiveIntensity: 0.8 }), 0, 0.98, -0.12, g); B(0.08, 0.2, 0.08, '#20313a', 0, 0.75, -0.18, g); B(0.5, 0.03, 0.18, '#3a4a55', 0, 0.76, 0.12, g); C(0.22, 0.22, 0.06, '#4c8fb5', 0, 0.45, 0.6, g); },
    library(g) { building(g, { x: 0, z: -6, w: 10, h: 5, d: 8, col: '#d8c3a5', roof: 'flat', sign: 'LIBRARY', signBg: '#5b3d6b' }); },
    busstop(g) { const { B, sign } = k; B(0.1, 2.4, 0.1, '#9aa7ae', -1.2, 0, -0.5, g); B(0.1, 2.4, 0.1, '#9aa7ae', 1.2, 0, -0.5, g); B(2.6, 0.1, 1.2, '#9aa7ae', 0, 2.4, 0, g); B(2.4, 1.8, 0.05, '#cfe6f0', 0, 0.5, -0.55, g, { mat: { transparent: true, opacity: 0.5 } }); B(2, 0.1, 0.4, '#7a5a3c', 0, 0.5, -0.3, g); sign('🚌 MAP', 0.9, 0.6, 0.8, 1.5, -0.5, g, { bg: '#fff', fg: '#20313a' }); },
    postbox(g) { const { C, S, B } = k; C(0.3, 0.3, 1.2, REG.postbox, 0, 0, 0, g); S(0.3, REG.postbox, 0, 1.2, 0, g, { s: [1, 0.5, 1] }); B(0.35, 0.05, 0.02, '#20313a', 0, 0.95, 0.3, g); },
    robot(g) { const { B, S, C } = k; const r = k.grp(0, 0, 0, g); g.userData.bob = r; B(0.7, 0.6, 0.6, '#e3b23c', 0, 0.3, 0, r); B(0.5, 0.4, 0.45, '#f2efe6', 0, 0.9, 0, r); S(0.06, '#20313a', -0.12, 1.12, 0.23, r); S(0.06, '#20313a', 0.12, 1.12, 0.23, r); C(0.02, 0.02, 0.3, '#20313a', 0, 1.3, 0, r); S(0.06, '#d9644a', 0, 1.62, 0, r); [-0.3, 0.3].forEach(x => C(0.15, 0.15, 0.1, '#2b2b2b', x, 0.15, 0, r, { rz: Math.PI / 2 })); },
    /* village */
    market(g) { const { B } = k; B(3, 0.9, 1.2, '#a77b52', 0, 0, 0, g); [[-1.4, 0.55], [1.4, 0.55], [-1.4, -0.55], [1.4, -0.55]].forEach(([x, z]) => B(0.08, 2.4, 0.08, '#7a5a3c', x, 0, z, g)); for (let i = 0; i < 6; i++) B(0.5, 0.12, 1.4, i % 2 ? '#d9644a' : '#fff', -1.25 + i * 0.5, 2.4, 0, g); [['#d9644a', -1], ['#e3b23c', -0.3], ['#6aa36f', 0.4], ['#9a6fb0', 1.05]].forEach(([c, x]) => { for (let j = 0; j < 4; j++) k.S(0.12, c, x + (j % 2) * 0.22, 1.0, -0.2 + (j > 1 ? 0.3 : 0), g, { seg: 6 }); }); },
    barn(g) { /* a real red barn: gambrel roof, white trim, big cross-braced doors, hayloft, and a silo */
      const { B, C, S, K } = k; const red = k.M('#a8352a', { pat: 'planks', rough: 0.8 }), white = k.M('#f4f0e6', { pat: 'noise' }), roofM = k.M('#4a4f54', { pat: 'tiles', rough: 0.7 }), bz = -5, W2 = 8, D2 = 7, H2 = 4;
      B(W2, H2, D2, red, 0, 0, bz, g); B(W2 + 0.1, 0.25, D2 + 0.1, white, 0, 0, bz, g);
      [-1, 1].forEach(sd => { B(0.2, H2, 0.2, white, sd * W2 / 2, 0, bz + D2 / 2, g); B(0.2, H2, 0.2, white, sd * W2 / 2, 0, bz - D2 / 2, g); });
      // gambrel roof: steep lower slopes, shallow upper slopes
      [-1, 1].forEach(sd => { const lo = B(2.3, 0.18, D2 + 0.6, roofM, sd * (W2 / 2 - 0.55), H2 + 0.85, bz, g, { rz: sd * -1.05 }); const up = B(2.7, 0.18, D2 + 0.6, roofM, sd * 1.25, H2 + 2.05, bz, g, { rz: sd * -0.42 }); });
      // gable ends: fill the shape with stacked boards, white edging
      for (let i = 0; i < 6; i++) { const y = H2 + i * 0.4, w = i < 3 ? W2 - i * 0.55 : W2 - 1.65 - (i - 2) * 1.2; [bz + D2 / 2, bz - D2 / 2].forEach(z => B(Math.max(0.6, w), 0.4, 0.12, red, 0, y, z, g)); }
      // big doors with white X bracing
      const fz = bz + D2 / 2 + 0.07; [-1, 1].forEach(sd => { const dg = k.grp(sd * 1.05, 0, fz, g); B(2.0, 3.0, 0.1, k.M('#8f2a22', { pat: 'planks' }), 0, 0, 0, dg); B(2.0, 0.14, 0.14, white, 0, 2.95, 0.04, dg); B(2.0, 0.14, 0.14, white, 0, 0, 0.04, dg); [-1, 1].forEach(s2 => B(0.14, 3.0, 0.14, white, s2 * 0.95, 0, 0.04, dg)); B(0.13, 3.5, 0.13, white, 0, -0.25, 0.06, dg, { rz: 0.6 }); B(0.13, 3.5, 0.13, white, 0, -0.25, 0.06, dg, { rz: -0.6 }); });
      // hayloft door with hay showing, and a pulley beam
      B(1.4, 1.2, 0.1, k.M('#8f2a22', { pat: 'planks' }), 0, H2 + 0.25, fz, g); B(1.1, 0.5, 0.12, k.M('#e3c46a', { pat: 'fabric' }), 0, H2 + 0.3, fz + 0.02, g); B(0.18, 0.18, 1.0, k.M('#6b4f36', { pat: 'wood' }), 0, H2 + 1.7, fz + 0.4, g);
      // weathervane
      C(0.03, 0.03, 0.9, '#20313a', 0, H2 + 2.6, bz, g); B(0.6, 0.04, 0.04, '#20313a', 0, H2 + 3.3, bz, g); K(0.08, 0.2, '#20313a', 0.32, H2 + 3.22, bz, g, { rz: -Math.PI / 2 });
      // silo beside the barn
      const silo = k.grp(W2 / 2 + 1.8, 0, bz - 1.4, g); C(1.4, 1.4, 8.5, k.M('#9aa7ae', { pat: 'metal', metal: 0.45, rough: 0.4 }), 0, 0, 0, silo, { seg: 20 }); for (let i = 1; i < 8; i++) C(1.43, 1.43, 0.08, '#7a8a95', 0, i * 1.05, 0, silo, { seg: 20 }); S(1.42, k.M('#7a8a95', { pat: 'metal', metal: 0.5 }), 0, 8.5, 0, silo, { s: [1, 0.5, 1], seg: 18 }); B(0.3, 8, 0.1, '#5a6a72', 0, 0, 1.42, silo);
      g.userData.boxes = null; },
    hall(g) { building(g, { x: 0, z: -5, w: 10, h: 4.5, d: 7, col: '#efe3cf', roof: 'gable', roofCol: '#6b4a3a', sign: 'COMMUNITY HALL', signBg: '#4c7a4c' }); },
    stone(g) { const { B, sign } = k; B(0.6, 1.1, 0.35, '#9aa0a6', 0, 0, 0, g); sign('TOWN 3 →', 0.5, 0.3, 0, 0.75, 0.18, g, { bg: '#9aa0a6', fg: '#20313a' }); },
    bakery(g) { building(g, { x: 0, z: -3.5, w: 6, h: 3.4, d: 5, col: '#f2dcc0', roof: 'gable', roofCol: '#8a4a32', sign: 'BAKERY', signBg: '#b5762e' }); },
    river(g) { const { B } = k; B(1.6, 0.6, 0.4, '#7a5a3c', 0, 0, 0, g); B(0.1, 1, 0.1, '#7a5a3c', 0.7, 0, 0, g); },
    /* town */
    shop(g) { building(g, { x: 0, z: -4, w: 8, h: 4, d: 7, col: '#cfe0d3', roof: 'flat', sign: 'GROCERY STORE', signBg: '#2f6f4f' }); const { B } = k; for (let i = 0; i < 5; i++) B(0.6, 0.12, 0.8, i % 2 ? '#2f6f4f' : '#fff', -1.2 + i * 0.6, 2.5, -0.1, g, { rx: 0.4 }); },
    townhall(g) { const { B, C, K, S } = k; const stone = k.M('#e9e4da', { pat: 'stone' }), stone2 = k.M('#d8d1c4', { pat: 'stone' }), m = k.grp(0, 0, -6.5, g), win = k.M('#9fc4d8', { pat: 'none', rough: 0.1, metal: 0.2 });
      B(16, 0.5, 11, stone2, 0, 0, 0, m); B(15, 6.4, 9, stone, 0, 0.5, -0.6, m); B(15.4, 0.4, 9.4, stone2, 0, 6.9, -0.6, m);
      for (let i = 0; i < 6; i++) { C(0.36, 0.42, 5.8, '#fbf8f2', -5 + i * 2, 0.5, 4.3, m, { seg: 14 }); B(0.9, 0.25, 0.9, stone2, -5 + i * 2, 0.5, 4.3, m); B(0.9, 0.25, 0.9, stone2, -5 + i * 2, 6.05, 4.3, m); }
      B(12.4, 0.5, 1.6, stone2, 0, 6.3, 4.1, m); K(7.4, 2.0, '#e2dbcd', 0, 6.8, 4.0, m, { seg: 3, ry: Math.PI / 2, s: [6.6, 2.0, 1.0] });
      for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { if (r === 0 && (i === 2 || i === 3)) continue; B(1.0, 1.5, 0.08, win, -6.2 + i * 2.5 - (i > 2 ? 0 : 0), 1.4 + r * 2.6, 3.92, m); B(1.2, 0.15, 0.2, '#fbf8f2', -6.2 + i * 2.5, 2.95 + r * 2.6, 3.95, m); }
      B(2.0, 3.0, 0.1, k.M('#6b4f36', { pat: 'wood' }), 0, 0.5, 3.92, m); B(2.4, 0.25, 0.25, '#c9a24a', 0, 3.5, 3.95, m);
      for (let i = 0; i < 4; i++) B(6 - i * 0.6, 0.18, 1.2 - i * 0.0, stone2, 0, i * 0.18 - 0.2, 6.2 - i * 0.5, m);
      // clock tower
      const tw = k.grp(0, 7.3, -1.2, m); B(3.2, 3.6, 3.2, stone, 0, 0, 0, tw); B(3.5, 0.3, 3.5, stone2, 0, 3.6, 0, tw); K(2.4, 2.4, '#3f6f8a', 0, 3.9, 0, tw, { seg: 4, ry: Math.PI / 4 }); C(0.04, 0.04, 1.6, '#20313a', 0, 6.2, 0, tw);
      const flag = B(1.0, 0.6, 0.03, '#2f6f9f', 0.52, 7.0, 0, tw); S(0.1, '#e3b23c', 0.5, 7.3, 0.03, tw);
      [[0, 1.65, 0], [1.65, 0, Math.PI / 2], [-1.65, 0, -Math.PI / 2]].forEach(([x, z, ry]) => { const f = k.grp(x, 2.0, z, tw, ry); C(0.95, 0.95, 0.12, '#fbf8f2', 0, 0, 0, f, { rx: Math.PI / 2, seg: 24 }); C(1.05, 1.05, 0.08, '#c9a24a', 0, 0, -0.03, f, { rx: Math.PI / 2, seg: 24 }); B(0.08, 0.6, 0.05, '#20313a', 0, 0.25, 0.08, f); B(0.45, 0.07, 0.05, '#20313a', 0.2, 0.0, 0.09, f); });
      k.sign('TOWN HALL', 6.2, 0.8, 0, 7.05, 4.95, m, { bg: '#fbf8f2', fg: '#20313a' });
      [-3.6, 3.6].forEach(x => { C(0.35, 0.45, 0.8, stone2, x, 0, 1.4, g); S(0.4, '#4f8a43', x, 1.0, 1.4, g); });
      g.userData.boxes = [[-8, -12.6, 8, -1.2], [-3.1, -1.9, 3.1, -0.2]]; g.userData.cols = []; },
    museum(g) { const { B, C, K } = k; const m = k.grp(0, 0, -6, g); B(14, 0.6, 10, '#e7e1d6', 0, 0, 0, m); B(13, 5.4, 8, '#efe9de', 0, 0.6, -0.5, m); for (let i = 0; i < 6; i++) C(0.35, 0.4, 5, '#fbf8f2', -5 + i * 2, 0.6, 4, m, { seg: 12 }); B(14, 0.6, 10, '#e7e1d6', 0, 6, 0, m); K(7.5, 1.8, '#ded6c7', 0, 6.6, 0, m, { seg: 3, ry: Math.PI / 2, s: [7.5, 1.8, 5] }); k.sign('MUSEUM', 6, 0.9, 0, 5.2, 3.56, m, { bg: '#efe9de', fg: '#20313a' }); B(3, 0.3, 1.4, '#e7e1d6', 0, 0, 5.6, m); },
    hospital(g) { building(g, { x: 0, z: -6, w: 10, h: 8, d: 9, col: '#f4f6f6', roof: 'flat', sign: 'HOSPITAL', signBg: '#c0392b' }); const { B } = k; B(1.2, 0.35, 0.1, '#c0392b', 0, 6.3, -1.38, g); B(0.35, 1.2, 0.1, '#c0392b', 0, 5.88, -1.38, g); },
    billboard(g) { const { B, sign } = k; B(0.25, 3, 0.25, '#7a8a95', -2, 0, 0, g); B(0.25, 3, 0.25, '#7a8a95', 2, 0, 0, g); B(5.2, 2.4, 0.2, '#20313a', 0, 3, 0, g); sign('NEW! SUPER CRUNCH ★★★★★', 5, 1.4, 0, 4.2, 0.11, g, { bg: '#e3b23c', fg: '#20313a' }); sign('“Everyone loves it!”', 5, 0.8, 0, 3.4, 0.11, g, { bg: '#d9644a', fg: '#fff' }); },
    lab(g) { const { B, S } = k; const m = k.grp(0, 0, 6, g); B(10, 3.5, 8, '#dfe8ef', 0, 0, 0, m); S(4, '#bfe0ee', 0, 3.5, 0, m, { seg: 20, s: [1, 0.6, 1], mat: { transparent: true, opacity: 0.85 } }); B(1.6, 2.2, 0.15, '#2f6f9f', 0, 0, -4.02, m); k.sign('SCIENCE CENTRE', 6, 0.8, 0, 2.6, -4.1, m, { bg: '#2f6f9f', ry: Math.PI }); },
    bus(g) { const { B, C } = k; B(3.0, 0.1, 1.3, '#9aa7ae', 0, 2.3, 0, g); [-1.4, 1.4].forEach(x => B(0.08, 2.3, 0.08, '#5a6a7a', x, 0, -0.55, g)); B(2.9, 1.6, 0.05, k.M('#bfe0f0', { pat: 'none', transparent: true, opacity: 0.5 }), 0, 0.6, -0.6, g); B(2.4, 0.08, 0.4, '#6b4a30', 0, 0.5, -0.35, g); C(0.05, 0.05, 2.9, '#20313a', 1.8, 0, 0.3, g); k.sign('🚌 BUS STOP', 0.9, 0.45, 1.8, 2.9, 0.33, g, { bg: '#d9644a' }); g.userData.cols = []; g.userData.boxes = [[-1.5, -0.7, 1.5, -0.45]]; },
    /* the world gate */
    ocean(g) { const { B } = k; B(2.6, 1.8, 1.6, '#bfe0ee', 0, 0, 0, g, { mat: { transparent: true, opacity: 0.55 } }); B(2.5, 1.2, 1.5, '#3f8fbf', 0, 0, 0, g, { mat: { transparent: true, opacity: 0.6 } }); k.S(0.18, '#e3b23c', -0.4, 0.8, 0.2, g, { s: [1.6, 0.8, 0.6] }); k.S(0.14, '#d9644a', 0.5, 0.5, -0.1, g, { s: [1.6, 0.8, 0.6] }); },
    rainforest(g) { tree(g, -0.6, 0, 0.9, '#2f7a3a'); tree(g, 0.7, 0.3, 0.75, '#3f8a44'); tree(g, 0, -0.8, 1.1, '#2b6a35'); k.S(0.15, '#d9644a', 0.3, 1.9, 0.6, g); },
    desert(g) { const { S, C } = k; S(1.6, '#e3c27a', 0, 0, 0, g, { s: [1.3, 0.35, 1], seg: 12 }); S(1.1, '#d9b366', 1.2, 0, -0.6, g, { s: [1.2, 0.3, 1], seg: 12 }); C(0.15, 0.15, 1.2, '#4f8a43', -0.6, 0.3, 0.5, g); C(0.08, 0.08, 0.5, '#4f8a43', -0.42, 0.8, 0.5, g, { rz: -0.9 }); },
    mountains(g) { const { K } = k; [[0, 0, 1.6, 3], [1.3, 0.4, 1.1, 2.2], [-1.2, 0.3, 1.2, 2.4]].forEach(([x, z, r, h]) => { K(r, h, '#7a8a95', x, 0, z, g, { seg: 7 }); K(r * 0.38, h * 0.38, '#f6f8f9', x, h * 0.62, z, g, { seg: 7 }); }); },
    hello(g) { const { B, sign } = k; B(3.4, 2.4, 0.2, '#f5f0e3', 0, 0, 0, g); [['Hello', '#d9644a'], ['Bonjour', '#4c8fb5'], ['Hola', '#e3b23c'], ['Jambo', '#6aa36f'], ['Nǐ hǎo', '#9a6fb0'], ['Namaste', '#e0849a']].forEach(([w, c], i) => sign(w, 1.0, 0.45, -1.1 + (i % 3) * 1.1, 1.65 - Math.floor(i / 3) * 0.7, 0.11, g, { bg: c, fg: '#fff' })); },
    egypt(g) { const { K, B } = k; B(2.4, 0.2, 2.4, '#e3c27a', 0, 0, 0, g); K(1.0, 1.2, '#d9b366', 0, 0.2, 0, g, { seg: 4, ry: Math.PI / 4 }); K(0.6, 0.7, '#cfa955', 0.85, 0.2, 0.7, g, { seg: 4, ry: Math.PI / 4 }); },
    /* studio */
    enterprise(g) { const { B } = k; B(2, 1, 0.9, '#e3b23c', 0, 0, 0, g); B(2.1, 0.1, 1, '#fff', 0, 1, 0, g); [-0.6, 0, 0.6].forEach((x, i) => k.C(0.12, 0.1, 0.3, ['#e3b23c', '#d9644a', '#6aa36f'][i], x, 1.1, 0, g)); k.sign('JUICE CO.', 1.8, 0.4, 0, 0.55, 0.46, g, { bg: '#d9644a' }); },
    code(g) { desk(g); [-0.45, 0.45].forEach(x => { k.B(0.8, 0.5, 0.05, '#20313a', x, 1.05, -0.25, g); k.B(0.72, 0.42, 0.01, '#1f6f5f', x, 1.09, -0.22, g); }); },
    art(g) { PROPS.easel(g); k.B(0.9, 0.7, 0.6, '#9a6fb0', 1.1, 0, 0, g); },
    music(g) { const { B } = k; B(1.8, 0.1, 0.6, '#20313a', 0, 0.8, 0, g); for (let i = 0; i < 12; i++) B(0.13, 0.03, 0.4, '#fff', -0.78 + i * 0.142, 0.9, 0.05, g); B(0.05, 0.8, 0.05, '#555', -0.8, 0, 0, g); B(0.05, 0.8, 0.05, '#555', 0.8, 0, 0, g); B(0.5, 1.2, 0.5, '#2b2b2b', 1.4, 0, -0.2, g); },
    projects(g) { const { B } = k; B(3, 1.8, 0.1, '#f5f0e3', 0, 0.6, 0, g); ['#e3b23c', '#e0849a', '#7fb7d6', '#6aa36f', '#e3b23c', '#9a6fb0'].forEach((c, i) => B(0.5, 0.5, 0.02, c, -1 + (i % 3) * 1, 1.75 - Math.floor(i / 3) * 0.7, 0.06, g)); },
    research(g) { desk(g); k.B(0.4, 0.3, 0.3, '#d9644a', -0.5, 0.78, 0, g); k.B(0.4, 0.2, 0.3, '#4c8fb5', -0.5, 1.08, 0, g); k.C(0.02, 0.02, 0.5, '#20313a', 0.6, 0.78, -0.1, g); k.K(0.15, 0.2, '#e3b23c', 0.6, 1.25, -0.1, g); },
    /* destinations */
    heart(g) { const { S, K } = k; const h = k.grp(0, 1.4, 0, g); g.userData.beat = h; S(0.55, '#c0392b', -0.32, 0.2, 0, h); S(0.55, '#c0392b', 0.32, 0.2, 0, h); K(0.82, 1.1, '#c0392b', 0, -1.0, 0, h, { rx: Math.PI, seg: 16 }); },
    lungs(g) { const { S, C } = k; S(0.6, '#e88d84', -0.55, 1.4, 0, g, { s: [0.8, 1.3, 0.7] }); S(0.6, '#e88d84', 0.55, 1.4, 0, g, { s: [0.8, 1.3, 0.7] }); C(0.08, 0.08, 0.9, '#f2c6bf', 0, 1.6, 0, g); },
    brain(g) { const { S } = k; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; S(0.32, '#e8a3b0', Math.cos(a) * 0.45, 1.5 + Math.sin(i * 1.7) * 0.15, Math.sin(a) * 0.35, g, { seg: 8 }); } S(0.55, '#e8a3b0', 0, 1.5, 0, g, { s: [1.2, 0.85, 1] }); },
    stomach(g) { k.S(0.65, '#e3a07a', 0, 1.2, 0, g, { s: [1.3, 0.9, 0.8] }); k.C(0.12, 0.12, 0.7, '#e3a07a', -0.6, 1.4, 0, g, { rz: 0.6 }); },
    bones(g) { const { C, S, B } = k; S(0.3, '#f2efe6', 0, 2.1, 0, g); B(0.1, 0.9, 0.1, '#f2efe6', 0, 1.0, 0, g); for (let i = 0; i < 4; i++) B(0.7 - i * 0.08, 0.06, 0.06, '#f2efe6', 0, 1.25 + i * 0.16, 0, g); [-1, 1].forEach(sd => { B(0.07, 0.9, 0.07, '#f2efe6', sd * 0.15, 0.08, 0, g); B(0.07, 0.7, 0.07, '#f2efe6', sd * 0.45, 1.05, 0, g, { rz: sd * 0.2 }); }); },
    coral(g) { const { K, S, C } = k; [['#e0849a', -0.6, 0.8], ['#e3b23c', 0.2, 1.1], ['#9a6fb0', 0.8, 0.7], ['#d9644a', -0.1, 0.6]].forEach(([c, x, h], i) => { C(0.12, 0.18, h, c, x, 0, i % 2 ? 0.3 : -0.2, g, { seg: 6 }); S(0.25, c, x, h, i % 2 ? 0.3 : -0.2, g, { seg: 7 }); }); },
    whale(g) { const { S, K } = k; const w = k.grp(0, 3, 0, g); g.userData.swim = w; S(1.4, '#4a6f9a', 0, 0, 0, w, { s: [2.2, 0.9, 1] }); S(1.0, '#c9d6e3', 0.3, -0.35, 0, w, { s: [2.4, 0.5, 0.9] }); K(0.8, 1.4, '#4a6f9a', -3.4, 0, 0, w, { rz: Math.PI / 2, s: [0.8, 1.4, 0.2] }); S(0.12, '#20313a', 2.2, 0.2, 0.75, w); },
    kelp(g) { for (let i = 0; i < 6; i++) { const s = k.grp((i % 3) * 0.5 - 0.5, 0, Math.floor(i / 3) * 0.5 - 0.25, g); for (let j = 0; j < 6; j++) k.S(0.14, '#4f8a43', Math.sin(j) * 0.1, j * 0.45 + 0.2, 0, s, { s: [1, 2.2, 0.4], seg: 6 }); (g.userData.sway = g.userData.sway || []).push(s); } },
    bag(g) { k.S(0.45, '#f6f8f9', 0, 0.9, 0, g, { s: [1, 1.2, 0.5], mat: { transparent: true, opacity: 0.7 } }); },
    anemone(g) { const { C, S } = k; S(0.6, '#8a6a5a', 0, 0, 0, g, { s: [1.2, 0.4, 1.2] }); for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 0.1 + (i % 7) * 0.07; C(0.03, 0.05, 0.7 + (i % 3) * 0.2, '#e8a0c8', Math.cos(a) * r, 0.15, Math.sin(a) * r, g, { seg: 5 }); } const f1 = fishMesh('clown', 1.2), f2 = fishMesh('clown', 0.9); f1.position.set(0.5, 1.3, 0.2); f2.position.set(-0.4, 1.1, -0.3); g.add(f1, f2); g.userData.anim = (dt, t) => { f1.position.y = 1.3 + Math.sin(t * 1.4) * 0.15; f2.position.y = 1.1 + Math.sin(t * 1.7 + 1) * 0.15; f1.userData.tail.rotation.y = Math.sin(t * 9) * 0.5; f2.userData.tail.rotation.y = Math.sin(t * 11) * 0.5; f1.rotation.y = Math.sin(t * 0.5) * 0.6; f2.rotation.y = 2 + Math.sin(t * 0.6) * 0.6; }; g.userData.cols = [[0, 0, 0.9]]; },
    zones(g) { const { B, C } = k; C(0.08, 0.08, 3.4, '#6b4a30', 0, 0, 0, g); [['☀️ SUNLIGHT ZONE  0–200 m', '#7fd0f0', 3.0], ['🌗 TWILIGHT ZONE  200–1,000 m', '#2e6f9e', 2.4], ['🌑 MIDNIGHT ZONE  1,000–4,000 m', '#102a4a', 1.8], ['🕳 THE ABYSS  4,000 m +', '#05101e', 1.2]].forEach(([t, bg, y]) => k.sign(t, 2.6, 0.5, 0, y, 0.1, g, { bg, fg: '#fff', w: 1024, h: 196 })); g.userData.cols = [[0, 0, 0.5]]; },
    angler(g) { const { S, C } = k; const body = S(0.45, k.M('#2a2a33', { pat: 'noise' }), 0, 0.9, 0, g, { s: [1.3, 1, 0.9] }); const jaw = S(0.3, '#1a1a22', 0.35, 0.75, 0, g, { s: [1, 0.5, 0.9] }); for (let i = 0; i < 6; i++) k.K(0.03, 0.12, '#f2efe6', 0.45 + (i % 3) * 0.08, 0.85 - (i > 2 ? 0.15 : 0), (i % 2 ? 0.12 : -0.12), g, { rx: i > 2 ? 0 : Math.PI }); C(0.015, 0.015, 0.7, '#3a3a44', 0.2, 1.25, 0, g, { rz: -0.6 }); const lure = S(0.07, k.M('#bff8ff', { pat: 'none', emissive: '#9ff0ff', emissiveIntensity: 3 }), 0.55, 1.75, 0, g); const pl = new T.PointLight(0x9ff0ff, 2.5, 4, 2); pl.position.set(0.55, 1.75, 0); g.add(pl); g.userData.anim = (dt, t) => { const f = 0.6 + Math.sin(t * 3) * 0.4; pl.intensity = 1.5 + f * 2; lure.scale.setScalar(0.8 + f * 0.4); g.position.y = Math.sin(t * 0.8) * 0.15; }; g.userData.cols = [[0, 0, 0.7]]; },
    vent(g) { k.K(0.9, 1.6, '#3a3a3a', 0, 0, 0, g, { seg: 8 }); g.userData.puffs = [0, 1, 2].map(i => k.S(0.25, '#9aa0a6', 0, 1.8 + i * 0.6, 0, g, { mat: { transparent: true, opacity: 0.5 } })); },
    pyramid(g) { k.K(6, 7, '#d9b366', 0, 0, -6, g, { seg: 4, ry: Math.PI / 4 }); k.K(3.5, 4, '#cfa955', 7, 0, -9, g, { seg: 4, ry: Math.PI / 4 }); },
    nile(g) { tree(g, -1.5, -1, 0.8, '#5f9a4e'); k.C(0.12, 0.18, 3, '#8a6a4a', 1.5, 0, -0.5, g, { seg: 6 }); for (let i = 0; i < 5; i++) k.B(1.4, 0.06, 0.35, '#4f8a43', 1.5, 3, -0.5, g, { ry: i * 0.63, rz: -0.35 }); },
    scribe(g) { person(g, { skin: 5, hair: 'short', hairColour: 0, eyes: 0, top: 7, acc: 'none', mobility: 'none' }, 0, 0, 0, true).scale.multiplyScalar(0.9); k.B(0.6, 0.02, 0.4, '#f2e3c7', 0, 0.9, 0.5, g); },
    boat(g) { const { S, C, B } = k; S(1.5, '#c9a46a', 0, 0.3, 0, g, { s: [1.6, 0.35, 0.6], seg: 12 }); C(0.05, 0.05, 2.2, '#7a5a3c', 0, 0.3, 0, g); B(1.2, 1.4, 0.03, '#f2efe6', 0.2, 1.0, 0, g); },
    artefact(g) { const { S, C } = k; S(0.45, '#b5653c', 0, 0.45, 0, g, { s: [1, 1.1, 1] }); C(0.2, 0.25, 0.3, '#b5653c', 0, 0.85, 0, g); },
    moon(g) { k.S(1.2, '#c9cdd1', 0, 0, 0, g, { s: [1.6, 0.3, 1.6], seg: 14 }); k.S(0.4, '#9aa0a6', 0.5, 0.25, 0.3, g, { s: [1, 0.3, 1] }); },
    rocket(g) { const { C, K, B } = k; C(0.6, 0.6, 4, '#f2efe6', 0, 0.6, 0, g); K(0.6, 1.4, '#d9644a', 0, 4.6, 0, g); [0, 1, 2, 3].forEach(i => B(0.1, 1.2, 0.9, '#d9644a', Math.cos(i * Math.PI / 2) * 0.6, 0.4, Math.sin(i * Math.PI / 2) * 0.6, g, { ry: -i * Math.PI / 2 })); C(0.3, 0.3, 0.06, '#7fb7d6', 0, 3.2, 0.58, g, { rx: Math.PI / 2 }); },
    planets(g) { const p = k.grp(0, 3, 0, g); g.userData.spin = p; k.S(1.0, '#e3a05a', 0, 0, 0, p, { seg: 20 }); k.TOR(1.6, 0.12, '#d9c08a', 0, 0, 0, p, { rx: 1.2 }); k.S(0.5, '#4c8fb5', 3, 0.6, 0, p); k.S(0.35, '#c0392b', -2.6, -0.3, 0.8, p); },
    astronaut(g) { const a = person(g, { skin: 3, hair: 'short', hairColour: 0, eyes: 0, top: 7, acc: 'none', mobility: 'none' }, 0, 0, 0, true); k.S(0.42, '#bfe0ee', 0, a.userData.headY - 0.05, 0.02, g, { mat: { transparent: true, opacity: 0.45 } }); k.B(0.5, 0.6, 0.3, '#e7e1d6', 0, a.userData.headY - 0.9, -0.3, g); },
    stars(g) { k.sign('★ ✦ ★', 2, 0.6, 0, 1.4, 0, g, { bg: '#0b1530', fg: '#e3b23c' }); k.B(0.1, 1.1, 0.1, '#7a8a95', 0, 0, -0.05, g); },
    /* fallback */
    /* enchanted village pieces, following the village art direction in the zip */
    greattree(g) { const { B, C, S, K, CAP, TOR, sign } = k; const bark = k.M('#6e4a2e', { pat: 'wood', rough: 0.9 }), barkD = k.M('#57391f', { pat: 'wood', rough: 0.9 });
      C(1.15, 1.75, 6.2, bark, 0, 0, 0, g, { seg: 14 }); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + 0.3; CAP(0.32, 1.6, barkD, Math.sin(a) * 1.7, 0.25, Math.cos(a) * 1.7, g, { rx: Math.cos(a) * 1.25, rz: -Math.sin(a) * 1.25 }); }
      // arched front door, steps and glowing round windows
      B(0.95, 1.5, 0.12, '#5a3a22', 0, 0.12, 1.62, g); C(0.48, 0.48, 0.12, '#5a3a22', 0, 1.62, 1.62, g, { rx: Math.PI / 2, seg: 16 }); S(0.05, '#e3b23c', 0.3, 0.85, 1.72, g); B(1.3, 0.12, 0.5, k.M('#a8a095', { pat: 'cobble' }), 0, 0, 1.95, g);
      const glow = k.M('#ffd98a', { pat: 'none', emissive: '#ffb84a', emissiveIntensity: 1.1 });
      [[0.95, 3.0, 1.35], [-0.95, 3.6, 1.3], [0, 4.6, 1.42]].forEach(([x, y, z]) => { C(0.3, 0.3, 0.08, glow, x, y, z, g, { rx: Math.PI / 2, seg: 16 }); TOR(0.31, 0.05, barkD, x, y + 0.04, z + 0.03, g); });
      // a little balcony with a rail
      C(2.3, 2.3, 0.15, k.M('#8a6a4a', { pat: 'planks' }), 0, 3.9, 0, g, { seg: 22 }); TOR(2.25, 0.05, barkD, 0, 4.55, 0, g, { rx: Math.PI / 2 }); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; C(0.04, 0.04, 0.6, barkD, Math.sin(a) * 2.25, 4.0, Math.cos(a) * 2.25, g, { seg: 5 }); }
      // big branches and a cloud of leaves
      const leafM = ['#4f8a43', '#5f9a4e', '#6aa86a', '#3f7a3a'].map(c => k.M(c, { pat: 'leaves', rough: 0.85 }));
      [[2.6, 6.8, 0.6, -0.9, 0.2], [-2.5, 7.0, -0.5, 0.9, -0.2], [0.4, 7.4, -2.4, 0.2, -0.9], [-0.5, 7.2, 2.4, -0.2, 0.9]].forEach(([x, y, z, rz, rx]) => CAP(0.42, 2.8, bark, x * 0.5, y - 0.9, z * 0.5, g, { rz, rx }));
      [[0, 9.4, 0, 3.6], [2.8, 8.4, 0.8, 2.6], [-2.8, 8.6, -0.6, 2.7], [0.6, 8.6, -2.8, 2.5], [-0.6, 8.3, 2.8, 2.5], [1.8, 10.6, -1.2, 2.2], [-1.6, 10.4, 1.4, 2.2]].forEach(([x, y, z, r], i) => { const m = new T.Mesh(lumpy(r, 1, 11 + i), leafM[i % 4]); m.position.set(x, y, z); m.castShadow = true; g.add(m); });
      // hanging lanterns
      [[3.6, 7.2, 1.2], [-3.4, 7.4, -1.4], [1.2, 7.0, -3.6], [-1.4, 6.9, 3.5], [3.2, 7.0, -2.2], [-3.0, 7.2, 2.0]].forEach(([x, y, z]) => { C(0.012, 0.012, 1.0, '#2b2b2b', x, y - 1.0, z, g, { seg: 4 }); C(0.17, 0.2, 0.36, glow, x, y - 1.42, z, g, { seg: 8 }); K(0.24, 0.18, '#2b2b2b', x, y - 1.06, z, g, { seg: 8 }); B(0.2, 0.04, 0.2, '#2b2b2b', x, y - 1.46, z, g); });
      // Nova's cousin the owl on a branch
      if (window.WF3D && WF3D.charMesh) { const ow = WF3D.charMesh('nova'); ow.scale.setScalar(0.75); ow.position.set(1.7, 6.35, 1.0); ow.rotation.y = 0.5; g.add(ow); g.userData.owl = ow; }
      g.userData.cols = [[0, 0, 1.9]];
      g.userData.anim = (dt, t) => { if (g.userData.owl) g.userData.owl.rotation.y = 0.5 + Math.sin(t * 0.7) * 0.6; };
    },
    mushroom(g) { const { B, C, S, K } = k; const stem = k.M('#f3e9d6', { pat: 'plaster', rough: 0.9 }), capM = k.M('#d9433b', { pat: 'none', rough: 0.55 }), dot = k.M('#fbf8f2', { pat: 'none', rough: 0.6 }), glow = k.M('#ffd98a', { pat: 'none', emissive: '#ffb84a', emissiveIntensity: 1.0 });
      C(1.25, 1.45, 2.6, stem, 0, 0, 0, g, { seg: 22 });
      const cap = k.put(k.G('mcap', () => new T.SphereGeometry(1, 30, 14, 0, Math.PI * 2, 0, Math.PI * 0.55)), capM, 0, 2.35, 0, g); cap.scale.set(2.4, 1.7, 2.4);
      C(2.32, 2.32, 0.18, k.M('#efe0c4', { pat: 'none' }), 0, 2.2, 0, g, { seg: 30 });
      for (let i = 0; i < 11; i++) { const a = i * 2.39996, t = 0.25 + (i % 4) * 0.17, rr = Math.sin(t * Math.PI / 2 * 1.1) * 2.3, y = 2.35 + Math.cos(t * Math.PI / 2 * 1.1) * 1.62; S(0.22 + (i % 3) * 0.06, dot, Math.cos(a) * rr, y, Math.sin(a) * rr, g, { s: [1, 0.35, 1] }); }
      B(0.8, 1.35, 0.1, '#7a4a2a', 0, 0, 1.38, g); C(0.4, 0.4, 0.1, '#7a4a2a', 0, 1.35, 1.38, g, { rx: Math.PI / 2, seg: 14 }); S(0.05, '#e3b23c', 0.25, 0.7, 1.46, g);
      [[-0.85, 1.6], [0.85, 1.4]].forEach(([x, y]) => { C(0.26, 0.26, 0.08, glow, x, y, 1.2, g, { rx: Math.PI / 2, seg: 14 }); B(0.56, 0.04, 0.05, '#7a4a2a', x, y - 0.02, 1.26, g); B(0.04, 0.56, 0.05, '#7a4a2a', x, y - 0.28, 1.26, g); });
      C(0.16, 0.18, 0.9, k.M('#8a8270', { pat: 'cobble' }), 1.2, 3.2, -0.6, g, { seg: 8 }); B(1.6, 0.1, 0.8, k.M('#a8a095', { pat: 'cobble' }), 0, 0, 1.9, g);
      for (let i = 0; i < 8; i++) { const a = -1.2 + i * 0.35; C(0.02, 0.02, 0.35, '#4f8a43', Math.sin(a) * 1.9, 0, Math.cos(a) * 1.9, g, { seg: 4 }); S(0.09, ['#e0849a', '#e3b23c', '#9a6fb0', '#fbf8f2'][i % 4], Math.sin(a) * 1.9, 0.4, Math.cos(a) * 1.9, g, { seg: 8 }); }
      g.userData.cols = [[0, 0, 1.6]];
    },
    windmill(g) { const { B, C, K } = k; const hill = new T.Mesh(lumpy(5, 2, 21), k.M('#6aa36f', { pat: 'grass' })); hill.scale.set(1, 0.32, 1); hill.receiveShadow = true; g.add(hill);
      const tw = k.grp(0, 1.3, 0, g); C(1.15, 1.6, 5, k.M('#efe6d2', { pat: 'plaster' }), 0, 0, 0, tw, { seg: 16 }); K(1.55, 1.7, k.M('#8a4a3a', { pat: 'tiles' }), 0, 5, 0, tw, { seg: 16 });
      B(0.8, 1.4, 0.12, '#6b4f36', 0, 0, 1.52, tw); [1.8, 3.4].forEach(y => B(0.5, 0.6, 0.1, k.M('#bfe0f0', { pat: 'none', rough: 0.1 }), 0, y, 1.38 - y * 0.08, tw));
      const hub = k.grp(0, 4.6, 1.45, tw); C(0.18, 0.18, 0.4, '#5a3a22', 0, -0.2, 0, hub, { rx: Math.PI / 2 }); const sails = k.grp(0, 0, 0.25, hub);
      for (let i = 0; i < 4; i++) { const arm = k.grp(0, 0, 0, sails); arm.rotation.z = i * Math.PI / 2; B(0.12, 3.6, 0.08, '#6b4f36', 0, 0, 0, arm); B(0.9, 3.0, 0.04, k.M('#f2efe6', { pat: 'fabric' }), 0.5, 0.5, 0.03, arm); for (let j = 0; j < 5; j++) B(0.9, 0.04, 0.06, '#6b4f36', 0.5, 0.6 + j * 0.6, 0.05, arm); }
      g.userData.cols = [[0, 0, 4.4]]; g.userData.anim = (dt, t) => { sails.rotation.z -= dt * 0.6; };
    },
    greenhouse(g) { const { C, S, TOR } = k; C(3.1, 3.2, 0.5, k.M('#a8a095', { pat: 'cobble' }), 0, 0, 0, g, { seg: 28 });
      const glass = k.M('#d8f0f6', { pat: 'none', transparent: true, opacity: 0.28, rough: 0.05, metal: 0.1, depthWrite: false });
      const dome = k.put(k.G('ghdome', () => new T.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2)), glass, 0, 0.5, 0, g); dome.scale.set(3, 3, 3); dome.castShadow = false;
      const frame = k.M('#e9efe9', { pat: 'metal', metal: 0.5, rough: 0.35 });
      for (let i = 0; i < 6; i++) TOR(3.0, 0.04, frame, 0, 0.5, 0, g, { arc: Math.PI, ry: i / 6 * Math.PI, s: [1, 1, 1] });
      [0.9, 1.7, 2.4].forEach(y => { const r = Math.sqrt(9 - y * y); TOR(r, 0.04, frame, 0, 0.5 + y, 0, g, { rx: Math.PI / 2 }); }); S(0.25, frame, 0, 3.55, 0, g);
      [[-1.2, -0.6, '#3f7a3a'], [1.0, 0.8, '#5f9a4e'], [0.3, -1.4, '#6aa86a'], [-0.6, 1.2, '#4f8a43']].forEach(([x, z, c]) => { C(0.35, 0.28, 0.5, '#b5704a', x, 0.5, z, g, { seg: 10 }); S(0.6, k.M(c, { pat: 'leaves' }), x, 1.4, z, g, { seg: 10 }); });
      for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + 0.15, rr = 3.7 + (i % 2) * 0.4; const h = 1.4 + (i % 3) * 0.3; C(0.04, 0.05, h, '#4f8a43', Math.sin(a) * rr, 0, Math.cos(a) * rr, g, { seg: 5 }); const hd = k.grp(Math.sin(a) * rr, h, Math.cos(a) * rr, g); hd.rotation.y = a; hd.rotation.x = -0.3; C(0.3, 0.3, 0.05, '#f2c230', 0, 0, 0, hd, { rx: Math.PI / 2, seg: 14 }); C(0.14, 0.14, 0.07, '#6b4a2a', 0, 0, 0.01, hd, { rx: Math.PI / 2, seg: 10 }); }
      g.userData.cols = [[0, 0, 3.3]];
    },
    waterfall(g) { const { B, C, S } = k; const rockM = k.M('#8f8a80', { pat: 'cobble', rough: 0.95 }), rockD = k.M('#76716a', { pat: 'cobble', rough: 0.95 }), moss = k.M('#5f9a4e', { pat: 'leaves' });
      [[-5.2, 0, -1.2, 3.2, 2.2], [5.2, 0, -1.0, 3.0, 2.0], [-3.2, 3.4, -1.8, 2.6, 1.6], [3.4, 3.2, -1.8, 2.5, 1.5], [0, 5.6, -2.6, 3.4, 1.2], [-6.5, 2.2, -2.4, 2.6, 1.6], [6.6, 2.0, -2.2, 2.6, 1.6], [-1.8, 5.2, -2.2, 2.0, 1.2], [2.2, 5.0, -2.2, 2.0, 1.2]].forEach(([x, y, z, r, sy], i) => { const m = new T.Mesh(lumpy(r, 1, 30 + i), i % 2 ? rockM : rockD); m.position.set(x, y, z); m.scale.y = sy / r * 1.1; m.castShadow = true; g.add(m); if (i % 3 === 0) { const ms = new T.Mesh(lumpy(r * 0.55, 1, 50 + i), moss); ms.position.set(x, y + sy * 0.8, z + 0.3); ms.scale.y = 0.35; g.add(ms); } });
      const fallM = new T.MeshStandardMaterial({ color: '#9bd8f2', transparent: true, opacity: 0.82, roughness: 0.1, emissive: '#2f6f8f', emissiveIntensity: 0.25 });
      const sheet = new T.Mesh(new T.PlaneGeometry(4.4, 6.2), fallM); sheet.position.set(0, 3.1, -0.4); sheet.rotation.x = -0.12; g.add(sheet);
      const streaks = []; const wM = k.M('#ffffff', { pat: 'none', transparent: true, opacity: 0.75 }); for (let i = 0; i < 16; i++) { const s = B(0.08, 0.9, 0.02, wM, -2 + (i % 8) * 0.57, 0, -0.3, g); s.userData.ph = i * 0.37; streaks.push(s); }
      C(3.6, 3.6, 0.1, k.M('#3d8db5', { pat: 'water' }), 0, 0.02, 1.6, g, { seg: 30, cast: false });
      const foam = []; for (let i = 0; i < 9; i++) { const f = S(0.45 + (i % 3) * 0.15, wM, -2 + i * 0.5, 0.25, 0.4 + (i % 2) * 0.5, g, { s: [1, 0.5, 1], seg: 10 }); foam.push(f); }
      g.userData.cols = [[-5.2, -1.2, 2.6], [5.2, -1.0, 2.4], [0, -2.6, 3.2]];
      g.userData.anim = (dt, t) => { streaks.forEach(s => { const p = ((t * 0.9 + s.userData.ph) % 1); s.position.y = 6.0 - p * 6.0; s.scale.y = 0.5 + p * 0.6; }); foam.forEach((f, i) => { f.position.y = 0.22 + Math.sin(t * 3 + i) * 0.06; }); };
    },
    bridge(g) { const { B, C } = k; const st = k.M('#b5ab98', { pat: 'cobble', rough: 0.95 }), stD = k.M('#9d937f', { pat: 'cobble', rough: 0.95 }), deck = k.M('#a8a095', { pat: 'paving' });
      const H = x => 0.55 * Math.cos(Math.PI * x / 9); const N = 12;
      for (let i = 0; i < N; i++) { const x0 = -4.5 + i * 9 / N, x1 = x0 + 9 / N, xm = (x0 + x1) / 2, y0 = H(x0), y1 = H(x1), ym = (y0 + y1) / 2, len = Math.hypot(x1 - x0, y1 - y0), ang = Math.atan2(y1 - y0, x1 - x0);
        B(len + 0.02, 0.18, 2.2, deck, xm, ym - 0.17, 0, g, { rz: ang }); [-1, 1].forEach(sd => { B(len + 0.02, 0.55, 0.3, st, xm, ym - 0.02, sd * 1.25, g, { rz: ang }); B(len + 0.04, 0.08, 0.36, stD, xm, ym + 0.5, sd * 1.25, g, { rz: ang }); }); }
      // the arch below, showing over the water on both sides
      [-1, 1].forEach(sd => { for (let i = 0; i < 9; i++) { const a = Math.PI * (i + 0.5) / 9, x = -Math.cos(a) * 2.6, y = Math.sin(a) * 0.5 - 0.35; B(0.6, 0.3, 0.32, i % 2 ? st : stD, x, y, sd * 1.25, g, { rz: -Math.cos(a) * 0.4 }); } });
      [-4.6, 4.6].forEach(x => [-1, 1].forEach(sd => C(0.18, 0.2, 0.95, stD, x, 0, sd * 1.25, g, { seg: 8 })));
      g.userData.cols = []; g.userData.boxes = [[-4.4, -1.5, 4.4, -1.05], [-4.4, 1.05, 4.4, 1.5]]; g.userData.height = (lx, lz) => Math.abs(lx) < 4.5 && Math.abs(lz) < 1.2 ? H(lx) : null;
    },
    _(g) { k.K(0.4, 1.0, '#e3b23c', 0, 0, 0, g, { seg: 6 }); }
  };
  function desk(g) { const { B } = k; B(1.8, 0.06, 0.8, '#e7e1d6', 0, 0.72, 0, g); [[-0.85, -0.35], [0.85, -0.35], [-0.85, 0.35], [0.85, 0.35]].forEach(([x, z]) => B(0.05, 0.72, 0.05, '#7a8a95', x, 0, z, g)); B(0.5, 0.5, 0.5, '#3a4a55', 0, 0, 0.7, g); }

  /* ---------- where everything sits in the world: [x, z, facing] ---------- */
  const SPOTS = {
    home: { wardrobe: [-7.5, -8.0, Math.PI / 2], computer: [-0.75, -12.3, -Math.PI / 2], bed: [-5.5, -11.5, 0], poster: [-2, -13.7, 0], speaker: [6.8, -12.8, 0], blocks: [2.5, -9.2, 0], easel: [6, -8.2, -Math.PI / 2], drum: [2.2, -12.4, 0], books: [-7.5, -2.5, Math.PI / 2], tablet: [-3, -1.2, 0], cot: [-5, -5.2, 0], fruit: [3.2, -1.2, 0], clock: [6.4, -5.8, 0], letters: [1.8, -5.8, 0], hygiene: [7.1, -10.5, -Math.PI / 2], tracing: [4.6, -10.4, 0] },
    garden: { flowers: [-10, -20, 0], hotel: [12, -22, -Math.PI / 2], veg: [-6, -33, 0], gauge: [2, -25, 0], compost: [12.5, -40, -Math.PI / 4], pond: [5, -35, 0], oak: [-11, -40, 0] },
    neighbourhood: { bike: [57.5, 2.9, 0], bins: [46, 3.6, Math.PI], library: [41, -2.6, 0], firestation: [56, 15.4, Math.PI], busstop: [36.2, 2.9, 0], postbox: [28, 4.4, Math.PI], robot: [38, 1.5, Math.PI] },
    village: { greattree: [-68, -20, Math.PI / 2], mushroom: [-74, -34, Math.PI / 2], windmill: [-74, -62, Math.PI / 4], greenhouse: [-58, -64, 0], waterfall: [-30, -66, 0], bridge: [-30, -40, 0], market: [-38, -30, Math.PI / 2], barn: [-90, -42, Math.PI / 2], hall: [-45, -50, 0], stone: [-41.5, -14, Math.PI / 2], bakery: [-54, -22.5, 0], river: [-33.5, -36, -Math.PI / 2] },
    town: { shop: [72, 0, 0], museum: [88, -6, 0], townhall: [72, -40, 0], hospital: [104, 0, 0], billboard: [119.4, 1.6, -Math.PI / 2], lab: [96, 15, 0], bus: [90.2, 13.3, 0] },
    world: { ocean: [11, 40, Math.PI / 2], rainforest: [13, 50, Math.PI / 4], desert: [27, 50, -Math.PI / 4], mountains: [29, 40, -Math.PI / 2], hello: [20, 33.5, 0], egypt: [20, 52, Math.PI] },
    studio: { enterprise: [-54, 30, 0], code: [-42, 30, 0], art: [-55, 37.5, Math.PI / 2], music: [-41, 38, -Math.PI / 2], projects: [-48, 40.7, Math.PI], research: [-48, 34, 0] }
  };
  /* walk-up point for spots whose object is big */
  const APPROACH = { townhall: [0, 1.6], greattree: [0, 2.9], mushroom: [0, 2.6], windmill: [0, 5.4], greenhouse: [0, 4.4], waterfall: [-4.6, 2.6], bridge: [-5.4, 0], firestation: [0, 0.9], library: [0, 0.8], museum: [0, 1.5], hospital: [0, 0.8], shop: [0, 0.8], lab: [0, -0.8], barn: [0, 0.8], hall: [0, 0.8], bakery: [0, 0.8], billboard: [0, -1.5], bus: [0, 2.2], oak: [0, 2.5], pond: [0, 3.2] };
  const AREAS = {
    home: { c: [0, -6], r: 11, spawn: [0, 5, Math.PI] }, garden: { c: [0, -30], r: 15, spawn: [4, -17, Math.PI] },
    neighbourhood: { c: [41, 0], r: 18, spawn: [36, 12.2, Math.PI / 2] }, town: { c: [88, 2], r: 24, spawn: [72, 12.2, Math.PI / 2] },
    village: { c: [-47, -34], r: 22, spawn: [-45, -12, Math.PI] }, world: { c: [20, 44], r: 15, spawn: [20, 27, 0] },
    studio: { c: [-48, 34], r: 12, spawn: [-48, 22, 0] },
    station: { c: [92, 46], r: 12, spawn: [89.75, 31, 0] }, park: { c: [46, 32.5], r: 9, spawn: [38, 24.6, 0] }
  };
  const DEST_ARCH = [['body', 8, 58, '#e88d84'], ['ocean', 16, 59, '#4c8fb5'], ['egypt', 24, 59, '#d9b366'], ['space', 32, 58, '#5b6bbf']];

  /* ---------- things you can build with: furniture and garden pieces ---------- */
  const FACADES = { cream: ['Cream render', '#f4ead8', 'plaster'], redbrick: ['Red brick', '#a8553f', 'brick'], yellowbrick: ['Yellow brick', '#d6b47a', 'brick'], greybrick: ['Grey brick', '#8f8a84', 'brick'], stone: ['Stone', '#cfc4b0', 'cobble'], whitewood: ['White wood', '#f2f2ee', 'siding'], bluewood: ['Blue wood', '#9fbfd6', 'siding'], pink: ['Pink render', '#efc7c0', 'plaster'] };
  let HOUSE_WALL_M = null;
  const houseWall = L => g => { k.B(L, 2.7, 0.24, HOUSE_WALL_M || k.M('#f4ead8', { pat: 'plaster' }), 0, 0, 0, g); k.B(L, 0.14, 0.28, k.M('#e2d6c2', { pat: 'wood' }), 0, 0, 0, g); };
  const BUILD_CAT = {
    hwinit: { name: 'House', emoji: '🏠', where: 'none', free: true, walk: true, r: 0, make: () => {} },
    hw3: { name: 'House wall', emoji: '🧱', where: 'none', free: true, house: true, r: 0.15, segs: [[-1.5, 1.5]], make: houseWall(3) },
    hw6: { name: 'Long house wall', emoji: '🧱', where: 'none', free: true, house: true, r: 0.15, segs: [[-3, 3]], make: houseWall(6) },
    wall: { name: 'Wall', emoji: '🧱', where: 'any', free: true, r: 0.15, segs: [[-1, 1]], make: g => { const m = k.M('#f4ead8', { pat: 'plaster' }); k.B(2, 2.6, 0.16, m, 0, 0, 0, g); k.B(2.02, 0.14, 0.2, k.M('#e2d6c2', { pat: 'wood' }), 0, 0, 0, g); } },
    doorway: { name: 'Doorway', emoji: '🚪', where: 'any', free: true, r: 0.15, segs: [[-1, -0.55], [0.55, 1]], make: g => { const m = k.M('#f4ead8', { pat: 'plaster' }), tr = k.M('#fbf8f2', { pat: 'wood' }); [-1, 1].forEach(sd => { k.B(0.45, 2.6, 0.16, m, sd * 0.775, 0, 0, g); k.B(0.08, 2.15, 0.22, tr, sd * 0.53, 0, 0, g); }); k.B(1.1, 0.45, 0.16, m, 0, 2.15, 0, g); k.B(1.14, 0.08, 0.22, tr, 0, 2.1, 0, g); const leaf = k.grp(-0.5, 0, 0.08, g, -1.25); k.B(0.98, 2.05, 0.05, k.M('#8a5a3c', { pat: 'wood' }), 0.49, 0, 0, leaf); k.S(0.04, '#d9b24a', 0.88, 1.0, 0.04, leaf, { seg: 8 }); } },
    window: { name: 'Window wall', emoji: '🪟', where: 'any', free: true, r: 0.15, segs: [[-1, 1]], make: g => { const m = k.M('#f4ead8', { pat: 'plaster' }), tr = k.M('#fbf8f2', { pat: 'wood' }); k.B(2, 0.9, 0.16, m, 0, 0, 0, g); k.B(2, 0.5, 0.16, m, 0, 2.1, 0, g); [-1, 1].forEach(sd => k.B(0.5, 1.2, 0.16, m, sd * 0.75, 0.9, 0, g)); k.B(1.0, 1.2, 0.04, k.M('#cfe6f2', { pat: 'none', rough: 0.05, transparent: true, opacity: 0.35 }), 0, 0.9, 0, g, { cast: false }); k.B(1.12, 0.07, 0.3, tr, 0, 0.86, 0, g); k.B(1.1, 0.06, 0.2, tr, 0, 2.08, 0, g); [-1, 0, 1].forEach(x => k.B(0.06, 1.2, 0.2, tr, x * 0.52, 0.9, 0, g)); k.B(1.0, 0.05, 0.2, tr, 0, 1.48, 0, g); } },
    sofa: { name: 'Sofa', emoji: '🛋', where: 'in', r: 1.1, make: g => { const f = k.M('#5b7fa6', { pat: 'fabric' }); k.B(2.0, 0.45, 0.9, f, 0, 0.1, 0, g); k.B(2.0, 0.6, 0.25, f, 0, 0.45, -0.33, g); [-1, 1].forEach(sd => k.B(0.25, 0.35, 0.9, f, sd * 0.88, 0.45, 0, g)); [-0.45, 0.45].forEach(x => k.B(0.8, 0.14, 0.6, k.M('#6d93bb', { pat: 'fabric' }), x, 0.55, 0.06, g)); } },
    armchair: { name: 'Armchair', emoji: '💺', where: 'in', r: 0.6, make: g => { const f = k.M('#c9714f', { pat: 'fabric' }); k.B(0.9, 0.45, 0.8, f, 0, 0.1, 0, g); k.B(0.9, 0.55, 0.2, f, 0, 0.5, -0.3, g); [-1, 1].forEach(sd => k.B(0.18, 0.3, 0.8, f, sd * 0.36, 0.5, 0, g)); } },
    table: { name: 'Table', emoji: '🪵', where: 'in', r: 0.85, make: g => { const w = k.M('#a77b52', { pat: 'wood' }); k.B(1.6, 0.08, 1.0, w, 0, 0.72, 0, g); [[-0.7, -0.4], [0.7, -0.4], [-0.7, 0.4], [0.7, 0.4]].forEach(([x, z]) => k.B(0.08, 0.72, 0.08, w, x, 0, z, g)); } },
    chair: { name: 'Chair', emoji: '🪑', where: 'in', r: 0.4, make: g => { const w = k.M('#8a6a4a', { pat: 'wood' }); k.B(0.45, 0.06, 0.45, w, 0, 0.45, 0, g); k.B(0.45, 0.5, 0.06, w, 0, 0.5, -0.2, g); [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]].forEach(([x, z]) => k.B(0.05, 0.45, 0.05, w, x, 0, z, g)); } },
    rug: { name: 'Rug', emoji: '🟫', where: 'in', r: 0.3, walk: true, make: g => { k.B(2.2, 0.02, 1.5, k.M('#d9a35b', { pat: 'fabric' }), 0, 0.12, 0, g, { cast: false }); k.B(1.8, 0.022, 1.1, k.M('#b5523b', { pat: 'fabric' }), 0, 0.125, 0, g, { cast: false }); } },
    bookcase: { name: 'Bookcase', emoji: '📚', where: 'in', r: 0.6, make: g => { const w = k.M('#7a5a3c', { pat: 'wood' }); k.B(1.0, 1.8, 0.35, w, 0, 0, 0, g); [0.4, 0.85, 1.3].forEach(y => { for (let i = 0; i < 6; i++) k.B(0.12, 0.32, 0.25, ['#d9644a', '#4c8fb5', '#e3b23c', '#6aa36f', '#9a6fb0'][i % 5], -0.36 + i * 0.145, y, 0.03, g); }); } },
    lamp: { name: 'Floor lamp', emoji: '💡', where: 'in', r: 0.3, make: g => { k.C(0.18, 0.18, 0.05, '#333', 0, 0, 0, g); k.C(0.03, 0.03, 1.5, '#555', 0, 0, 0, g); k.K(0.25, 0.3, k.M('#f2e6c8', { pat: 'fabric', emissive: '#ffe9b0', emissiveIntensity: 0.6 }), 0, 1.45, 0, g); } },
    plant: { name: 'House plant', emoji: '🪴', where: 'in', r: 0.35, make: g => { k.C(0.22, 0.17, 0.4, k.M('#c96a4a', { pat: 'noise' }), 0, 0, 0, g); [0, 1, 2, 3, 4].forEach(i => k.S(0.18, k.M('#4f8a3f', { pat: 'leaves' }), Math.cos(i * 1.3) * 0.15, 0.6 + (i % 2) * 0.15, Math.sin(i * 1.3) * 0.15, g, { seg: 8 })); } },
    bed: { name: 'Bed', emoji: '🛏', where: 'in', r: 1.05, make: g => { k.B(1.2, 0.35, 2.0, k.M('#a77b52', { pat: 'wood' }), 0, 0.1, 0, g); k.B(1.15, 0.2, 1.9, '#fbf8f2', 0, 0.45, 0, g); k.B(1.17, 0.12, 1.3, k.M('#7fb7d6', { pat: 'fabric' }), 0, 0.6, 0.3, g); k.B(0.7, 0.14, 0.35, '#ffffff', 0, 0.62, -0.7, g); k.B(1.2, 0.7, 0.08, k.M('#8a6a4a', { pat: 'wood' }), 0, 0.1, -1.0, g); } },
    desk: { name: 'Desk', emoji: '🖥', where: 'in', r: 0.7, make: g => { const w = k.M('#e9dcc5', { pat: 'wood' }); k.B(1.3, 0.06, 0.6, w, 0, 0.72, 0, g); [-0.6, 0.6].forEach(x => k.B(0.06, 0.72, 0.6, w, x, 0, 0, g)); k.B(0.5, 0.32, 0.03, '#20282e', 0, 0.8, -0.15, g); k.B(0.46, 0.27, 0.02, k.M('#7fc4ff', { pat: 'none', emissive: '#7fc4ff', emissiveIntensity: 0.5 }), 0, 0.82, -0.135, g); } },
    toybox: { name: 'Toy box', emoji: '🧸', where: 'in', r: 0.5, make: g => { k.B(0.8, 0.5, 0.5, k.M('#e3b23c', { pat: 'wood' }), 0, 0.1, 0, g); k.S(0.14, '#c98a4b', -0.15, 0.7, 0, g); k.S(0.12, '#d9644a', 0.18, 0.68, 0.05, g); } },
    beanbag: { name: 'Beanbag', emoji: '🟣', where: 'in', r: 0.5, make: g => { k.S(0.45, k.M('#9a6fb0', { pat: 'fabric' }), 0, 0.35, 0, g, { s: [1, 0.65, 1] }); } },
    tree: { name: 'Tree', emoji: '🌳', where: 'out', r: 0.6, make: g => { k.C(0.15, 0.2, 1.6, k.M('#7a5a3c', { pat: 'wood' }), 0, 0, 0, g); [[0, 2.2, 0, 0.9], [0.4, 1.9, 0.2, 0.6], [-0.35, 2.0, -0.2, 0.65]].forEach(([x, y, z, r2]) => k.S(r2, k.M('#5f9a45', { pat: 'leaves', sway: 1 }), x, y, z, g, { seg: 10 })); } },
    flowers: { name: 'Flower bed', emoji: '🌷', where: 'out', r: 0.8, make: g => { k.B(1.6, 0.15, 0.9, k.M('#6b4f36', { pat: 'noise' }), 0, 0, 0, g); for (let i = 0; i < 12; i++) { k.C(0.015, 0.015, 0.3, '#4f8a3f', -0.65 + (i % 6) * 0.26, 0.15, -0.2 + Math.floor(i / 6) * 0.4, g); k.S(0.07, ['#e0849a', '#f2d14b', '#d9644a', '#9a6fb0'][i % 4], -0.65 + (i % 6) * 0.26, 0.48, -0.2 + Math.floor(i / 6) * 0.4, g, { seg: 8 }); } } },
    path: { name: 'Stepping stone', emoji: '🪨', where: 'out', r: 0.2, walk: true, make: g => { k.C(0.45, 0.45, 0.06, k.M('#b8b2a6', { pat: 'cobble' }), 0, 0, 0, g, { seg: 10, cast: false }); } },
    bench: { name: 'Bench', emoji: '🪑', where: 'out', r: 0.9, make: g => { const w = k.M('#8a6a4a', { pat: 'planks' }); k.B(1.6, 0.08, 0.45, w, 0, 0.45, 0, g); k.B(1.6, 0.4, 0.06, w, 0, 0.55, -0.2, g); [-0.7, 0.7].forEach(x => k.B(0.08, 0.45, 0.45, '#333', x, 0, 0, g)); } },
    swing: { name: 'Swing', emoji: '🎠', where: 'out', r: 1.1, make: g => { const m = k.M('#d9644a', { pat: 'metal', metal: 0.4 }); [-1, 1].forEach(sd => { k.B(0.08, 2.2, 0.08, m, sd * 1.0, 0, -0.5, g, { rx: 0.2 }); k.B(0.08, 2.2, 0.08, m, sd * 1.0, 0, 0.5, g, { rx: -0.2 }); }); k.B(2.1, 0.08, 0.08, m, 0, 2.1, 0, g); const seat = k.grp(0, 2.1, 0, g); [-0.2, 0.2].forEach(x => k.B(0.02, 1.5, 0.02, '#555', x, -1.5, 0, seat)); k.B(0.5, 0.05, 0.25, '#4c8fb5', 0, -1.55, 0, seat); g.userData.swing = seat; } },
    slide: { name: 'Slide', emoji: '🛝', where: 'out', r: 1.2, make: g => { k.B(0.7, 1.4, 0.7, k.M('#4c8fb5', { pat: 'metal' }), 0, 0, -0.9, g); k.B(0.6, 0.06, 2.2, k.M('#e3b23c', { pat: 'none', rough: 0.3 }), 0, 0.7, 0.5, g, { rx: 0.6 }); for (let i = 0; i < 4; i++) k.B(0.6, 0.05, 0.1, '#555', 0, 0.3 + i * 0.3, -1.3, g); } },
    sandpit: { name: 'Sandpit', emoji: '🏖', where: 'out', r: 1.0, make: g => { const w = k.M('#a77b52', { pat: 'planks' }); [[0, -0.9, 2, 0.15], [0, 0.9, 2, 0.15], [-0.95, 0, 0.15, 1.8], [0.95, 0, 0.15, 1.8]].forEach(([x, z, w2, d]) => k.B(w2, 0.25, d, w, x, 0, z, g)); k.B(1.8, 0.15, 1.7, k.M('#e8d29a', { pat: 'sand' }), 0, 0, 0, g, { cast: false }); k.K(0.12, 0.2, '#d9644a', 0.4, 0.15, 0.2, g); } },
    pond: { name: 'Pond', emoji: '🐸', where: 'out', r: 1.1, make: g => { k.C(1.2, 1.2, 0.05, k.M('#8a8270', { pat: 'cobble' }), 0, 0, 0, g, { seg: 20, cast: false }); k.C(1.0, 1.0, 0.06, k.M('#3d8db5', { pat: 'water' }), 0, 0.01, 0, g, { seg: 20, cast: false }); k.C(0.18, 0.18, 0.02, '#4f8a3f', 0.3, 0.08, 0.2, g, { seg: 10 }); } },
    fence: { name: 'Fence', emoji: '🚧', where: 'out', r: 0.5, make: g => { const w = k.M('#fbf8f2', { pat: 'wood' }); for (let i = 0; i < 5; i++) k.B(0.1, 0.8, 0.06, w, -0.8 + i * 0.4, 0, 0, g); [0.25, 0.6].forEach(y => k.B(1.8, 0.08, 0.05, w, 0, y, -0.04, g)); } },
    veg: { name: 'Veg patch', emoji: '🥕', where: 'out', r: 0.9, make: g => { k.B(1.8, 0.2, 1.0, k.M('#5a4030', { pat: 'noise' }), 0, 0, 0, g); for (let i = 0; i < 8; i++) k.K(0.1, 0.3, k.M('#4f8a3f', { pat: 'leaves' }), -0.7 + (i % 4) * 0.45, 0.2, -0.25 + Math.floor(i / 4) * 0.5, g, { seg: 6 }); } },
    birdbath: { name: 'Bird bath', emoji: '🐦', where: 'out', r: 0.4, make: g => { const st = k.M('#d6ccba', { pat: 'cobble' }); k.C(0.12, 0.2, 0.8, st, 0, 0, 0, g); k.C(0.4, 0.25, 0.15, st, 0, 0.8, 0, g); k.C(0.33, 0.33, 0.02, k.M('#7fc4e0', { pat: 'water' }), 0, 0.94, 0, g); } },
    trampoline: { name: 'Trampoline', emoji: '🤸', where: 'out', r: 1.3, make: g => { k.TOR ? k.TOR(1.2, 0.06, '#4c8fb5', 0, 0.6, 0, g, { rx: Math.PI / 2 }) : null; k.C(1.15, 1.15, 0.03, '#20282e', 0, 0.58, 0, g, { seg: 24 }); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; k.C(0.04, 0.04, 0.6, '#555', Math.cos(a) * 1.1, 0, Math.sin(a) * 1.1, g); } } }
  };

  /* ---------- the engine for a walkable map ---------- */
  function explore(el, o) {
    REG = regionFor(o.country);
    T = X.T; k = X.kit;
    const WD = window.WF_WORLD; const lowPower = matchMedia('(max-width: 700px)').matches;
    const r = X.makeRenderer(el, { shadows: !lowPower });
    const scene = new T.Scene(); const cam = new T.PerspectiveCamera(50, 1, 0.1, 400);
    const colliders = [], spots = [], npcs = [], animated = [], hidden = { roof: [] };
    const uses = scene.userData.uses = [], always = scene.userData.always = [];
    SHOPS_BUILT = [];
    const map = o.inside ? buildInside(scene, o, colliders, spots, animated, hidden) : o.dest ? buildDest(scene, o, colliders, spots, animated) : buildWorld(scene, o, colliders, spots, npcs, animated, hidden);
    const myShops = SHOPS_BUILT; SHOPS_BUILT = [];
    if (scene.userData.startShoppers) scene.userData.startShoppers();
    // lights
    const skyO = map.skyO || { top: '#3f86d6', horizon: '#d4ebf5', bottom: '#8fb877', sunDir: [0.5, 0.62, 0.35], sunCol: '#fff0d0' };
    const skyMesh = X.sky(scene, skyO); scene.environment = X.envFrom(r, skyO); scene.environmentIntensity = map.envI || 0.55;
    const hemi = new T.HemisphereLight(map.sky || 0xdfeeff, map.groundTint || 0x6b8a5a, (map.hemi || 1.5) * 0.45); scene.add(hemi);
    const sunDir = new T.Vector3(...skyO.sunDir).normalize();
    const sun = new T.DirectionalLight(skyO.sunLight || 0xfff0d8, (map.sun || 2.0) * 1.35 * (o.inside || o.dest ? 1 : (REG.sun || 1))); sun.castShadow = true; sun.shadow.mapSize.set(lowPower ? 1024 : 2048, lowPower ? 1024 : 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04; sun.shadow.radius = 3;
    Object.assign(sun.shadow.camera, { left: -28, right: 28, top: 28, bottom: -28, near: 1, far: 160 }); scene.add(sun); scene.add(sun.target);
    scene.fog = new T.Fog(skyO.horizon, map.fogNear || 60, map.fogFar || 190);
    // player
    const player = X.avatarMesh(o.player); scene.add(player); scene.userData.player = player;
    // when clothes or hair change (wardrobe, getting dressed, bedtime), the child in the world changes too
    let lookKey = JSON.stringify((typeof child === 'function' && child() && child().avatar) || o.player || {});
    scene.userData.restyle = cfg => { const n = X.avatarMesh(Object.assign({}, o.player, cfg)); [...player.children].forEach(c => { player.remove(c); X.disposeTree && X.disposeTree(c); }); [...n.children].forEach(c => player.add(c)); Object.assign(player.userData, n.userData); };
    scene.userData.always.push((() => { let acc = 0; return dt => { acc += dt; if (acc < 0.8) return; acc = 0; try { if (o.inside === undefined && !o.player) return; const c = typeof child === 'function' && child(); if (!c || !c.avatar || o.isCompanionView) return; const key = JSON.stringify(c.avatar); if (key !== lookKey) { lookKey = key; scene.userData.restyle(c.avatar); } } catch (e) {} }; })());
    const start = o.spawn || map.spawn; player.position.set(start[0], 0, start[1]); player.rotation.y = start[2] || 0;
    let companion = null; const setCompanion = cfg => { if (companion) scene.remove(companion); companion = cfg ? X.avatarMesh(cfg, { adult: true }) : null; if (companion) { companion.position.copy(player.position).add(new T.Vector3(1.2, 0, 1.2)); scene.add(companion); } scene.userData.companion = companion; };
    // grown-ups drop children at the school gate and collect them later: they never come into class
    const dropOff = o.inside === 'school' && !!o.companion;
    if (o.companion && !dropOff) setCompanion(o.companion);
    if (dropOff) setTimeout(() => { scene.userData.tip ? scene.userData.tip(`${o.companionName || 'Your grown-up'} waved goodbye at the gate and will be waiting outside when you come out.`) : (window.toast && toast(`${o.companionName || 'Your grown-up'} waved goodbye at the gate.`)); }, 900);
    scene.userData.getCompanion = () => companion;
    let compRoom = null, compPost = null, compPath = [], compSide = 1, compStuck = 0; const compStart = player.position.clone();
    const compBlocked = (x, z, r) => colliders.some(c => c.r ? Math.hypot(x - c.x, z - c.z) < c.r + r : x + r > c.x0 && x - r < c.x1 && z + r > c.z0 && z - r < c.z1);
    // markers over spots
    const markGeo = new T.OctahedronGeometry(0.22); const markNew = new T.MeshBasicMaterial({ color: 0xf2c94c }), markSeen = new T.MeshBasicMaterial({ color: 0x6aa36f, transparent: true, opacity: 0.6 });
    spots.forEach(s => { s.room = hidden.roof.find(h => s.stand.x > h.x0 && s.stand.x < h.x1 && s.stand.z > h.z0 && s.stand.z < h.z1) || null; });
    spots.forEach(s => { s.found = o.found.has(s.key); const m = new T.Mesh(markGeo, s.found ? markSeen : markNew); m.position.copy(s.top); scene.add(m); s.marker = m; });
    // HUD
    const hud = document.createElement('div'); hud.className = 'hud';
    hud.innerHTML = `<div class="hud-top"><span class="hud-area" aria-live="polite"></span><span class="hud-count"></span>${o.travel ? `<select class="hud-go" aria-label="Go to a place"><option value="">Go to…</option>${o.travel.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select>` : ''}${o.collab ? `<button class="hud-btn" data-collab aria-pressed="${!!o.collab.on}">${o.collab.on ? '🤝 Playing together' : '🤝 Play together'}</button>` : ''}${o.build ? '<button class="hud-btn" data-build aria-pressed="false">🛠 Build</button>' : ''}${o.inside && o.inside !== 'school' && window.LIFE && LIFE.ROLES[o.inside] ? '<button class="hud-btn hud-work" data-work>💼 Work here</button>' : ''}${o.canGoAlone && o.companion && !o.inside && !o.dest ? '<button class="hud-btn" data-alone aria-pressed="false">🚶 Go on my own</button>' : ''}<button class="hud-btn hidden" data-bikeoff>🚲 Get off the bike</button><button class="hud-btn" data-help aria-label="How to move">?</button><button class="hud-btn" data-full aria-label="Full screen">⛶</button></div>
      <div class="hud-fade" aria-hidden="true"></div>${!o.inside && !o.dest ? '<div class="hud-wx"><button class="hud-btn" data-weather aria-label="Change the weather"></button><span class="hud-season"></span><button class="hud-btn hud-day" data-myday>📋 My day</button></div>' : ''}<div class="hud-labels" aria-hidden="true"></div><button class="hud-act hidden"></button>
      <div class="hud-tip">${matchMedia('(pointer: coarse)').matches ? 'Use the joystick or tap the ground to walk. Push the joystick right to the edge to run. Drag to look around.' : 'Walk with W A S D or the arrow keys (hold Shift to run), or click the ground. Drag to look around. Press E to interact.'}</div>
      ${o.dest || o.inside ? '' : '<canvas class="hud-map" width="180" height="130" aria-hidden="true"></canvas>'}<div class="joy" aria-hidden="true"><div class="joy-knob"></div></div>`;
    el.appendChild(hud);
    const $ = s => hud.querySelector(s); const labels = $('.hud-labels'), act = $('.hud-act'), areaEl = $('.hud-area');
    const labelEls = new Map();
    spots.forEach(s => { const b = document.createElement('button'); b.className = 'hud-label' + (s.found ? ' found' : ''); b.textContent = (s.found ? '✓ ' : '✧ ') + s.label; b.tabIndex = -1; b.onclick = e => { e.stopPropagation(); walkTo(s.stand, () => interact(s)); }; labels.appendChild(b); labelEls.set(s, b); });
    uses.forEach(n => { const b = document.createElement('button'); b.className = 'hud-label npc use'; b.textContent = n.icon + ' ' + n.label; b.tabIndex = -1; b.onclick = e => { e.stopPropagation(); walkTo(n.stand, () => interact(n)); }; labels.appendChild(b); labelEls.set(n, b); });
    npcs.forEach(n => { const b = document.createElement('button'); b.className = 'hud-label npc'; b.textContent = '💬 ' + n.name + (n.doing ? ' · ' + n.doing : ''); b.tabIndex = -1; b.onclick = e => { e.stopPropagation(); walkTo(n.stand(), () => interact(n)); }; labels.appendChild(b); labelEls.set(n, b); });
    setTimeout(() => { const tip = $('.hud-tip'); if (tip) tip.classList.add('fade'); }, 6000);
    scene.userData.tip = msg => { const tip = $('.hud-tip'); if (!tip) return; tip.textContent = msg; tip.classList.remove('fade'); clearTimeout(scene.userData.tipT); scene.userData.tipT = setTimeout(() => tip.classList.add('fade'), 6000); };
    $('[data-help]').onclick = () => $('.hud-tip').classList.toggle('fade');
    const wkBtn = $('[data-work]'); if (wkBtn) wkBtn.onclick = () => { if (scene.userData.workMode) return scene.userData.tip('You are already working. Tap End shift when you want to stop.'); LIFE.open('jobs:' + o.inside); };
    // weather and seasons (outdoor world only): today's weather follows the date, and the child can change it
    const outdoor = !o.inside && !o.dest; let weather = null;
    if (outdoor) {
      const now = new Date(), mth = now.getMonth(), south = o.hemisphere === 'S';
      const season = ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'][south ? (mth + 6) % 12 : mth];
      const seed = now.getFullYear() * 400 + now.getMonth() * 32 + now.getDate(); const rr = (Math.sin(seed * 12.9898) * 43758.5453) % 1; const roll = Math.abs(rr);
      const KINDS = { sun: ['☀️', 'Sunny', 'The Sun warms the land and the air. On sunny days, wear a hat and drink water.'], cloud: ['☁️', 'Cloudy', 'Clouds are made of tiny drops of water floating in the air.'], rain: ['🌧', 'Rainy', 'When the drops in a cloud join up and get too heavy, they fall as rain.'], snow: ['❄️', 'Snowy', 'When it is cold enough, water in clouds freezes into ice crystals and falls as snow. No two snowflakes are exactly alike.'], wind: ['🌬', 'Windy', 'Wind is air moving from places of high pressure to low pressure.'] };
      const today = season === 'winter' ? (roll < 0.3 ? 'snow' : roll < 0.55 ? 'cloud' : roll < 0.75 ? 'rain' : 'sun') : season === 'summer' ? (roll < 0.6 ? 'sun' : roll < 0.8 ? 'cloud' : 'rain') : (roll < 0.35 ? 'sun' : roll < 0.6 ? 'cloud' : roll < 0.82 ? 'rain' : 'wind');
      const N = lowPower ? 700 : 1600; const pg = new T.BufferGeometry(), pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - 0.5) * 60; pos[i * 3 + 1] = Math.random() * 26; pos[i * 3 + 2] = (Math.random() - 0.5) * 60; } pg.setAttribute('position', new T.BufferAttribute(pos, 3));
      const dot = k.canvasTex(32, 32, (g2, w2, h2) => { const gr = g2.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.6, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g2.fillStyle = gr; g2.fillRect(0, 0, w2, h2); }); const pm = new T.PointsMaterial({ color: 0xffffff, size: 0.12, map: dot, transparent: true, opacity: 0.85, depthWrite: false, alphaTest: 0.02 }); const pts = new T.Points(pg, pm); pts.frustumCulled = false; scene.add(pts);
      const sky0 = { top: skyMesh.material.uniforms.top.value.clone(), hor: skyMesh.material.uniforms.hor.value.clone() }, sunI = sun.intensity, hemiI = hemi.intensity, fog0 = scene.fog.color.clone();
      // day and night follow the Wonderfield game clock (LIFE.now): sunrise and sunset move with the season, the sky goes through dawn, day, dusk and a starry night
      const SUNT = { winter: [8, 16.1], spring: [6.2, 19.4], summer: [4.9, 21.2], autumn: [7, 18.1] }[season];
      const clockH = () => { if (window.WF_HOUR != null) return +window.WF_HOUR; if (o.hour != null && o.hourExact) return o.hour; let d = new Date(); try { if (window.LIFE && LIFE.now && typeof child === 'function' && child()) d = LIFE.now(child()); } catch (e) {} return d.getHours() + d.getMinutes() / 60; };
      const C3 = c => new T.Color(c), U0 = skyMesh.material.uniforms, env0 = scene.environmentIntensity;
      const KEY = { night: { top: C3('#081029'), hor: C3('#1b294b'), fog: C3('#121a31'), sunC: C3('#000000'), lt: C3('#9fb3ff'), sun: 0.14, hemi: 0.32, env: 0.16, stars: 1 },
        dawn: { top: C3('#4a69a3'), hor: C3('#f3b385'), fog: C3('#d8b6a2'), sunC: C3('#ffb070'), lt: C3('#ffc392'), sun: 0.5, hemi: 0.62, env: 0.42, stars: 0 },
        day: { top: sky0.top.clone(), hor: sky0.hor.clone(), fog: fog0.clone(), sunC: U0.sunCol.value.clone(), lt: sun.color.clone(), sun: 1, hemi: 1, env: 1, stars: 0 },
        dusk: { top: C3('#2c3b78'), hor: C3('#f2875a'), fog: C3('#c4876f'), sunC: C3('#ff7a3a'), lt: C3('#ff9a5e'), sun: 0.42, hemi: 0.55, env: 0.32, stars: 0 } };
      const mixK = (a2, b2, t) => { t = Math.min(1, Math.max(0, t)); const o2 = {}; ['top', 'hor', 'fog', 'sunC', 'lt'].forEach(kk => o2[kk] = a2[kk].clone().lerp(b2[kk], t)); ['sun', 'hemi', 'env'].forEach(kk => o2[kk] = a2[kk] + (b2[kk] - a2[kk]) * t); o2.stars = t < 0.5 ? a2.stars : b2.stars; return o2; };
      const phaseAt = hr => { const [r0, s0] = SUNT; if (hr < r0 - 1 || hr > s0 + 1.3) return [KEY.night, KEY.night, 0, 'Night']; if (hr < r0) return [KEY.night, KEY.dawn, hr - (r0 - 1), 'Dawn']; if (hr < r0 + 1.5) return [KEY.dawn, KEY.day, (hr - r0) / 1.5, 'Sunrise']; if (hr < s0 - 1.3) return [KEY.day, KEY.day, 0, 'Daytime']; if (hr < s0) return [KEY.day, KEY.dusk, (hr - (s0 - 1.3)) / 1.3, 'Sunset']; return [KEY.dusk, KEY.night, (hr - s0) / 1.3, 'Dusk']; };
      let nowK = KEY.day, night = 0;
      const nightL = new T.PointLight(0xffd9a0, 0, 12, 1.8); scene.add(nightL); always.push(() => { if (nightL.intensity) nightL.position.set(player.position.x, 4.4, player.position.z + 1); });
      const glowMats = [[GLASS(), 0, '#ffcf7a', 0.75], [k.M('#fff1c4', { pat: 'none', emissive: '#ffd98a', emissiveIntensity: 0.6, rough: 0.2 }), 0.6, null, 2.4], [k.M('#fff1cf', { pat: 'none', emissive: '#ffe2a8', emissiveIntensity: 0.35 }), 0.35, null, 1.3], [k.M('#fff8dc', { pat: 'none', emissive: '#fff3c0', emissiveIntensity: 0.4 }), 0.4, null, 2.2], [k.M('#fff8dc', { pat: 'none', emissive: '#fff3c0', emissiveIntensity: 0.5 }), 0.5, null, 2.2]];
      const cloudM = k.M('#ffffff', { pat: 'none', emissive: '#dfe8f0', emissiveIntensity: 0.35, flatShading: true });
      const relight = () => { const hr = clockH(); const [a2, b2, t2, name] = phaseAt(hr); nowK = mixK(a2, b2, t2); night = Math.max(0, Math.min(1, (0.75 - nowK.sun) / 0.6)); scene.userData.skyPhase = name; scene.userData.night = night; if (scene.userData.hudTick) scene.userData.hudTick();
        const [r0, s0] = SUNT, f = Math.min(1, Math.max(0, (hr - r0) / (s0 - r0))), up = hr > r0 - 0.3 && hr < s0 + 0.3;
        if (up) { const el = Math.max(0.07, Math.sin(f * Math.PI) * 0.82), az = -1.25 + f * 2.5; sunDir.set(Math.sin(az), el, Math.cos(az) * 0.55 + 0.2).normalize(); } else sunDir.set(-0.35, 0.75, -0.45).normalize();
        U0.sun.value.copy(sunDir); glowMats.forEach(([m, base, col, top]) => { if (col) m.emissive.set(col); m.emissiveIntensity = base + (top - base) * night; m.needsUpdate = m.needsUpdate || false; });
        const shops = myShops; shops.forEach(sr => { let open = true; try { open = window.LIFE ? LIFE.isOpen(sr.est) : true; } catch (e) {} sr.glow.emissiveIntensity = open ? 0.35 + 0.95 * night : 0.02; sr.glow.color.setScalar(open ? 1 : 0.5); sr.openS.visible = open; sr.closedS.visible = !open; }); scene.userData.shopsBuilt = shops;
        cloudM.color.setScalar(0.35 + 0.65 * nowK.sun); cloudM.emissiveIntensity = 0.35 * nowK.sun; nightL.intensity = night * 11; if (LAMP_POOL) LAMP_POOL.opacity = night * 0.5; };
      scene.userData.relight = () => { relight(); apply(weather); };
      // seasonal touches: snow on the ground, autumn leaves, spring blossom
      const deco = k.grp(0, 0, 0, scene);
      if (season === 'winter') { const sm = k.M('#f7fbff', { pat: 'noise', rough: 0.9 }); [[-9, -16], [-14, -22], [18, -30], [-30, 17]].forEach(([x, z]) => { k.S(0.55, sm, x, 0.45, z, deco); k.S(0.4, sm, x, 1.15, z, deco); k.S(0.28, sm, x, 1.65, z, deco); k.K(0.05, 0.22, '#ef8a2c', x, 1.62, z + 0.25, deco, { rx: Math.PI / 2 }); [-0.09, 0.09].forEach(dx => k.S(0.035, '#20313a', x + dx, 1.72, z + 0.24, deco)); colliders.push({ x, z, r: 0.6 }); }); for (let i = 0; i < 40; i++) { const x = -60 + Math.random() * 160, z = -60 + Math.random() * 110; if (z > 2 && z < 14) continue; k.C(1 + Math.random() * 2, 1 + Math.random() * 2, 0.03, sm, x, 0.02, z, deco, { seg: 14 }); } }
      if (season === 'autumn') { const lc = ['#d9644a', '#e3b23c', '#b5523b', '#ef8a2c']; for (let i = 0; i < 120; i++) { const x = -60 + Math.random() * 160, z = -60 + Math.random() * 110; if (z > 3 && z < 13) continue; k.B(0.25, 0.02, 0.18, lc[i % 4], x, 0.03, z, deco, { ry: Math.random() * 3 }); } }
      const apply = kind => { weather = kind; const wet = kind === 'rain', grey = kind === 'rain' || kind === 'cloud' || kind === 'snow';
        const U = skyMesh.material.uniforms, dim = 0.15 + 0.85 * nowK.sun; U.top.value.copy(nowK.top).lerp(new T.Color(kind === 'snow' ? '#c9d3dc' : '#8e9aa6').multiplyScalar(dim), grey ? 0.75 : 0); U.hor.value.copy(nowK.hor).lerp(new T.Color('#cfd6dc').multiplyScalar(dim), grey ? 0.7 : 0);
        U.sunCol.value.copy(nowK.sunC).multiplyScalar(grey ? 0.3 : 1); U.stars.value = nowK.stars && !grey ? 1 : 0; sun.color.copy(nowK.lt); scene.environmentIntensity = env0 * nowK.env;
        sun.intensity = sunI * nowK.sun * (grey ? 0.45 : 1); hemi.intensity = hemiI * nowK.hemi * (grey ? 1.25 : 1); scene.fog.color.copy(nowK.fog).lerp(new T.Color('#c3cad0').multiplyScalar(dim), grey ? 0.8 : 0); scene.fog.near = grey ? 35 : (map.fogNear || 60); scene.fog.far = grey ? 140 : (map.fogFar || 190);
        const show = wet || kind === 'snow' || kind === 'wind' || (kind === 'sun' && (season === 'autumn' || season === 'spring'));
        pts.visible = show && !o.reduceMotion; pm.size = wet ? 0.09 : kind === 'snow' ? 0.22 : 0.2; pm.color.set(wet ? '#cfe3f5' : kind === 'snow' ? '#ffffff' : season === 'spring' ? '#f5b8c8' : season === 'autumn' ? '#e3913c' : '#dfe8d0');
        const wb = $('[data-weather]'); if (wb) { wb.innerHTML = `<span>${KINDS[kind][0]}</span><span class="wx-word"> ${KINDS[kind][1]}</span>`; wb.setAttribute('aria-label', KINDS[kind][1] + '. Tap to change the weather'); }
        if (window.WF_SOUND && WF_SOUND.weather) WF_SOUND.weather(kind); };
      relight(); apply(today); const dnT = setInterval(() => { if (!el.isConnected) return clearInterval(dnT); relight(); apply(weather); }, 6000);
      always.push((dt, t) => { if (!pts.visible) return; const p = player.position; pts.position.set(p.x, 0, p.z); const a = pg.attributes.position.array; const fall = weather === 'rain' ? 16 : weather === 'snow' ? 1.6 : 1.1, drift = weather === 'wind' ? 7 : weather === 'snow' ? 0.6 : 1.2;
        for (let i = 0; i < N; i++) { a[i * 3 + 1] -= fall * dt; a[i * 3] += Math.sin(t * 1.3 + i) * drift * dt * (weather === 'rain' ? 0.1 : 1); if (weather === 'wind') a[i * 3] += drift * dt; if (a[i * 3 + 1] < 0) { a[i * 3 + 1] = 22 + Math.random() * 4; a[i * 3] = (Math.random() - 0.5) * 60; a[i * 3 + 2] = (Math.random() - 0.5) * 60; } if (a[i * 3] > 30) a[i * 3] -= 60; }
        pg.attributes.position.needsUpdate = true; });
      const order2 = ['sun', 'cloud', 'rain', 'wind', 'snow']; const wb = $('[data-weather]');
      if (wb) wb.onclick = () => { const nx = order2[(order2.indexOf(weather) + 1) % order2.length]; apply(nx); scene.userData.tip(`${KINDS[nx][0]} ${KINDS[nx][1]}. ${KINDS[nx][2]}${nx === today ? ' This is today’s weather in Wonderfield.' : ''}`); o.onWeather && o.onWeather(nx); };
      scene.userData.weather = { get kind() { return weather; }, season, today, set: apply };
      const md = $('[data-myday]'); if (md) md.onclick = () => o.onRoutine && o.onRoutine();
      const tick = () => { const el2 = $('.hud-season'); if (!el2 || !el2.isConnected) return clearInterval(clockT); el2.textContent = { winter: '⛄ Winter', spring: '🌸 Spring', summer: '🌻 Summer', autumn: '🍂 Autumn' }[season] + ' · ' + ({ Night: '🌙 Night', Dawn: '🌅 Dawn', Sunrise: '🌅 Sunrise', Daytime: '☀️ Day', Sunset: '🌇 Sunset', Dusk: '🌆 Dusk' }[scene.userData.skyPhase] || '') + ' · 🕒 ' + (() => { let d = new Date(); try { if (window.LIFE && typeof child === 'function' && child()) d = LIFE.now(child()); } catch (e) {} return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()] + ' ' + d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); })() + (window.SIM && SIM.routineNow ? ' · ' + SIM.routineNow()[1] + ' ' + SIM.routineNow()[2] : ''); }; const clockT = setInterval(tick, 3000); setTimeout(tick, 0); scene.userData.hudTick = tick;
      const se = $('.hud-season'); if (se) se.textContent = { winter: '⛄ Winter', spring: '🌸 Spring', summer: '🌻 Summer', autumn: '🍂 Autumn' }[season] + (scene.userData.timeOfDay ? ' · ' + scene.userData.timeOfDay : '');
    }
    scene.userData.setBike = on => { if (!!player.userData.bike === on) return; const P = player.userData.parts; player.userData.bike = on; $('[data-bikeoff]').classList.toggle('hidden', !on); if (scene.userData.rackBike) scene.userData.rackBike.visible = !on;
      if (on) { const bk = bikeMesh(player, 0.33, '#4c8fb5'); player.userData.bikeMesh = bk; if (player.userData.seated) bk.visible = false;
        const hm = k.put(k.G('helmet', () => new T.SphereGeometry(1, 22, 10, 0, Math.PI * 2, 0, Math.PI * 0.52)), k.M('#d9644a', { pat: 'none', rough: 0.35 }), 0, 0.03, -0.01, P.head); hm.scale.set(0.33, 0.33, 0.35); k.B(0.07, 0.03, 0.62, '#f2efe6', 0, 0.33, -0.02, P.head); player.userData.helmet = [hm, P.head.children[P.head.children.length - 1]];
        scene.userData.tip(player.userData.seated ? 'Hand-bike on! Follow the numbered flags along the bike route.' : 'Helmet on! Follow the numbered flags along the bike route. Bikes stay on the pavement and paths here, never the road.'); window.WF_SOUND && WF_SOUND.fx('pop'); }
      else { const bk = player.userData.bikeMesh; if (bk) player.remove(bk); (player.userData.helmet || []).forEach(m => m.parent && m.parent.remove(m)); player.userData.helmet = null; player.userData.bikeMesh = null; scene.userData.tip('Bike parked. You are walking again.'); } };
    $('[data-bikeoff]').onclick = () => scene.userData.setBike(false);
    $('[data-full]').onclick = () => { const f = el.closest('.scene3d') || el; if (document.fullscreenElement) document.exitFullscreen(); else if (f.requestFullscreen) f.requestFullscreen().catch(() => { }); };
    const goSel = $('.hud-go'); if (goSel) goSel.onchange = () => { const v = goSel.value; goSel.value = ''; if (!v) return; if (v.startsWith('door:')) return scene.userData.goDoor(v.slice(5)); if (AREAS[v]) { const fd = $('.hud-fade'); fd.classList.add('on'); setTimeout(() => { teleport(AREAS[v].spawn); fd.classList.remove('on'); scene.userData.tip && scene.userData.tip('You travelled to ' + map.areaName(v) + '.'); }, reduce ? 0 : 320); } else o.onTravel && o.onTravel(v); };
    const colBtn = $('[data-collab]'); if (colBtn) colBtn.onclick = () => { const on = !o.collab.on; o.collab.set(on); colBtn.textContent = on ? '🤝 Playing together' : '🤝 Play together'; colBtn.setAttribute('aria-pressed', on); if (companion) companion.userData.action = { type: 'wave', until: performance.now() / 1000 + 2.4 }; scene.userData.tip(on ? `${o.companionName || 'Your grown-up'} will join in with the activities too.` : `${o.companionName || 'Your grown-up'} is still right here with you, and lets you lead.`); };
    // the grown-up's name floats above them
    let alone = false, leashT = 0, leashTip = 0; const prevPos = new T.Vector3(); const cName = o.companionName || 'Your grown-up';
    const aloneBtn = $('[data-alone]'); if (aloneBtn) aloneBtn.onclick = () => { alone = !alone; aloneBtn.setAttribute('aria-pressed', alone); aloneBtn.textContent = alone ? '♡ Ask ' + cName.split(' (')[0] + ' to come' : '🚶 Go on my own';
      if (!alone && companion) { for (let a = 0; a < 8; a++) { const x = player.position.x + Math.sin(player.rotation.y + Math.PI + a * 0.8) * 1.6, z = player.position.z + Math.cos(player.rotation.y + Math.PI + a * 0.8) * 1.6; if (!compBlocked(x, z, 0.35)) { companion.position.set(x, 0, z); break; } } }
      scene.userData.tip(alone ? `You’re old enough to go out on your own. ${cName} knows where you’re going and you can call them back any time.` : `${cName} is coming with you again.`); };
    scene.userData.alone = () => alone;
    const compLabel = document.createElement('div'); compLabel.className = 'hud-label npc comp-label'; compLabel.textContent = '♡ ' + (o.companionName || 'Your grown-up'); labels.appendChild(compLabel);
    // minimap
    const mm = $('.hud-map'); let mmBase = null;
    if (mm) { const g = mm.getContext('2d'); const sx = v => (v + 85) / 210 * 180, sz = v => (v + 75) / 150 * 130; g.fillStyle = '#cfe3c2'; g.fillRect(0, 0, 180, 130); g.fillStyle = '#7fb7d6'; g.fillRect(sx(-32.5), 0, 5 / 210 * 180, 130); g.fillStyle = '#9aa0a6'; map.roads.forEach(([x0, z0, x1, z1]) => g.fillRect(sx(x0), sz(z0), Math.max(2, sx(x1) - sx(x0)), Math.max(2, sz(z1) - sz(z0)))); g.font = '700 8px system-ui'; g.fillStyle = '#20313a'; Object.entries(AREAS).forEach(([id, a]) => { const e = WD.ENVS.find(x => x.id === id); g.fillText((e ? e.name : id).replace('Adolescent Environment', 'Studio').replace('Town and City', 'Town'), sx(a.c[0]) - 14, sz(a.c[1])); }); mmBase = g.getImageData(0, 0, 180, 130); mm._sx = sx; mm._sz = sz; }
    // input
    const keys = {}; let target = null, onArrive = null, stuck = 0, joy = null;
    const kd = e => { if (!el.isConnected || document.querySelector('.modal')) return; if (['INPUT', 'SELECT', 'TEXTAREA'].includes((e.target.tagName || ''))) return; const kk = e.key.toLowerCase(); if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift'].includes(kk)) { keys[kk] = true; target = null; e.preventDefault(); } if ((kk === 'e' || kk === 'enter') && near) { e.preventDefault(); interact(near); } };
    const ku = e => { keys[e.key.toLowerCase()] = false; };
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
    let yaw = (start[2] || 0) + Math.PI, pitch = o.dest ? 0.4 : 0.52, dist = o.dest ? 10 : 11.5, drag = null;
    const cv = r.domElement; cv.tabIndex = 0; cv.setAttribute('aria-label', o.label || '3D world. Use W A S D or arrow keys to walk, E to interact.');
    cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, moved: 0, id: e.pointerId }; cv.setPointerCapture(e.pointerId); cv.focus({ preventScroll: true }); });
    cv.addEventListener('pointermove', e => { if (!drag || drag.id !== e.pointerId) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY; if (drag.moved > 6) { yaw -= dx * 0.008; pitch = Math.max(0.15, Math.min(1.35, pitch + dy * 0.006)); } });
    cv.addEventListener('pointerup', e => { if (drag && drag.moved <= 6) click(e); drag = null; });
    cv.addEventListener('wheel', e => { e.preventDefault(); dist = Math.max(4, Math.min(22, dist + e.deltaY * 0.01)); }, { passive: false });
    const joyEl = $('.joy'), knob = $('.joy-knob');
    joyEl.addEventListener('pointerdown', e => { joy = { id: e.pointerId, x: 0, z: 0 }; joyEl.setPointerCapture(e.pointerId); moveJoy(e); target = null; });
    joyEl.addEventListener('pointermove', e => { if (joy && joy.id === e.pointerId) moveJoy(e); });
    const endJoy = () => { joy = null; knob.style.transform = ''; }; joyEl.addEventListener('pointerup', endJoy); joyEl.addEventListener('pointercancel', endJoy);
    function moveJoy(e) { const b = joyEl.getBoundingClientRect(); let x = (e.clientX - b.left - b.width / 2) / (b.width / 2), z = (e.clientY - b.top - b.height / 2) / (b.height / 2); const l = Math.hypot(x, z); if (l > 1) { x /= l; z /= l; } if (l < 0.12) { x = 0; z = 0; } else { const ang = Math.atan2(z, x), q = Math.round(ang / (Math.PI / 4)) * (Math.PI / 4); if (Math.abs(ang - q) < 0.2) { const m = Math.min(1, l); x = Math.cos(q) * m; z = Math.sin(q) * m; } } joy.x = x; joy.z = z; knob.style.transform = `translate(${x * 30}px,${z * 30}px)`; }
    const ray = new T.Raycaster(), ndc = new T.Vector2(), ground = new T.Plane(new T.Vector3(0, 1, 0), 0);
    const pickables = spots.map(s => s.obj).concat(npcs.map(n => n.mesh));
    /* ---------- build mode: place, move, turn and remove furniture indoors and things in the garden ---------- */
    const build = o.build ? (() => {
      const items = (o.build.items || []).filter(x => BUILD_CAT[x.type]).map(x => Object.assign({}, x)); const meshes = new Map(); let sel = null, on = false;
      const HOUSE = [[-8, -14, 8, 2], [8.1, -14, 13.6, -6.4]], GARDEN = [-24, -48, 24, 6];
      const inHouse = (x, z) => HOUSE.some(([a, b, c, d]) => x > a + 0.4 && x < c - 0.4 && z > b + 0.4 && z < d - 0.4);
      const inGarden = (x, z) => x > GARDEN[0] && x < GARDEN[2] && z > GARDEN[1] && z < GARDEN[3] && !HOUSE.some(([a, b, c, d]) => x > a - 0.6 && x < c + 0.6 && z > b - 0.6 && z < d + 0.6) && !(z > 3.4 && z < 12.6);
      const blocked = (x, z, r, self) => colliders.some(c => { if (c.build && c.build === self) return false; if (c.r) return Math.hypot(x - c.x, z - c.z) < c.r + r; return x + r > c.x0 && x - r < c.x1 && z + r > c.z0 && z - r < c.z1; });
      const KEEP_CLEAR = [[-4, -6], [4, -6], [0, -10], [0, 1.6], [8.1, -8.2], [-4, -5], [-4, -7], [4, -5], [4, -7], [0, 0.8]]; // doorways and the front door stay walkable
      const clearOfDoors = (x, z, r) => KEEP_CLEAR.every(([dx, dz]) => Math.hypot(x - dx, z - dz) > r + 0.9);
      const ok = (it, x, z) => { const d = BUILD_CAT[it.type]; if (d.segs) return (d.house ? inHouse(x, z) : inHouse(x, z) ? clearOfDoors(x, z, 0.6) : inGarden(x, z)) && !colsFor(it, x, z, it.ry).some(b => colliders.some(c => { if (c.build === it || (c.build && d.house && BUILD_CAT[c.build.type].house)) return false; const mx = (b.x0 + b.x1) / 2, mz = (b.z0 + b.z1) / 2; if (c.r) return Math.hypot(mx - c.x, mz - c.z) < c.r + 0.05; return mx > c.x0 && mx < c.x1 && mz > c.z0 && mz < c.z1; }) || colliders.some(c => c.build !== it && !c.r && c.build && !(d.house && BUILD_CAT[c.build.type].house) && b.x0 < c.x1 - 0.05 && b.x1 > c.x0 + 0.05 && b.z0 < c.z1 - 0.05 && b.z1 > c.z0 + 0.05)); return (d.where === 'in' ? inHouse(x, z) && clearOfDoors(x, z, d.r) : inGarden(x, z)) && !blocked(x, z, d.r, it); };
      // walls, doorways, windows and fences block as thin boxes; they turn in quarter turns
      const colsFor = (it, x = it.x, z = it.z, ry = it.ry || 0) => { const d = BUILD_CAT[it.type], c0 = Math.cos(ry), s0 = Math.sin(ry), along = Math.abs(c0) > 0.5; return d.segs.map(([a2, b2]) => { if (along) { const xa = x + a2 * c0, xb = x + b2 * c0; return { x0: Math.min(xa, xb), x1: Math.max(xa, xb), z0: z - 0.12, z1: z + 0.12, build: it }; } const za = z - a2 * s0, zb = z - b2 * s0; return { x0: x - 0.12, x1: x + 0.12, z0: Math.min(za, zb), z1: Math.max(za, zb), build: it }; }); };
      const snap = () => JSON.stringify(items.map(({ id, type, x, z, ry }) => ({ id, type, x, z, ry }))); const start = snap(); const undo = [], redo = [];
      const restore = json => { [...meshes.values()].forEach(g => { scene.remove(g); X.disposeTree && X.disposeTree(g); }); meshes.clear(); for (let i = colliders.length - 1; i >= 0; i--) if (colliders[i].build) colliders.splice(i, 1); items.length = 0; JSON.parse(json).forEach(it => { items.push(it); make(it); }); select(null); save(); };
      const remember = () => { undo.push(snap()); if (undo.length > 40) undo.shift(); redo.length = 0; };
      const ring = new T.Mesh(new T.TorusGeometry(1, 0.05, 6, 40), new T.MeshBasicMaterial({ color: 0xf2c94c })); ring.rotation.x = -Math.PI / 2; ring.visible = false; scene.add(ring);
      const make = it => { const d = BUILD_CAT[it.type]; if (!d) return null; const g = k.grp(it.x, 0, it.z, scene, it.ry || 0); d.make(g); g.userData.buildItem = it; meshes.set(it, g); if (d.segs) colliders.push(...colsFor(it)); else if (!d.walk) colliders.push({ x: it.x, z: it.z, r: d.r, build: it }); return g; };
      const syncCol = it => { const d = BUILD_CAT[it.type]; if (d.segs) { for (let i = colliders.length - 1; i >= 0; i--) if (colliders[i].build === it) colliders.splice(i, 1); colliders.push(...colsFor(it)); return; } const c = colliders.find(c2 => c2.build === it); if (c) { c.x = it.x; c.z = it.z; } };
      const save = () => o.build.save(items.map(({ id, type, x, z, ry }) => ({ id, type, x: +x.toFixed(2), z: +z.toFixed(2), ry: +(ry || 0).toFixed(3) })));
      items.forEach(make);
      const panel = document.createElement('div'); panel.className = 'build-panel hidden'; hud.appendChild(panel);
      let tab = 'in';
      const draw = () => { const cat = Object.entries(BUILD_CAT).filter(([, d]) => d.where === tab);
        panel.innerHTML = `<div class="bp-tabs"><button data-tab="in" class="${tab === 'in' ? 'on' : ''}">🛋 Inside</button><button data-tab="out" class="${tab === 'out' ? 'on' : ''}">🌳 Garden</button><button data-tab="any" class="${tab === 'any' ? 'on' : ''}">🧱 Walls, doors, windows</button>${scene.userData.decor ? `<button data-tab="deco" class="${tab === 'deco' ? 'on' : ''}">🎨 House front, walls, floors</button>` : ''}<button data-undo ${undo.length ? '' : 'disabled'} aria-label="Undo">↶</button><button data-redo ${redo.length ? '' : 'disabled'} aria-label="Redo">↷</button><button data-reset title="Put everything back how it was when you opened Build">⟲ Reset</button><button data-done class="bp-done">✓ Done</button></div>
          <div class="bp-items">${cat.map(([key, d]) => { const left = spare(key); return `<button data-add="${key}" title="${d.name}" class="${left === 0 ? 'none-left' : ''}"><span>${d.emoji}</span>${d.name}${left == null ? '' : `<small>${left ? left + ' to place' : 'Order more'}</small>`}</button>`; }).join('')}</div>${o.build.owned ? '<div class="bp-sel smallprint">Place the things you own. Order more on the 🖥 computer in your bedroom.</div>' : ''}
          ${sel ? `<div class="bp-sel"><strong>${BUILD_CAT[sel.type].emoji} ${BUILD_CAT[sel.type].name}</strong><span class="smallprint">Tap the floor to move it</span><button data-n="-1,0" aria-label="Move left">◀</button><button data-n="0,-1" aria-label="Move back">▲</button><button data-n="0,1" aria-label="Move forward">▼</button><button data-n="1,0" aria-label="Move right">▶</button><button data-turn>⟳ Turn</button><button data-del>🗑 Remove</button></div>` : `<div class="bp-sel smallprint">${tab === 'in' ? 'Add furniture inside the house.' : tab === 'any' ? 'Add walls, doorways, windows and fences inside or in the garden. Doorways have an open door you can walk through.' : 'Add things to the garden around your house.'} Tap something you placed to move, turn or remove it.</div>`}`;
        if (tab === 'deco') { const SW = { wall: ['#f4ead8', '#fbf8f2', '#d9e8f2', '#e2f0d9', '#f7dde3', '#fbe8c0', '#e6dcf2', '#cfe3e0'], floor: ['#c9a77a', '#a8794f', '#e2c9a0', '#8a6a4a', '#d8d4cc'], bed: ['#b9a6d6', '#e0849a', '#4c8fb5', '#6aa36f', '#e3b23c', '#d9644a', '#f2efe6', '#20313a'] }; SW.back = SW.bed; SW.living = SW.bed;
          const rows = [['wall', 'Wall paint (every room)'], ['floor', 'Wooden floor'], ['bed', 'Bedroom rug'], ['back', 'Playroom rug'], ['living', 'Living room rug']];
          panel.querySelector('.bp-items').innerHTML = rows.map(([key, lab]) => `<div class="bp-deco"><span class="smallprint">${lab}</span><span>${SW[key].map(c => `<button class="swatch" data-deco="${key}" data-c="${c}" style="background:${c};width:28px;height:28px;border-radius:50%;border:2px solid #20313a" aria-label="${lab} ${c}"></button>`).join('')}</span></div>`).join('');
          panel.querySelector('.bp-items').insertAdjacentHTML('afterbegin', `<div class="bp-deco"><span class="smallprint">Front of the house</span><span>${Object.entries(FACADES).map(([fk, [lab2, c2, pt]]) => `<button class="swatch" data-fac="${fk}" title="${lab2}" aria-label="Front of the house: ${lab2}" style="width:28px;height:28px;border-radius:6px;border:2px solid #20313a;background:${pt === 'brick' ? `repeating-linear-gradient(0deg,${c2} 0 5px,#e9e2d6 5px 6px)` : c2}"></button>`).join('')}</span></div>`);
          panel.querySelectorAll('[data-fac]').forEach(b => b.onclick = () => { const d = scene.userData.setFacade && scene.userData.setFacade(b.dataset.fac); if (d) { o.build.saveDecor && o.build.saveDecor(Object.assign({}, d)); sfxW('pop'); o.build.onChange && o.build.onChange('add', FACADES[b.dataset.fac][0].toLowerCase() + ' front'); } });
          const sm = panel.querySelector('.bp-sel'); if (sm) sm.textContent = 'Pick the front of your house, and colours for your walls, floor and rugs. They save straight away.';
          panel.querySelectorAll('[data-deco]').forEach(b => b.onclick = () => { const d = scene.userData.decor(b.dataset.deco, b.dataset.c); o.build.saveDecor && o.build.saveDecor(Object.assign({}, d)); sfxW('pop'); o.build.onChange && o.build.onChange('add', 'new ' + b.dataset.deco + ' colour'); }); }
        panel.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; draw(); });
        panel.querySelector('[data-done]').onclick = () => toggle(false);
        panel.querySelector('[data-undo]').onclick = () => { if (!undo.length) return; redo.push(snap()); restore(undo.pop()); };
        panel.querySelector('[data-redo]').onclick = () => { if (!redo.length) return; undo.push(snap()); restore(redo.pop()); };
        panel.querySelector('[data-reset]').onclick = () => { remember(); restore(start); tipMsg('Back to how it was when you started building.'); };
        panel.querySelectorAll('[data-add]').forEach(b => b.onclick = () => add(b.dataset.add));
        if (sel) { panel.querySelector('[data-turn]').onclick = () => { const d = BUILD_CAT[sel.type], nr = ((sel.ry || 0) + (d.segs ? Math.PI / 2 : Math.PI / 4)) % (Math.PI * 2); if (d.segs && !ok(Object.assign({}, sel, { ry: nr }), sel.x, sel.z)) { tipMsg('There isn’t room to turn it here. Move it first.'); sfxW('tryAgain'); return; } remember(); sel.ry = nr; meshes.get(sel).rotation.y = sel.ry; syncCol(sel); save(); };
          panel.querySelector('[data-del]').onclick = () => { remember(); const g = meshes.get(sel); scene.remove(g); X.disposeTree && X.disposeTree(g); meshes.delete(sel); const ci = colliders.findIndex(c => c.build === sel); if (ci >= 0) colliders.splice(ci, 1); items.splice(items.indexOf(sel), 1); select(null); save(); o.build.onChange && o.build.onChange('remove'); };
          panel.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { const [dx, dz] = b.dataset.n.split(',').map(Number); moveTo(sel.x + dx * 0.5, sel.z + dz * 0.5); }); } };
      const tipMsg = m => scene.userData.tip && scene.userData.tip(m);
      const spare = type => { if (!o.build.owned || BUILD_CAT[type].free) return null; const own = o.build.owned()[type] || 0; return Math.max(0, own - items.filter(x => x.type === type).length); };
      const select = it => { sel = it; ring.visible = !!it; if (it) { const d = BUILD_CAT[it.type]; ring.scale.setScalar(d.segs ? 1.2 : d.r + 0.25); ring.position.set(it.x, 0.08, it.z); } draw(); };
      const moveTo = (x, z) => { x = Math.round(x * 2) / 2; z = Math.round(z * 2) / 2; if (!ok(sel, x, z)) { tipMsg(BUILD_CAT[sel.type].segs ? 'That won’t fit there. Walls stay inside the house or garden and can’t go through furniture or other walls.' : BUILD_CAT[sel.type].where === 'in' ? 'That won’t fit there. Indoor things go inside the house, away from walls, doorways and other things, so everyone can still walk through.' : 'That won’t fit there. Garden things go around the house, off the road and away from other things.'); sfxW('tryAgain'); return; } remember(); sel.x = x; sel.z = z; meshes.get(sel).position.set(x, 0, z); ring.position.set(x, 0.08, z); syncCol(sel); save(); sfxW('pop'); };
      const sfxW = n => window.WF_SOUND && WF_SOUND.fx(n);
      const add = type => { const d = BUILD_CAT[type]; const dest = !d.segs && o.build.deliverTo ? o.build.deliverTo(type) : null; const p = dest && ROOMS[dest] ? { x: ROOMS[dest][1], z: ROOMS[dest][2] } : player.position; if (spare(type) === 0) { tipMsg(`You have placed every ${d.name.toLowerCase()} you own. Order another on the home computer in your bedroom.`); sfxW('tryAgain'); o.build.order && o.build.order(type); return; } const it = { id: Math.random().toString(36).slice(2, 9), type, x: 0, z: 0, ry: 0 };
        let spot = null; for (let rr = 1.5; rr < 14 && !spot; rr += 0.5) for (let a = 0; a < 16 && !spot; a++) { const x = Math.round((p.x + Math.sin(player.rotation.y + a / 16 * Math.PI * 2) * rr) * 2) / 2, z = Math.round((p.z + Math.cos(player.rotation.y + a / 16 * Math.PI * 2) * rr) * 2) / 2; if (ok(it, x, z)) spot = [x, z]; }
        if (!spot) { tipMsg(d.segs ? 'There’s no room for that next to you. Walk somewhere with more space.' : d.where === 'in' ? 'Walk into the house first, then add furniture.' : 'Walk into the garden first, then add garden things.'); sfxW('tryAgain'); return; }
        if (items.length >= 60) { tipMsg('That’s a lot of things! Remove something first.'); return; }
        remember(); it.x = spot[0]; it.z = spot[1]; items.push(it); make(it); select(it); save(); sfxW('pop'); o.build.onChange && o.build.onChange('add', d.name); };
      const toggle = v => { on = v; panel.classList.toggle('hidden', !on); const bb = hud.querySelector('[data-build]'); bb.setAttribute('aria-pressed', on); bb.textContent = on ? '🛠 Building…' : '🛠 Build'; if (!on) select(null); else { draw(); tipMsg('Build mode: choose something to add, or tap a thing you placed.'); } o.build.onChange && o.build.onChange(on ? 'start' : 'stop'); };
      hud.querySelector('[data-build]').onclick = () => toggle(!on);
      return { get on() { return on; }, click(e) { const b = cv.getBoundingClientRect(); ndc.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); ray.setFromCamera(ndc, cam);
          const hit = ray.intersectObjects([...meshes.values()], true)[0]; if (hit) { let m = hit.object; while (m && !m.userData.buildItem) m = m.parent; if (m) return select(m.userData.buildItem); }
          const pt = new T.Vector3(); if (sel && ray.ray.intersectPlane(ground, pt)) moveTo(pt.x, pt.z); else if (!sel && ray.ray.intersectPlane(ground, pt)) walkTo(pt, null); } };
    })() : null;
    function click(e) {
      if (build && build.on) return build.click(e);
      const b = cv.getBoundingClientRect(); ndc.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); ray.setFromCamera(ndc, cam);
      const hit = ray.intersectObjects(pickables, true)[0];
      if (hit) { let m = hit.object; while (m && !m.userData.pick) m = m.parent; if (m) { const it = m.userData.pick; return walkTo(it.stand ? (typeof it.stand === 'function' ? it.stand() : it.stand) : m.position, () => interact(it)); } }
      const p = new T.Vector3(); if (ray.ray.intersectPlane(ground, p)) walkTo(p, null);
    }
    let route = [];
    // clicked walks stay on the pavement and cross the main road at the zebra crossing, waiting for the green person
    function walkTo(p, cb) { route = []; stuck = 0; const pp = player.position, sig = scene.userData.signal;
      if (sig && !o.inside && !o.dest && pp.x > -78 && pp.x < 118 && p.x > -78 && p.x < 118) { const sd = z => z < 8 ? 3.9 : 12.2, a = sd(pp.z), b = sd(p.z), xc = (sig.zone[0] + sig.zone[1]) / 2;
        if (pp.z > 4.6 && pp.z < 11.4) route.push(new T.Vector3(pp.x, 0, a));
        if (a !== b && (Math.abs(p.z - 8) < 30 || Math.abs(pp.z - 8) < 30)) { if (Math.abs(pp.z - a) < 5) route.push(new T.Vector3(pp.x, 0, a)); route.push(new T.Vector3(xc - 0.8, 0, a)); const w = new T.Vector3(xc - 0.8, 0, b); route.push(Object.assign(w, { wait: true })); if (Math.abs(p.z - b) < 5) route.push(new T.Vector3(p.x, 0, b)); }
        else if (p.z > 4.6 && p.z < 11.4) route.push(new T.Vector3(p.x, 0, a)); }
      // indoors at home: go room to room through the doorways instead of into walls
      if (!o.inside && !o.dest) { const inH = q => q.x > -8.4 && q.x < 8.4 && q.z > -14.4 && q.z < 2.1, room = q => !inH(q) ? 'out' : q.z > -6 ? 'F' : q.x < 0 ? 'L' : 'R';
        const a = room(pp), b = room(p); if (a !== b && (a !== 'out' || b !== 'out')) { const V = (x, z) => new T.Vector3(x, 0, z); const DW = { F: { L: [V(-4, -5.0), V(-4, -7.0)], R: [V(4, -5.0), V(4, -7.0)], out: [V(0, 0.8), V(0, 3.4)] }, L: { R: [V(-1.0, -10), V(1.0, -10)] }, R: { L: [V(1.0, -10), V(-1.0, -10)] } };
          const hop = (x, y) => DW[x] && DW[x][y] ? DW[x][y] : DW[y] && DW[y][x] ? DW[y][x].slice().reverse() : null; const path = [];
          const steps = a === 'out' ? ['out', 'F', b] : b === 'out' ? [a, 'F', 'out'] : [a, b]; for (let i = 0; i < steps.length - 1; i++) { if (steps[i] === steps[i + 1]) continue; const h = hop(steps[i], steps[i + 1]) || (steps[i] !== 'F' && steps[i + 1] !== 'F' ? [...hop(steps[i], 'F'), ...hop('F', steps[i + 1])] : []); path.push(...h); }
          if (path.length) { route = route.filter(r => r.z < 4.6 || r.z > 11.4 ? true : false); route.push(...path); } } }
      // the village and the farm: find a way round the cottages, trees and fences
      if (!o.inside && !o.dest && !route.length && pp.x < -22 && p.x < -22 && pp.z < -6 && p.z < -6 && pp.z > -66 && p.z > -66) { const nv = scene.userData.villageNav || (scene.userData.villageNav = navGrid(colliders, [-114, -66, -22, -6], 0.6, 0.3)); const pts = nv.path(pp.x, pp.z, p.x, p.z); if (pts) pts.slice(0, -1).forEach(([x, z]) => route.push(new T.Vector3(x, 0, z))); }
      // outdoors: if something is in the way (a fence, the swings, a bench), find a way round it
      if (!o.inside && !o.dest && !route.length && Math.hypot(p.x - pp.x, p.z - pp.z) < 70) { const m = 5, bx = [Math.min(pp.x, p.x) - m, Math.min(pp.z, p.z) - m, Math.max(pp.x, p.x) + m, Math.max(pp.z, p.z) + m]; const nv = navGrid(colliders.filter(c => c.r != null ? c.x > bx[0] - 3 && c.x < bx[2] + 3 && c.z > bx[1] - 3 && c.z < bx[3] + 3 : c.x1 > bx[0] && c.x0 < bx[2] && c.z1 > bx[1] && c.z0 < bx[3]), bx, 0.35, 0.3); const pts = nv.path(pp.x, pp.z, p.x, p.z); if (pts && pts.length > 1) pts.slice(0, -1).forEach(([x, z]) => route.push(new T.Vector3(x, 0, z))); }
      // indoors and at destinations: find a way round the furniture, shelves and counters instead of walking into them
      if ((o.inside || o.dest) && !route.length && map && map.bounds) { const bb = map.bounds; const nv = navGrid(colliders, [bb[0], bb[1], bb[2], bb[3] + 0.8], 0.25, 0.32); const pts = nv.path(pp.x, pp.z, p.x, p.z); if (pts) pts.slice(0, -1).forEach(([x, z]) => route.push(new T.Vector3(x, 0, z))); }
      route.push(new T.Vector3(p.x, 0, p.z)); target = route.shift(); onArrive = route.length ? null : cb; walkCb = cb; }
    let walkCb = null;
    scene.userData.teleport = s => teleport(s);
    /* journey guide: a glowing beacon at the destination, a chip with the distance, arrival check */
    let guideTo = null; const beacon = k.grp(0, 0, 0, scene); beacon.visible = false;
    { const gm = k.M('#ffd36b', { pat: 'none', transparent: true, opacity: 0.3, depthWrite: false }); k.C(0.55, 0.55, 26, gm, 0, 0, 0, beacon, { seg: 16, cast: false }); k.TOR(0.9, 0.09, k.M('#e3b23c', { pat: 'none' }), 0, 0.08, 0, beacon, { rx: Math.PI / 2 }); const ar = k.K(0.45, 0.9, k.M('#d9644a', { pat: 'none' }), 0, 3.2, 0, beacon, { rx: Math.PI }); beacon.userData.arrow = ar; }
    const gEl = document.createElement('div'); gEl.className = 'hud-guide hidden'; gEl.setAttribute('aria-live', 'polite'); hud.appendChild(gEl);
    scene.userData.guide = (x, z, label, cb) => { guideTo = x == null ? null : { x, z, label, cb }; beacon.visible = !!guideTo; gEl.classList.toggle('hidden', !guideTo); if (!guideTo) return; beacon.position.set(x, 0, z); gEl.innerHTML = `🧭 <span>${label}</span> <b></b><button aria-label="Stop the journey">✕</button>`; gEl.querySelector('button').onclick = () => scene.userData.guide(null); scene.userData.tip && scene.userData.tip(`Head for the gold light: ${label}. Your grown-up is right behind you.`); };
    always.push((dt, t) => { if (!guideTo) return; const p = player.position, d = Math.hypot(p.x - guideTo.x, p.z - guideTo.z); const b = gEl.querySelector('b'); if (b) b.textContent = Math.round(d) + ' m'; if (beacon.userData.arrow) beacon.userData.arrow.position.y = 3.2 + (reduce ? 0 : Math.sin(t * 3) * 0.25);
      if (d < 2.2 && !scene.userData.riding) { const g = guideTo; scene.userData.guide(null); window.WF_SOUND && WF_SOUND.fx('discover'); g.cb && g.cb(); } });
    scene.userData.journey = j => { if (j.companion) { setCompanion(j.companion);  }
      const tg = j.spot && spots.find(s => s.key === j.spot), A = AREAS[j.area] || AREAS.town; let dx = tg ? tg.stand.x : A.spawn[0], dz = tg ? tg.stand.z : A.spawn[1]; if (!tg && dz > 4.2 && dz < 11.8) dz = 4.0;
      const go2 = () => scene.userData.guide(dx, dz, j.label, j.onArrive); teleport(AREAS.home.spawn);
      if (j.mode === 'bike') { scene.userData.setBike(true); return setTimeout(go2, 1800); }
      if (j.mode === 'car' && scene.userData.drive) { const ca = { village: 'village', neighbourhood: 'neighbourhood', town: 'town', world: 'neighbourhood', garden: 'village' }[j.area] || 'town'; teleport(scene.userData.carStand ? scene.userData.carStand() : [-10.6, -1.4, Math.PI]); return scene.userData.drive(ca, () => setTimeout(go2, 1500)); }
      if (j.mode === 'bus' && scene.userData.bus) { const stops = BUS_STOPS.filter(s => s[0] !== 'home'); const st = stops.reduce((a2, s) => Math.abs(s[2] - dx) < Math.abs(a2[2] - dx) ? s : a2); const dir = st[2] > -25 ? 1 : -1; teleport([-25 + 1.6 * dir, dir > 0 ? 4.0 : 12.0, dir > 0 ? Math.PI : 0]); scene.userData.tip && scene.userData.tip(`Wait at the Home Street stop for the bus to ${st[1]}.`); scene.userData.bus.ride('home', st[0], () => setTimeout(go2, 1200)); return; }
      go2(); };
    function groundAt(x, z) { for (const h of scene.userData.heights || []) { const y = h(x, z); if (y != null) return y; } return 0; }
    function teleport(s) { player.position.set(s[0], 0, s[1]); player.rotation.y = s[2] || 0; yaw = (s[2] || 0) + Math.PI; target = null; if (companion) companion.position.set(s[0] + 1.2, 0, s[1] + 1.2); }
    function interact(it) { target = null; if (scene.userData.riding) return; if (it.use) return it.use(); if (it.portal) return o.onTravel && o.onTravel(it.portal); if (it.visitor) { it.mesh.userData.action = { type: 'wave', until: performance.now() / 1000 + 2.4 }; return o.onVisitor && o.onVisitor(it.visitor); } if (it.npc) { it.mesh.userData.action = { type: 'wave', until: performance.now() / 1000 + 2.4 }; return o.onTalk && o.onTalk(it.npc, it.env); } o.onSpot && o.onSpot(it.env, it.spot); }
    // collision
    const R = 0.38;
    let npcSoft = 0; function collide(p) { for (const c of colliders) { if (c.npc && npcSoft > 0.35) continue; if (c.r) { const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz); if (d < c.r + R && d > 0.0001) { p.x = c.x + dx / d * (c.r + R); p.z = c.z + dz / d * (c.r + R); } continue; } const cx = Math.max(c.x0, Math.min(p.x, c.x1)), cz = Math.max(c.z0, Math.min(p.z, c.z1)); const dx = p.x - cx, dz = p.z - cz, d2 = dx * dx + dz * dz; if (d2 < R * R) { if (d2 > 1e-6) { const d = Math.sqrt(d2); p.x = cx + dx / d * R; p.z = cz + dz / d * R; } else { const pen = [p.x - c.x0, c.x1 - p.x, p.z - c.z0, c.z1 - p.z]; const i = pen.indexOf(Math.min(...pen)); if (i === 0) p.x = c.x0 - R; else if (i === 1) p.x = c.x1 + R; else if (i === 2) p.z = c.z0 - R; else p.z = c.z1 + R; } } } const b = map.bounds; p.x = Math.max(b[0], Math.min(b[2], p.x)); p.z = Math.max(b[1], Math.min(b[3], p.z)); }
    // per frame
    let near = null, area = null, tWalk = 0; const v3 = new T.Vector3(), camPos = new T.Vector3(), camLook = new T.Vector3();
    let curPitch = pitch, curDist = dist; let occl = null; const camDir = new T.Vector3(), camRay = new T.Raycaster();
    const reduce = !!o.reduceMotion, calm = !!o.lowStim;
    function frame(dt, t) {
      X.fit(r, cam, el);
      // movement input
      let mx = 0, mz = 0;
      if (keys.w || keys.arrowup) mz -= 1; if (keys.s || keys.arrowdown) mz += 1; if (keys.a || keys.arrowleft) mx -= 1; if (keys.d || keys.arrowright) mx += 1;
      if (joy) { mx += joy.x; mz += joy.z; }
      const riding = scene.userData.riding; if (riding) { mx = mz = 0; target = null; onArrive = null; const rp = riding.pos(); player.position.set(rp.x, riding.park ? rp.y : 0, rp.z); }
      const fwd = new T.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)), right = new T.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
      let dir = new T.Vector3(); if (mx || mz) dir.addScaledVector(right, mx).addScaledVector(fwd, -mz);
      else if (target) { const sg = scene.userData.signal; if (target.wait && sg && !sg.walk && Math.abs(player.position.z - 8) > 3.4) { dir.set(0, 0, 0); if (!target.told) { target.told = 1; scene.userData.tip('🔴 Waiting on the pavement for the little green person…'); } } else { dir.subVectors(target, player.position); dir.y = 0; } const d = Math.hypot(target.x - player.position.x, target.z - player.position.z);
        if (d < (onArrive ? 1.4 : route.length ? 0.5 : 0.3)) { if (route.length) { target = route.shift(); if (!route.length) onArrive = walkCb; } else { target = null; dir.set(0, 0, 0); const cb = onArrive; onArrive = null; cb && cb(); } } }
      const moving = dir.lengthSq() > 0.0001; const running = !!(keys.shift || (joy && Math.hypot(joy.x, joy.z) > 0.92)); const speed = player.userData.bike ? (running ? 9 : 7.2) : o.player && o.player.mobility === 'wheelchair' ? 4.6 : (running ? 6.4 : 4.2);
      if (moving) { dir.normalize(); const before = player.position.clone(); prevPos.copy(before); player.position.addScaledVector(dir, speed * dt); collide(player.position); const ang = Math.atan2(dir.x, dir.z); let da = ang - player.rotation.y; while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2; player.rotation.y += da * Math.min(1, dt * 12); const gotV = before.distanceTo(player.position); if (gotV < speed * dt * 0.35) npcSoft += dt; else if (npcSoft > 0.35) npcSoft = Math.max(0, npcSoft - dt * 0.3); else npcSoft = 0; if (target) { if (gotV < speed * dt * 0.2) { stuck += dt; if (stuck > 1.6) { target = null; onArrive = null; } } else stuck = 0; } tWalk += dt; } else tWalk = 0;
      // younger explorers stay close to their grown-up outdoors: they can't run off on their own
      if (moving && companion && !alone && !riding && !o.canGoAlone && !compPost && !(o.inside)) { const cp = companion.position, now = Math.hypot(player.position.x - cp.x, player.position.z - cp.z);
        if (now > 6.5) { const prev = prevPos; if (now > Math.hypot(prev.x - cp.x, prev.z - cp.z)) { player.position.x = prev.x; player.position.z = prev.z; target = null; onArrive = null; leashT += dt;
          if (t - leashTip > 7) { leashTip = t; scene.userData.tip(`Wait for ${cName}! Younger explorers stay close to their grown-up when they’re out.`); }
          if (leashT > 1.6) { leashT = 0; for (let a = 0; a < 8; a++) { const x = player.position.x + Math.sin(player.rotation.y + Math.PI + a * 0.8) * 1.6, z = player.position.z + Math.cos(player.rotation.y + Math.PI + a * 0.8) * 1.6; if (!compBlocked(x, z, 0.35)) { cp.set(x, 0, z); break; } } } } } else leashT = 0; }
      if (player.userData.sitting && Math.hypot(player.position.x - player.userData.sitting.x, player.position.z - player.userData.sitting.z) > 0.08) { player.userData.sitting = null; ['legL', 'legR', 'kneeL', 'kneeR'].forEach(n => { const q = player.userData.parts && player.userData.parts[n]; if (q) q.rotation.x = 0; }); }
      if (player.userData.lying && moving) { const ly = player.userData.lying; player.userData.lying = null; player.rotation.x = 0; player.position.set(ly.out[0], 0, ly.out[1]); }
      if (!riding && !player.userData.lying) { player.position.y = groundAt(player.position.x, player.position.z) - (player.userData.sitting ? 0.1 : 0); if (companion) companion.position.y = groundAt(companion.position.x, companion.position.z); }
      animateWalk(player, moving ? tWalk : 0, t, dt, running ? 'run' : (moving ? 'walk' : 'idle')); if (!reduce) X.life(player, t, dt, moving);
      if (companion) companion.visible = !riding && !alone && player.visible !== false;
      if (companion && !riding && !alone) { const cp = companion.position, pp = player.position;
        // indoors (a shop, or inside the house) the grown-up stops following: they wait at their own spot and get on with things
        const room = o.inside ? 'inside' : (hidden.roof.find(h => pp.x > h.x0 && pp.x < h.x1 && pp.z > h.z0 && pp.z < h.z1) || null);
        if (room !== compRoom) { compPath = room === 'inside' ? [] : [pp.clone()]; compRoom = room; compPost = null; if (room === 'inside') compPost = new T.Vector3(compStart.x + 1.6, 0, compStart.z - 0.6); else if (room) { const c = [[room.x0 + 1.3, room.z1 - 1.3], [room.x1 - 1.3, room.z1 - 1.3], [room.x0 + 1.3, room.z0 + 1.3], [room.x1 - 1.3, room.z0 + 1.3]].find(([x, z]) => !compBlocked(x, z, 0.45)); compPost = c ? new T.Vector3(c[0], 0, c[1]) : cp.clone(); } }
        while (compPath.length && Math.hypot(compPath[0].x - cp.x, compPath[0].z - cp.z) < 0.45) compPath.shift();
        const goal = compPath[0] || compPost || v3.copy(pp).add(new T.Vector3(Math.sin(player.rotation.y + 2.4) * 1.4, 0, Math.cos(player.rotation.y + 2.4) * 1.4));
        if (!compPost && cp.distanceTo(pp) > 14) { for (let a = 0; a < 8; a++) { const x = pp.x + Math.sin(player.rotation.y + Math.PI + a * 0.8) * 1.6, z = pp.z + Math.cos(player.rotation.y + Math.PI + a * 0.8) * 1.6; if (!compBlocked(x, z, 0.35)) { cp.set(x, 0, z); break; } } }
        const d = Math.hypot(goal.x - cp.x, goal.z - cp.z); let cm = d > 0.3;
        if (cm) { const base = Math.atan2(goal.x - cp.x, goal.z - cp.z), step = Math.min(d, speed * (cp.distanceTo(pp) > 3 ? 1.5 : 1.05) * dt); /* the grown-up speeds up to catch up instead of trailing behind */ let moved = false; const inBlk = compBlocked(cp.x, cp.z, 0.3);
          for (const off of [0, 0.5, -0.5, 1.0, -1.0, 1.5, -1.5, 2.1, -2.1]) { const a = base + (compSide || 1) * off, nx = cp.x + Math.sin(a) * step, nz = cp.z + Math.cos(a) * step; if (inBlk || !compBlocked(nx, nz, 0.32)) { cp.x = nx; cp.z = nz; companion.rotation.y = a; moved = true; if (off) compSide = off > 0 ? (compSide || 1) : -(compSide || 1); break; } }
          if (!moved) { compStuck += dt; cm = false; if (compStuck > 1.5) { compSide = -(compSide || 1); compStuck = 0; } } else compStuck = 0; }
        else if (compPost) companion.rotation.y += (Math.atan2(pp.x - cp.x, pp.z - cp.z) - companion.rotation.y) * Math.min(1, dt * 2);
        animateWalk(companion, cm ? t : 0, t, dt, cm ? 'walk' : 'idle'); if (!reduce) X.life(companion, t, dt, cm); }
      // area and roofs
      const p = player.position; let a = null; for (const [id, A] of Object.entries(map.areas || {})) if (Math.hypot(p.x - A.c[0], p.z - A.c[1]) < A.r) { a = id; break; }
      if (a !== area) { area = a; areaEl.textContent = map.areaName(a); o.onArea && o.onArea(a); }
      let inside = false; hidden.roof.forEach(h => { const inn = p.x > h.x0 && p.x < h.x1 && p.z > h.z0 && p.z < h.z1; h.obj.visible = !inn; if (inn) inside = true; });
      // camera
      const cv2 = scene.userData.camOverride; const inShop = !!o.inside; curPitch += ((cv2 ? cv2.pitch : inShop ? Math.min(1.0, Math.max(pitch, 0.78)) : inside ? Math.max(pitch, 1.05) : pitch) - curPitch) * Math.min(1, dt * 4); curDist += ((cv2 ? cv2.dist : inShop ? Math.min(dist, 8.2) : inside ? Math.min(dist, 11) : dist) - curDist) * Math.min(1, dt * 4); if (cv2 && cv2.yaw != null) yaw += (cv2.yaw - yaw) * Math.min(1, dt * 3);
      const lk = cv2 && cv2.look; const lx = lk ? lk[0] : p.x, ly = lk ? lk[1] : 1.1, lz = lk ? lk[2] : p.z; // a job can point the camera at what you are working on
      camLook.set(lx, ly, lz);
      camPos.set(lx + Math.sin(yaw) * Math.cos(curPitch) * curDist, ly + Math.sin(curPitch) * curDist, lz + Math.cos(yaw) * Math.cos(curPitch) * curDist);
      // keep walls and big buildings from coming between the camera and the child
      if (!o.inside && !inside && !(build && build.on)) { if (!occl) { occl = []; const bb = new T.Box3(), sz = new T.Vector3(); scene.updateMatrixWorld(true); scene.traverse(m => { if (!m.isMesh || m.isInstancedMesh || m === player || (m.material && m.material.transparent && m.material.opacity < 0.15)) return; let q = m; while (q) { if (q === player || q === companion || (q.userData && (q.userData.parts || q.userData.dynamic))) return; q = q.parent; } bb.setFromObject(m); bb.getSize(sz); if (sz.y > 2.4 && Math.max(sz.x, sz.z) > 2.2 && bb.min.y < 3) occl.push(m); }); }
        camDir.copy(camPos).sub(camLook); const L = camDir.length(); camDir.divideScalar(L); camRay.set(camLook, camDir); camRay.far = L; const hit = camRay.intersectObjects(occl, false)[0]; if (hit && hit.distance > 0.8) camPos.copy(camLook).addScaledVector(camDir, Math.max(1.2, hit.distance - 0.35)); }
      if (reduce) cam.position.copy(camPos); else cam.position.lerp(camPos, Math.min(1, dt * 6)); cam.lookAt(camLook);
      sun.position.set(p.x + sunDir.x * 80, sunDir.y * 80, p.z + sunDir.z * 80); sun.target.position.set(p.x, 0, p.z); skyMesh.position.copy(cam.position);
      // nearest interactable
      let best = null, bd = 2.6; for (const s of (scene.userData.workMode ? [] : spots)) { const d = Math.hypot(p.x - s.stand.x, p.z - s.stand.z); if (d < bd) { bd = d; best = s; } } for (const n of npcs) { const st = n.stand(); const d = Math.hypot(p.x - st.x, p.z - st.z); if (d < bd) { bd = d; best = n; } } for (const n of uses) { const d = Math.hypot(p.x - n.stand.x, p.z - n.stand.z); if (d < bd) { bd = d; best = n; } } if (scene.userData.riding || (player.userData.bike && best && best.use && best.icon === '🚲')) best = null;
      if (best !== near) { near = best; if (near) { act.textContent = near.use ? `${near.icon} ${near.verb}` : near.portal ? (near.env !== 'portal' ? `🚪 Go into the ${near.label.toLowerCase()}` : near.spot === 'exit' ? `🚪 Go back out to the ${near.label.toLowerCase()}` : `✈ Travel to ${near.label}`) : near.npc ? `💬 Talk to ${near.name}` : goesIn(near) ? `🚪 Go into the ${near.label.toLowerCase()}` : `✧ ${near.found ? 'Look again at' : 'Discover'} ${near.label}`; act.classList.remove('hidden'); act.onclick = () => interact(near); } else act.classList.add('hidden'); }
      // markers, labels, animations
      const w = el.clientWidth, h = el.clientHeight;
      placed.length = 0; const wm = !!scene.userData.workMode; for (const s of spots) { s.marker.visible = !wm; if (wm) { labelEls.get(s).style.display = 'none'; continue; } if (!reduce && !calm) { s.marker.rotation.y += dt * 1.5; s.marker.position.y = s.top.y + Math.sin(t * 2 + s.top.x) * 0.12; } const room = s.room; const hideIn = room && !(p.x > room.x0 && p.x < room.x1 && p.z > room.z0 && p.z < room.z1) && Math.hypot(p.x - s.stand.x, p.z - s.stand.z) > 4; if (hideIn) { labelEls.get(s).style.display = 'none'; continue; } placeLabel(labelEls.get(s), s.top, p, w, h, 0.5); }
      for (const n of uses) placeLabel(labelEls.get(n), n.top, p, w, h, 0);
      if (companion && companion.visible) placeLabel(compLabel, v3.copy(companion.position).setY((companion.userData.headY || 1.6) * companion.scale.y + 0.7), p, w, h, 0); else compLabel.style.display = 'none';
      for (const n of npcs) { n.update && n.update(dt, t, reduce); placeLabel(labelEls.get(n), v3.copy(n.mesh.position).setY((n.mesh.userData.headY || 1.2) * (n.mesh.scale.y) + 0.6), p, w, h, 0); } declutter();
      if (!reduce) animated.forEach(f => f(dt, t));
      always.forEach(f => f(dt, t));
      if (mm) drawMap();
      r.render(scene, cam);
    }
    /* places you can go inside: in the Go to list and on the minimap */
    const DOORS = [['town:apparel', '👕', 'Clothes shop'], ['town:salon', '💇', 'Hair salon'], ['town:shop', '🛒', 'Grocery store'], ['town:pizza', '🍕', 'Pizza parlour'], ['town:noodle', '🍜', 'Lotus Noodle Bar'], ['town:burger', '🍔', 'Star Diner'], ['town:caribbean', '🍗', 'Island Spice Kitchen'], ['town:bakery', '🥐', 'Bakery'], ['town:interiors', '🛋', 'Furniture shop'], ['town:coffee', '☕', 'Coffee shop'], ['town:bank', '🏦', 'Bank'], ['town:post', '📮', 'Post office'], ['town:dentist', '🦷', 'Dentist'], ['town:museum', '🏛', 'Museum'], ['town:hospital', '🏥', 'Clinic'], ['neighbourhood:school', '🏫', 'School'], ['neighbourhood:library', '📚', 'Library'], ['neighbourhood:firestation', '🚒', 'Fire station']].map(([key, icon, name]) => ({ key, icon, name, s: spots.find(x => x.key === key) })).filter(d => d.s);
    if (goSel && DOORS.length) { const og = document.createElement('optgroup'); og.label = 'Go inside'; DOORS.forEach(d => { const op = document.createElement('option'); op.value = 'door:' + d.key; op.textContent = d.icon + ' ' + d.name; og.appendChild(op); }); goSel.appendChild(og); }
    scene.userData.goDoor = key => { const d = DOORS.find(x => x.key === key); if (!d) return; const st = d.s.stand, tp = d.s.top; const fd = $('.hud-fade'); fd && fd.classList.add('on'); setTimeout(() => { teleport([st.x, st.z, Math.atan2(tp.x - st.x, tp.z - st.z)]); fd && fd.classList.remove('on'); scene.userData.tip && scene.userData.tip(`This is the ${d.name.toLowerCase()}. Tap the button at the bottom or walk up to the door to go inside.`); }, reduce ? 0 : 320); };
    function goesIn(sp) { const e = WD.ENVS.find(x => x.id === sp.env); const d = e && e.spots && e.spots[sp.spot]; return !!(d && typeof d[3] === 'string' && d[3].startsWith('inside:')); }
    const proj = new T.Vector3();
    scene.userData.hud = hud; scene.userData.teleport = s2 => teleport(s2); scene.userData.walkTo = (p2, cb) => walkTo(p2, cb);
    scene.userData.setUseText = (n, text) => { const b = labelEls.get(n); if (b && b.textContent !== text) b.textContent = text; };
    scene.userData.addUse = n => { uses.push(n); const b = document.createElement('button'); b.className = 'hud-label npc use' + (n.cls ? ' ' + n.cls : ''); b.textContent = n.icon + ' ' + n.label; b.tabIndex = -1; b.onclick = e => { e.stopPropagation(); walkTo(n.stand, () => interact(n)); }; labels.appendChild(b); labelEls.set(n, b); near = null; return n; };
    scene.userData.removeUse = n => { const i = uses.indexOf(n); if (i >= 0) uses.splice(i, 1); const b = labelEls.get(n); if (b) b.remove(); labelEls.delete(n); if (near === n) { near = null; act.classList.add('hidden'); } };
    scene.userData.refreshAct = () => { near = null; };
    function placeLabel(lb, pos, p, w, h, lift) { if (!lb) return; const d = Math.hypot(pos.x - p.x, pos.z - p.z); if (d > 13) { lb.style.display = 'none'; return; } proj.copy(pos); proj.y += lift; proj.project(cam); if (proj.z > 1 || proj.z < -1 || Math.abs(proj.x) > 1.05 || Math.abs(proj.y) > 1.05) { lb.style.display = 'none'; return; } const sx = (proj.x * 0.5 + 0.5) * w, sy = (-proj.y * 0.5 + 0.5) * h; lb.style.transform = `translate(${sx}px,${sy}px) translate(-50%,-100%)`; lb.style.opacity = d > 9 ? 0.6 : 1; placed.push({ lb, sx, sy, d: lb.classList.contains('comp-label') ? -1 : lb.classList.contains('work-st') ? d - 6 : d }); }
    // keep the scene readable: when labels overlap on screen, only the nearest one shows
    const placed = []; let obsT = 0, obs = []; function declutter() { placed.sort((a, b) => a.d - b.d); const kept = [];
      // labels never sit under the HUD panels and buttons (job card, top buttons, action button)
      const nowT = performance.now(); if (nowT - obsT > 250) { obsT = nowT; const hr = hud.getBoundingClientRect(); obs = [...hud.querySelectorAll('.work-panel, .work-choose:not(.hidden), .hud-top > *, .hud-act, .hud-map, .joy')].map(e => e.getBoundingClientRect()).filter(r => r.width && r.height).map(r => [r.left - hr.left, r.top - hr.top, r.right - hr.left, r.bottom - hr.top]); } for (const q of placed) { if (q.lb._w == null || q.lb._wt !== q.lb.textContent) { q.lb.style.display = ''; q.lb._w = q.lb.offsetWidth || 120; q.lb._wt = q.lb.textContent; } const hw = q.lb._w / 2 + 4, x0 = q.sx - hw, x1 = q.sx + hw, y0 = q.sy - 30, y1 = q.sy; let dy = 0, ok2 = false; const maxN = o.inside ? 16 : 8; const DYS = [0, 30, -30, 60, -60, 90, -90, 120]; for (let tries = 0; tries < DYS.length && kept.length < maxN; tries++) { dy = DYS[tries]; const a0 = y0 - dy, a1 = y1 - dy; if (!kept.some(r => x0 < r[2] && x1 > r[0] && a0 < r[3] && a1 > r[1]) && !obs.some(r => x0 < r[2] && x1 > r[0] && a0 < r[3] && a1 > r[1])) { ok2 = true; break; } } if (!ok2) { q.lb.style.display = 'none'; continue; } q.lb.style.display = ''; if (dy || q.lb._dy) q.lb.style.transform = `translate(${q.sx}px,${q.sy - dy}px) translate(-50%,-100%)`; kept.push([x0, y0 - dy, x1, y1 - dy]); } placed.length = 0; }
    function drawMap() { const g = mm.getContext('2d'); g.putImageData(mmBase, 0, 0); const x = mm._sx(player.position.x), z = mm._sz(player.position.z); g.font = '10px system-ui'; g.textAlign = 'center'; DOORS.forEach(d => g.fillText(d.icon, mm._sx(d.s.stand.x), mm._sz(d.s.stand.z) + 3)); g.textAlign = 'start'; if (guideTo) { g.fillStyle = '#e3b23c'; g.beginPath(); g.arc(mm._sx(guideTo.x), mm._sz(guideTo.z), 5, 0, Math.PI * 2); g.fill(); } g.fillStyle = '#d9644a'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(x, z, 4.5, 0, Math.PI * 2); g.fill(); g.stroke(); }
    const view = { scene,
      el, frame,
      dispose() { window.WF_SOUND && WF_SOUND.weather && WF_SOUND.weather(null); window.WF_SOUND && WF_SOUND.trafficStop && WF_SOUND.trafficStop(); X.views.delete(view); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); X.disposeTree(scene); r.dispose(); cv.remove(); hud.remove(); },
      markFound(key) { const s = spots.find(x => x.key === key); if (!s || s.found) return; s.found = true; s.marker.material = markSeen; const lb = labelEls.get(s); lb.classList.add('found'); lb.textContent = '✓ ' + s.label; near = null; updateCount(); },
      teleportTo(areaId) { if (AREAS[areaId]) teleport(AREAS[areaId].spawn); },
      teleportXY(x, z, ry) { teleport([x, z, ry]); }, cam, journey: j => scene.userData.journey(j), colliders, guide: (...a) => scene.userData.guide(...a), scene
    };
    function updateCount() { const n = spots.filter(s => s.found).length; $('.hud-count').textContent = `${n} of ${spots.length} discoveries`; }
    updateCount();
    X.addView(view); if (window.WF3D_WORLD) window.WF3D_WORLD.lastView = view; return view;
  }

  /* Procedural character animation: layered locomotion, idle life and social gestures.
     The rig is deliberately code-driven so every custom avatar inherits the same animation set. */
  function animateWalk(a, phase, t, dt, state = 'idle') {
    const P = a.userData.parts; if (!P) return;
    if (a.userData.sitting) { ['legL', 'legR'].forEach(n => P[n] && (P[n].rotation.x = -1.45)); ['kneeL', 'kneeR'].forEach(n => P[n] && (P[n].rotation.x = 1.45)); if (P.body) P.body.position.y = P.body.userData.y0 ?? P.body.position.y; return; }
    const seated = !!a.userData.seated, moving = state === 'walk' || state === 'run';
    const running = state === 'run', gait = running ? 12.5 : 8.8;
    const amp = running ? 0.78 : 0.52, wave = moving ? Math.sin(phase * gait) : 0;
    const bob = moving ? Math.abs(Math.cos(phase * gait)) * (running ? 0.095 : 0.055) : Math.sin(t * 2.1 + a.id) * 0.012;
    const action = a.userData.action;
    const gesturing = action && action.until > t;
    const ease = (current, target, rate = 12) => current + (target - current) * Math.min(1, dt * rate);
    const biking = !!a.userData.bike && !seated;
    if (biking) { const ph = phase * gait * 0.8, sn = Math.sin(ph), cs = Math.cos(ph); P.body.position.y = ease(P.body.position.y, 0.28, 10); P.body.rotation.x = ease(P.body.rotation.x, 0.2, 8); P.body.rotation.z = ease(P.body.rotation.z, 0, 8);
      P.legL.rotation.x = ease(P.legL.rotation.x, -1.0 + sn * 0.42, 20); P.legR.rotation.x = ease(P.legR.rotation.x, -1.0 - sn * 0.42, 20); P.legL.rotation.z = P.legR.rotation.z = 0; if (P.kneeL) { P.kneeL.rotation.x = ease(P.kneeL.rotation.x, 1.25 + cs * 0.4, 20); P.kneeR.rotation.x = ease(P.kneeR.rotation.x, 1.25 - cs * 0.4, 20); }
      if (P.armL) { P.armL.rotation.x = ease(P.armL.rotation.x, -1.05, 10); P.armR.rotation.x = ease(P.armR.rotation.x, -1.05, 10); P.armL.rotation.z = ease(P.armL.rotation.z, -0.08, 10); P.armR.rotation.z = ease(P.armR.rotation.z, 0.08, 10); } if (P.elbowL) { P.elbowL.rotation.x = ease(P.elbowL.rotation.x, -0.2, 10); P.elbowR.rotation.x = ease(P.elbowR.rotation.x, -0.2, 10); }
      const bk = a.userData.bikeMesh; if (bk && moving) ['wf', 'wb'].forEach(n => bk.userData[n] && (bk.userData[n].rotation.z -= dt * (running ? 27 : 21))); }
    if (P.body && !seated && !biking) {
      P.body.position.y = ease(P.body.position.y, bob, 14);
      P.body.rotation.x = ease(P.body.rotation.x, moving ? (running ? 0.12 : 0.055) : 0, 9);
      P.body.rotation.z = ease(P.body.rotation.z, moving ? Math.sin(phase * gait) * 0.035 : Math.sin(t * 0.8 + a.id) * 0.012, 8);
    }
    if (!seated && !biking) {
      if (P.legL) { P.legL.rotation.x = ease(P.legL.rotation.x, wave * amp, 16); P.legR.rotation.x = ease(P.legR.rotation.x, -wave * amp, 16); }
      if (P.kneeL) { const c = Math.cos(phase * gait), kb = running ? 1.15 : 0.7; P.kneeL.rotation.x = ease(P.kneeL.rotation.x, moving ? Math.max(0, -c) * kb + 0.05 : 0.02, 18); P.kneeR.rotation.x = ease(P.kneeR.rotation.x, moving ? Math.max(0, c) * kb + 0.05 : 0.02, 18); }
      // standing still for a while: settle into a relaxed pose, like hands on hips, the way the explorer art stands
      a.userData.stillT = moving || gesturing || a.userData.seated || a.userData.sitting || a.userData.bike ? 0 : (a.userData.stillT || 0) + dt; const pose = a.userData.stillT > 2.5 && a.userData.frame !== true ? (a.userData.pose ?? (a.id % 3)) : 0;
      if (P.elbowL) { P.elbowL.rotation.z = ease(P.elbowL.rotation.z, pose === 1 ? 1.75 : 0, 6); P.elbowR.rotation.z = ease(P.elbowR.rotation.z, pose >= 1 ? -1.75 : 0, 6); }
      if (P.elbowL && a.userData.frame !== true) { const wv = gesturing && action.type === 'wave', ch2 = gesturing && action.type === 'cheer'; P.elbowL.rotation.x = ease(P.elbowL.rotation.x, ch2 ? -0.25 : (moving ? (running ? -1.1 : -0.32) : -0.1), 10); P.elbowR.rotation.x = ease(P.elbowR.rotation.x, wv ? -1.2 + Math.sin(t * 10) * 0.25 : (ch2 ? -0.25 : (moving ? (running ? -1.1 : -0.32) : -0.1)), 10); }
      if (P.armL && a.userData.frame !== true) {
        const swing = moving ? wave * (running ? 0.58 : 0.42) : Math.sin(t * 1.1 + a.id) * 0.025;
        const waveArm = gesturing && action.type === 'wave' ? Math.sin(t * 10) * 0.48 - 0.8 : 0;
        const cheer = gesturing && action.type === 'cheer';
        const point = gesturing && action.type === 'point';
        P.armL.rotation.x = ease(P.armL.rotation.x, cheer ? -1.15 : (point ? -0.25 : (gesturing ? -0.12 : -swing)), 13);
        P.armR.rotation.x = ease(P.armR.rotation.x, cheer ? -1.2 : (gesturing ? waveArm : swing), 13);
        P.armL.rotation.z = ease(P.armL.rotation.z, cheer ? 0.55 : (point ? -0.5 : pose === 1 ? -0.62 : -0.12 + (moving ? -0.08 : 0)), pose ? 6 : 10);
        P.armR.rotation.z = ease(P.armR.rotation.z, cheer ? -0.55 : (gesturing ? -0.35 : pose >= 1 ? 0.62 : 0.12 + (moving ? 0.08 : 0)), pose ? 6 : 10);
      }
    } else if (P.wheels && moving && !biking) P.wheels.forEach(w => w.rotation.x += dt * (running ? 10 : 7));
    if (P.head) {
      const look = gesturing ? 0.12 : (moving ? 0 : Math.sin(t * 0.63 + a.id) * 0.16);
      P.head.rotation.y = ease(P.head.rotation.y, look, 5);
      P.head.rotation.x = ease(P.head.rotation.x, gesturing ? (action.type === 'nod' ? Math.sin(t * 11) * 0.16 : -0.06) : Math.sin(t * 0.9 + a.id) * 0.025, 5);
      P.head.rotation.z = ease(P.head.rotation.z, Math.sin(t * 1.25 + a.id) * 0.025, 5);
    }
    // Small, asynchronous gestures make idle characters feel attentive rather than looped mannequins.
    if (!moving && !gesturing && !seated && !biking && P.armL && a.userData.frame !== true) {
      const reach = Math.sin(t * 0.72 + a.id * 1.9);
      P.armL.rotation.x = ease(P.armL.rotation.x, Math.max(-0.16, reach * 0.055), 4);
      P.armR.rotation.x = ease(P.armR.rotation.x, Math.max(-0.12, Math.sin(t * 0.58 + a.id * 2.7) * 0.045), 4);
    }
    if (P.legL && P.legR && !moving && !seated && !biking) {
      const shift = Math.sin(t * 0.48 + a.id * 1.4) * 0.025;
      P.legL.rotation.z = ease(P.legL.rotation.z, shift, 3);
      P.legR.rotation.z = ease(P.legR.rotation.z, -shift, 3);
    }
    if (action && action.until <= t) a.userData.action = null;
  }

  /* ---------- the world map ---------- */
  function addSpot(scene, spots, env, key, x, z, ry, label) {
    const g = k.grp(x, 0, z, scene, ry); (PROPS[key] || (window.TRAVEL && TRAVEL.propFor(env, key)) || PROPS._)(g);
    const bb = new T.Box3().setFromObject(g); const top = new T.Vector3(x, Math.min(bb.max.y, 7) + 0.7, z);
    if (['townhall', 'library', 'museum', 'hospital', 'shop', 'barn', 'hall', 'bakery', 'lab'].includes(key)) top.set(x, 3.4, z);
    const ap = APPROACH[key] || [0, 1.2]; const stand = new T.Vector3(x + Math.sin(ry) * ap[1] + Math.cos(ry) * ap[0], 0, z + Math.cos(ry) * ap[1] - Math.sin(ry) * ap[0]);
    const it = { key: env + ':' + key, env, spot: key, label, obj: g, top, stand }; g.userData.pick = it; spots.push(it); return g;
  }
  function boxCol(cols, x0, z0, x1, z1) { cols.push({ x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1) }); }
  function solid(cols, x, z, w, d, ry = 0) { if (Math.abs(Math.sin(ry)) > 0.7) boxCol(cols, x - d / 2, z - w / 2, x + d / 2, z + w / 2); else boxCol(cols, x - w / 2, z - d / 2, x + w / 2, z + d / 2); }

  /* proper little fish, turtles, jellyfish and rays for the ocean */
  const FISHTEX = {};
  function seaTex(kind) { if (FISHTEX[kind]) return FISHTEX[kind]; return FISHTEX[kind] = k.canvasTex(256, 128, (g, w, h) => {
    const fill = c => { g.fillStyle = c; g.fillRect(0, 0, w, h); };
    if (['clown', 'bluetang', 'yellowtang', 'angel'].includes(kind)) g.setTransform(0, h / w, w / h, 0, 0, 0);
    if (kind === 'clown') { fill('#f07a1a'); [0.22, 0.5, 0.78].forEach(x => { g.fillStyle = '#1b1b1b'; g.fillRect(w * x - 16, 0, 32, h); g.fillStyle = '#ffffff'; g.fillRect(w * x - 11, 0, 22, h); }); }
    if (kind === 'bluetang') { fill('#2a6ee0'); g.fillStyle = '#10203a'; g.beginPath(); g.moveTo(w * 0.15, h * 0.35); g.bezierCurveTo(w * 0.4, h * 0.1, w * 0.7, h * 0.2, w * 0.9, h * 0.45); g.bezierCurveTo(w * 0.7, h * 0.35, w * 0.45, h * 0.45, w * 0.3, h * 0.6); g.fill(); g.fillStyle = '#f2d14b'; g.fillRect(w * 0.9, 0, w * 0.1, h); }
    if (kind === 'yellowtang') { fill('#f6d21e'); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(0, h * 0.45, w, h * 0.1); }
    if (kind === 'angel') { fill('#e9e2c8'); g.fillStyle = '#20232b'; [0.25, 0.55, 0.8].forEach(x => g.fillRect(w * x - 8, 0, 16, h)); g.fillStyle = '#f0c040'; g.fillRect(0, 0, w, h * 0.12); }
    if (kind === 'shell') { fill('#5d7a3a'); g.strokeStyle = '#c9b46a'; g.lineWidth = 5; for (let y = 0; y < 3; y++) for (let x = 0; x < 5; x++) { const cx = 25 + x * 52 + (y % 2) * 26, cy = 20 + y * 44; g.beginPath(); for (let a = 0; a < 6; a++) g.lineTo(cx + Math.cos(a * Math.PI / 3) * 22, cy + Math.sin(a * Math.PI / 3) * 22); g.closePath(); g.stroke(); } }
    if (kind === 'ray') { fill('#3b4a5c'); g.fillStyle = 'rgba(255,255,255,.2)'; for (let i = 0; i < 30; i++) { g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 3 + Math.random() * 4, 0, 7); g.fill(); } }
  }); }
  function finShape(pts, col, opa = 1) { const sh = new T.Shape(); sh.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach(p => sh.lineTo(p[0], p[1])); sh.closePath(); return new T.Mesh(new T.ShapeGeometry(sh), new T.MeshStandardMaterial({ color: col, side: T.DoubleSide, roughness: 0.5, transparent: opa < 1, opacity: opa })); }
  function fishMesh(kind, size = 1) {
    const g = new T.Group(), tall = kind === 'angel' ? 1.5 : kind === 'yellowtang' || kind === 'bluetang' ? 1.15 : 0.8;
    const mat = new T.MeshStandardMaterial({ map: seaTex(kind), roughness: 0.45 }); const bg = new T.SphereGeometry(0.3, 20, 14); bg.rotateZ(-Math.PI / 2); const body = new T.Mesh(bg, mat); body.scale.set(1.5, tall, 0.55); g.add(body);
    const tailCol = { clown: '#f07a1a', bluetang: '#f2d14b', yellowtang: '#f6d21e', angel: '#e9e2c8' }[kind];
    const tail = finShape([[0, 0], [-0.3, 0.22], [-0.24, 0], [-0.3, -0.22]], tailCol); tail.position.x = -0.42; g.add(tail); g.userData.tail = tail;
    const dors = finShape([[-0.25, 0], [0.05, 0.16 * tall + 0.08], [0.2, 0]], tailCol); dors.position.y = 0.2 * tall; g.add(dors);
    if (kind === 'angel') { const fin2 = finShape([[-0.25, 0], [0.0, -0.3], [0.15, 0]], tailCol); fin2.position.y = -0.2 * tall; g.add(fin2); }
    [1, -1].forEach(sd => { const e = new T.Mesh(new T.SphereGeometry(0.05, 10, 8), new T.MeshStandardMaterial({ color: '#ffffff' })); e.position.set(0.3, 0.06, sd * 0.13); g.add(e); const pu = new T.Mesh(new T.SphereGeometry(0.03, 8, 6), new T.MeshStandardMaterial({ color: '#111' })); pu.position.set(0.335, 0.06, sd * 0.15); g.add(pu); });
    g.scale.setScalar(size); return g; }
  function turtleMesh() { const g = new T.Group(); const shell = new T.Mesh(new T.SphereGeometry(0.6, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshStandardMaterial({ map: seaTex('shell'), roughness: 0.6 })); shell.scale.set(1.25, 0.55, 1); g.add(shell);
    const skin = new T.MeshStandardMaterial({ color: '#8aa06a', roughness: 0.7 }); const belly = new T.Mesh(new T.SphereGeometry(0.58, 18, 8), skin); belly.scale.set(1.2, 0.18, 0.95); g.add(belly);
    const head = new T.Mesh(new T.SphereGeometry(0.2, 14, 10), skin); head.position.set(0.85, 0.08, 0); head.scale.set(1.3, 0.9, 0.9); g.add(head); [1, -1].forEach(sd => { const e = new T.Mesh(new T.SphereGeometry(0.035, 8, 6), new T.MeshStandardMaterial({ color: '#111' })); e.position.set(1.0, 0.14, sd * 0.1); g.add(e); });
    g.userData.flip = [[0.35, 0.55], [0.35, -0.55], [-0.45, 0.45], [-0.45, -0.45]].map(([x, z], i) => { const f = new T.Mesh(new T.SphereGeometry(0.2, 10, 8), skin); f.scale.set(i < 2 ? 2 : 1.2, 0.25, 0.8); f.position.set(x, 0, z); f.rotation.y = z > 0 ? -0.5 : 0.5; g.add(f); return f; }); return g; }
  function jellyMesh(col = '#f0a8d8') { const g = new T.Group(); const m = new T.MeshStandardMaterial({ color: col, transparent: true, opacity: 0.55, emissive: col, emissiveIntensity: 0.35, roughness: 0.2, side: T.DoubleSide }); const bell = new T.Mesh(new T.SphereGeometry(0.4, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), m); g.add(bell); g.userData.bell = bell;
    g.userData.tent = Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2, t = new T.Mesh(new T.CylinderGeometry(0.012, 0.005, 1.1, 5), m); t.position.set(Math.cos(a) * 0.25, -0.55, Math.sin(a) * 0.25); g.add(t); return t; }); return g; }
  function rayMesh() { const g = new T.Group(); const m = new T.MeshStandardMaterial({ map: seaTex('ray'), roughness: 0.6, side: T.DoubleSide }); const sh = new T.Shape(); sh.moveTo(0.9, 0); sh.quadraticCurveTo(0.2, 1.4, -0.5, 1.6); sh.quadraticCurveTo(-0.3, 0.6, -0.7, 0); sh.quadraticCurveTo(-0.3, -0.6, -0.5, -1.6); sh.quadraticCurveTo(0.2, -1.4, 0.9, 0); const body = new T.Mesh(new T.ShapeGeometry(sh, 16), m); body.rotation.x = -Math.PI / 2; g.add(body); const tail = new T.Mesh(new T.CylinderGeometry(0.02, 0.005, 1.4, 5), m); tail.rotation.z = Math.PI / 2; tail.position.x = -1.3; g.add(tail); g.userData.body = body; return g; }
  function buildWorld(scene, o, cols, spots, npcs, animated, hidden) {
    const WD = window.WF_WORLD; const { B, C, S, K, grp, sign } = k;
    const env = id => WD.ENVS.find(e => e.id === id);
    const roads = [[-80, 5, 120, 11], [17, 11, 23, 32], [-47, -30, -43, 5], [-50, 11, -46, 27]];
    (scene.userData.noTree = scene.userData.noTree || []).push({ x0: 80, z0: -5, x1: 97, z1: 3.6 }, { x0: -56, z0: -8.2, x1: -44, z1: 3.6 }, { x0: 47.2, z0: -0.8, x1: 55.6, z1: 3.6 }, { x0: -8, z0: 12.4, x1: 16, z1: 26 }, { x0: -70, z0: -11, x1: -62, z1: 3.6 }, { x0: 25, z0: -0.2, x1: 31, z1: 3.6 });
    // ground
    const grass = new T.Mesh(new T.PlaneGeometry(420, 320), k.M(REG.grass || '#86c062', { pat: 'grass', rough: 0.95 })); grass.rotation.x = -Math.PI / 2; grass.receiveShadow = true; scene.add(grass);
    const roadM = k.M('#5c636a', { pat: 'road' }), pathM = k.M('#cbbf9f', { pat: 'cobble' });
    roads.forEach(([x0, z0, x1, z1], i) => { B(x1 - x0, 0.06, z1 - z0, i === 0 ? roadM : pathM, (x0 + x1) / 2, 0, (z0 + z1) / 2, scene, { cast: false }); });
    for (let x = -78; x < 120; x += 4) if (x < 13 || x > 27) B(1.6, 0.07, 0.18, k.M('#f2efe6', { pat: 'road' }), x, 0, 8, scene, { cast: false });
    const kerbM = k.M('#d9d4c7', { pat: 'paving' }); B(200, 0.16, 1.4, kerbM, 20, 0, 4.3, scene, { cast: false }); B(200, 0.16, 1.4, kerbM, 20, 0, 11.7, scene, { cast: false });
    [3.55, 12.45].forEach(z => B(200, 0.2, 0.12, k.M('#b8b2a6', { pat: 'noise' }), 20, 0, z, scene, { cast: false }));
    // river with a bridge
    const waterM = k.M('#3d8db5', { pat: 'water' }); B(5, 0.08, 150, waterM, -30, 0.01, 0, scene, { cast: false }); [-1, 1].forEach(sd => B(1.0, 0.18, 150, k.M('#9d907a', { pat: 'cobble' }), -30 + sd * 2.9, 0, 0, scene, { cast: false })); boxCol(cols, -32.5, -75, -27.5, -41.1); boxCol(cols, -32.5, -38.9, -27.5, 4); boxCol(cols, -32.5, 12, -27.5, 75);
    B(6.4, 0.35, 8, k.M('#a77b52', { pat: 'planks' }), -30, 0, 8, scene); [-1, 1].forEach(sd => { B(6.4, 0.12, 0.16, k.M('#8a6a4a', { pat: 'wood' }), -30, 1.0, 8 + sd * 4, scene); for (let i = 0; i < 6; i++) B(0.14, 0.9, 0.14, k.M('#8a6a4a', { pat: 'wood' }), -32.9 + i * 1.16, 0.2, 8 + sd * 4, scene); });
    /* ---------- road safety: zebra crossing with signals, at the path to the park (x 17 to 23) ----------
       One shared phase drives car lights, pedestrian lights, the traffic and the people who cross. */
    const XC = 20, stripeW = k.M('#f4f1e8', { pat: 'noise', rough: 0.7 });
    for (let i = 0; i < 7; i++) B(0.55, 0.035, 5.6, stripeW, XC - 3 + i * 1.0, 0.06, 8, scene, { cast: false });
    B(0.3, 0.035, 2.9, stripeW, XC - 4.6, 0.06, 6.5, scene, { cast: false }); B(0.3, 0.035, 2.9, stripeW, XC + 4.6, 0.06, 9.5, scene, { cast: false }); // stop lines
    const tactM = k.M('#d9b452', { pat: 'paving', rough: 0.9 });
    [4.3, 11.7].forEach(z => { B(3.4, 0.03, 1.36, tactM, XC, 0.16, z, scene, { cast: false }); for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) C(0.05, 0.06, 0.03, '#c9a23e', XC - 1.4 + i * 0.4, 0.19, z - 0.4 + j * 0.4, scene, { seg: 6, cast: false }); });
    const lampMat = (col, on) => k.M(on ? col : '#2a2f33', { pat: 'none', rough: 0.35, emissive: on ? col : '#000000', emissiveIntensity: on ? 1.6 : 0 });
    const SIG = { red: [lampMat('#ff4b3e', 0), lampMat('#ff4b3e', 1)], amber: [lampMat('#ffb52e', 0), lampMat('#ffb52e', 1)], green: [lampMat('#3ee07a', 0), lampMat('#3ee07a', 1)] };
    const heads = { car: [], ped: [] };
    function signalPole(x, z, carRy, pedRy) {
      C(0.09, 0.11, 3.0, k.M('#4b5359', { pat: 'metal', metal: 0.6, rough: 0.4 }), x, 0.16, z, scene, { seg: 10 }); cols.push({ x, z, r: 0.3 });
      const ch = grp(x, 2.55, z, scene, carRy); B(0.42, 1.2, 0.3, '#262c31', 0, 0, 0, ch); B(0.6, 1.4, 0.04, '#1b1f22', 0, -0.1, -0.16, ch);
      heads.car.push(['red', 'amber', 'green'].map((c, i) => { const m = S(0.13, SIG[c][0], 0, 0.95 - i * 0.38, 0.16, ch, { seg: 14 }); m.userData.c = c; [-1].forEach(() => B(0.32, 0.05, 0.14, '#262c31', 0, 1.08 - i * 0.38, 0.2, ch)); return m; }));
      const ph = grp(x, 1.75, z, scene, pedRy); B(0.36, 0.7, 0.22, '#262c31', 0, 0, 0, ph);
      const stand = B(0.16, 0.24, 0.03, SIG.red[0], 0, 0.4, 0.12, ph), walk = B(0.16, 0.24, 0.03, SIG.green[0], 0, 0.1, 0.12, ph);
      B(0.26, 0.2, 0.14, '#e3b23c', 0, -0.34, 0.06, ph); // push-button box
      heads.ped.push({ stand, walk });
    }
    signalPole(XC - 3.9, 4.0, -Math.PI / 2, 0); signalPole(XC + 3.9, 12.0, Math.PI / 2, Math.PI);
    signalPole(XC + 3.6, 4.0, -Math.PI / 2, 0); signalPole(XC - 3.6, 12.0, Math.PI / 2, Math.PI);
    /* 22 s cycle: cars green 0-10, amber 10-12.5, all red 12.5-13.5, people walk 13.5-20, all red 20-22 */
    const signal = scene.userData.signal = { carGo: true, amber: false, walk: false, flash: false, stopX: { 1: XC - 4.6, '-1': XC + 4.6 }, zone: [XC - 3.4, XC + 3.4], demand: 0 };
    let sigT = 0, last = '';
    animated.push((dt, t) => {
      sigT = (sigT + dt) % 22; const p = sigT;
      signal.carGo = p < 10; signal.amber = p >= 10 && p < 12.5; signal.walk = p >= 13.5 && p < 20; signal.flash = p >= 18 && p < 20;
      const car = signal.carGo ? 'green' : signal.amber ? 'amber' : 'red'; const walkOn = signal.walk && !(signal.flash && (p * 3 | 0) % 2);
      const key = car + walkOn; if (key === last) return; last = key;
      heads.car.forEach(h => h.forEach(m => m.material = SIG[m.userData.c][m.userData.c === car ? 1 : 0]));
      heads.ped.forEach(h => { h.stand.material = SIG.red[signal.walk ? 0 : 1]; h.walk.material = SIG.green[walkOn ? 1 : 0]; });
    });
    { const pole = grp(XC - 4.6, 0, 3.4, scene); C(0.3, 0.3, 0.05, k.M('#e3b23c', { pat: 'none' }), 0, 0.16, 0, pole, { seg: 12 });
      const it = { key: 'neighbourhood:crossing', env: 'neighbourhood', spot: 'crossing', label: (env('neighbourhood').spots.crossing || ['Zebra crossing'])[0], obj: pole, top: new T.Vector3(XC - 3.9, 3.6, 4.0), stand: new T.Vector3(XC - 4.6, 0, 2.6) }; pole.userData.pick = it; spots.push(it); }
    /* clothes shop and hair salon you can walk into, up paths north of the town road */
    [[65, 18, 'bakery', 'GOLDEN CRUST BAKERY', '#b5793b', '#f6ead6', 'Bakery', '🥐'], [71.6, 18, 'coffee', 'THE DAILY CUP', '#5a3d2b', '#efe3d6', 'Coffee shop', '☕'], [78.3, 18, 'apparel', 'THE OUTFITTERS', '#e0849a', '#f4e6ea', 'Clothes shop', '👕'], [104.2, 18, 'salon', 'CURL & COMB', '#7a5aa6', '#ece6f4', 'Hair salon', '💇'], [111.4, 18, 'bank', 'BROOKFIELD BANK', '#1f4e8c', '#e4ebf2', 'Bank', '🏦'], [85, 18, 'post', 'POST OFFICE', '#c0392b', '#f4e2e2', 'Post office', '📮'], [58.4, 18, 'interiors', 'HOME & LIVING', '#5f7a4a', '#eef0e6', 'Furniture shop', '🛋'], [115.8, -3.8, 'dentist', 'BRIGHT SMILE DENTIST', '#2f8a86', '#e2f2f0', 'Dentist', '🦷']].forEach(([x, zc, id, nm, sb, col, label, emo]) => {
      const t = zc > 8 ? -1 : 1, fz = zc + t * 3.5, pave = t < 0 ? 12.7 : 3.4; // t points from the shop towards the road
      building(scene, { x, z: zc, ry: t < 0 ? Math.PI : 0, w: 6.4, h: 3.6, d: 7, col, pat: 'plaster', roof: 'flat', sign: nm, signBg: sb, door: '#4a3a5a' }); solid(cols, x, zc, 6.8, 7.4);
      const pl = Math.abs(fz - pave); B(2.4, 0.04, pl, k.M('#cfc8b8', { pat: 'paving' }), x, 0, (fz + pave) / 2, scene, { cast: false }); (scene.userData.noTree = scene.userData.noTree || []).push({ x0: x - 2.5, z0: Math.min(fz, pave), x1: x + 2.5, z1: Math.max(fz, pave) });
      const aw = grp(x, 2.5, fz + t * 0.3, scene, t < 0 ? Math.PI : 0); for (let i = 0; i < 7; i++) B(0.8, 0.08, 1.0, i % 2 ? '#fbf8f2' : sb, -2.4 + i * 0.8, 0, 0.3, aw, { rx: 0.3 });
      const dz = fz - t * 0.2;
      if (id === 'post') C(0.3, 0.3, 1.2, REG.postbox, x + 3.6, 0, fz + t * 0.9, scene, { seg: 14 });
      const door = grp(x, 0, fz + t * 0.1, scene); B(1.3, 2.3, 0.1, '#4a3a5a', 0, 0, 0, door);
      const post = grp(x + 1.6, 0, t < 0 ? 12.9 : 3.3, scene, t < 0 ? 0 : Math.PI); C(0.06, 0.06, 2.7, '#20313a', 0, 0, 0, post); sign('↑ ' + emo + ' ' + label, 1.9, 0.42, 0, 2.45, 0, post, { bg: sb });
      const it = { portal: id, label, key: 'town:' + id, env: 'town', spot: id, obj: door, top: new T.Vector3(x, 4.6, fz + t * 0.2), stand: new T.Vector3(x, 0, fz + t * 1.4) }; door.userData.pick = it; spots.push(it); (scene.userData.shopDoors = scene.userData.shopDoors || []).push({ id, x, z: fz + t * 0.1, stand: fz + t * 1.4, south: t > 0 }); });
    scene.userData.startShoppers = () => streetShoppers(scene, cols, animated, scene.userData.shopDoors || []);
    if (o.townName) { const wg = grp(51.8, 0, 13.3, scene, 0); C(0.08, 0.08, 3.0, '#20313a', -1.2, 0, 0, wg); C(0.08, 0.08, 3.0, '#20313a', 1.2, 0, 0, wg); sign('Welcome to ' + String(o.townName).slice(0, 22), 2.9, 0.7, 0, 2.5, 0.05, wg, { bg: '#2f5d62', fg: '#fff' }); cols.push({ x: 50.6, z: 13.3, r: 0.15 }, { x: 53.0, z: 13.3, r: 0.15 }); }
    /* Wonderfield Primary School, across the road from home, with a playground */
    { building(scene, { x: 0, z: 21, ry: Math.PI, w: 13, h: 5, d: 8, col: '#c98a62', pat: 'brick', roof: 'flat', sign: 'WONDERFIELD PRIMARY SCHOOL', signBg: '#2f6f9f', door: '#2f6f9f', keepCol: true }); solid(cols, 0, 21, 13.4, 8.4);
      B(2.4, 0.04, 4.6, k.M('#cfc8b8', { pat: 'paving' }), 0, 0, 14.7, scene, { cast: false });
      for (let i = 0; i < 4; i++) [-1, 1].forEach(sd => { B(1.5, 1.3, 0.06, k.M('#bfe0f0', { pat: 'none', transparent: true, opacity: 0.55, rough: 0.05 }), sd * (2.6 + i * 1.0 * 0 + (i % 2) * 2.0 + (i > 1 ? 0 : 0)), 1.2 + (i > 1 ? 2.0 : 0), 16.95, scene); });
      const door = grp(0, 0, 16.9, scene); B(1.6, 2.4, 0.1, '#2f6f9f', 0, 0, 0, door);
      const pg = grp(1.6, 0, 12.9, scene); C(0.06, 0.06, 2.7, '#20313a', 0, 0, 0, pg); sign('↑ 🏫 School', 1.9, 0.42, 0, 2.45, 0, pg, { bg: '#2f6f9f' }); cols.push({ x: 1.6, z: 12.9, r: 0.15 });
      // playground: hopscotch, a hoop, a fence with a gate
      B(7.4, 0.04, 8, k.M('#6a7078', { pat: 'road' }), 11, 0, 21, scene, { cast: false }); for (let i = 0; i < 6; i++) B(0.7, 0.012, 0.7, k.M(['#e3b23c', '#e0849a', '#4c8fb5'][i % 3], { pat: 'none' }), 9.5 + (i % 2 ? 0.4 : 0) * (i > 2 ? 1 : 0), 0.05, 18.8 + i * 0.8, scene, { cast: false });
      const hoop = grp(13.6, 0, 23.6, scene); C(0.07, 0.07, 3.0, '#4b5359', 0, 0, 0, hoop); B(1.0, 0.7, 0.05, '#fbf8f2', 0, 2.9, 0.3, hoop); k.TOR(0.24, 0.02, '#d9644a', 0, 2.95, 0.6, hoop, { rx: Math.PI / 2 }); cols.push({ x: 13.6, z: 23.6, r: 0.25 });
      const fenceM = k.M('#2f6f9f', { pat: 'metal', metal: 0.4 }); [[7.3, 25, 14.7, 25.1], [14.7, 17, 14.8, 25.1]].forEach(([x0, z0, x1, z1]) => { B(x1 - x0 + 0.06, 1.1, z1 - z0 + 0.06, fenceM, (x0 + x1) / 2, 0, (z0 + z1) / 2, scene); boxCol(cols, x0, z0, x1, z1); }); B(5.4, 1.1, 0.06, fenceM, 12, 0, 17, scene); boxCol(cols, 9.3, 16.95, 14.8, 17.05);
      const ball = S(0.13, k.M('#e07a3a', { pat: 'none', rough: 0.6 }), 12, 0.13, 21, scene); animated.push((dt, t) => { ball.position.y = 0.13 + Math.abs(Math.sin(t * 2.2)) * 0.5; });
      const it = { portal: 'school', label: 'School', key: 'neighbourhood:school', env: 'neighbourhood', spot: 'school', obj: door, top: new T.Vector3(0, 5.8, 16.8), stand: new T.Vector3(0, 0, 15.4) }; door.userData.pick = it; spots.push(it); }
    /* ---------- civic quarter: library, clinic, fire station and town hall ----------
       A connected public-services street, with real doors into the matching learning simulations. */
    {
      const civic = [
        [78, 'library', 'WONDERFIELD LIBRARY', '#d9c6a7', '#315c4b', '📚', 'Library'],
        [88, 'clinic', 'COMMUNITY HEALTH CLINIC', '#d9e8e5', '#347f80', '✚', 'Clinic'],
        [98, 'fire', 'ESSEX FIRE & RESCUE', '#e7c1b7', '#a53c32', '🚒', 'Fire station'],
        [108, 'townhall', 'WONDERFIELD TOWN HALL', '#d7d9df', '#405a70', '🏛', 'Town Hall']
      ];
      civic.forEach(([x,id,nm,col,accent,emoji,label]) => {
        const z = -22;
        building(scene, { x, z, ry: 0, w: 7.6, h: id === 'townhall' ? 5.2 : 4.2, d: 7.2, col, pat: id === 'fire' ? 'brick' : 'plaster', roof: id === 'townhall' ? 'hip' : 'flat', roofCol: accent, sign: nm, signBg: accent, door: '#354c50', keepCol: true, awning: false });
        solid(cols, x, z, 8.0, 7.6);
        // A broad accessible approach from each entrance to the public street.
        B(2.8, 0.05, 17.0, k.M('#cfc8b8', { pat: 'paving' }), x, 0.03, -11.7, scene, { cast: false });
        B(3.8, 0.08, 0.22, k.M('#d8b85e', { pat: 'paving' }), x, 0.07, -13.2, scene, { cast: false });
        // Street furniture, planting and a small identity marker.
        C(0.42, 0.08, 0.42, k.M('#81966e', { pat: 'grass' }), x - 3.0, 0.18, -17.0, scene, { seg: 12 });
        C(0.42, 0.08, 0.42, k.M('#81966e', { pat: 'grass' }), x + 3.0, 0.18, -17.0, scene, { seg: 12 });
        const marker = grp(x + 2.25, 0, -17.8, scene);
        C(0.055, 0.055, 1.45, '#42535a', 0, 0.72, 0, marker, { seg: 8 });
        sign(emoji + ' ' + label, 1.35, 0.36, 0, 1.55, 0, marker, { bg: accent, fg: '#fff' });
        const door = grp(x, 0, -18.25, scene);
        const it = { portal: id, label, key: 'town:' + id, env: 'town', spot: id, obj: door, top: new T.Vector3(x, 5.4, -18.0), stand: new T.Vector3(x, 0, -15.7) };
        door.userData.pick = it; spots.push(it);
        (scene.userData.civicDoors = scene.userData.civicDoors || []).push({ id, x, z: -18.25, stand: -15.7 });
      });
      // A shared civic green gives the district a recognizable public centre.
      B(33, 0.08, 13, k.M('#83a96f', { pat: 'grass' }), 93, 0.04, -36.0, scene, { cast: false });
      B(33.5, 0.08, 0.35, k.M('#d1c6ae', { pat: 'paving' }), 93, 0.09, -29.3, scene, { cast: false });
      B(33.5, 0.08, 0.35, k.M('#d1c6ae', { pat: 'paving' }), 93, 0.09, -42.7, scene, { cast: false });
      for (let i = 0; i < 5; i++) {
        const x = 81 + i * 6;
        C(0.42, 0.55, 0.42, k.M('#8a765c', { pat: 'wood' }), x, 0.55, -36.0, scene, { seg: 10 });
        C(0.06, 0.06, 1.1, k.M('#6b5948', { pat: 'wood' }), x, 1.2, -36.0, scene, { seg: 8 });
      }
      // Accessible seating and a play feature at the edge of the green.
      B(3.0, 0.18, 0.48, k.M('#8b684d', { pat: 'wood' }), 83, 0.48, -39.2, scene);
      B(3.0, 0.18, 0.48, k.M('#8b684d', { pat: 'wood' }), 103, 0.48, -39.2, scene);
      const play = grp(93, 0, -35.5, scene);
      C(0.08, 0.08, 2.6, '#557b83', -2.0, 1.3, 0, play, { seg: 10 });
      B(4.4, 0.16, 0.18, k.M('#d5a84d', { pat: 'metal' }), 0, 2.45, 0, play);
      [-1.5, 1.5].forEach(x => B(0.12, 1.2, 0.12, '#557b83', x, 0.6, 0, play));
      const plaque = grp(93, 0, -43.0, scene);
      sign('CIVIC GREEN  ·  EVERYONE BELONGS', 4.8, 0.55, 0, 2.2, 0, plaque, { bg: '#315c4b', fg: '#fff' });
    }
    /* pizza parlour you can walk into */
    { building(scene, { x: 61, z: -8.4, w: 6.6, h: 3.6, d: 6, col: '#f1d7b8', pat: 'brick', roof: 'flat', sign: 'PIZZA PARLOUR', signBg: '#b5523b', door: '#7a3b2a' }); solid(cols, 61, -8.4, 7.2, 6.6);
      const aw = grp(61, 2.5, -5.2, scene); for (let i = 0; i < 8; i++) B(0.8, 0.08, 1.0, i % 2 ? '#fbf8f2' : '#b5523b', -2.8 + i * 0.8, 0, 0.3, aw, { rx: 0.3 });
      const tb = grp(64.3, 0, -3.8, scene); C(0.45, 0.45, 0.05, '#f2efe6', 0, 0.75, 0, tb, { seg: 16 }); C(0.05, 0.05, 0.75, '#333', 0, 0, 0, tb); C(0.8, 0.02, 1.6, '#d9644a', 0, 1.0, 0, tb, { seg: 10 }); C(0.03, 0.03, 1.1, '#ddd', 0, 0.8, 0, tb); cols.push({ x: 64.3, z: -3.8, r: 0.6 });
      (scene.userData.shopDoors = scene.userData.shopDoors || []).push({ id: 'pizza', x: 61, z: -5.2, stand: -3.6, south: true }); const door = grp(61, 0, -5.3, scene); const it = { portal: 'pizza', label: 'Pizza parlour', key: 'town:pizza', env: 'town', spot: 'pizza', obj: door, top: new T.Vector3(61, 4.6, -5.4), stand: new T.Vector3(61, 0, -4.1) }; B(1.3, 2.3, 0.1, '#7a3b2a', 0, 0, 0, door); door.userData.pick = it; spots.push(it); }
    /* gentle road-safety coaching for the player */
    let roadTold = 0, redTold = 0;
    animated.push((dt, t) => {
      const pl = scene.userData.player, tip = scene.userData.tip; if (!pl || !tip) return; const { x, z } = pl.position;
      if (!scene.userData.riding && z > 5.1 && z < 10.9 && x > -78 && x < 118) {
        const onCrossing = x > signal.zone[0] - 0.4 && x < signal.zone[1] + 0.4;
        if (!onCrossing && !scene.userData.riding && t - roadTold > 25) { roadTold = t; tip('🚦 Roads are for cars. Cross at the zebra crossing by the park path, when the little green person shows.'); }
        if (onCrossing && !signal.walk && t - redTold > 12) { redTold = t; tip('🔴 The red person means wait on the pavement. Press the yellow button and wait for green.'); }
      }
    });
    // HOME: the house with rooms
    const DEC = Object.assign({ wall: '#f4ead8', floor: '#c9a77a', bed: '#b9a6d6', back: '#efd3a0', living: '#d9e2d4' }, (o.build && o.build.decor) || {});
    const wallC = k.M(DEC.wall, { pat: 'plaster', name: 'housewall' }), h = 2.7; const floorC = k.M(DEC.floor, { pat: 'planks', name: 'housefloor' }); const rugs = { bed: k.M(DEC.bed, { pat: 'fabric', name: 'rug-bed' }), back: k.M(DEC.back, { pat: 'fabric', name: 'rug-back' }), living: k.M(DEC.living, { pat: 'fabric', name: 'rug-living' }) };
    scene.userData.decor = (key, hex) => { const m = key === 'wall' ? wallC : key === 'floor' ? floorC : rugs[key]; if (m) m.color.set(hex); DEC[key] = hex; return DEC; };
    const wall = (x0, z0, x1, z1) => { const w = Math.max(0.25, x1 - x0), d = Math.max(0.25, z1 - z0); B(w, h, d, wallC, (x0 + x1) / 2, 0, (z0 + z1) / 2, scene); boxCol(cols, x0, z0, x1, z1); };
    B(16.4, 0.12, 16.4, floorC, 0, 0, -6, scene, { cast: false });
    B(6.5, 0.13, 6.5, rugs.bed, -4, 0, -10, scene, { cast: false }); B(6.5, 0.13, 6.5, rugs.back, 4, 0, -10, scene, { cast: false }); B(5.2, 0.13, 6.0, rugs.living, 3.4, 0, -2.2, scene, { cast: false }); B(1.9, 0.135, 7.9, k.M('#e9e6df', { pat: 'tiles', rough: 0.4 }), 7.0, 0, -2.05, scene, { cast: false });
    [[-8.3, -6, 0.5, 16.6], [8.3, -6, 0.5, 16.6], [0, 2.3, 17.1, 0.5], [0, -14.3, 17.1, 0.5]].forEach(([x, z, w, d]) => B(w, 0.45, d, k.M('#a19a8f', { pat: 'cobble' }), x, 0, z, scene, { cast: false }));
    wall(-8.12, 1.88, -1, 2.12); wall(1, 1.88, 8.12, 2.12); wall(-8.12, -14.12, 3, -13.88); wall(5, -14.12, 8.12, -13.88); wall(-8.12, -14, -7.88, 2); wall(7.88, -14, 8.12, -9.1); wall(7.88, -7.3, 8.12, 2); B(0.25, 0.5, 1.8, '#f4ead8', 8, h - 0.5, -8.2, scene);
    // the inside walls belong to the child: in Build they can be moved, turned or taken down
    HOUSE_WALL_M = wallC;
    if (o.build) { const its = o.build.items = o.build.items || []; if (!its.some(i => i.type === 'hwinit')) its.push({ id: 'hwinit', type: 'hwinit', x: 0, z: 0, ry: 0 }, { id: 'hw-a', type: 'hw3', x: -6.5, z: -6, ry: 0 }, { id: 'hw-b', type: 'hw6', x: 0, z: -6, ry: 0 }, { id: 'hw-c', type: 'hw3', x: 6.5, z: -6, ry: 0 }, { id: 'hw-d', type: 'hw3', x: 0, z: -12.5, ry: Math.PI / 2 }, { id: 'hw-e', type: 'hw6', x: 0, z: -6, ry: Math.PI / 2 }); }
    else { wall(-8, -6.12, -5, -5.88); wall(-3, -6.12, 3, -5.88); wall(5, -6.12, 8, -5.88); wall(-0.12, -14, 0.12, -11); wall(-0.12, -9, 0.12, -3); }
    B(2, 0.5, 0.2, '#f4ead8', 0, h - 0.5, 2, scene); B(2, 0.5, 0.2, '#f4ead8', 4, h - 0.5, -14, scene);
    // the outside of the house: a front the family chooses in Build (render, red brick, yellow brick, stone or painted wood)
    { const fac = FACADES[DEC.facade] || FACADES.cream; const facM = () => k.M(FACADES[DEC.facade] ? FACADES[DEC.facade][1] : fac[1], { pat: (FACADES[DEC.facade] || fac)[2] }); const skins = [];
      const sk = (w, hh, d, x, y, z) => skins.push(B(w, hh, d, facM(), x, y, z, scene, { cast: false }));
      sk(7.15, h, 0.04, -4.575, 0, 2.15); sk(7.15, h, 0.04, 4.575, 0, 2.15); sk(2, 0.5, 0.04, 0, h - 0.5, 2.13);
      sk(11.15, h, 0.04, -2.575, 0, -14.15); sk(3.15, h, 0.04, 6.575, 0, -14.15); sk(2, 0.5, 0.04, 4, h - 0.5, -14.13);
      sk(0.04, h, 16.3, -8.15, 0, -6); sk(0.04, h, 11.3, 8.15, 0, -3.35); sk(0.04, h, 0.3, 8.15, 0, -14);
      scene.userData.setFacade = key => { if (!FACADES[key]) return; DEC.facade = key; const m = k.M(FACADES[key][1], { pat: FACADES[key][2] }); skins.forEach(sm => sm.material = m); return DEC; }; }
    const roof = grp(0, 0, -6, scene); const tileM = k.M('#b5523b', { pat: 'tiles', rough: 0.7 }); B(17, 0.2, 17, k.M('#fbf8f2', { pat: 'noise' }), 0, h - 0.05, 0, roof); K(12.2, 3.8, tileM, 0, h + 0.1, 0, roof, { seg: 4, ry: Math.PI / 4 }); B(0.9, 2.4, 0.9, k.M('#9a5a44', { pat: 'brick' }), 4, h + 1.4, -2, roof); B(1.05, 0.16, 1.05, k.M('#fbf8f2', { pat: 'noise' }), 4, h + 3.8, -2, roof);
    /* bathroom extension, through the playroom door: bath, sink and mirror, toilet, toothbrushes */
    { const bx0 = 8.12, bx1 = 13.6, bz0 = -14, bz1 = -6.4, tileW = k.M('#e6f0f2', { pat: 'tiles', rough: 0.35 });
      B(bx1 - bx0 + 0.3, 0.13, bz1 - bz0 + 0.3, k.M('#cfe2e6', { pat: 'tiles' }), (bx0 + bx1) / 2, 0, (bz0 + bz1) / 2, scene, { cast: false });
      const bw = (x0, z0, x1, z1) => { B(Math.max(0.25, x1 - x0), h, Math.max(0.25, z1 - z0), tileW, (x0 + x1) / 2, 0, (z0 + z1) / 2, scene); boxCol(cols, x0, z0, x1, z1); };
      bw(bx0, bz0 - 0.12, bx1 + 0.12, bz0 + 0.12); bw(bx1 - 0.12, bz0, bx1 + 0.12, bz1); bw(bx0, bz1 - 0.12, 10.2, bz1 + 0.12); bw(11.8, bz1 - 0.12, bx1 + 0.12, bz1 + 0.12); B(1.6, 1.3, 0.25, tileW, 11, 0, bz1, scene); B(1.6, 0.4, 0.25, tileW, 11, h - 0.4, bz1, scene); windowAt(scene, 11, 1.35, bz1 + 0.13, {});
      B(bx1 - bx0 + 0.5, 0.45, 0.5, k.M('#a19a8f', { pat: 'cobble' }), (bx0 + bx1) / 2, 0, bz1 + 0.3, scene, { cast: false }); B(0.5, 0.45, bz1 - bz0 + 0.5, k.M('#a19a8f', { pat: 'cobble' }), bx1 + 0.3, 0, (bz0 + bz1) / 2, scene, { cast: false });
      const broof = grp(0, 0, 0, scene); B(bx1 - bx0 + 0.6, 0.25, bz1 - bz0 + 0.6, k.M('#b5523b', { pat: 'tiles' }), (bx0 + bx1) / 2, h - 0.05, (bz0 + bz1) / 2, broof); hidden.roof.push({ obj: broof, x0: bx0, x1: bx1, z0: bz0, z1: bz1 });
      const white = k.M('#fbfbf8', { pat: 'none', rough: 0.2 }), chrome = k.M('#d6dde2', { pat: 'metal', metal: 0.8, rough: 0.2 });
      const fix = (key, g, x, z, sx, sz) => { const it = { key: 'home:' + key, env: 'home', spot: key, label: (env('home').spots[key] || [key])[0], obj: g, top: new T.Vector3(x, 2.3, z), stand: new T.Vector3(sx, 0, sz) }; g.userData.pick = it; spots.push(it); };
      const bath = grp(12.7, 0, -11.6, scene); B(1.5, 0.6, 3.0, white, 0, 0.13, 0, bath); B(1.2, 0.04, 2.7, k.M('#8fd0e6', { pat: 'water', transparent: true, opacity: 0.85 }), 0, 0.66, 0, bath); C(0.05, 0.05, 0.35, chrome, 0, 0.73, -1.35, bath); S(0.13, '#f2d14b', 0.2, 0.75, 0.4, bath, { seg: 10 }); S(0.08, '#f2d14b', 0.3, 0.86, 0.4, bath, { seg: 8 }); boxCol(cols, 11.9, -13.2, 13.5, -10); fix('bath', bath, 12.7, -11.6, 11.2, -11.6);
      const sink = grp(9.9, 0, -13.5, scene); C(0.14, 0.2, 0.85, white, 0, 0.13, 0, sink, { seg: 14 }); B(0.9, 0.16, 0.55, white, 0, 0.95, 0.05, sink); C(0.04, 0.04, 0.22, chrome, 0, 1.08, -0.15, sink); B(0.04, 0.04, 0.18, chrome, 0, 1.28, -0.08, sink);
      B(0.9, 1.0, 0.04, k.M('#cfe6f0', { pat: 'none', metal: 0.9, rough: 0.05 }), 0, 1.45, -0.32, sink); B(1.0, 1.1, 0.03, '#b08a60', 0, 1.4, -0.34, sink); C(0.07, 0.06, 0.16, '#6fbfcf', 0.32, 1.11, 0.0, sink); B(0.015, 0.2, 0.015, '#e3b23c', 0.3, 1.2, 0.0, sink); B(0.015, 0.2, 0.015, '#d9644a', 0.34, 1.2, 0.02, sink); B(0.1, 0.16, 0.08, '#f7f7f7', -0.32, 1.11, 0.05, sink);
      boxCol(cols, 9.4, -13.9, 10.4, -13.1); fix('sink', sink, 9.9, -13.5, 9.9, -12.3);
      const mirror = grp(11.3, 0, -13.86, scene); B(0.6, 0.8, 0.04, k.M('#d8ecf4', { pat: 'none', metal: 0.95, rough: 0.04 }), 0, 1.3, 0, mirror); fix('mirror', mirror, 11.3, -13.8, 11.2, -12.6);
      const brush = grp(9.2, 0, -13.7, scene); B(0.3, 0.05, 0.15, '#f4ead8', 0, 1.25, 0, brush); fix('toothbrush', brush, 9.2, -13.6, 9.0, -12.5);
      const wc = grp(9.1, 0, -7.4, scene, Math.PI); S(0.3, white, 0, 0.42, 0.1, wc, { s: [1, 0.7, 1.25], seg: 16 }); C(0.2, 0.25, 0.4, white, 0, 0.13, 0.1, wc, { seg: 14 }); B(0.6, 0.65, 0.22, white, 0, 0.6, -0.3, wc); B(0.12, 0.04, 0.04, chrome, 0.18, 1.25, -0.25, wc); C(0.07, 0.07, 0.12, '#fbfbf8', -0.55, 0.75, -0.3, wc, { rz: Math.PI / 2 }); boxCol(cols, 8.6, -7.9, 9.6, -6.6); fix('toilet', wc, 9.1, -7.4, 9.6, -8.8);
      B(0.04, 0.04, 1.0, chrome, 13.45, 1.2, -8.2, scene); B(0.06, 0.8, 0.5, '#7fb7d6', 13.42, 0.5, -8.4, scene); B(0.06, 0.8, 0.4, '#e0849a', 13.42, 0.5, -7.9, scene); B(1.2, 0.03, 0.7, '#7fb7d6', 11.0, 0.13, -11.6, scene, { cast: false }); }
    /* kitchen fridge with the shopping you buy at the corner shop */
    { const fr = grp(7.25, 0, 0.6, scene, -Math.PI / 2); B(1.0, 1.95, 0.75, k.M('#eef1f3', { pat: 'metal', metal: 0.3, rough: 0.3 }), 0, 0.12, 0, fr); B(1.0, 0.02, 0.02, '#b8c0c6', 0, 1.35, 0.38, fr); B(0.04, 0.5, 0.05, '#9aa3aa', 0.4, 1.55, 0.4, fr); B(0.04, 0.4, 0.05, '#9aa3aa', 0.4, 0.8, 0.4, fr);
      [['#d9644a', -0.2], ['#4c8fb5', 0.1], ['#e3b23c', 0.25]].forEach(([c2, x2], i) => B(0.12, 0.12, 0.02, c2, x2, 1.6 - i * 0.2, 0.39, fr)); boxCol(cols, 6.8, 0.05, 7.88, 1.15);
      const it = { key: 'home:fridge', env: 'home', spot: 'fridge', label: (env('home').spots.fridge || ['Fridge'])[0], obj: fr, top: new T.Vector3(7.25, 2.6, 0.6), stand: new T.Vector3(6.0, 0, 0.6) }; fr.userData.pick = it; spots.push(it); }
    /* a real kitchen along the east wall: worktops, cupboards, sink, cooker with hob and oven, cooker hood */
    { const unitM = k.M('#7fa79a', { pat: 'wood', rough: 0.6 }), topM = k.M('#efe9df', { pat: 'noise', rough: 0.35 }), tileM = k.M('#f3f6f6', { pat: 'tiles', rough: 0.3 }), steel = k.M('#c9cfd4', { pat: 'metal', metal: 0.7, rough: 0.3 }), dark = k.M('#22282c', { pat: 'none', rough: 0.15, metal: 0.3 }), handle = k.M('#d9b24a', { pat: 'none', metal: 0.8, rough: 0.3 });
      const kx = 7.55, z0 = -5.6, z1 = -0.1;
      B(0.6, 0.86, z1 - z0, unitM, kx, 0, (z0 + z1) / 2, scene); B(0.68, 0.05, z1 - z0 + 0.04, topM, kx - 0.03, 0.86, (z0 + z1) / 2, scene); B(0.05, 0.6, z1 - z0, tileM, 7.86, 0.91, (z0 + z1) / 2, scene, { cast: false });
      for (let z = z0 + 0.3; z < z1; z += 0.55) { B(0.02, 0.7, 0.5, k.M('#8db5a8', { pat: 'wood' }), kx - 0.31, 0.08, z, scene); B(0.03, 0.03, 0.18, handle, kx - 0.33, 0.68, z, scene); }
      // wall cupboards with a gap for the hood
      [[-5.4, -3.9], [-2.1, -0.2]].forEach(([a2, b2]) => { B(0.36, 0.7, b2 - a2, unitM, 7.78, 1.55, (a2 + b2) / 2, scene); for (let z = a2 + 0.28; z < b2; z += 0.55) B(0.03, 0.15, 0.03, handle, 7.58, 1.62, z, scene); });
      // sink and tap
      B(0.42, 0.04, 0.6, steel, kx - 0.05, 0.89, -1.4, scene); B(0.36, 0.06, 0.52, k.M('#9aa3aa', { pat: 'metal', metal: 0.6, rough: 0.2 }), kx - 0.05, 0.86, -1.4, scene); C(0.025, 0.025, 0.32, steel, 7.75, 0.9, -1.4, scene, { seg: 8 }); B(0.2, 0.025, 0.025, steel, 7.66, 1.2, -1.4, scene);
      // cooker: oven door with window, knobs, four-ring hob, hood above
      const ck = grp(kx, 0, -3.0, scene, -Math.PI / 2); B(0.62, 0.86, 0.62, k.M('#eef1f3', { pat: 'metal', metal: 0.3, rough: 0.3 }), 0, 0, 0.0, ck); B(0.5, 0.42, 0.02, dark, 0, 0.18, 0.31, ck); B(0.36, 0.03, 0.04, steel, 0, 0.66, 0.33, ck); [-0.2, -0.07, 0.07, 0.2].forEach(x => C(0.025, 0.025, 0.03, '#20282c', x, 0.76, 0.32, ck, { rx: Math.PI / 2, seg: 10 }));
      B(0.62, 0.03, 0.6, dark, 0, 0.87, 0, ck); [[-0.15, -0.14], [0.15, -0.14], [-0.15, 0.14], [0.15, 0.14]].forEach(([x, z], i) => { TORr(x, z, i); });
      function TORr(x, z, i) { k.TOR(0.08 + (i % 2) * 0.02, 0.012, k.M('#3a3f44', { pat: 'none', metal: 0.6 }), x, 0.91, z, ck, { rx: Math.PI / 2 }); }
      const pan = grp(0.15, 0.92, 0.14, ck); C(0.13, 0.12, 0.1, steel, 0, 0, 0, pan, { seg: 16 }); B(0.25, 0.02, 0.03, '#20282c', 0.26, 0.08, 0, pan);
      const hood = grp(7.65, 0, -3.0, scene); K(0.5, 0.35, steel, 0, 1.75, 0, hood, { seg: 4, ry: Math.PI / 4 }); B(0.24, 0.6, 0.24, steel, 0.08, 2.05, 0, hood);
      boxCol(cols, 7.2, z0, 8, z1);
      // pendant lights over the dining table
      [2.6, 3.8].forEach(x => { C(0.01, 0.01, 0.9, '#20313a', x, 1.75, -1.2, scene, { seg: 4, cast: false }); K(0.22, 0.2, k.M('#e3b23c', { pat: 'none', emissive: '#ffe2a8', emissiveIntensity: 0.4 }), x, 1.6, -1.2, scene, { seg: 16, cast: false }); });
    }

    { const kind = o.petKind || 'dog'; const pc = { dog: ['#c9935a', '#8a5a34'], cat: ['#6b6b72', '#3f3f46'], rabbit: ['#e9e2d6', '#c9b8a6'], tortoise: ['#7a8f4a', '#5a4a2a'] }[kind] || ['#c9935a', '#8a5a34'];
      const pg = grp(-4, 0, -2, scene); const body = k.M(pc[0], { pat: 'fabric', rough: 0.9 }), dark = k.M(pc[1], { pat: 'fabric', rough: 0.9 }); const pp = {};
      if (kind === 'tortoise') { S(0.32, k.M('#6b7f3a', { pat: 'leaves' }), 0, 0.2, 0, pg, { s: [1, 0.6, 1.25] }); pp.head = S(0.1, body, 0, 0.18, 0.42, pg); }
      else { const big = kind === 'dog' ? 1 : 0.8; S(0.24 * big, body, 0, 0.36 * big, 0, pg, { s: [0.85, 0.8, 1.35] }); pp.head = grp(0, 0.55 * big, 0.3 * big, pg); S(0.17 * big, body, 0, 0, 0, pp.head); S(0.04, '#1b1b1b', -0.07 * big, 0.04, 0.15 * big, pp.head); S(0.04, '#1b1b1b', 0.07 * big, 0.04, 0.15 * big, pp.head); S(0.035, '#3a2a2a', 0, -0.02, 0.19 * big, pp.head);
        if (kind === 'rabbit') { [-1, 1].forEach(sd => S(0.05, body, sd * 0.06, 0.24, -0.02, pp.head, { s: [1, 3.2, 0.6] })); } else if (kind === 'cat') { [-1, 1].forEach(sd => K(0.06, 0.12, dark, sd * 0.09, 0.1, 0, pp.head)); } else { [-1, 1].forEach(sd => S(0.06, dark, sd * 0.15, 0.02, -0.02, pp.head, { s: [0.6, 1.4, 0.8] })); }
        pp.legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, sz]) => { const l = grp(sx * 0.11 * big, 0.24 * big, sz * 0.18 * big, pg); C(0.04, 0.04, 0.24 * big, dark, 0, -0.24 * big, 0, l, { seg: 8 }); return l; });
        pp.tail = grp(0, 0.42 * big, -0.32 * big, pg); C(0.03, 0.02, kind === 'rabbit' ? 0.05 : 0.28, dark, 0, 0, 0, pp.tail, { rx: -0.9, seg: 6 }); }
      const bl = X.blob(0.45, 0.25); pg.add(bl);
      const it = { key: 'home:pet', env: 'home', spot: 'pet', label: (env('home').spots.pet || ['Pet'])[0], obj: pg, top: new T.Vector3(-4, 1.4, -2), stand: new T.Vector3(-4, 0, -1) }; pg.userData.pick = it; spots.push(it);
      let tgt = new T.Vector3(-4, 0, -2), rest = 2, ph = 0; const sp = kind === 'tortoise' ? 0.25 : 0.9;
      animated.push((dt, t) => { const d = tgt.clone().sub(pg.position); d.y = 0; const dist = d.length();
        if (rest > 0) { rest -= dt; if (pp.tail) pp.tail.rotation.y = Math.sin(t * 9) * 0.5; if (pp.legs) pp.legs.forEach(l => l.rotation.x *= 0.8); if (rest <= 0) tgt.set(-6.5 + Math.random() * 5.5, 0, -4.8 + Math.random() * 5.2); }
        else if (dist > 0.1) { d.normalize(); pg.position.addScaledVector(d, sp * dt); pg.rotation.y = Math.atan2(d.x, d.z); ph += dt * 10 * sp; if (pp.legs) pp.legs.forEach((l, i) => l.rotation.x = Math.sin(ph + (i % 3 === 0 ? 0 : Math.PI)) * 0.5); }
        else rest = 2 + Math.random() * 4;
        if (pp.head && pp.head.rotation) pp.head.rotation.x = Math.sin(t * 1.3) * 0.08;
        it.stand.set(pg.position.x + Math.sin(pg.rotation.y) * 0.9, 0, pg.position.z + Math.cos(pg.rotation.y) * 0.9); it.top.set(pg.position.x, 1.3, pg.position.z); if (it.marker) it.marker.position.copy(it.top); });
    }
    // front windows and porch on the house
    [[-5, 2.2], [5, 2.2]].forEach(([x, z]) => windowAt(scene, x, 0.95, z, { shutters: '#4c7a8a', flowerBox: true }));
    B(2.4, 0.12, 1.2, k.M('#b5523b', { pat: 'tiles' }), 0, 2.7, 2.7, scene, { rx: 0.2 }); [-1.05, 1.05].forEach(x => k.C(0.08, 0.08, 2.7, k.M('#fbf8f2', { pat: 'noise' }), x, 0, 3.2, scene)); hidden.roof.push({ obj: roof, x0: -8, x1: 8, z0: -14, z1: 2 });
    B(2.2, 0.1, 3.4, k.M('#d9d4c7', { pat: 'paving' }), 0, 0, 3.8, scene, { cast: false }); [-1.3, 1.3].forEach(x => { for (let i = 0; i < 3; i++) k.S(0.3, k.M(['#4d8a3e', '#5f9a4e', '#3f7a3a'][i], { pat: 'leaves', flatShading: true }), x, 0.22, 2.9 + i * 0.9, scene, { seg: 6 }); });
    sign((o.homeName || 'Home').slice(0, 24), 3, 0.5, 2.6, 2.1, 2.15, scene, { bg: '#18333d' });
    // garden fence
    const fenceM = k.M('#f6f2ea', { pat: 'wood' }); const fence = (x0, z0, x1, z1) => { const len = Math.hypot(x1 - x0, z1 - z0), n = Math.round(len / 0.55); for (let i = 0; i <= n; i++) { const px = x0 + (x1 - x0) * i / n, pz = z0 + (z1 - z0) * i / n; B(0.1, 0.95, 0.06, fenceM, px, 0, pz, scene, { ry: x1 === x0 ? Math.PI / 2 : 0 }); k.K(0.07, 0.12, fenceM, px, 0.95, pz, scene, { seg: 4, ry: Math.PI / 4 }); } [0.3, 0.68].forEach(y => B(Math.abs(x1 - x0) || 0.05, 0.08, Math.abs(z1 - z0) || 0.05, fenceM, (x0 + x1) / 2, y, (z0 + z1) / 2, scene)); boxCol(cols, x0 - 0.06, z0 - 0.06, x1 + 0.06, z1 + 0.06); };
    fence(-16, -44, 16, -44); fence(-16, -44, -16, -14); fence(16, -44, 16, -26); fence(16, -23, 16, -14); fence(-16, -14, -8, -14); fence(8, -14, 16, -14);
    B(32, 0.04, 30, k.M('#7cbf5a', { pat: 'grass' }), 0, 0, -29, scene, { cast: false });
    // neighbourhood houses
    [[30, -8, '#e3cfa8'], [53, -8, '#cfe0e8'], [30, 20, '#e8d2d2'], [46, 20, '#dfe6cf']].forEach(([x, z, c], i) => { const ry = z > 8 ? Math.PI : 0; building(scene, { x, z, ry, w: 7, h: 3.4, d: 6, col: i % 2 ? ['#a8553f', '#b9734f'][i >> 1] : c, pat: i % 2 ? 'brick' : 'siding', keepCol: i % 2 === 1, lintel: i % 2 ? '#e9e2d6' : null, roof: 'hip', roofCol: ['#8a4a32', '#5a6a7a', '#7a3b3b', '#4c6a4c'][i], door: ['#3f6f8a', '#b5523b', '#4c7a4c', '#e3b23c'][i], shutters: ['#4c7a8a', '#8a4a32', '#6b8a5a', '#7a5a8a'][i], flowerBox: true }); car(scene, x + 5, z > 8 ? 9.6 : 6.4, 0, ['#d9644a', '#4c8fb5', '#e3b23c', '#6aa36f'][i]); solid(cols, x, z, 7.6, 6.6); });
    /* ---------- Wonderfield Park: a playground you can really play on, up the path between the houses ---------- */
    // path from the town square up to the Town Hall, with a signpost
    { (scene.userData.noTree = scene.userData.noTree || []).push({ x0: 62, z0: -56, x1: 82, z1: -38 }, { x0: 72.5, z0: -40, x1: 76.5, z1: -20 }); const pv = k.M('#cfc8b8', { pat: 'paving' });
      B(2.6, 0.04, 20, pv, 74.5, 0, -30.2, scene, { cast: false }); B(10, 0.04, 3.2, pv, 72, 0, -38.6, scene, { cast: false });
      const sp = grp(76.6, 0, -19.5, scene, Math.PI); C(0.06, 0.06, 2.4, '#20313a', 0, 0, 0, sp); sign('🏛 Town Hall ↑', 1.8, 0.4, 0, 2.0, 0.07, sp, { bg: '#2f6f9f', fg: '#fff' }); cols.push({ x: 76.6, z: -19.5, r: 0.2 }); }
    /* Food Street: three more restaurants east of the Town Hall square */
    { const pv = k.M('#cfc8b8', { pat: 'paving' }); (scene.userData.noTree = scene.userData.noTree || []).push({ x0: 76, z0: -41, x1: 119, z1: -36 }, { x0: 84, z0: -50, x1: 117, z1: -41 });
      B(42, 0.04, 3.2, pv, 97.5, 0, -38.6, scene, { cast: false });
      const jn = grp(78.6, 0, -36.4, scene, Math.PI); C(0.06, 0.06, 2.6, '#20313a', 0, 0, 0, jn); sign('Food Street →', 1.9, 0.42, 0, 2.3, 0.07, jn, { bg: '#c0392b', fg: '#fff' }); sign('🍜 🍔 🍗', 1.2, 0.36, 0, 1.8, 0.07, jn, { bg: '#fbf8f2' }); cols.push({ x: 78.6, z: -36.4, r: 0.2 });
      [[90, 'noodle', 'LOTUS NOODLE BAR', '#c0392b', '#f1e6e6', 'Lotus Noodle Bar', '🍜'], [100, 'burger', 'STAR DINER', '#d9433b', '#e6eef6', 'Star Diner', '🍔'], [110, 'caribbean', 'ISLAND SPICE KITCHEN', '#2f8a4a', '#f4d97a', 'Island Spice Kitchen', '🍗']].forEach(([x, id, nm, sb, col, label, emo]) => { const zc = -45.5, fz = zc + 3.5;
        building(scene, { x, z: zc, ry: 0, w: 6.4, h: 3.6, d: 7, col, pat: id === 'burger' ? 'tiles' : 'plaster', roof: 'flat', sign: nm, signBg: sb, door: '#4a3a5a' }); solid(cols, x, zc, 6.8, 7.4);
        B(2.4, 0.04, 2.0, pv, x, 0, fz + 1.0, scene, { cast: false });
        const aw = grp(x, 2.5, fz + 0.3, scene, 0); for (let i = 0; i < 7; i++) B(0.8, 0.08, 1.0, i % 2 ? '#fbf8f2' : sb, -2.4 + i * 0.8, 0, 0.3, aw, { rx: 0.3 });
        if (id === 'noodle') [-2.2, 2.2].forEach(dx => { S(0.28, k.M('#d9433b', { pat: 'none', emissive: '#d9433b', emissiveIntensity: 0.4 }), x + dx, 2.95, fz + 0.5, scene, { s: [1, 1.25, 1], seg: 14 }); C(0.03, 0.03, 0.25, '#e3b23c', x + dx, 2.55, fz + 0.5, scene); });
        if (id === 'burger') { const st = grp(x, 3.9, fz - 0.2, scene); B(3.2, 0.6, 0.12, k.M('#20313a', { pat: 'none' }), 0, 0, 0, st); sign('★ OPEN ★', 1.8, 0.4, 0, 0.3, 0.08, st, { bg: '#20313a', fg: '#ffd27a' }); }
        if (id === 'caribbean') [[-2.4, '#2f8a4a'], [-1.6, '#f2d14b'], [-0.8, '#20313a'], [0.8, '#2f8a4a'], [1.6, '#f2d14b'], [2.4, '#d9433b']].forEach(([dx, c2]) => K(0.18, 0.3, c2, x + dx, 3.3, fz + 0.15, scene, { rx: Math.PI }));
        [-2.2, 2.2].forEach(dx => { B(0.9, 0.7, 0.6, k.M('#8a6a4a', { pat: 'wood' }), x + dx, 0, fz + 1.4, scene); C(0.35, 0.35, 0.04, '#fbf8f2', x + dx, 0.72, fz + 1.4, scene, { seg: 16 }); boxCol(cols, x + dx - 0.5, fz + 1.05, x + dx + 0.5, fz + 1.75); });
        const door = grp(x, 0, fz + 0.1, scene); B(1.3, 2.3, 0.1, '#4a3a5a', 0, 0, 0, door);
        const post = grp(x + 1.6, 0, -36.8, scene, Math.PI); C(0.06, 0.06, 2.7, '#20313a', 0, 0, 0, post); sign('↓ ' + emo + ' ' + label, 2.2, 0.42, 0, 2.45, 0, post, { bg: sb }); cols.push({ x: x + 1.6, z: -36.8, r: 0.15 });
        const it = { portal: id, label, key: 'town:' + id, env: 'town', spot: id, obj: door, top: new T.Vector3(x, 4.6, fz + 0.2), stand: new T.Vector3(x, 0, fz + 1.4) }; door.userData.pick = it; spots.push(it); }); }
    { const PX = 46, PZ = 33, { TOR, CAP } = k; (scene.userData.noTree = scene.userData.noTree || []).push({ x0: 34, z0: 24, x1: 58, z1: 41 }, { x0: 36.8, z0: 12.6, x1: 39.2, z1: 25.6 });
      const pave = k.M('#cfc8b8', { pat: 'paving' }), rubber = k.M('#c9604a', { pat: 'noise', rough: 0.95 }), rubber2 = k.M('#4f9a6a', { pat: 'noise', rough: 0.95 }), metal = c => k.M(c, { pat: 'metal', metal: 0.5, rough: 0.35 }), wood = k.M('#a0703f', { pat: 'wood' });
      B(2.2, 0.04, 12.2, pave, 38, 0, 18.7, scene, { cast: false }); B(10.2, 0.04, 2.2, pave, 42.9, 0, 24.8, scene, { cast: false }); B(2.2, 0.04, 14, pave, 46, 0, 32.8, scene, { cast: false });
      B(15, 0.05, 10, rubber, PX, 0.01, PZ - 0.5, scene, { cast: false }); B(5, 0.055, 4, rubber2, PX + 4.5, 0.01, PZ + 2.5, scene, { cast: false });
      // low fence round the playground, gate on the path side
      const fm = metal('#2f6f4f'); const fence = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 0.5); for (let i = 0; i <= n; i++) C(0.03, 0.03, 0.9, fm, x0 + (x1 - x0) * i / n, 0, z0 + (z1 - z0) * i / n, scene, { seg: 6, cast: false }); [0.3, 0.85].forEach(y => B(Math.abs(x1 - x0) || 0.05, 0.05, Math.abs(z1 - z0) || 0.05, fm, (x0 + x1) / 2, y, (z0 + z1) / 2, scene, { cast: false })); boxCol(cols, x0 - 0.08, z0 - 0.08, x1 + 0.08, z1 + 0.08); };
      fence(38.5, 27.5, 45, 27.5); fence(47, 27.5, 53.5, 27.5); fence(38.5, 37.5, 53.5, 37.5); fence(38.5, 27.5, 38.5, 37.5); fence(53.5, 27.5, 53.5, 37.5);
      [45, 47].forEach(x => { C(0.06, 0.06, 1.2, fm, x, 0, 27.5, scene, { seg: 8 }); S(0.08, k.M('#e3b23c', { pat: 'none' }), x, 1.25, 27.5, scene); });
      { const sp = grp(PX + 2.2, 0, 26.2, scene, Math.PI); C(0.05, 0.05, 2.2, metal('#20313a'), -0.9, 0, 0, sp); C(0.05, 0.05, 2.2, metal('#20313a'), 0.9, 0, 0, sp); sign('WONDERFIELD PARK', 2.2, 0.45, 0, 1.95, 0, sp, { bg: '#2f6f4f', fg: '#fff' }); sign('Playground for children · Grown-ups stay close', 2.2, 0.22, 0, 1.55, 0, sp, { bg: '#f4efe4', fg: '#20313a' }); boxCol(cols, PX + 1.2, 26, PX + 3.2, 26.4); }
      [[37, 30, Math.PI / 2], [37, 34, Math.PI / 2], [55, 30, -Math.PI / 2], [55, 34, -Math.PI / 2]].forEach(([x, z, ry]) => bench(scene, x, z, ry, cols));
      [[36, 26.5], [56, 26.5], [36, 39.5], [56, 39.5], [46, 40]].forEach(([x, z], i) => { tree(scene, x, z, 1.1 + (i % 2) * 0.3, ['#4f8a43', '#5f9a4e', '#6aa36f'][i % 3]); cols.push({ x, z, r: 0.5 }); });
      C(0.28, 0.25, 0.9, metal('#2f6f4f'), 39.4, 0, 26.6, scene, { seg: 12 }); cols.push({ x: 39.4, z: 26.6, r: 0.35 }); lamp(scene, 44, 26, cols); lamp(scene, 54, 38.6, cols);
      // swings
      const sw = grp(41, 0, 29.6, scene); const red = metal('#d9644a'), yel = k.M('#e3b23c', { pat: 'none', rough: 0.5 });
      [-1.7, 1.7].forEach(x => [-1, 1].forEach(sd => B(0.08, 2.55, 0.08, red, x, 0, sd * 0.45, sw, { rx: -sd * 0.2 })));
      C(0.06, 0.06, 3.5, red, 0, 2.4, 0, sw, { rz: Math.PI / 2, seg: 10 }).position.set(-1.75, 2.4, 0); boxCol(cols, 39.1, 29.0, 42.9, 30.2);
      const seats = [-0.75, 0.75].map(x => { const pv = grp(x, 2.4, 0, sw); [-0.22, 0.22].forEach(dx => B(0.02, 1.8, 0.02, metal('#8d949b'), dx, -1.8, 0, pv)); B(0.52, 0.05, 0.26, k.M('#20313a', { pat: 'none', rough: 0.7 }), 0, -1.83, 0, pv); return pv; });
      // slide with ladder and platform
      const sl = grp(47.5, 0, 28.8, scene); [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]].forEach(([x, z]) => B(0.09, 1.65, 0.09, metal('#4c8fb5'), x, 0, z, sl)); B(1.15, 0.08, 1.15, wood, 0, 1.6, 0, sl); [-0.5, 0.5].forEach(x => B(0.06, 0.6, 1.1, metal('#4c8fb5'), x, 1.68, 0, sl));
      for (let i = 0; i < 6; i++) B(0.8, 0.04, 0.06, metal('#e3b23c'), 0, 0.28 * i + 0.2, -0.62, sl); [-0.42, 0.42].forEach(x => B(0.05, 1.8, 0.05, metal('#e3b23c'), x, 0, -0.64, sl));
      { const ch = grp(0, 1.62, 0.55, sl); ch.rotation.x = 0.42; B(0.8, 0.04, 3.4, yel, 0, 0, 1.7, ch); [-0.4, 0.4].forEach(x => B(0.05, 0.22, 3.4, yel, x, 0, 1.7, ch)); } boxCol(cols, 46.9, 28.1, 48.1, 32.4);
      // climbing dome
      const dm = grp(41, 0, 35.2, scene); const bar = metal('#9a6fb0'); [0.35, 0.8, 1.2, 1.5].forEach((y, i) => TOR(Math.sqrt(Math.max(0.05, 1.7 * 1.7 - (y + 0.05) * (y + 0.05) * 1.3)) * 0.92, 0.035, bar, 0, y, 0, dm, { rx: Math.PI / 2 })); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI; TOR(1.6, 0.035, bar, 0, 0, 0, dm, { arc: Math.PI, ry: a }); } cols.push({ x: 41, z: 35.2, r: 1.6 });
      // roundabout
      const rbBase = grp(46, 0, 35, scene); C(0.25, 0.3, 0.2, metal('#8d949b'), 0, 0, 0, rbBase); const rb = grp(0, 0.2, 0, rbBase); C(1.3, 1.3, 0.12, k.M('#e0849a', { pat: 'metal', metal: 0.3 }), 0, 0, 0, rb, { seg: 28 }); for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2; B(0.06, 0.6, 0.06, metal('#e3b23c'), Math.cos(a) * 0.35, 0.12, Math.sin(a) * 0.35, rb); B(0.95, 0.05, 0.05, metal('#e3b23c'), Math.cos(a) * 0.8, 0.7, Math.sin(a) * 0.8, rb, { ry: -a }); } cols.push({ x: 46, z: 35, r: 1.35 });
      // seesaw
      const ss = grp(51, 0, 30.4, scene); C(0.12, 0.18, 0.5, metal('#20313a'), 0, 0, 0, ss, { rz: 0 }); const plank = grp(0, 0.5, 0, ss); B(3.2, 0.08, 0.3, wood, 0, 0, 0, plank); [-1.45, 1.45].forEach(x => { B(0.04, 0.3, 0.04, metal('#e3b23c'), x * 0.86, 0.04, 0, plank); B(0.3, 0.04, 0.04, metal('#e3b23c'), x * 0.86, 0.32, 0, plank); }); boxCol(cols, 49.3, 30.1, 52.7, 30.7);
      // sandpit
      const sd0 = grp(50.8, 0, 35.2, scene); [[0, -1.2, 3, 0.2], [0, 1.2, 3, 0.2], [-1.5, 0, 0.2, 2.6], [1.5, 0, 0.2, 2.6]].forEach(([x, z, w, d]) => B(w, 0.3, d, wood, x, 0, z, sd0)); B(2.8, 0.2, 2.2, k.M('#e8d39a', { pat: 'sand' }), 0, 0, 0, sd0, { cast: false }); C(0.12, 0.08, 0.15, k.M('#d9644a', { pat: 'none' }), 0.8, 0.2, 0.5, sd0); C(0.02, 0.02, 0.35, k.M('#4c8fb5', { pat: 'none' }), 0.6, 0.2, -0.4, sd0, { rz: 1.2 });
      // children already playing, and a grown-up watching
      const kid1 = X.avatarMesh({ skin: 4, hair: 'puffs', hairColour: 0, eyes: 1, top: 6, topStyle: 'hoodie', bottomStyle: 'leggings', bottom: 5, shoeStyle: 'trainers', shoes: 6 }); seats[0].add(kid1); kid1.position.set(0, -1.83 - 0.59 + 0.03, 0); kid1.userData.sitting = true; { const P1 = kid1.userData.parts; ['legL', 'legR'].forEach(n => P1[n] && (P1[n].rotation.x = -1.45)); ['kneeL', 'kneeR'].forEach(n => P1[n] && (P1[n].rotation.x = 1.45)); ['armL', 'armR'].forEach(n => P1[n] && (P1[n].rotation.x = -0.9)); }
      const kid2 = X.avatarMesh({ skin: 1, hair: 'tousled', hairColour: 3, eyes: 2, top: 3, topStyle: 'sweater', bottomStyle: 'joggers', bottom: 0, shoeStyle: 'trainers', shoes: 4 }); kid2.position.set(50.4, -0.25, 35.4); kid2.rotation.y = 0.6; scene.add(kid2); { const P2 = kid2.userData.parts; ['legL', 'legR'].forEach(n => P2[n] && (P2[n].rotation.x = -1.45)); ['kneeL', 'kneeR'].forEach(n => P2[n] && (P2[n].rotation.x = 1.45)); }
      const mum = X.avatarMesh({ skin: 5, hair: 'braids', hairColour: 0, eyes: 0, top: 2, topStyle: 'puffer', bottomStyle: 'jeans', bottom: 1, shoeStyle: 'boots', shoes: 0 }, { adult: true }); mum.position.set(37.4, 0, 30); mum.rotation.y = Math.PI / 2; scene.add(mum); cols.push({ x: 37.4, z: 30, r: 0.4 });
      scene.userData.parkPeople = [kid1, kid2, mum];
      let castle = null, spin = 0, seeT = -1, myT = -1;
      animated.push((dt, t) => { if (!(scene.userData.night > 0.7)) { seats[0].rotation.x = Math.sin(t * 2.1) * 0.5; } else seats[0].rotation.x *= 0.95; kid1.visible = kid2.visible = mum.visible = !(scene.userData.night > 0.7);
        if (myT < 0) seats[1].rotation.x *= 0.97; rb.rotation.y += spin * dt; spin *= 0.995; if (seeT < 0) plank.rotation.z += (0.22 - plank.rotation.z) * Math.min(1, dt * 2); if (!o.reduceMotion) { const P2 = kid2.userData.parts; if (P2.armR) P2.armR.rotation.x = -0.9 + Math.sin(t * 3) * 0.3; } });
      const pl = () => scene.userData.player, v = new T.Vector3();
      const play = (secs, fn, endAt, opts = {}) => { if (scene.userData.riding) return true; const p0 = performance.now() / 1000; let done = false; pl().userData.sitting = !!opts.sit;
        scene.userData.riding = { park: true, pos: () => { const tt = Math.min(secs, performance.now() / 1000 - p0); fn(tt, v); if (tt >= secs && !done) { done = true; setTimeout(() => { scene.userData.riding = null; pl().userData.sitting = false; pl().position.y = 0; scene.userData.teleport(endAt); opts.after && opts.after(); }, 0); } return v; } };
        window.WF_SOUND && WF_SOUND.fx && WF_SOUND.fx('pop'); return true; };
      const say = m => scene.userData.tip && scene.userData.tip(m), U = scene.userData.uses;
      U.push({ icon: '🎠', label: 'Swings', verb: 'Have a go on the swing', stand: new T.Vector3(41.75, 0, 31.2), top: new T.Vector3(41, 3.2, 29.6), use: () => { say('Sit on the seat and hold the chains. Lean back and stretch your legs out to go higher, then tuck them in on the way back!'); myT = 0; const P0 = pl().userData.parts || {};
        return play(12, (tt, vv) => { const a = Math.sin(tt * 2.1) * Math.min(0.7, tt * 0.16) * (tt > 10 ? Math.max(0, (12 - tt) / 2) : 1); seats[1].rotation.x = a; seats[1].updateMatrixWorld(true); seats[1].localToWorld(vv.set(0, -1.83 - 0.59 + 0.03, 0)); const me = pl(); me.rotation.set(a, 0, 0);
          /* really sitting: on the seat, holding both chains, legs out going forward and tucked going back */ if (P0.armL) { P0.armL.rotation.x = -2.5; P0.armL.rotation.z = 0.12; } if (P0.armR) { P0.armR.rotation.x = -2.5; P0.armR.rotation.z = -0.12; } const kick = Math.cos(tt * 2.1) * 0.35; ['kneeL', 'kneeR'].forEach(n => P0[n] && (P0[n].rotation.x = 1.45 - Math.max(-0.2, kick) * 1.4)); },
          [41.75, 31.4, 0], { sit: true, after: () => { myT = -1; const me = pl(); me.rotation.x = 0; ['armL', 'armR'].forEach(n => { if (P0[n]) { P0[n].rotation.x = 0; P0[n].rotation.z = 0; } }); ['legL', 'legR', 'kneeL', 'kneeR'].forEach(n => P0[n] && (P0[n].rotation.x = 0)); say('That was fun! Swinging uses a pendulum: it swings back and forth by itself once it gets going.'); } }); } });
      /* friends to play with: three children who join in proper running games */
      const FRIENDS = [['Ayo', { skin: 6, hair: 'afro', hairColour: 0, eyes: 0, top: 9, topStyle: 't-shirt', bottomStyle: 'shorts', bottom: 3, shoeStyle: 'trainers', shoes: 1 }], ['Lily', { skin: 0, hair: 'ponytail', hairColour: 2, eyes: 2, top: 4, topStyle: 'hoodie', bottomStyle: 'leggings', bottom: 6, shoeStyle: 'trainers', shoes: 5 }], ['Hamza', { skin: 3, hair: 'short', hairColour: 0, eyes: 1, top: 1, topStyle: 'jacket', bottomStyle: 'joggers', bottom: 2, shoeStyle: 'trainers', shoes: 3 }]];
      const PB = [39.3, 28.3, 52.7, 36.8]; const parkCols = cols.filter(c => (c.x != null && c.x > 36 && c.x < 56 && c.z > 26 && c.z < 39) || (c.x0 != null && c.x1 > 38 && c.x0 < 54 && c.z1 > 28 && c.z0 < 37 && (c.x1 - c.x0 < 6 || c.z1 - c.z0 < 6) && !(c.z1 - c.z0 < 0.3 && c.x1 - c.x0 > 6)));
      const freeAt = (x, z, r = 0.32) => x > PB[0] && x < PB[2] && z > PB[1] && z < PB[3] && !parkCols.some(c => c.r != null ? Math.hypot(x - c.x, z - c.z) < c.r + r : x > c.x0 - r && x < c.x1 + r && z > c.z0 - r && z < c.z1 + r);
      let friends = null, game = null; const gEl = document.createElement('div'); gEl.className = 'hud-guide hidden';
      const makeFriends = () => { if (friends) return friends; friends = FRIENDS.map(([name, cfg], i) => { const m = X.avatarMesh(cfg); m.position.set(44 + i * 1.2, 0, 31.2); scene.add(m); return { name, m, tw: Math.random() * 5, vx: 0, vz: 0, hide: null, found: false, tagged: false }; }); return friends; };
      const stopGame = msg => { game = null; gEl.classList.add('hidden'); if (msg) say(msg); };
      animated.push((dt, t) => { if (!friends) return; const me = pl().position;
        friends.forEach(f => { const p = f.m.position; let mvx = 0, mvz = 0, sp = 0;
          if (game && game.kind === 'tag' && !f.tagged) { const dx = p.x - me.x, dz = p.z - me.z, d = Math.hypot(dx, dz) || 1; if (d < 5) { mvx = dx / d; mvz = dz / d; sp = 2.6; } else { mvx = Math.sin(t * 0.7 + f.tw); mvz = Math.cos(t * 0.6 + f.tw); sp = 0.9; } if (d < 0.85 && game.t > 1.5) { f.tagged = true; window.WF_SOUND && WF_SOUND.fx('right'); say(`Tagged ${f.name}! ${f.name} laughs: “You got me!”`); f.m.userData.action = { type: 'wave', until: t + 2 }; } }
          else if (game && game.kind === 'hide' && !f.found) { if (!f.hide) { f.m.visible = true; } const [hx, hz] = f.hide; const dx = hx - p.x, dz = hz - p.z, d = Math.hypot(dx, dz); if (d > 0.15 && game.t < 6) { mvx = dx / d; mvz = dz / d; sp = 3; f.m.userData.sitting = false; } else f.m.userData.sitting = true; if (game.t >= 6 && Math.hypot(me.x - p.x, me.z - p.z) < 2.2) { f.found = true; window.WF_SOUND && WF_SOUND.fx('discover'); say(`Found ${f.name}! “Aww, you found me!”`); f.m.userData.sitting = false; ['legL', 'legR', 'kneeL', 'kneeR'].forEach(n => f.m.userData.parts[n] && (f.m.userData.parts[n].rotation.x = 0)); f.m.userData.action = { type: 'wave', until: t + 2 }; } }
          else if (game && game.kind === 'follow') { const lead = game.trail[Math.max(0, game.trail.length - 1 - (friends.indexOf(f) + 1) * 8)]; if (lead) { const dx = lead[0] - p.x, dz = lead[1] - p.z, d = Math.hypot(dx, dz); if (d > 0.5) { mvx = dx / d; mvz = dz / d; sp = Math.min(4, d * 2); } } }
          else { const dx = me.x + (friends.indexOf(f) - 1) * 1.1 - p.x, dz = me.z + 1.2 - p.z, d = Math.hypot(dx, dz); if (d > 1.6) { mvx = dx / d; mvz = dz / d; sp = Math.min(3, d); } }
          if (sp) { let nx = p.x + mvx * sp * dt, nz = p.z + mvz * sp * dt; if (game && game.kind === 'follow') { p.x = nx; p.z = nz; } else if (freeAt(nx, nz)) { p.x = nx; p.z = nz; } else if (freeAt(nx, p.z)) p.x = nx; else if (freeAt(p.x, nz)) p.z = nz; else { const a = Math.random() * 6.28; if (freeAt(p.x + Math.cos(a) * 0.3, p.z + Math.sin(a) * 0.3)) { p.x += Math.cos(a) * 0.3; p.z += Math.sin(a) * 0.3; } }
            f.m.rotation.y = Math.atan2(mvx, mvz); f.tw += dt; animateWalk(f.m, f.tw, t, dt, sp > 2 ? 'run' : 'walk'); } else animateWalk(f.m, f.tw, t, dt, 'idle'); });
        if (!game) return; game.t += dt; if (game.kind === 'follow') { const last = game.trail[game.trail.length - 1]; if (!last || Math.hypot(last[0] - me.x, last[1] - me.z) > 0.25) game.trail.push([me.x, me.z]); if (game.trail.length > 400) game.trail.shift(); }
        const left = Math.max(0, Math.ceil(game.len - game.t)); const n = game.kind === 'tag' ? friends.filter(f => f.tagged).length : game.kind === 'hide' ? friends.filter(f => f.found).length : 0;
        gEl.classList.remove('hidden'); gEl.innerHTML = game.kind === 'tag' ? `🏃 Tag! <span>Caught ${n} of 3</span> <b>${left}s</b>` : game.kind === 'hide' ? (game.t < 6 ? `🙈 Counting… <b>${Math.ceil(6 - game.t)}</b>` : `🔎 Hide and seek <span>Found ${n} of 3</span> <b>${left}s</b>`) : `🚶 Follow the leader <b>${left}s</b>`;
        if (game.kind === 'hide' && game.t >= 6 && game.t - dt < 6) say('Ready or not, here I come! Walk around the playground to find your friends hiding.');
        if ((game.kind !== 'follow' && n === 3) || game.t >= game.len) { const k2 = game.kind; const won = n === 3; window.WF_SOUND && WF_SOUND.fx(won || k2 === 'follow' ? 'finish' : 'tryAgain'); stopGame(k2 === 'tag' ? (won ? 'You caught everyone! Ayo says: “Your turn to run next time!”' : `Time! You caught ${n}. Running games make your heart strong.`) : k2 === 'hide' ? (won ? 'You found everyone! Lily: “Let’s play again!”' : `Time! You found ${n}. ${friends.filter(f => !f.found).map(f => f.name).join(' and ')} come out of hiding.`) : 'Great leading! Your friends followed you all round the playground.'); friends.forEach(f => { f.m.visible = true; f.tagged = f.found = false; if (f.m.userData.sitting) { f.m.userData.sitting = false; ['legL', 'legR', 'kneeL', 'kneeR'].forEach(n => f.m.userData.parts[n] && (f.m.userData.parts[n].rotation.x = 0)); } }); } });
      const HIDES = [[39.8, 31.4], [43.6, 36.6], [48.6, 31.2], [52.4, 33.4], [44.6, 28.8], [39.8, 36.6], [52.4, 28.8], [48.2, 36.6]];
      const playUse = { icon: '🤝', label: 'Play with friends', verb: 'Play with Ayo, Lily and Hamza', stand: new T.Vector3(46, 0, 31.4), top: new T.Vector3(44.6, 2.6, 31.2), use: () => { if (game) { say('You’re in the middle of a game! Keep playing.'); return true; } makeFriends(); { const hd = [...document.querySelectorAll('.hud')].pop(); if (hd && gEl.parentNode !== hd) hd.appendChild(gEl); }
        openModal(`<div class="eyebrow">PLAYGROUND</div><h2>Play with Ayo, Lily and Hamza</h2><p>What shall we play?</p><div class="menu-grid"><button class="menu-item" data-gm="tag"><span>🏃</span><strong>Tag</strong><small>You’re “it”! Run and catch everyone in 45 seconds.</small></button><button class="menu-item" data-gm="hide"><span>🙈</span><strong>Hide and seek</strong><small>Count to 6, then find where they hid.</small></button><button class="menu-item" data-gm="follow"><span>🚶</span><strong>Follow the leader</strong><small>You lead. They copy where you go.</small></button></div>`, m => m.querySelectorAll('[data-gm]').forEach(b => b.onclick = () => { closeModal(); const kind = b.dataset.gm; friends.forEach(f => { f.tagged = f.found = false; f.m.visible = true; });
          if (kind === 'tag') { const me0 = pl().position; const far = HIDES.filter(([x, z]) => Math.hypot(x - me0.x, z - me0.z) > 4).sort(() => Math.random() - 0.5); friends.forEach((f, i) => { const q = far[i] || HIDES[i]; f.m.position.set(q[0], 0, q[1]); }); }
          if (kind === 'hide') { const spots2 = HIDES.slice().sort(() => Math.random() - 0.5); friends.forEach((f, i) => f.hide = spots2[i]); }
          game = { kind, t: 0, len: kind === 'tag' ? 45 : kind === 'hide' ? 66 : 30, trail: [] }; say(kind === 'tag' ? 'You’re it! Run after your friends and touch them to tag them. Hold Shift or push the stick further to run.' : kind === 'hide' ? 'Close your eyes and count… your friends are running off to hide!' : 'You’re the leader! Walk anywhere in the playground and your friends follow in a line.'); })); return true; } };
      U.push(playUse); scene.userData.parkFriends = () => friends; scene.userData.parkGame = () => game;
      U.push({ icon: '🛝', label: 'Slide', verb: 'Climb up and slide down', stand: new T.Vector3(47.5, 0, 27.6), top: new T.Vector3(47.5, 3.2, 29), use: () => { say('Up the ladder, one step at a time… and down the slide!'); return play(4.2, (tt, vv) => { if (tt < 1.6) { const f = tt / 1.6; vv.set(47.5, f * 1.65, 27.7 + f * 0.6); pl().rotation.y = 0; pl().userData.sitting = false; } else if (tt < 2.2) { vv.set(47.5, 1.68 - 0.59, 28.9); pl().userData.sitting = true; } else { const f = Math.min(1, (tt - 2.2) / 1.6), e = f * f; vv.set(47.5, Math.max(-0.5, 1.68 - 1.4 * e - 0.59), 29.1 + 3.0 * e); } }, [47.5, 33.0, 0]); } });
      U.push({ icon: '🧗', label: 'Climbing dome', verb: 'Climb to the top', stand: new T.Vector3(41, 0, 33.2), top: new T.Vector3(41, 3, 35.2), use: () => { say('Hold on with your hands, find a foothold, and up you go!'); return play(6, (tt, vv) => { const f = tt < 2 ? tt / 2 : tt < 4 ? 1 : 1 - (tt - 4) / 2; vv.set(41, f * 1.62, 33.6 + f * 1.6); pl().rotation.y = 0; }, [41, 33.0, Math.PI], { after: () => say('You made it to the top! Climbing makes your arms and legs strong.') }); } });
      U.push({ icon: '🌀', label: 'Roundabout', verb: 'Spin on the roundabout', stand: new T.Vector3(46, 0, 33.2), top: new T.Vector3(46, 2.4, 35), use: () => { say('Hold the bars tight. Round and round we go!'); spin = 2.6; return play(7, (tt, vv) => { const a = rb.rotation.y + Math.PI / 2; vv.set(46 + Math.sin(a) * 0.95, 0.32 - 0.59, 35 + Math.cos(a) * 0.95); pl().rotation.y = a + Math.PI; }, [46, 33.0, Math.PI], { sit: true }); } });
      U.push({ icon: '⚖️', label: 'Seesaw', verb: 'Go on the seesaw with a friend', stand: new T.Vector3(52.6, 0, 31.6), top: new T.Vector3(51, 2.2, 30.4), use: () => { say('Up and down! When one side goes up, the other comes down. Heavier people sit closer to the middle.'); seeT = 0; const fr = X.avatarMesh({ skin: 3, hair: 'bun', hairColour: 1, eyes: 0, top: 5, topStyle: 'hoodie', bottomStyle: 'joggers', bottom: 2, shoeStyle: 'trainers', shoes: 2 }); plank.add(fr); fr.position.set(-1.25, -0.5 + 0.08, 0); fr.rotation.y = Math.PI / 2; { const P3 = fr.userData.parts; ['legL', 'legR'].forEach(n => P3[n] && (P3[n].rotation.x = -1.45)); ['kneeL', 'kneeR'].forEach(n => P3[n] && (P3[n].rotation.x = 1.45)); }
        return play(8, (tt, vv) => { const a = Math.sin(tt * 1.8) * 0.24; plank.rotation.z = a; vv.set(51 + 1.25 * Math.cos(a), 0.5 + 1.25 * Math.sin(a) + 0.08 - 0.59, 30.4); pl().rotation.y = -Math.PI / 2; }, [52.6, 31.8, 0], { sit: true, after: () => { seeT = -1; plank.remove(fr); } }); } });
      U.push({ icon: '🏰', label: 'Sandpit', verb: 'Build a sandcastle', stand: new T.Vector3(50.8, 0, 33.4), top: new T.Vector3(50.8, 2, 35.2), use: () => { say('Fill the bucket, pat it down, flip it over… a sandcastle!'); return play(5, (tt, vv) => { vv.set(51.4, -0.25, 34.6); pl().rotation.y = Math.PI * 0.85; if (tt > 2.5 && !castle) { castle = grp(51.2, 0.2, 35.4, scene); const sm = k.M('#d9bf7a', { pat: 'sand' }); C(0.28, 0.32, 0.3, sm, 0, 0, 0, castle, { seg: 12 }); [[-0.3, 0], [0.3, 0], [0, -0.3], [0, 0.3]].forEach(([x, z]) => { C(0.1, 0.12, 0.42, sm, x, 0, z, castle, { seg: 10 }); K(0.11, 0.12, sm, x, 0.42, z, castle, { seg: 10 }); }); B(0.01, 0.2, 0.01, '#20313a', 0, 0.3, 0, castle); B(0.12, 0.08, 0.01, '#d9433b', 0.06, 0.44, 0, castle); } }, [50.8, 33.2, Math.PI], { sit: true, after: () => say('What a sandcastle! Sand sticks together better when it’s a little bit wet.') }); } });
    }
    // town skyline and blocks
    [[68, -24, 9, 14, '#c9d3dc'], [80, -28, 8, 20, '#b8c6d1'], [100, -26, 10, 16, '#d5ccc0'], [112, -10, 8, 18, '#c0cbd4'], [70, 32, 8, 10, '#d8d0c4'], [112, 32, 9, 12, '#c9d3dc']].forEach(([x, z, w, hh, c]) => { building(scene, { x, z, ry: z > 8 ? Math.PI : 0, w, h: hh, d: 8, col: c, roof: 'flat', pat: ['brick', 'plaster', 'brick', 'siding', 'brick', 'plaster'][Math.abs(x) % 6], awning: ['#d9644a', '#2f6f9f', '#e3b23c', '#4c7a4c'][Math.abs(z) % 4] }); solid(cols, x, z, w, 8); });
    const fountain = grp(76, 0, -14, scene); const stoneM = k.M('#d6ccba', { pat: 'cobble' }); C(9, 9, 0.08, k.M('#d9d1c0', { pat: 'paving' }), 0, 0, 0, fountain, { seg: 40, cast: false }); C(2.5, 2.7, 0.6, stoneM, 0, 0, 0, fountain, { seg: 28 }); C(2.2, 2.2, 0.05, k.M('#3d8db5', { pat: 'water' }), 0, 0.55, 0, fountain, { seg: 28 }); C(0.25, 0.32, 1.8, stoneM, 0, 0.6, 0, fountain, { seg: 12 }); C(0.9, 0.6, 0.25, stoneM, 0, 2.3, 0, fountain, { seg: 16 }); const spray = k.C(0.06, 0.25, 1.0, k.M('#d8f0ff', { pat: 'none', transparent: true, opacity: 0.55, rough: 0.05 }), 0, 2.5, 0, fountain, { seg: 10 }); animated.push((dt, t) => { spray.scale.y = 0.85 + Math.sin(t * 6) * 0.15; });
    [[0, 6], [6, 0], [-6, 0]].forEach(([dx, dz]) => bench(scene, 76 + dx, -14 + dz, Math.atan2(dx, dz) + Math.PI, cols)); cols.push({ x: 76, z: -14, r: 2.6 });
    // village cottages and green
    C(9, 9, 0.05, k.M('#9fd17a', { pat: 'grass' }), -47, 0, -36, scene, { seg: 40, cast: false }); const pole = C(0.12, 0.12, 5, k.M('#f2efe6', { pat: 'wood' }), -47, 0, -36, scene); cols.push({ x: -47, z: -36, r: 0.3 });
    ['#d9644a', '#e3b23c', '#4c8fb5', '#6aa36f', '#9a6fb0', '#e0849a'].forEach((c, i) => { const a = i / 6 * Math.PI * 2; const rb = B(0.05, 0.05, 3.2, k.M(c, { pat: 'none' }), -47 + Math.cos(a) * 1.4, 3.2, -36 + Math.sin(a) * 1.4, scene, { cast: false }); rb.rotation.y = -a + Math.PI / 2; rb.rotation.x = 0.7; animated.push((dt, t) => { rb.rotation.z = Math.sin(t * 1.5 + i) * 0.12; }); });
    [[-47, -26.5, 0], [-37.8, -36, Math.PI / 2], [-56.2, -36, -Math.PI / 2]].forEach(([x, z, ry]) => bench(scene, x, z, ry, cols));
    { const well = grp(-41, 0, -42, scene); C(0.9, 0.95, 0.8, k.M('#a8a095', { pat: 'cobble' }), 0, 0, 0, well, { seg: 16 }); C(0.75, 0.75, 0.04, k.M('#2f5f7a', { pat: 'water' }), 0, 0.7, 0, well, { seg: 16 }); [-0.8, 0.8].forEach(x => B(0.12, 1.6, 0.12, k.M('#7a5a3c', { pat: 'wood' }), x, 0.8, 0, well)); k.K(1.3, 0.7, k.M('#6b4a3a', { pat: 'tiles' }), 0, 2.3, 0, well, { seg: 4, ry: Math.PI / 4 }); cols.push({ x: -41, z: -42, r: 1.0 }); }
    /* enchanted village extras: castle on the far hill, lantern posts, cobbled paths, flower beds, a fox, rabbits and butterflies */
    { const castle = grp(-118, 0, -108, scene, 1.05); const hill = new T.Mesh(lumpy(16, 2, 41), k.M('#6aa36f', { pat: 'grass' })); hill.scale.set(1, 0.45, 1); castle.add(hill);
      const wallM = k.M('#efe6d8', { pat: 'brick' }), roofM = k.M('#6f86c9', { pat: 'tiles' }), roofP = k.M('#d97a8a', { pat: 'tiles' }); const top = k.grp(0, 6.4, 0, castle);
      B(10, 4, 7, wallM, 0, 0, 0, top); for (let i = 0; i < 10; i++) B(0.7, 0.7, 7.2, wallM, -4.6 + i * 1.02, 4, 0, top);
      [[-5, -3.5], [5, -3.5], [-5, 3.5], [5, 3.5]].forEach(([x, z], i) => { C(1.3, 1.4, 6.5, wallM, x, 0, z, top, { seg: 14 }); K(1.7, 3.2, i % 2 ? roofP : roofM, x, 6.5, z, top, { seg: 14 }); C(0.04, 0.04, 1.2, '#4a4a4a', x, 9.7, z, top, { seg: 4 }); B(0.7, 0.4, 0.04, i % 2 ? '#d9433b' : '#e3b23c', x + 0.35, 10.4, z, top); });
      C(2.2, 2.4, 9, wallM, 0, 0, 0, top, { seg: 16 }); K(2.8, 5, roofM, 0, 9, 0, top, { seg: 16 }); C(0.05, 0.05, 1.6, '#4a4a4a', 0, 14, 0, top, { seg: 4 }); B(1.0, 0.5, 0.04, '#d9433b', 0.5, 14.9, 0, top);
      for (let i = 0; i < 6; i++) B(0.5, 0.8, 0.1, k.M('#ffd98a', { pat: 'none', emissive: '#ffb84a', emissiveIntensity: 0.6 }), -3 + i * 1.2, 2.2, 3.55, top); B(1.6, 2.4, 0.12, '#5a3a22', 0, 0, 3.56, top); }
    const glowL = k.M('#ffd98a', { pat: 'none', emissive: '#ffb84a', emissiveIntensity: 1.2 }), ironM = k.M('#2b2b2b', { pat: 'none', rough: 0.5 });
    [[-47, -17], [-52, -19], [-58, -20], [-63, -23], [-49, -31], [-60, -34], [-68, -42], [-52, -44], [-38, -42.8], [-36, -56], [-62, -58], [-68, -54]].forEach(([x, z]) => { const lp = grp(x, 0, z, scene); C(0.06, 0.08, 2.2, ironM, 0, 0, 0, lp, { seg: 8 }); B(0.5, 0.05, 0.05, ironM, 0.22, 2.1, 0, lp); C(0.14, 0.17, 0.34, glowL, 0.44, 1.7, 0, lp, { seg: 8 }); K(0.22, 0.16, ironM, 0.44, 2.04, 0, lp, { seg: 8 }); cols.push({ x, z, r: 0.2 }); });
    const cobbleM = k.M('#b9b2a2', { pat: 'cobble' });
    const pathTo = (x0, z0, x1, z1, w = 1.8) => { const len = Math.hypot(x1 - x0, z1 - z0); B(w, 0.03, len, cobbleM, (x0 + x1) / 2, 0, (z0 + z1) / 2, scene, { ry: Math.atan2(x1 - x0, z1 - z0), cast: false }); };
    pathTo(-47, -16, -64.5, -20); pathTo(-47, -34, -71, -34); pathTo(-52, -40, -69.5, -58); pathTo(-47, -44, -58, -59.5); pathTo(-40, -38, -35.5, -40); pathTo(-24, -40, -14, -36); pathTo(-42, -44, -34.5, -63);
    const flowerCols = ['#e0849a', '#e3b23c', '#9a6fb0', '#fbf8f2', '#d9433b', '#6fa8dc'];
    [[-64, -16], [-71, -26], [-70, -40], [-55, -60], [-62, -68], [-36, -62], [-26, -63], [-36, -44], [-44, -24]].forEach(([cx, cz], j) => { for (let i = 0; i < 14; i++) { const a = i * 2.39996, r = 0.3 + (i % 5) * 0.28, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; C(0.015, 0.015, 0.3, '#4f8a43', x, 0, z, scene, { seg: 4, cast: false }); S(0.1, flowerCols[(i + j) % 6], x, 0.34, z, scene, { seg: 7, cast: false }); } });
    // a fox who sits by the lantern tree and swishes her tail
    { const fx = grp(-63.5, 0, -24.5, scene, 2.4); const fur = k.M('#d9733a', { pat: 'fabric', rough: 0.9 }), cream = k.M('#f6ead8', { pat: 'fabric' }), dk = k.M('#3a2a20', { pat: 'none' });
      k.CAP(0.2, 0.42, fur, 0, 0.42, -0.05, fx, { rx: 1.2 }); S(0.16, cream, 0, 0.5, 0.17, fx, { s: [0.9, 1.1, 0.8] }); S(0.18, fur, 0, 0.82, 0.18, fx); K(0.11, 0.2, cream, 0, 0.78, 0.38, fx, { rx: Math.PI / 2 }); S(0.03, dk, 0, 0.79, 0.49, fx);
      [-1, 1].forEach(sd => { K(0.07, 0.17, fur, sd * 0.1, 0.98, 0.15, fx, { rz: -sd * 0.25 }); S(0.03, dk, sd * 0.07, 0.86, 0.33, fx); C(0.04, 0.04, 0.32, dk, sd * 0.08, 0, 0.12, fx, { seg: 6 }); });
      const tail = grp(0, 0.3, -0.35, fx); k.CAP(0.11, 0.45, fur, 0, 0, -0.25, tail, { rx: 1.3 }); S(0.1, cream, 0, -0.06, -0.55, tail); cols.push({ x: -63.5, z: -24.5, r: 0.45 }); animated.push((dt, t) => { tail.rotation.y = Math.sin(t * 2.2) * 0.45; }); }
    // rabbits that hop about near the greenhouse
    const bunnies = [[-53, -61], [-62, -60.5], [-55.5, -67]].map(([x, z], i) => { const r = grp(x, 0, z, scene, i * 2); const furM = k.M(i === 1 ? '#c9c2b8' : '#f0ece4', { pat: 'fabric' }); S(0.18, furM, 0, 0.18, 0, r, { s: [1, 0.9, 1.3] }); S(0.12, furM, 0, 0.36, 0.17, r); [-1, 1].forEach(sd => { k.CAP(0.035, 0.2, furM, sd * 0.05, 0.56, 0.12, r, { rz: sd * 0.15 }); S(0.02, '#20313a', sd * 0.06, 0.4, 0.27, r); }); S(0.06, '#ffffff', 0, 0.2, -0.22, r); return { r, x, z, ph: i * 1.7 }; });
    animated.push((dt, t) => bunnies.forEach(b => { const c = (t * 0.7 + b.ph) % 4; const hop = c < 1 ? Math.abs(Math.sin(c * Math.PI * 3)) * 0.22 : 0; b.r.position.y = hop; if (c < 1) { b.r.position.x = b.x + Math.cos(t * 0.15 + b.ph) * 0.8; b.r.position.z = b.z + Math.sin(t * 0.15 + b.ph) * 0.8; b.r.rotation.y = t * 0.15 + b.ph + Math.PI; } }));
    // butterflies around the flowers
    const bfs = [[-64, -16], [-70, -40], [-55, -60], [-36, -62], [-44, -24], [-26, -63]].map(([x, z], i) => { const b = grp(x, 1, z, scene); const wm = k.M(['#5b8fe8', '#f2c230', '#e0849a'][i % 3], { pat: 'none', side: T.DoubleSide, emissive: ['#2f5fb8', '#a07a10', '#a04a60'][i % 3], emissiveIntensity: 0.25 }); const wings = [-1, 1].map(sd => { const w = grp(0, 0, 0, b); B(0.2, 0.01, 0.16, wm, sd * 0.1, 0, 0, w); return w; }); C(0.012, 0.012, 0.16, '#20313a', 0, -0.08, 0, b, { rx: Math.PI / 2, seg: 4 }); return { b, wings, x, z, ph: i }; });
    animated.push((dt, t) => bfs.forEach(f => { const a = t * 0.6 + f.ph * 2; f.b.position.set(f.x + Math.cos(a) * 1.6, 1.0 + Math.sin(t * 1.7 + f.ph) * 0.35, f.z + Math.sin(a * 1.3) * 1.2); f.b.rotation.y = -a; f.wings.forEach((w, i) => w.rotation.z = (i ? -1 : 1) * Math.sin(t * 14 + f.ph) * 0.8); }));
    [[-62, -28], [-36, -48], [-58, -54], [-66, -36]].forEach(([x, z], i) => { building(scene, { x, z, ry: Math.atan2(-47 - x, -36 - z), w: 6.4, h: 2.8, d: 4.8, col: ['#f2e6cf', '#9a5a44', '#e6e0cf', '#c9a06a'][i], pat: i % 2 ? 'brick' : 'plaster', keepCol: i % 2 === 1, lintel: i % 2 ? '#e9e2d6' : null, roof: 'gable', roofCol: ['#6b4a3a', '#8a4a32', '#5a5a5a', '#7a5a3c'][i], windows: true, shutters: ['#5a7a4a', '#4c6a8a', '#8a4a32', '#6b5a8a'][i], flowerBox: true, door: ['#4c6a8a', '#6b8a5a', '#8a4a32', '#b5762e'][i] }); cols.push({ x, z, r: 3.2 }); });
    (o.relatives || []).slice(0, 4).forEach((rl, i) => { const [x, z] = [[-62, -28], [-36, -48], [-58, -54], [-66, -36]][i]; const ry = Math.atan2(-47 - x, -36 - z); const dx = Math.sin(ry), dz = Math.cos(ry);
      const sg = sign(rl.name + '’s house', 2.4, 0.42, x + dx * 2.55, 3.35, z + dz * 2.55, scene, { bg: '#5a7a4a', fg: '#fff' }); sg.rotation.y = ry;
      scene.userData.uses.push({ icon: '🏡', label: rl.name + '’s house', verb: 'Knock on ' + rl.name + '’s door', stand: new T.Vector3(x + dx * 3.9, 0, z + dz * 3.9), top: new T.Vector3(x + dx * 2.6, 4.2, z + dz * 2.6), use: () => o.onVisitor && o.onVisitor(rl.id) }); });
    /* Wonderfield Farm: barn and silo, a farmyard, paddock with cows and sheep, pig pen, hens and coop, tractor, hay bales, wheat and vegetable fields */
    { const wood = k.M('#8a6a4a', { pat: 'wood' }), dirt = k.M('#8a6a45', { pat: 'noise', rough: 1 }), mud = k.M('#5a4030', { pat: 'noise', rough: 0.6 });
      B(12, 0.03, 13, dirt, -86, 0, -42, scene, { cast: false }); B(8, 0.03, 2.6, dirt, -77, 0, -42, scene, { cast: false });
      // farm gate arch over the track
      [-43.7, -40.3].forEach(z => { B(0.3, 3.4, 0.3, wood, -80.5, 0, z, scene); cols.push({ x: -80.5, z, r: 0.25 }); }); B(0.3, 0.3, 3.8, wood, -80.5, 3.3, -42, scene); sign('WONDERFIELD FARM', 3.2, 0.5, -80.38, 2.85, -42, scene, { bg: '#5a7a3a', ry: Math.PI / 2 });
      const fence = (x0, z0, x1, z1, gap) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(L / 2), ang = Math.atan2(x1 - x0, z1 - z0);
        for (let i = 0; i <= n; i++) { const f = i / n, x = x0 + (x1 - x0) * f, z = z0 + (z1 - z0) * f; if (gap && Math.hypot(x - gap[0], z - gap[1]) < 1.1) continue; B(0.16, 1.2, 0.16, wood, x, 0, z, scene); }
        for (let i = 0; i < n; i++) { const f = (i + 0.5) / n, x = x0 + (x1 - x0) * f, z = z0 + (z1 - z0) * f; if (gap && Math.hypot(x - gap[0], z - gap[1]) < 1.6) continue; [0.5, 0.95].forEach(y => B(0.08, 0.1, L / n, wood, x, y, z, scene, { ry: ang })); boxCol(cols, Math.min(x0 + (x1 - x0) * i / n, x0 + (x1 - x0) * (i + 1) / n) - 0.1, Math.min(z0 + (z1 - z0) * i / n, z0 + (z1 - z0) * (i + 1) / n) - 0.1, Math.max(x0 + (x1 - x0) * i / n, x0 + (x1 - x0) * (i + 1) / n) + 0.1, Math.max(z0 + (z1 - z0) * i / n, z0 + (z1 - z0) * (i + 1) / n) + 0.1); } };
      // paddock
      fence(-104, -34, -88, -34, [-90, -34]); fence(-104, -24, -88, -24); fence(-104, -34, -104, -24); fence(-88, -34, -88, -24);
      B(2.2, 0.5, 0.6, k.M('#7a8a95', { pat: 'metal', metal: 0.5 }), -97, 0, -25.4, scene); B(2.0, 0.05, 0.5, k.M('#5fa8d8', { pat: 'none', rough: 0.1 }), -97, 0.45, -25.4, scene);
      // pig pen with mud
      fence(-91, -57, -84, -57); fence(-91, -50, -84, -50, [-87.5, -50]); fence(-91, -57, -91, -50); fence(-84, -57, -84, -50); C(2.2, 2.2, 0.03, mud, -87.5, 0, -53.8, scene, { seg: 18, cast: false }); B(1.6, 0.35, 0.5, wood, -89.6, 0, -55.8, scene);
      // fields: wheat rows with a scarecrow, and vegetable beds
      const wheat = new T.InstancedMesh(new T.BoxGeometry(0.5, 0.9, 11), k.M('#d9b44a', { pat: 'fabric', rough: 0.9 }), 14); const mm = new T.Matrix4(); for (let i = 0; i < 14; i++) { mm.makeTranslation(-112 + i * 0.9, 0.45, -56); wheat.setMatrixAt(i, mm); } wheat.castShadow = true; scene.add(wheat); B(13, 0.04, 12, k.M('#7a5a3a', { pat: 'noise' }), -106, 0, -56, scene, { cast: false }); boxCol(cols, -112.6, -61.5, -99.6, -50.5);
      const sc = grp(-106, 0, -56, scene); C(0.06, 0.06, 2.2, wood, 0, 0, 0, sc); B(1.4, 0.08, 0.08, wood, 0, 1.6, 0, sc); B(0.6, 0.7, 0.3, k.M('#4c7fb5', { pat: 'fabric' }), 0, 1.25, 0, sc); S(0.2, '#e3c46a', 0, 2.2, 0, sc); K(0.32, 0.3, '#8a6a3a', 0, 2.3, 0, sc);
      const vegB = (x, z, c) => { B(5.5, 0.18, 1.1, k.M('#5a4030', { pat: 'noise' }), x, 0, z, scene); for (let i = 0; i < 7; i++) S(0.24, k.M(c, { pat: 'fabric' }), x - 2.4 + i * 0.8, 0.32, z, scene, { s: [1, 0.75, 1], seg: 8 }); };
      [['#4f9a4a', -40], ['#7ab03a', -38], ['#e85a2a', -36], ['#3f7a52', -44]].forEach(([c, z]) => vegB(-106, z, c)); boxCol(cols, -109, -45, -103, -35);
      // round hay bales
      [[-88.4, -38.6], [-87.2, -36.9], [-101.2, -47.2], [-100, -49]].forEach(([x, z]) => { C(0.75, 0.75, 1.2, k.M('#d9b44a', { pat: 'fabric', rough: 1 }), x, 0.75, z - 0.6, scene, { rx: Math.PI / 2, seg: 16 }); cols.push({ x, z, r: 0.8 }); });
      // red tractor
      const tr = grp(-84.6, 0, -47.5, scene, 0.4); B(1.6, 0.8, 1.0, k.M('#c0392b', { pat: 'none', rough: 0.35, metal: 0.2 }), 0.3, 0.7, 0, tr); B(1.0, 1.1, 1.0, k.M('#c0392b', { pat: 'none', rough: 0.35, metal: 0.2 }), -0.6, 0.7, 0, tr); B(0.9, 0.06, 1.1, '#20313a', -0.6, 2.4, 0, tr); [-1, 1].forEach(sd => { C(0.7, 0.7, 0.35, '#20313a', -0.7, 0.7, sd * 0.68, tr, { rx: Math.PI / 2, seg: 16 }); C(0.36, 0.36, 0.25, '#20313a', 0.8, 0.36, sd * 0.62, tr, { rx: Math.PI / 2, seg: 14 }); C(0.3, 0.3, 0.37, '#f2d14b', -0.7, 0.7, sd * 0.68, tr, { rx: Math.PI / 2, seg: 12 }); [[-1.05, 0.8], [-0.15, 0.8]].forEach(([x]) => B(0.06, 0.6, 0.06, '#20313a', x, 1.8, sd * 0.45, tr)); }); C(0.06, 0.06, 0.8, '#3a3a3a', 0.75, 1.5, 0.3, tr); cols.push({ x: -84.6, z: -47.5, r: 1.3 });
      // hen house
      const coop = grp(-83.6, 0, -34.4, scene, -Math.PI / 2); [-0.7, 0.7].forEach(x => [-0.5, 0.5].forEach(z => B(0.1, 0.6, 0.1, wood, x, 0, z, coop))); B(1.6, 1.0, 1.2, k.M('#d9c8a8', { pat: 'planks' }), 0, 0.6, 0, coop); B(0.9, 0.12, 1.4, k.M('#8a3a2a', { pat: 'tiles' }), -0.42, 1.75, 0, coop, { rz: 0.55 }); B(0.9, 0.12, 1.4, k.M('#8a3a2a', { pat: 'tiles' }), 0.42, 1.75, 0, coop, { rz: -0.55 }); B(0.35, 0.05, 0.9, wood, 0, 0.3, 1.0, coop, { rx: 0.55 }); cols.push({ x: -83.6, z: -34.4, r: 1.0 });
      // animals
      const herd = []; const wander = (g, box, sp) => herd.push({ g, box, sp, tx: g.position.x, tz: g.position.z, wait: Math.random() * 3 });
      const cow = (x, z) => { const g = grp(x, 0, z, scene, Math.random() * 6); const wh = k.M('#f4f0e6', { pat: 'fabric', rough: 0.8 }), bk = k.M('#20262a', { pat: 'fabric', rough: 0.8 }), pk = k.M('#e8a8a0', { pat: 'none' });
        k.CAP(0.42, 0.9, wh, 0, 1.05, 0, g, { rx: Math.PI / 2 }); [[0.3, 1.2, 0.2], [-0.25, 1.1, -0.3], [0.1, 1.4, -0.1]].forEach(([px, py, pz]) => S(0.24, bk, px, py, pz, g, { s: [0.5, 0.9, 1.1] }));
        const hd = grp(0, 1.15, 0.85, g); B(0.36, 0.42, 0.5, wh, 0, -0.1, 0.1, hd); B(0.38, 0.22, 0.22, pk, 0, -0.18, 0.38, hd); [-1, 1].forEach(sd => { k.K(0.04, 0.16, '#efe6d0', sd * 0.15, 0.17, 0.0, hd, { rz: -sd * 0.6 }); B(0.16, 0.06, 0.1, bk, sd * 0.24, 0.05, 0.0, hd); S(0.035, '#111', sd * 0.13, 0.03, 0.3, hd); }); g.userData.head = hd;
        [[-0.22, -0.5], [0.22, -0.5], [-0.22, 0.5], [0.22, 0.5]].forEach(([lx, lz]) => C(0.07, 0.06, 0.8, wh, lx, 0, lz, g, { seg: 8 })); S(0.13, pk, 0, 0.72, -0.3, g); C(0.02, 0.02, 0.7, wh, 0, 0.6, -0.95, g, { rx: 0.3 }); wander(g, [-103, -33, -89, -25], 0.35); };
      const sheep2 = (x, z) => { const g = grp(x, 0, z, scene); const wool = k.M('#f6f3ec', { pat: 'fabric', rough: 1 }); for (let j = 0; j < 7; j++) S(0.26, wool, (j % 3 - 1) * 0.2, 0.62 + (j > 3 ? 0.12 : 0), (j % 2 ? 0.18 : -0.18), g, { seg: 8 }); const hd = grp(0, 0.72, 0.42, g); S(0.15, '#2a2a2a', 0, 0, 0.05, hd, { s: [0.8, 1, 1.3] }); [-1, 1].forEach(sd => B(0.14, 0.05, 0.06, '#2a2a2a', sd * 0.14, 0.06, 0, hd)); g.userData.head = hd; [-1, 1].forEach(a => [-1, 1].forEach(b2 => C(0.04, 0.04, 0.45, '#2a2a2a', a * 0.14, 0, b2 * 0.18, g, { seg: 6 }))); wander(g, [-103, -33, -89, -25], 0.45); };
      const pig = (x, z) => { const g = grp(x, 0, z, scene); const pkM = k.M('#f0b2a8', { pat: 'none', rough: 0.6 }); k.CAP(0.3, 0.5, pkM, 0, 0.5, 0, g, { rx: Math.PI / 2 }); const hd = grp(0, 0.55, 0.5, g); S(0.24, pkM, 0, 0, 0, hd); C(0.1, 0.1, 0.1, '#e8968c', 0, -0.05, 0.22, hd, { rx: Math.PI / 2, seg: 10 }); [-1, 1].forEach(sd => { k.K(0.08, 0.14, pkM, sd * 0.13, 0.2, 0, hd, { rx: 0.4 }); S(0.025, '#111', sd * 0.1, 0.06, 0.2, hd); }); g.userData.head = hd; [[-0.15, -0.3], [0.15, -0.3], [-0.15, 0.3], [0.15, 0.3]].forEach(([lx, lz]) => C(0.05, 0.05, 0.3, pkM, lx, 0, lz, g, { seg: 6 })); k.TOR(0.06, 0.015, pkM, 0, 0.6, -0.55, g); wander(g, [-90.3, -56.3, -84.7, -50.7], 0.3); };
      const hen = (x, z, c2) => { const g = grp(x, 0, z, scene); const fe = k.M(c2, { pat: 'fabric' }); S(0.15, fe, 0, 0.28, 0, g, { s: [1, 0.9, 1.3] }); S(0.09, fe, 0, 0.45, 0.13, g); B(0.03, 0.07, 0.07, '#d9433b', 0, 0.55, 0.13, g); k.K(0.025, 0.06, '#e8b04a', 0, 0.44, 0.23, g, { rx: Math.PI / 2 }); k.K(0.08, 0.14, fe, 0, 0.36, -0.2, g, { rx: -0.9 }); [-1, 1].forEach(sd => C(0.012, 0.012, 0.16, '#e8b04a', sd * 0.05, 0, 0, g, { seg: 4 })); g.userData.head = g; wander(g, [-90, -40, -82, -36], 0.6); };
      cow(-99, -30); cow(-94, -27.5); cow(-101.5, -26.5); [[-92, -31.5], [-96, -32], [-90, -28], [-98.5, -28.5]].forEach(([x, z]) => sheep2(x, z)); pig(-88.5, -54); pig(-86, -52.5);
      [['#f4f0e6'], ['#a8622a'], ['#f4f0e6'], ['#6a3a1a'], ['#a8622a'], ['#f4f0e6']].forEach(([c2], i) => hen(-89 + (i % 3) * 2.4, -39.5 + Math.floor(i / 3) * 2.2, c2));
      animated.push((dt, t) => herd.forEach((a, i) => { const g = a.g, dx = a.tx - g.position.x, dz = a.tz - g.position.z, d = Math.hypot(dx, dz);
        if (a.wait > 0) { a.wait -= dt; if (g.userData.head) g.userData.head.rotation.x = a.sp > 0.5 ? (Math.sin(t * 6 + i) > 0.6 ? 0.6 : 0) : 0.35 + Math.sin(t * 1.5 + i) * 0.15; if (a.wait <= 0) { const [x0, z0, x1, z1] = a.box; a.tx = x0 + Math.random() * (x1 - x0); a.tz = z0 + Math.random() * (z1 - z0); } return; }
        if (d < 0.1) { a.wait = 2 + Math.random() * 5; return; } const st = Math.min(d, a.sp * dt); g.position.x += dx / d * st; g.position.z += dz / d * st; g.rotation.y = Math.atan2(dx, dz); if (g.userData.head) g.userData.head.rotation.x = 0; })); }
    // world gate pavilion
    C(13, 13, 0.25, k.M('#e7e1d6', { pat: 'paving' }), 20, 0, 44, scene, { seg: 48, cast: false });
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; if (Math.abs(Math.sin(a) + 1) < 0.15) continue; const x = 20 + Math.cos(a) * 12.4, z = 44 + Math.sin(a) * 12.4; C(0.4, 0.45, 6, k.M('#fbf8f2', { pat: 'plaster', rough: 0.5 }), x, 0, z, scene, { seg: 16 }); cols.push({ x, z, r: 0.45 }); }
    k.TOR(12.4, 0.6, '#efe9de', 20, 6.2, 44, scene, { rx: Math.PI / 2 });
    sign('WORLD GATE', 6, 1.0, 20, 6.2, 31.4, scene, { bg: '#2f6f9f', ry: Math.PI });
    const globe = grp(20, 0, 44, scene); C(0.9, 1.3, 1.6, '#cfc4b2', 0, 0, 0, globe); const ball = S(2.3, '#7fb7d6', 0, 4, 0, globe, { seg: 28 });
    const land = k.canvasTex(256, 128, (g, w, hh) => { g.fillStyle = '#5b9bd5'; g.fillRect(0, 0, w, hh); g.fillStyle = '#7ab55c'; [[40, 40, 30, 22], [70, 80, 18, 26], [130, 38, 26, 18], [140, 80, 22, 28], [200, 50, 34, 22], [215, 95, 16, 10]].forEach(([x, y, rx, ry]) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0.3, 0, 6.3); g.fill(); }); g.fillStyle = '#f6f8f9'; g.fillRect(0, 0, w, 8); g.fillRect(0, hh - 8, w, 8); });
    ball.material = new T.MeshStandardMaterial({ map: land, roughness: 0.35, metalness: 0.1 }); cols.push({ x: 20, z: 44, r: 2.4 });
    animated.push(dt => { ball.rotation.y += dt * 0.25; });
    DEST_ARCH.forEach(([id, x, z, col]) => { const d = WD.DESTS.find(e => e.id === id) || { name: 'Outer space' }; const g = grp(x, 0, z, scene, Math.PI); B(0.4, 3.2, 0.4, col, -1.2, 0, 0, g); B(0.4, 3.2, 0.4, col, 1.2, 0, 0, g); B(2.8, 0.4, 0.4, col, 0, 3.2, 0, g); const glow = B(2.0, 3.0, 0.08, col, 0, 0.1, 0, g, { mat: { transparent: true, opacity: 0.35 } }); animated.push((dt, t) => glow.material.opacity = 0.25 + Math.sin(t * 2 + x) * 0.12); sign(d.name, 2.6, 0.45, 0, 3.9, 0.22, g, { bg: col }); sign(id === 'egypt' ? 'LONG AGO · 4,500 years' : 'TODAY', 2.0, 0.32, 0, 4.4, 0.22, g, { bg: id === 'egypt' ? '#7a5a2a' : '#2f6f4f' }); const it = { portal: id, label: d.name, key: 'portal:' + id, obj: g, top: new T.Vector3(x, 4.8, z), stand: new T.Vector3(x, 0, z - 1.8) }; g.userData.pick = it; spots.push(Object.assign(it, { env: 'portal', spot: id, found: false, isPortal: true })); boxCol(cols, x - 1.5, z - 0.3, x + 1.5, z + 0.3); });
    // studio: glass building
    const sx0 = -58, sx1 = -38, sz0 = 27, sz1 = 41;
    B(20, 0.12, 14, k.M('#e7e1d6', { pat: 'planks' }), -48, 0, 34, scene, { cast: false });
    const glass = (x0, z0, x1, z1) => { B(Math.max(0.15, x1 - x0), 3, Math.max(0.15, z1 - z0), '#bcd9e6', (x0 + x1) / 2, 0, (z0 + z1) / 2, scene, { mat: { transparent: true, opacity: 0.3, pat: 'none', rough: 0.05, metal: 0.3 }, cast: false }); boxCol(cols, x0, z0, x1, z1); };
    glass(sx0, sz0 - 0.07, -49.2, sz0 + 0.07); glass(-46.8, sz0 - 0.07, sx1, sz0 + 0.07); glass(sx0, sz1 - 0.07, sx1, sz1 + 0.07); glass(sx0 - 0.07, sz0, sx0 + 0.07, sz1); glass(sx1 - 0.07, sz0, sx1 + 0.07, sz1);
    const sroof = grp(-48, 3, 34, scene); B(20.4, 0.3, 14.4, k.M('#3a4a55', { pat: 'metal' }), 0, 0, 0, sroof); hidden.roof.push({ obj: sroof, x0: sx0, x1: sx1, z0: sz0, z1: sz1 });
    sign('STUDIO', 4, 0.8, -48, 3.6, 26.8, scene, { bg: '#263d48', ry: Math.PI });
    // village welcome sign: the art direction is built as real 3D places, so no framed picture blocks the path
    { const ws = grp(-50.5, 0, -12.5, scene, 0); [-1.5, 1.5].forEach(px => B(0.16, 2.1, 0.16, k.M('#6b4a3a', { pat: 'wood' }), px, 0, 0, ws)); sign('WELCOME TO THE VILLAGE', 3.6, 0.55, 0, 1.75, 0.1, ws, { bg: '#18333d', fg: '#fff' }); solid(cols, -50.5, -12.5, 3.4, 0.3, 0); }
    if (window.TRANSPORT3D) try { TRANSPORT3D.hub(scene, o, cols, animated, scene.userData.uses); (scene.userData.noTree = scene.userData.noTree || []).push({ x0: 58, z0: 34, x1: 126, z1: 72 }, { x0: 87, z0: 21, x1: 93, z1: 36 }); } catch (e) { console.warn('hub', e); }
    // street lamps and trees
    for (let x = -70; x <= 116; x += 14) [3.4, 12.6].forEach(z => { if ([-30, 0, 20, -45, -48, 28, 34, 41, 46, 54, 72, 88, 104, 78, 96, 86].some(d => Math.abs(x - d) < 3.5)) return; lamp(scene, x, z, cols); });
    const occupied = [...cols, ...roads.map(([x0, z0, x1, z1]) => ({ x0: x0 - 1, z0: z0 - 1, x1: x1 + 1, z1: z1 + 1 }))];
    Object.values(AREAS).forEach(A => occupied.push({ x: A.c[0], z: A.c[1], r: A.r * 0.75 }));
    (scene.userData.noTree || []).forEach(r => occupied.push(r)); [[-68, -20, 6], [-74, -34, 4], [-74, -62, 7], [-58, -64, 5], [-30, -66, 8], [-30, -40, 6]].forEach(([x, z, r]) => occupied.push({ x, z, r }));
    const rand = rnd(7); const trees = [];
    for (let i = 0; i < 900 && trees.length < 150; i++) { const x = -82 + rand() * 202, z = -72 + rand() * 144; if (Math.abs(x + 30) < 5) continue; if (occupied.some(c => c.r ? Math.hypot(x - c.x, z - c.z) < c.r + 2 : x > c.x0 - 2 && x < c.x1 + 2 && z > c.z0 - 2 && z < c.z1 + 2)) continue; trees.push([x, z, 0.8 + rand() * 0.7]); }
    instTrees(scene, trees, cols);
    const occ2 = [...cols, ...roads.map(([x0, z0, x1, z1]) => ({ x0, z0, x1, z1 })), { x0: -82, z0: 3.4, x1: 120, z1: 12.6 }, { x0: -8.5, z0: -14.5, x1: 8.5, z1: 4.5 }, { x0: -58.5, z0: 26.5, x1: -37.5, z1: 41.5 }, { x: 20, z: 44, r: 13.2 }, { x: 76, z: -14, r: 9 }, { x0: 80, z0: -5, x1: 97, z1: 3.6 }, { x0: -56, z0: -8.2, x1: -44, z1: 3.6 }, { x0: 47.2, z0: -0.8, x1: 55.6, z1: 3.6 }, { x0: -8, z0: 12.4, x1: 16, z1: 26 }, { x0: -70, z0: -11, x1: -62, z1: 3.6 }, { x0: 25, z0: -0.2, x1: 31, z1: 3.6 }];
    meadow(scene, occ2, [-75, -66, 116, 62], 22000, 11, matchMedia('(max-width: 700px)').matches);
    // moving traffic: stops at red and amber lights, for people on the road, and behind other cars
    const cars = [];
    [[-70, 6.2, 1, '#2f6f9f'], [100, 9.8, -1, '#e3b23c'], [30, 6.2, 1, '#9a6fb0'], [-20, 9.8, -1, '#d9644a']].forEach(([x0, z, dir, col]) => { const cg = car(scene, x0, z, dir > 0 ? 0 : Math.PI, col); const me = { cg, dir, z, sp: 6, col: { x0: 0, z0: 0, x1: 0, z1: 0, dyn: true } }; cars.push(me); cols.push(me.col); animated.push((dt, t) => {
      const pl = scene.userData.player, sig = scene.userData.signal, x = cg.position.x; let block = false;
      let hard = false; [pl, scene.userData.companion].forEach(q => { if (!q || !q.visible) return; const ahead = (q.position.x - x) * dir, inLane = Math.abs(q.position.z - z) < 2.1; if (inLane && ahead > -2.6 && ahead < 9) { block = true; if (ahead < 4.2) hard = true; } }); if (block && me.sp > 2.5 && t - (me.hornT || -99) > 8) { me.hornT = t; window.WF_SOUND && WF_SOUND.horn && WF_SOUND.horn(); }
      if (sig && !sig.carGo) { const toLine = (sig.stopX[dir] - x) * dir - 2.0; if (toLine > -0.2 && toLine < (sig.amber ? 3.5 : 12) && !(sig.amber && toLine < 1.2 && me.sp > 4)) block = block || toLine < 2.5 + me.sp * 0.6; }
      if (sig) { const pedOn = (scene.userData.crossers || []).some(c => c.onRoad && Math.abs(c.m.position.z - z) < 2.6); if (pedOn) { const toZone = ((dir > 0 ? sig.zone[0] : sig.zone[1]) - x) * dir - 2.0; if (toZone > -0.5 && toZone < 7) block = true; } }
      cars.forEach(o => { if (o === me || o.dir !== dir) return; const gap = (o.cg.position.x - x) * dir; if (gap > 0 && gap < 6.2) block = true; }); if (scene.userData.carAhead && scene.userData.carAhead(x, z, dir)) block = true;
      me.sp += ((block ? 0 : 6) - me.sp) * Math.min(1, dt * (block ? 4 : 1.5)); if (hard) me.sp = 0; cg.position.x += dir * me.sp * dt; const cx2 = cg.position.x; me.col.x0 = cx2 - 2.1; me.col.x1 = cx2 + 2.1; me.col.z0 = z - 0.95; me.col.z1 = z + 0.95; if (cg.position.x > 118) cg.position.x = -78; if (cg.position.x < -78) cg.position.x = 118; }); });
    scene.userData.cars = cars; buildJourneys(scene, o, cols, scene.userData.always, cars);
    const always = scene.userData.always;
    /* house: doors that swing open as you (or your grown-up) come near */
    { const doorM = k.M('#b08a60', { pat: 'wood' }), knob = k.M('#c9a24a', { pat: 'none', metal: 0.7, rough: 0.3 }); const DOORWAYS = [[-4, -6, 'x'], [4, -6, 'x'], [0, -10, 'z']];
      DOORWAYS.forEach(([cx, cz, ax]) => { [-1, 1].forEach(sd => { const hx = ax === 'x' ? cx + sd * 0.98 : cx, hz = ax === 'x' ? cz : cz + sd * 0.98; const hinge = grp(hx, 0, hz, scene); const leaf = B(0.96, 2.2, 0.07, doorM, 0, 0, 0, hinge); if (ax === 'x') leaf.position.x = -sd * 0.48; else { leaf.scale.set(0.07, 2.2, 0.96); leaf.position.z = -sd * 0.48; } S(0.04, knob, ax === 'x' ? -sd * 0.85 : 0.06, 1.0, ax === 'x' ? 0.06 : -sd * 0.85, hinge);
          let ang = 0; animated.push(dt => { const pl = scene.userData.player, cp = scene.userData.getCompanion && scene.userData.getCompanion(); const near = [pl, cp].some(m => m && m.visible !== false && Math.hypot(m.position.x - cx, m.position.z - cz) < 2.3); const want = near ? 1.45 : 0; ang += (want - ang) * Math.min(1, dt * 5); hinge.rotation.y = sd * (ax === 'x' ? -ang : ang); }); }); }); }
    // laundry: washing machine and basket in the back room; cleaning cupboard in the living room
    { const wm = grp(4.6, 0, -13.3, scene); B(0.8, 0.9, 0.7, k.M('#f4f6f6', { pat: 'none', rough: 0.35 }), 0, 0, 0, wm); C(0.26, 0.26, 0.04, k.M('#9fc4d8', { pat: 'none', transparent: true, opacity: 0.7, rough: 0.05 }), 0, 0.45, 0.36, wm, { rx: Math.PI / 2, seg: 20 }); k.TOR(0.27, 0.025, '#9aa7ae', 0, 0.45, 0.36, wm); B(0.6, 0.1, 0.05, '#c9d1d6', 0, 0.78, 0.36, wm); boxCol(cols, 4.15, -13.7, 5.05, -12.9);
      const bk = grp(3.4, 0, -13.2, scene); C(0.3, 0.25, 0.45, k.M('#c49a6c', { pat: 'fabric' }), 0, 0, 0, bk, { seg: 14 }); ['#4c8fb5', '#e0849a', '#f4f6f6'].forEach((c, i) => S(0.13, k.M(c, { pat: 'fabric' }), -0.1 + i * 0.1, 0.48, 0, bk, { s: [1.2, 0.6, 1] })); cols.push({ x: 3.4, z: -13.2, r: 0.35 });
      scene.userData.uses.push({ icon: '🧺', label: 'Washing machine', verb: 'Help with the laundry', stand: new T.Vector3(2.5, 0, -12.3), top: new T.Vector3(4.6, 1.8, -13.3), use: () => { o.onSim && o.onSim('laundry'); return true; } });
      const cb = grp(-7.7, 0, 0.9, scene, Math.PI / 2); B(1.0, 1.9, 0.5, k.M('#d8c3a5', { pat: 'wood' }), 0, 0, 0, cb); C(0.02, 0.02, 1.3, '#8a6a4a', 0.65, 0, 0.1, cb, { rz: 0.15 }); K(0.14, 0.3, '#e3b23c', 0.75, 0, 0.1, cb); boxCol(cols, -8, 0.4, -7.4, 1.4);
      // bedside table and a twin-bell alarm clock that rings on school mornings (LIFE.alarm)
      { const bt = grp(-4.2, 0, -12.35, scene); B(0.55, 0.55, 0.45, k.M('#a77b52', { pat: 'wood' }), 0, 0, 0, bt); B(0.5, 0.18, 0.02, k.M('#8a6a4a', { pat: 'wood' }), 0, 0.28, 0.23, bt); S(0.03, k.M('#c9a24a', { pat: 'none', metal: 0.7 }), 0, 0.37, 0.25, bt); boxCol(cols, -4.5, -12.6, -3.9, -12.1);
        const ac = grp(0, 0.55, 0, bt); const red = k.M('#d9433b', { pat: 'none', rough: 0.35, metal: 0.3 }), brass = k.M('#c9a24a', { pat: 'none', metal: 0.8, rough: 0.25 });
        const body = grp(0, 0.13, 0, ac); C(0.12, 0.12, 0.08, red, 0, 0, -0.04, body, { rx: Math.PI / 2, seg: 22 }); body.children[0].position.set(0, 0, 0); C(0.1, 0.1, 0.01, k.M('#fbf8f2', { pat: 'none' }), 0, 0, 0.041, body, { rx: Math.PI / 2, seg: 22 }); body.children[1].position.set(0, 0, 0.041);
        const hands = grp(0, 0, 0.05, body); const hr = B(0.012, 0.05, 0.004, '#20313a', 0, 0, 0, hands), mn = B(0.008, 0.075, 0.004, '#20313a', 0, 0, 0.002, hands);
        [-1, 1].forEach(sd => { S(0.05, brass, sd * 0.075, 0.12, 0, body, { s: [1, 0.7, 1], seg: 12 }); B(0.012, 0.05, 0.012, brass, sd * 0.04, -0.15, 0, body, { rz: sd * 0.4 }); }); B(0.012, 0.04, 0.012, brass, 0, 0.12, 0, body); B(0.06, 0.012, 0.012, brass, 0, 0.17, 0, body);
        let ring = 0; scene.userData.alarmRing = on => { ring = on ? 1 : 0; };
        animated.push((dt, t) => { body.rotation.z = ring ? Math.sin(t * 60) * 0.12 : 0; body.position.y = 0.13 + (ring ? Math.abs(Math.sin(t * 30)) * 0.015 : 0); let d = new Date(); try { if (window.LIFE && typeof child === 'function' && child()) d = LIFE.now(child()); } catch (e) {} const h = d.getHours() % 12 + d.getMinutes() / 60; hr.rotation.z = -h / 12 * Math.PI * 2; mn.rotation.z = -d.getMinutes() / 60 * Math.PI * 2; hr.position.set(Math.sin(h / 12 * Math.PI * 2) * 0.022, Math.cos(h / 12 * Math.PI * 2) * 0.022, 0); mn.position.set(Math.sin(d.getMinutes() / 60 * Math.PI * 2) * 0.035, Math.cos(d.getMinutes() / 60 * Math.PI * 2) * 0.035, 0.002); });
        scene.userData.uses.push({ icon: '🛏', label: 'Bed', verb: 'Lie down and go to sleep', stand: new T.Vector3(-4.0, 0, -10.6), top: new T.Vector3(-5.5, 1.4, -11.5), use: () => { const pl = scene.userData.player; pl.userData.lying = { out: [-4.0, -10.6] }; pl.rotation.set(-Math.PI / 2, 0, 0); pl.position.set(-5.5, 0.78, -10.55);
          const fd = document.querySelector('.hud-fade'); setTimeout(() => { fd && fd.classList.add('on'); }, 900); setTimeout(() => { fd && fd.classList.remove('on'); if (window.LIFE && LIFE.sleepNow) LIFE.sleepNow(() => { if (pl.userData.lying) { pl.userData.lying = null; pl.rotation.x = 0; pl.position.set(-4.0, 0, -10.6); } }); }, 2200); scene.userData.tip && scene.userData.tip('You snuggle under the duvet… 😴'); return true; } });
        scene.userData.uses.push({ icon: '📁', label: 'Homework', verb: 'Do my homework', stand: new T.Vector3(-1.9, 0, -11.4), top: new T.Vector3(-0.75, 1.7, -12.0), use: () => { window.HW && HW.folder(); return true; } });
        scene.userData.uses.push({ icon: '⏰', label: 'Alarm clock', verb: 'Set my alarm', stand: new T.Vector3(-3.6, 0, -11.6), top: new T.Vector3(-4.2, 1.5, -12.35), use: () => { window.LIFE && LIFE.alarmPanel && LIFE.alarmPanel(); return true; } }); }
      scene.userData.uses.push({ icon: '🧹', label: 'Cleaning cupboard', verb: 'Clean and tidy', stand: new T.Vector3(-6.4, 0, 0.9), top: new T.Vector3(-7.7, 2.4, 0.9), use: () => { o.onSim && o.onSim('cleaning'); return true; } }); }
    // village vet surgery
    { building(scene, { x: -66, z: -8, w: 6, h: 3.4, d: 5, col: '#e8f0e6', pat: 'plaster', roof: 'gable', sign: 'PAWS VET SURGERY', signBg: '#2f8a86', door: '#2f8a86' }); solid(cols, -66, -8, 6.4, 5.4); B(2.0, 0.04, 9.1, k.M('#cfc8b8', { pat: 'paving' }), -66, 0, -0.95, scene, { cast: false });
      const pw = grp(-64.4, 0, -4.6, scene); S(0.25, '#c98a4a', 0, 0.25, 0, pw, { s: [1.4, 0.8, 0.9] }); S(0.16, '#c98a4a', 0.32, 0.45, 0, pw); cols.push({ x: -64.4, z: -4.6, r: 0.4 }); animated.push((dt, t) => { pw.rotation.y = Math.sin(t * 0.8) * 0.4; });
      scene.userData.uses.push({ icon: '🐾', label: 'Vet surgery', verb: 'Work a shift at the vet’s', stand: new T.Vector3(-66, 0, -4.2), top: new T.Vector3(-66, 4.6, -5.6), use: () => { o.onSim && o.onSim('vet'); return true; } }); }
    // neighbourhood building site
    { const site = grp(28, 0, 1.6, scene); B(5, 0.05, 2.6, k.M('#a7896a', { pat: 'noise' }), 0, 0, 0, site, { cast: false }); for (let i = 0; i < 4; i++) B(1.6 - i * 0.2, 0.25, 0.3, k.M('#b5523b', { pat: 'brick' }), -0.8, i * 0.25, -0.4, site); B(0.6, 0.4, 0.6, '#9aa7ae', 1.4, 0, -0.5, site); C(0.25, 0.3, 0.5, '#e3b23c', 1.6, 0, 0.6, site); K(0.15, 0.4, '#ef8a2c', -2.3, 0, 1.2, site); K(0.15, 0.4, '#ef8a2c', 2.3, 0, 1.2, site); B(4.6, 0.08, 0.06, '#ef8a2c', 0, 0.75, 1.25, site); S(0.15, '#f2c94c', -0.2, 0.9, -0.5, site, { s: [1, 0.6, 1] });
      boxCol(cols, 25.6, 0.4, 30.4, 2.8); sign('🚧 BUILDING SITE · HARD HATS ON', 3.0, 0.4, 0, 1.6, 1.3, site, { bg: '#ef8a2c', fg: '#20313a' });
      scene.userData.uses.push({ icon: '🧱', label: 'Building site', verb: 'Work as a builder', stand: new T.Vector3(28, 0, 3.6), top: new T.Vector3(28, 2.6, 1.6), use: () => { o.onSim && o.onSim('builder'); return true; } }); }
    // studio: animation desk with a light box
    { const ad = grp(-48, 0, 29.6, scene); B(1.6, 0.75, 0.8, k.M('#e9e2d6', { pat: 'wood' }), 0, 0, 0, ad); B(0.7, 0.03, 0.5, k.M('#fff8e0', { pat: 'none', emissive: '#fff3c4', emissiveIntensity: 0.8 }), -0.2, 0.76, 0, ad); for (let i = 0; i < 4; i++) B(0.18, 0.13, 0.01, '#fbf8f2', 0.45 + (i % 2) * 0.2, 0.9 + (i > 1 ? 0.15 : 0), -0.38, ad); boxCol(cols, -48.85, 29.15, -47.15, 30.05);
      scene.userData.uses.push({ icon: '🎞', label: 'Animation desk', verb: 'Make a flip-book animation', stand: new T.Vector3(-48, 0, 31), top: new T.Vector3(-48, 2.0, 29.6), use: () => { o.onSim && o.onSim('animate'); return true; } }); }
    // dining table: sit on a chair to eat
    scene.userData.uses.push({ icon: '🍽', label: 'Dining table', verb: 'Sit down and eat', stand: new T.Vector3(2.7, 0, 0.35), top: new T.Vector3(3.2, 1.9, -1.2), use: () => { const pl = scene.userData.player; pl.position.set(2.7, 0, -0.35); pl.rotation.y = Math.PI; pl.userData.sitting = { x: 2.7, z: -0.35 }; o.onMeal && o.onMeal(); return true; } });
    // the family car on the driveway beside the house
    { const dw = k.M('#9a9488', { pat: 'paving' }); B(3.0, 0.04, 9.5, dw, -12.6, 0, -0.6, scene, { cast: false });
      const col0 = o.carColour || '#3f8f6f', fc = car(scene, -12.6, -3.2, -Math.PI / 2, col0); solid(cols, -12.6, -3.2, 1.8, 3.8);
      { const paint = [], c0 = new T.Color(col0); fc.traverse(m => { if (m.isMesh && m.material && m.material.color && m.material.color.equals(c0)) { m.material = m.material.clone(); paint.push(m.material); } }); scene.userData.paintCar = hex => paint.forEach(mt => mt.color.set(hex)); }
      let trip = null;
      /* car parks: the family car drives on the road, turns into a bay, and stays parked until you drive it again */
      const PARKS = { home: { x: -12.6, z: -3.2, out: [-10.6, -1.4], name: 'home' }, village: { x: -50, z: -5.8, out: [-48.6, -1.6], name: 'the village car park' }, neighbourhood: { x: 51.2, z: 1.6, out: [53.4, 2.6], name: 'the neighbourhood car park' }, town: { x: 88.6, z: -2.6, out: [90, 2.2], name: 'the town car park' } };
      const lotM = k.M('#565c62', { pat: 'road' }), lineM = k.M('#f2efe6', { pat: 'none' });
      const lot = (x0, z0, x1, z1, bays, label) => { B(x1 - x0, 0.05, z1 - z0, lotM, (x0 + x1) / 2, 0, (z0 + z1) / 2, scene, { cast: false }); B(Math.min(5, x1 - x0), 0.05, 3.6 - z1, lotM, bays.fam, 0, (z1 + 3.6) / 2, scene, { cast: false });
        bays.xs.forEach(bx => { [-1.3, 1.3].forEach(d => B(0.1, 0.02, 4.4, lineM, bx + d, 0.055, z0 + 2.4, scene, { cast: false })); });
        const pg = grp(x0 + 0.4, 0, z1 - 0.3, scene); C(0.07, 0.07, 2.6, '#20313a', 0, 0, 0, pg); sign('🅿 ' + label, 2.4, 0.55, 0, 2.5, 0, pg, { bg: '#1f4e8c' }); cols.push({ x: x0 + 0.4, z: z1 - 0.3, r: 0.2 });
        (scene.userData.noTree = scene.userData.noTree || []).push({ x0, z0, x1, z1: 3.6 });
        bays.parked.forEach(([bx, col]) => { car(scene, bx, z0 + 2.4, Math.PI / 2, col); solid(cols, bx, z0 + 2.4, 1.8, 3.8); }); };
      lot(80, -5, 97, 0.4, { xs: [81.6, 84.2, 86.8, 88.6, 91.2, 93.8], fam: 88.6, parked: [[81.6, '#c9cfd4'], [84.2, '#d9644a'], [93.8, '#2f6f9f']] }, 'TOWN CAR PARK');
      lot(-56, -8.2, -44, -2.4, { xs: [-54.8, -52.4, -50, -47.6], fam: -50, parked: [[-54.8, '#6aa36f'], [-47.6, '#f2d14a']] }, 'VILLAGE PARKING');
      lot(47.2, -0.8, 55.6, 3.6, { xs: [48.6, 51.2, 53.8], fam: 51.2, parked: [[48.6, '#9a6fb0']] }, 'PARKING');
      let at = 'home'; scene.userData.carAt = () => at;
      const parkCol = () => solid(cols, PARKS[at].x, PARKS[at].z, at === 'home' ? 1.8 : 1.8, 3.8);
      const removeCol = () => { const P = PARKS[at]; const i = cols.findIndex(c => c.x0 !== undefined && Math.abs((c.x0 + c.x1) / 2 - P.x) < 0.01 && Math.abs((c.z0 + c.z1) / 2 - P.z) < 0.01); if (i >= 0) cols.splice(i, 1); };
      const carUse = P => ({ icon: '🚗', label: 'Family car', verb: 'Go for a drive', stand: new T.Vector3(P.out[0], 0, P.out[1]), top: new T.Vector3(P.x, 2.6, P.z), use: () => { if (PARKS[at] !== P) { scene.userData.tip && scene.userData.tip(`Your car is parked at ${PARKS[at].name}.`); return true; } return o.onCar && o.onCar(dest => scene.userData.drive(dest)); } });
      Object.values(PARKS).forEach(P => scene.userData.uses.push(carUse(P)));
      scene.userData.carStand = () => [PARKS[at].out[0], PARKS[at].out[1], Math.PI];
      const DX = { village: 1, neighbourhood: 1, town: 1, home: 1 };
      scene.userData.drive = (dest, cb) => { if (trip || !PARKS[dest]) return; if (dest === at) { scene.userData.tip && scene.userData.tip('The car is already parked here.'); cb && cb(dest); return; }
        const A = PARKS[at], Bp = PARKS[dest], dir = Bp.x > A.x ? 1 : -1, lane = dir > 0 ? 6.3 : 9.7;
        trip = { dest, dir, cb, pts: [[A.x, 3.6], [A.x + dir * 2.5, lane], [Bp.x - dir * 2.5, lane], [Bp.x, 3.6], [Bp.x, Bp.z]], i: 0, sp: 0 }; removeCol();
        const pl = scene.userData.player; pl.visible = false; scene.userData.riding = { pos: () => fc.position }; scene.userData.tip && scene.userData.tip('Seatbelt on. Off we go! The car waits behind other cars, stops at red lights and for people crossing.'); };
      scene.userData.familyCar = () => trip ? fc : null;
      always.push((dt) => { if (!trip) return; const [tx, tz] = trip.pts[trip.i]; const dx = tx - fc.position.x, dz = tz - fc.position.z, d = Math.hypot(dx, dz); const onRoad = fc.position.z > 4.4 && fc.position.z < 11.6;
        let block = false; const sig = scene.userData.signal; if (trip.i === 2 && sig && !sig.carGo) { const toLine = (sig.stopX[trip.dir] - fc.position.x) * trip.dir - 2.0; if (toLine > -0.2 && toLine < 10) block = toLine < 2.5 + trip.sp * 0.6; }
        if ((trip.i === 2 || trip.i === 1) && sig) { const pedOn = (scene.userData.crossers || []).some(c => c.onRoad); const toZone = ((trip.dir > 0 ? sig.zone[0] : sig.zone[1]) - fc.position.x) * trip.dir - 2.0; if (pedOn && toZone > -0.5 && toZone < 7) block = true; }
        // never drive into other cars: wait behind them, and wait for a gap before pulling out
        cars.forEach(c => { const cx = c.cg.position.x; if (onRoad || trip.i === 1) { if (Math.abs(c.z - fc.position.z) < 2 || trip.i === 1) { const gap = (cx - fc.position.x) * (trip.i === 1 ? c.dir * -1 : trip.dir); if (trip.i === 1 ? Math.abs(cx - fc.position.x) < 9 : gap > 0 && gap < 6.2) block = true; } } });
        trip.sp += ((block ? 0 : Math.min(onRoad ? 9 : 4, 2.5 + d)) - trip.sp) * Math.min(1, dt * 2); if (d > 0.01) { const st = Math.min(d, trip.sp * dt); fc.position.x += dx / d * st; fc.position.z += dz / d * st; const want = Math.atan2(-dz, dx); let da = want - fc.rotation.y; while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2; fc.rotation.y += da * Math.min(1, dt * 5); }
        if (d < 0.3) { trip.i++; if (trip.i >= trip.pts.length) { const dest = trip.dest, tcb = trip.cb; trip = null; at = dest; parkCol(); setTimeout(() => tcb && tcb(dest), 0); scene.userData.riding = null; const pl = scene.userData.player; pl.visible = true; const P = PARKS[dest]; scene.userData.teleport([P.out[0], P.out[1], dest === 'home' ? Math.PI : 0]); scene.userData.tip && scene.userData.tip(dest === 'home' ? 'Home again. The car is back on the driveway.' : `Parked in ${P.name}. Out on the pavement side, and the car waits here for the drive home.`); window.WF_SOUND && WF_SOUND.fx('portal'); } } });
      // traffic noise: louder as cars and the bus come near, plus the crossing's beep when the green person shows
      { let acc = 0, bAcc = 0; always.push(dt => { const S = window.WF_SOUND; if (!S || !S.traffic) return; acc += dt; bAcc += dt; if (acc < 0.2) return; acc = 0; const pl = scene.userData.player; if (!pl) return; const p = pl.position;
        let v = 0; cars.forEach(c => { const d = Math.hypot(c.cg.position.x - p.x, c.cg.position.z - p.z); v += Math.max(0, 1 - d / 26) * (0.35 + Math.min(1, (c.sp || 0) / 6) * 0.65); }); if (trip) v += 0.5;
        if (Math.abs(p.z - 8) < 14 && p.x > -78 && p.x < 118) v += 0.12; S.traffic(Math.min(1, v));
        const sg = scene.userData.signal; if (sg && sg.walk && !sg.flash && Math.hypot(p.x - 20, p.z - 8) < 12 && bAcc > 0.4) { bAcc = 0; S.beep(); } }); }
      // traffic waits for the family car too
      scene.userData.carAhead = (x, z, dir) => { if (!trip) return false; const gap = (fc.position.x - x) * dir; return gap > 0 && gap < 6.5 && Math.abs(fc.position.z - z) < 2.2; }; }
    buildEvent(scene, o, cols);
    // step-free access: dropped kerbs at the crossing and ramps with handrails at public doors
    { const rampM = k.M('#c9c3b5', { pat: 'paving' }), rail = k.M('#6b7a85', { pat: 'metal', metal: 0.6, rough: 0.35 });
      [[4.95, 0.14], [11.05, -0.14]].forEach(([z, rx]) => B(6.6, 0.05, 0.9, rampM, XC, 0.03, z, scene, { rx, cast: false }));
      const ramp = (x, z, ry) => { const g = grp(x, 0, z, scene, ry); B(1.8, 0.05, 1.5, rampM, 0, 0.04, 0, g, { rx: 0.1, cast: false }); [-0.95, 0.95].forEach(sx => { B(0.05, 0.05, 1.5, rail, sx, 0.9, 0, g, { rx: 0.1 }); [-0.6, 0.6].forEach(sz => C(0.025, 0.025, 0.9, rail, sx, 0, sz, g)); }); sign('♿', 0.3, 0.3, 1.15, 1.1, 0.7, g, { bg: '#2f6fb5', fg: '#fff' }); };
      [[61, -4.25, 0], [41, -3.9, 0], [72, -1.3, 0], [104, -1.3, 0], [56, 16.7, Math.PI]].forEach(([x, z, ry]) => ramp(x, z, ry)); }
    // people who use the crossing: walk to the kerb, wait for the green person, then cross
    const crossers = scene.userData.crossers = [];
    [[{ skin: 2, hair: 'long', hairColour: 3, eyes: 2, top: 1, acc: 'none' }, true, 0], [{ skin: 5, hair: 'puffs', hairColour: 0, eyes: 1, top: 6, acc: 'none' }, false, 1], [{ skin: 4, hair: 'locs', hairColour: 0, eyes: 1, top: 3, acc: 'none', mobility: 'wheelchair' }, true, 0, -2.3]].forEach(([cfg, ad, start, lo]) => {
      const m = X.avatarMesh(cfg, { adult: ad }); scene.add(m); const lane = XC + (lo != null ? lo : (start ? 0.9 : -0.9));
      const route = start ? [[lane, 1.5], [lane, 3.9], [lane, 12.1], [lane, 24]] : [[lane, 24], [lane, 12.1], [lane, 3.9], [lane, 1.5]];
      const me = { m, onRoad: false }; crossers.push(me); let leg = 0, tw = 0, wait = 0; m.position.set(route[0][0], 0, route[0][1]);
      animated.push((dt, t) => {
        const sig = scene.userData.signal; const [tx, tz] = route[leg + 1]; const dx = tx - m.position.x, dz = tz - m.position.z, d = Math.hypot(dx, dz);
        const atKerb = leg === 1; let go = true;
        if (atKerb && !me.onRoad) go = !!(sig && sig.walk && !sig.flash);
        if (wait > 0) { wait -= dt; go = false; }
        const pl = scene.userData.player; if (pl && Math.hypot(pl.position.x - m.position.x, pl.position.z - m.position.z) < 1.3) { go = false; me.blocked = (me.blocked || 0) + dt; if (me.blocked > 1.5 && !me.onRoad) { const sx = Math.sign(m.position.x - pl.position.x) || 1; m.position.x += sx * dt * 1.2; } } else me.blocked = 0;
        if (atKerb && go) me.onRoad = true; if (leg !== 1) me.onRoad = false;
        if (go && d > 0.05) { const sp = me.onRoad ? 1.9 : 1.3; m.position.x += dx / d * Math.min(d, sp * dt); m.position.z += dz / d * Math.min(d, sp * dt); m.rotation.y = Math.atan2(dx, dz); tw += dt; animateWalk(m, tw, t, dt, 'walk'); }
        else { animateWalk(m, tw, t, dt, 'idle'); if (atKerb && !me.onRoad) m.rotation.y = Math.atan2(0, tz - m.position.z); }
        if (d <= 0.05) { leg++; if (leg >= route.length - 1) { route.reverse(); leg = 0; wait = 3 + Math.random() * 4; } }
      });
    });
    // edge hills
    for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; if (i === 14 || i === 15 || i === 16 || i === 17) { S(30, k.M('#7aae63', { pat: 'grass', flatShading: true }), 20 + Math.cos(a) * 230, -12, Math.sin(a) * 175, scene, { seg: 12, s: [1, 0.55, 1], cast: false }); continue; } S(26, k.M(i % 2 ? '#74a85a' : '#86b86a', { pat: 'grass', flatShading: true }), 20 + Math.cos(a) * 142, -6, Math.sin(a) * 108, scene, { seg: 12, s: [1, 0.55, 1], cast: false }); }
    // clouds
    const clouds = []; for (let i = 0; i < 12; i++) { const g = grp(-80 + i * 18, 34 + (i % 3) * 5, -60 + (i * 37 % 120), scene); for (let j = 0; j < 5; j++) S(2.2 + (j % 2) * 1.1, k.M('#ffffff', { pat: 'none', emissive: '#dfe8f0', emissiveIntensity: 0.35, flatShading: true }), j * 2.2 - 4, (j % 2) * 0.9, (j % 3) * 0.6, g, { seg: 7, s: [1, 0.7, 1], cast: false }); clouds.push(g); }
    animated.push(dt => clouds.forEach(c => { c.position.x += dt * 0.8; if (c.position.x > 130) c.position.x = -90; }));
    // discovery spots
    for (const [envId, list] of Object.entries(SPOTS)) { const e = env(envId); for (const [key, [x, z, ry]] of Object.entries(list)) { if (!e.spots[key]) continue; const g = addSpot(scene, spots, envId, key, x, z, ry, e.spots[key][0]); const bb = new T.Box3().setFromObject(g); const U = g.userData; if (U.anim) animated.push(U.anim); if (U.height) (scene.userData.heights = scene.userData.heights || []).push((wx, wz) => U.height(wx - x, wz - z)); (U.boxes || []).forEach(([a0, b0, a1, b1]) => boxCol(cols, x + a0, z + b0, x + a1, z + b1)); if (U.cols) { U.cols.forEach(([lx, lz, r]) => cols.push({ x: x + lx * Math.cos(ry) + lz * Math.sin(ry), z: z - lx * Math.sin(ry) + lz * Math.cos(ry), r })); } else if (!['pond', 'flowers', 'veg', 'poster', 'clock', 'river', 'hello', 'projects'].includes(key) && bb.max.x - bb.min.x < 16) { boxCol(cols, bb.min.x + 0.1, bb.min.z + 0.1, bb.max.x - 0.1, bb.max.z - 0.1); } if (key === 'pond') cols.push({ x, z, r: 2.4 }); if (key === 'robot') animated.push((dt, t) => { g.userData.bob.position.y = Math.abs(Math.sin(t * 3)) * 0.08; g.userData.bob.rotation.y = Math.sin(t * 0.8) * 0.6; }); if (key === 'pond') animated.push((dt, t) => { const d = g.userData.duck; d.position.set(Math.cos(t * 0.4) * 1.4, 0.15, Math.sin(t * 0.4) * 1.4); d.rotation.y = -t * 0.4; }); } }
    // the bed reflects the child's room
    // characters and townsfolk
    // daily routines: where each character is depends on the time of day
    const hr = o.hour != null ? o.hour : (window.LIFE && typeof child === 'function' && child() ? LIFE.now(child()) : new Date()).getHours(); const part = hr < 12 ? 0 : hr < 17 ? 1 : 2;
    const ROUTINE = { rafi: [['garden', 4, -20, 'painting in the garden'], ['town', 72.5, -9.5, 'helping at the pizza parlour'], ['town', 72.5, -9.5, 'having tea at the pizza parlour']],
      ife: [['garden', -2, -24, 'watering the garden'], ['village', -41.5, -18, 'on the way to the market'], ['neighbourhood', 38.5, 1.2, 'reading by the library']],
      ama: [['neighbourhood', 40, 1, 'fixing her robot'], ['world', 22.5, 30, 'planning a trip at the World Gate'], ['neighbourhood', 40, 1, 'testing her robot']],
      mei: [['town', 82, 2, 'opening up the shops'], ['town', 82, 2, 'busy in town'], ['studio', -48, 26, 'working on her business plan']],
      kofi: [['village', -65.2, -17.6, 'mapping the lantern tree'], ['village', -65.2, -17.6, 'drawing a map of the village'], ['village', -65.2, -17.6, 'waiting for the lanterns to glow']],
      zara: [['village', -62.6, -21.4, 'testing her lantern'], ['village', -37.2, -43.4, 'measuring the bridge'], ['village', -62.6, -21.4, 'lighting her lantern']],
      finn: [['village', -37.4, -38.0, 'spotting birds by the river'], ['village', -52.5, -58.5, 'watching the rabbits'], ['village', -37.4, -38.0, 'looking for bats']],
      hana: [['village', -35.8, -60.2, 'testing the waterfall water'], ['village', -35.8, -60.2, 'collecting a water sample'], ['village', -60.2, -59.4, 'checking the greenhouse']],
      nova: [['world', 16.5, 41.5, 'watching the world'], ['world', 16.5, 41.5, 'watching the world'], ['world', 16.5, 41.5, 'wide awake: owls love the evening']] };
    const chars = Object.entries(ROUTINE).map(([ck, r]) => [ck, ...r[part]]);
    scene.userData.timeOfDay = ['Morning', 'Afternoon', 'Evening'][part];
    chars.forEach(([ck, envId, x, z, doing]) => { const m = X.charMesh(ck); m.position.set(x, ck === 'nova' ? 1.6 : 0, z); m.rotation.y = Math.PI * 0.1; scene.add(m); if (ck === 'nova') { C(0.08, 0.08, 1.6, '#7a5a3c', x, 0, z, scene); B(0.8, 0.08, 0.15, '#7a5a3c', x, 1.55, z, scene); } cols.push({ x, z, r: 0.4 }); const n = { npc: ck, env: envId, name: WD.CHARACTERS[ck].name, doing, mesh: m, stand: () => new T.Vector3(x, 0, z + 1.3), update: (dt, t, red) => { if (!red) { if (!m.userData.action && Math.floor((t + x * 3) / 19) !== m.userData.lastGesture) { m.userData.lastGesture = Math.floor((t + x * 3) / 19); const types = ['wave', 'nod', 'cheer', 'point']; const type = types[Math.abs(Math.floor(x * 7)) % types.length]; m.userData.action = { type, until: t + (type === 'wave' ? 2.4 : 1.5) }; } animateWalk(m, 0, t, dt, 'idle'); X.life(m, t, dt, false); if (m.userData.parts && m.userData.parts.head && !(m.userData.action && m.userData.action.until > t)) m.userData.parts.head.rotation.y += (Math.sin(t * 0.9 + x) * 0.18 - m.userData.parts.head.rotation.y) * Math.min(1, dt * 2); } if (ck === 'nova' && !red) m.position.y = 1.6 + Math.abs(Math.sin(t * 1.3)) * 0.06; } }; m.userData.pick = n; npcs.push(n); });
    // family who are visiting today wait in the living room
    (o.visitors || []).slice(0, 3).forEach((v, i) => { const [x, z] = [[-3.2, -4.0], [-0.8, -4.4], [1.6, -4.0]][i]; const m = X.avatarMesh(Object.assign({ skin: 3, hair: 'short', hairColour: 6, eyes: 0, top: 5, acc: 'none', mobility: 'none' }, v.avatar || {}), { adult: true }); m.position.set(x, 0, z); m.rotation.y = 0.2; scene.add(m); cols.push({ x, z, r: 0.4 });
      const n = { npc: 'visitor', visitor: v.id, env: 'home', name: v.name, doing: 'visiting today', mesh: m, stand: () => new T.Vector3(x, 0, z + 1.3), update: (dt, t, red) => { if (red) return; if (!m.userData.action && Math.floor((t + i * 7) / 15) !== m.userData.lastGesture) { m.userData.lastGesture = Math.floor((t + i * 7) / 15); m.userData.action = { type: i % 2 ? 'nod' : 'wave', until: t + 2 }; } animateWalk(m, 0, t, dt, 'idle'); X.life(m, t, dt, false); } }; m.userData.pick = n; npcs.push(n); });
    const folk = [[{ skin: 6, hair: 'coils', hairColour: 0, eyes: 0, top: 4, acc: 'none' }, true, -20, 60, 4.6], [{ skin: 1, hair: 'bun', hairColour: 6, eyes: 3, top: 5, acc: 'glasses' }, true, 60, 110, 11.6], [{ skin: 4, hair: 'braids', hairColour: 0, eyes: 1, top: 2, acc: 'none' }, false, 25, 58, 11.6], [{ skin: 3, hair: 'short', hairColour: 1, eyes: 0, top: 3, acc: 'cap' }, true, -70, -36, 4.6], [{ skin: 2, hair: 'headscarf', hairColour: 4, eyes: 1, top: 0, acc: 'none' }, true, 64, 112, 4.6], [{ skin: 7, hair: 'shaved', hairColour: 0, eyes: 0, top: 6, acc: 'hearing aid', mobility: 'wheelchair' }, true, 0, 30, 11.6]];
    folk.forEach(([cfg, ad, xa, xb, z], i) => { const m = X.avatarMesh(cfg, { adult: ad }); m.position.set(xa, 0, z); scene.add(m); let dirn = 1, tw = 0; animated.push((dt, t) => { m.visible = !((scene.userData.night || 0) > 0.7 && i % 2 === 0); if (!m.visible) return; const pl = scene.userData.player; const ahead = pl ? (pl.position.x - m.position.x) * dirn : 99; const near = pl && ahead > -0.4 && ahead < 1.6 && Math.abs(pl.position.z - m.position.z) < 0.9; if (!near) { m.position.x += dirn * dt * 1.3; if (m.position.x > xb) dirn = -1; if (m.position.x < xa) dirn = 1; } m.rotation.y = dirn > 0 ? Math.PI / 2 : -Math.PI / 2; if (!near) tw += dt; animateWalk(m, tw, t, dt, near ? 'idle' : 'walk'); }); });
    const areaName = id => id === 'park' ? 'Park and playground' : id === 'station' ? 'Station and airport' : id ? (env(id) || {}).name : 'Out and about';
    // WONDERFIELD ESSEX NEIGHBOURHOOD UPGRADE — a new walkable English residential street.
    // Kept separate from the original village/town so the existing learning world remains intact.
    {
      const brick = ['#a85f4b','#b76b55','#c27b63','#9f5948'];
      const renderHouse = (x, z, i) => {
        const wall = brick[i % brick.length], roof = i % 2 ? '#554b47' : '#704b42';
        building(scene, { x, z, w: 7.2, h: 5.2, d: 6.2, col: wall, pat: 'brick', roof: 'gable', roofCol: roof, trim: '#f2eadb', door: ['#315b50','#344e70','#7b453d','#586b48'][i%4], chimneyCol:'#914b3b', flowerBox:true, shutters: i%3===0 ? '#e9dfca' : null });
        // bay window, sill, door number and tiled front path
        const front = grp(x,0,z+3.35,scene);
        B(2.45,1.45,0.72,k.M('#f2eadb',{pat:'plaster'}),0,1.65,0,front);
        B(2.2,1.15,0.62,k.M('#8fbdd6',{pat:'none',rough:0.08}),0,1.7,0.08,front);
        [-1,1].forEach(sd=>B(0.08,1.25,0.7,k.M('#f8f2e8',{pat:'noise'}),sd*0.72,1.68,0.08,front));
        B(2.55,0.12,0.82,k.M('#f8f2e8',{pat:'noise'}),0,0.95,0.06,front);
        sign(String(12+i),0.23,0.24,1.05,1.35,0.22,front,{bg:'#f7f3e9',fg:'#27343a'});
        B(1.6,0.08,5.0,k.M('#c7c0b3',{pat:'paving'}),0,0,z+6.4,scene,{cast:false});
        // front garden, low brick boundary, gate and shrubs
        B(6.8,0.28,0.16,k.M('#9d6553',{pat:'brick'}),x,0.16,z+7.25,scene,{cast:false});
        [-2.6,2.6].forEach(dx=>{ S(0.48,k.M(i%2?'#477a45':'#5a8748',{pat:'leaves'}),x+dx,0.42,z+6.55,scene,{s:[1.2,0.9,0.8],seg:9}); });
        B(0.85,0.75,0.08,k.M('#e9e3d5',{pat:'wood'}),x+2.9,0.5,z+7.25,scene);
        // wheelie bins beside the side passage
        [-0.25,0.25].forEach((dx,j)=>{B(0.42,0.75,0.42,k.M(j?'#315c49':'#263d58',{pat:'plastic'}),x+4.2+dx,0.38,z+1.6,scene);B(0.48,0.08,0.46,'#242d30',x+4.2+dx,0.79,z+1.6,scene);});
        solid(cols,x,z,7.8,6.8);
      };
      // A short crescent of individually varied Essex homes, with a real pavement and street.
      B(68,0.12,7.4,k.M('#555a5e',{pat:'road'}),39,0.02,-27,scene,{cast:false});
      B(68,0.12,1.25,k.M('#c9c4b9',{pat:'paving'}),39,0.08,-22.65,scene,{cast:false});
      B(68,0.12,1.25,k.M('#c9c4b9',{pat:'paving'}),39,0.08,-31.35,scene,{cast:false});
      for(let i=0;i<9;i++) B(0.13,0.025,7.1,k.M('#f4f0e8',{pat:'road'}),6+i*8.1,0.1,-27,scene,{cast:false});
      for(let i=0;i<7;i++) renderHouse(12+i*9,-17.5,i);
      // British streetlamps, hedges, trees, parked family cars and postbox.
      for(let i=0;i<6;i++){
        const x=8+i*12;
        C(0.055,0.055,4.3,k.M('#30383c',{pat:'metal',metal:0.55}),x,2.15,-32.1,scene,{seg:8});
        B(0.75,0.08,0.08,k.M('#30383c',{pat:'metal'}),x+0.32,4.25,-32.1,scene);
        S(0.16,k.M('#f5e7b7',{pat:'none',emissive:'#f5e7b7',emissiveIntensity:0.5}),x+0.65,4.15,-32.1,scene,{seg:10});
        tree(scene,x,-35.3,0.8,i%2?'#5e8a50':'#6c9657');
      }
      // Red British post box and a bus stop with timetable panel.
      C(0.38,0.42,1.35,k.M('#b8322b',{pat:'metal',rough:0.45}),-1,0.68,-23.2,scene,{seg:12});
      C(0.4,0.4,0.13,k.M('#a72825',{pat:'metal'}),-1,1.38,-23.2,scene,{seg:12});
      B(0.26,0.045,0.025,k.M('#20272a',{pat:'none'}),-1,1.05,-22.98,scene);
      sign('POST',0.34,0.16,-0.7,1.2,-22.97,scene,{bg:'#f2eee4',fg:'#a72825'});
      C(0.07,0.07,2.5,k.M('#53636b',{pat:'metal'}),-4,1.25,-31.4,scene,{seg:8});
      B(1.5,1.25,0.08,k.M('#e8eceb',{pat:'metal'}),-4,2.0,-31.4,scene);
      B(1.3,0.8,0.04,k.M('#8fbdd6',{pat:'none'}),-4,2.0,-31.34,scene);
      sign('BUS STOP',0.9,0.2,-4,2.75,-31.3,scene,{bg:'#f2c94c',fg:'#20313a'});
      // A safe crossing and tactile paving connect the homes to the existing neighbourhood.
      for(let i=0;i<6;i++) B(0.65,0.035,2.8,k.M('#f5f2eb',{pat:'none'}),-8+i*0.95,0.12,-27,scene,{cast:false});
      B(3.8,0.04,1.1,k.M('#d9b452',{pat:'paving'}),-5.6,0.14,-29.2,scene,{cast:false});
      // New area marker for exploration.
      const crescent=grp(39,0,-39,scene); sign('ESSEX RESIDENTIAL CRESCENT',4.2,0.45,0,2.2,0,crescent,{bg:'#315b50',fg:'#fff'});
    }
    return { roads, spawn: AREAS[o.area] ? AREAS[o.area].spawn : AREAS.home.spawn, bounds: [-82, -70, 120, 70], areas: AREAS, areaName, bg: '#bfe3f2' };
  }
  function lumpy(r, detail, seed) { const g = new T.IcosahedronGeometry(r, detail); const p = g.attributes.position; const rr = rnd(seed); const seen = new Map(); for (let i = 0; i < p.count; i++) { const key = [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(3)).join(); if (!seen.has(key)) seen.set(key, 0.82 + rr() * 0.3); const f = seen.get(key); p.setXYZ(i, p.getX(i) * f, p.getY(i) * f * 0.9, p.getZ(i) * f); } g.computeVertexNormals(); return g; }
  function instTrees(scene, list, cols) {
    const ty = REG.trees || 'temperate'; if (ty === 'palm') { const palms = list.filter((_, i) => i % 3 !== 2); palmTrees(scene, palms, cols); list = list.filter((_, i) => i % 3 === 2); }
    const isPine = i => ty === 'conifer' ? i % 4 !== 0 : ty === 'mixed' || ty === 'med' ? i % 2 === 1 : ty === 'gum' || ty === 'jacaranda' || ty === 'palm' ? false : i % 4 === 3;
    const leafy = list.filter((_, i) => !isPine(i)), pines = list.filter((_, i) => isPine(i));
    const trunk = new T.InstancedMesh(new T.CylinderGeometry(0.17, 0.3, 1.9, 7), k.M(ty === 'gum' ? '#d8d0c0' : '#7a5a3c', { pat: 'wood' }), list.length);
    const crownGeo = lumpy(1.4, 1, 3); const crown = new T.InstancedMesh(crownGeo, k.stdMat({ color: '#ffffff', flatShading: true, roughness: 0.85 }, 'leaves', 0.025), leafy.length * 3);
    const pineGeo = new T.ConeGeometry(1.3, 2.2, 8); const pine = new T.InstancedMesh(pineGeo, k.stdMat({ color: '#ffffff', flatShading: true, roughness: 0.85 }, 'leaves', 0.02), pines.length * 3);
    const m = new T.Matrix4(), q = new T.Quaternion(), s = new T.Vector3(), p = new T.Vector3(), col = new T.Color(), up = new T.Vector3(0, 1, 0);
    const greens = ty === 'gum' ? ['#8a9a5b', '#7d8f55', '#9aa66a', '#6f8450'] : ty === 'med' ? ['#8a9a6b', '#7f8f66', '#9aa57a'] : ty === 'jacaranda' ? ['#9a7fd0', '#5f9a4e', '#a58ad8', '#6aa85a'] : ty === 'palm' ? ['#3f8a3a', '#4f9a3e', '#2f7a3a'] : ['#5f9a4e', '#4f8a43', '#6aa85a', '#3f7a3a', '#7aa84e', '#8ab052'], pg = ['#2f6a3e', '#3a7a48', '#2a5f3a'];
    const cyp = ty === 'med'; const gumLift = ty === 'gum' ? 1.25 : 1;
    list.forEach(([x, z, sc], i) => { m.compose(p.set(x, 0.95 * sc, z), q.identity(), s.set(sc, sc, sc)); trunk.setMatrixAt(i, m); cols.push({ x, z, r: 0.35 * sc }); });
    leafy.forEach(([x, z, sc], i) => { [[0, 2.6, 0, 1.15], [0.55, 3.3, 0.25, 0.8], [-0.5, 3.1, -0.3, 0.78]].forEach(([dx, y, dz, f], j) => { m.compose(p.set(x + dx * sc * gumLift, y * sc * gumLift, z + dz * sc * gumLift), q.setFromAxisAngle(up, i * 1.7 + j), s.set(sc * f, sc * f * (gumLift > 1 ? 0.7 : 1.05), sc * f)); crown.setMatrixAt(i * 3 + j, m); crown.setColorAt(i * 3 + j, col.set(greens[(i + j * 2) % greens.length])); }); });
    pines.forEach(([x, z, sc], i) => { [[2.2, 1.15], [3.3, 0.9], [4.25, 0.62]].forEach(([y, f], j) => { m.compose(p.set(x, (cyp ? 1.4 + j * 1.3 : y) * sc, z), q.setFromAxisAngle(up, i + j), cyp ? s.set(sc * 0.45, sc * 1.5, sc * 0.45) : s.set(sc * f, sc * f, sc * f)); pine.setMatrixAt(i * 3 + j, m); pine.setColorAt(i * 3 + j, col.set(pg[(i + j) % 3])); }); });
    [trunk, crown, pine].forEach(o => { o.castShadow = true; o.receiveShadow = true; scene.add(o); });
  }
  function palmTrees(scene, list, cols) {
    const trunkGeo = new T.CylinderGeometry(0.12, 0.22, 1, 7); trunkGeo.translate(0, 0.5, 0);
    const frondGeo = new T.BoxGeometry(2.0, 0.04, 0.42); frondGeo.translate(1.0, 0, 0);
    const trunk = new T.InstancedMesh(trunkGeo, k.M('#9a7a55', { pat: 'wood' }), list.length * 2), fr = new T.InstancedMesh(frondGeo, k.stdMat({ color: '#ffffff', flatShading: true, roughness: 0.8, side: T.DoubleSide }, 'leaves', 0.02), list.length * 7);
    const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), s = new T.Vector3(), p = new T.Vector3(), col = new T.Color();
    list.forEach(([x, z, sc], i) => { const lean = ((i * 37) % 10 - 5) * 0.025, h = 4.2 * sc;
      m.compose(p.set(x, 0, z), q.setFromEuler(e.set(lean, 0, lean * 0.6)), s.set(sc, h * 0.5, sc)); trunk.setMatrixAt(i * 2, m);
      const tx = x + Math.sin(lean * 0.6) * -h * 0.5, tz = z + Math.sin(lean) * h * 0.5; m.compose(p.set(tx, h * 0.5, tz), q.setFromEuler(e.set(lean * 1.6, 0, lean)), s.set(sc * 0.85, h * 0.5, sc * 0.85)); trunk.setMatrixAt(i * 2 + 1, m);
      const top = new T.Vector3(x + Math.sin(lean * 1.6) * -h * 0.02, h * 0.98, z + Math.sin(lean * 1.6) * h * 0.4);
      for (let j = 0; j < 7; j++) { m.compose(p.copy(top), q.setFromEuler(e.set(0, j / 7 * Math.PI * 2 + i, -0.35 - (j % 2) * 0.2, 'YXZ')), s.set(sc, sc, sc)); fr.setMatrixAt(i * 7 + j, m); fr.setColorAt(i * 7 + j, col.set(['#3f8a3a', '#4f9a3e', '#5aa04a'][j % 3])); }
      cols.push({ x, z, r: 0.3 * sc }); });
    [trunk, fr].forEach(o => { o.castShadow = true; o.receiveShadow = true; scene.add(o); });
  }
  /* meadow: thousands of swaying grass tufts and flowers, kept off roads, paths and buildings */
  function meadow(scene, occupied, area, n, seed, lowPower) {
    const rand = rnd(seed); const pts = [];
    const [x0, z0, x1, z1] = area; const want = lowPower ? Math.round(n * 0.45) : n;
    for (let i = 0; i < want * 4 && pts.length < want; i++) { const x = x0 + rand() * (x1 - x0), z = z0 + rand() * (z1 - z0); if (Math.abs(x + 30) < 3.2) continue; if (occupied.some(c => c.r ? Math.hypot(x - c.x, z - c.z) < c.r + 0.3 : x > c.x0 - 0.4 && x < c.x1 + 0.4 && z > c.z0 - 0.4 && z < c.z1 + 0.4)) continue; pts.push([x, z, rand()]); }
    const blade = new T.BufferGeometry(); const v = []; for (let b = 0; b < 5; b++) { const a = b / 5 * Math.PI + rand() * 0.4, w = 0.05, h = 0.17 + rand() * 0.13, ox = Math.cos(a * 2.3) * 0.08, oz = Math.sin(a * 2.3) * 0.08, cx = Math.cos(a) * w, cz = Math.sin(a) * w, lean = 0.08; v.push(ox - cx, 0, oz - cz, ox + cx, 0, oz + cz, ox + lean * Math.cos(a + 1.2), h, oz + lean * Math.sin(a + 1.2)); }
    blade.setAttribute('position', new T.Float32BufferAttribute(v, 3)); blade.computeVertexNormals(); const nrm = blade.attributes.normal; for (let i = 0; i < nrm.count; i++) nrm.setXYZ(i, 0, 1, 0);
    const gm = k.stdMat({ color: '#ffffff', side: T.DoubleSide, roughness: 0.9 }, 'none', 0.35);
    const grass = new T.InstancedMesh(blade, gm, pts.length); const m = new T.Matrix4(), q = new T.Quaternion(), s = new T.Vector3(), p = new T.Vector3(), col = new T.Color(), up = new T.Vector3(0, 1, 0);
    pts.forEach(([x, z, r], i) => { m.compose(p.set(x, 0, z), q.setFromAxisAngle(up, r * 6.28), s.setScalar(0.7 + r * 0.6)); grass.setMatrixAt(i, m); grass.setColorAt(i, col.setHSL(0.25 + r * 0.05, 0.42, 0.34 + r * 0.1)); });
    grass.receiveShadow = true; scene.add(grass);
    const fl = pts.filter((_, i) => i % 7 === 0); const head = new T.InstancedMesh(new T.IcosahedronGeometry(0.075, 0), k.stdMat({ color: '#ffffff', roughness: 0.6, flatShading: true }, 'none', 0.35), fl.length);
    const fc = ['#f6f3ec', '#f2d14a', '#e0849a', '#9a6fb0', '#f08a5d', '#ffffff', '#7fb7e6'];
    fl.forEach(([x, z, r], i) => { m.compose(p.set(x + 0.05, 0.22 + r * 0.1, z), q.identity(), s.set(1, 0.7, 1)); head.setMatrixAt(i, m); head.setColorAt(i, col.set(fc[i % fc.length])); });
    scene.add(head);
  }
  let LAMP_POOL = null;
  function lamp(scene, x, z, cols) {
    if (!LAMP_POOL) { LAMP_POOL = new T.MeshBasicMaterial({ map: k.canvasTex(64, 64, (g2, w2, h2) => { const gr = g2.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,214,140,1)'); gr.addColorStop(0.5, 'rgba(255,200,120,.45)'); gr.addColorStop(1, 'rgba(255,200,120,0)'); g2.fillStyle = gr; g2.fillRect(0, 0, w2, h2); }), transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, fog: false }); }
    { const pool = new T.Mesh(k.G('lamppool', () => { const g2 = new T.PlaneGeometry(7, 7); g2.rotateX(-Math.PI / 2); return g2; }), LAMP_POOL); pool.position.set(x, 0.06, z); pool.renderOrder = 2; scene.add(pool); }
    const { B, C, S, grp } = k; const g = grp(x, 0, z, scene); const metal = k.M('#2f4a45', { pat: 'metal', rough: 0.4, metal: 0.6 });
    C(0.18, 0.24, 0.4, metal, 0, 0, 0, g); C(0.06, 0.08, 3.8, metal, 0, 0.4, 0, g, { seg: 8 }); B(0.36, 0.08, 0.36, metal, 0, 4.15, 0, g);
    B(0.3, 0.42, 0.3, k.M('#fff1c4', { pat: 'none', emissive: '#ffd98a', emissiveIntensity: 0.6, rough: 0.2 }), 0, 4.22, 0, g); k.K(0.3, 0.26, metal, 0, 4.62, 0, g, { seg: 4, ry: Math.PI / 4 }); S(0.05, metal, 0, 4.95, 0, g);
    cols.push({ x, z, r: 0.2 });
  }
  function bench(scene, x, z, ry, cols) { const { B } = k; const g = k.grp(x, 0, z, scene, ry); const wd = k.M('#a0703f', { pat: 'wood' }), ir = k.M('#2f3a40', { pat: 'metal', metal: 0.6, rough: 0.4 }); for (let i = 0; i < 3; i++) B(1.8, 0.06, 0.13, wd, 0, 0.46, -0.16 + i * 0.16, g); for (let i = 0; i < 2; i++) B(1.8, 0.13, 0.05, wd, 0, 0.62 + i * 0.18, -0.26, g, { rx: -0.15 }); [-0.8, 0.8].forEach(xx => { B(0.07, 0.46, 0.5, ir, xx, 0, 0, g); B(0.07, 0.45, 0.07, ir, xx, 0.46, -0.27, g); }); solid(cols, x, z, 1.9, 0.6, ry); }
  /* ---------- journeys: a bus that runs along the main road, bus stops, a bike and a bike route ---------- */
  const BUS_STOPS = [['village', 'Village Lane', -38], ['home', 'Home Street', -25], ['park', 'Park Corner', 30], ['town', 'Town Square', 66]];
  const BUS_LANE = { 1: 6.3, '-1': 9.7 }, BUS_PAVE = { 1: 4.0, '-1': 12.0 };
  function buildJourneys(scene, o, cols, always, cars) {
    const { B, C, S, grp, sign } = k; const uses = scene.userData.uses;
    const pole = k.M('#2f5d62', { pat: 'metal', metal: 0.5, rough: 0.4 }), red = '#d9644a';
    BUS_STOPS.forEach(([id, name, x]) => [[1, 3.55, 0], [-1, 12.75, Math.PI]].forEach(([dir, z, ry]) => {
      const g = grp(x, 0, z, scene, ry);
      C(0.05, 0.05, 2.7, pole, 1.1, 0, 0, g); sign('BUS  ' + name, 1.5, 0.42, 1.1, 2.35, 0.07, g, { bg: red, fg: '#fff' }); B(1.54, 0.46, 0.03, pole, 1.1, 2.12, 0.04, g); S(0.2, red, 1.1, 2.85, 0, g, { s: [1, 1, 0.3] });
      if (dir < 0) { B(2.6, 0.08, 1.3, pole, -0.6, 2.45, -0.35, g); B(2.6, 2.0, 0.05, GLASS(), -0.6, 0.45, -0.95, g); B(0.05, 2.45, 0.05, pole, -1.85, 0, -0.95, g); B(0.05, 2.45, 0.05, pole, 0.65, 0, -0.95, g); B(1.8, 0.08, 0.4, k.M('#8b5b3d', { pat: 'wood' }), -0.6, 0.45, -0.7, g); B(0.9, 1.2, 0.04, k.M('#f4ead8', { pat: 'paper' }), -0.6, 0.8, -0.9, g); boxCol(cols, x - 2, z + 0.75, x + 0.8, z + 1.05); }
      uses.push({ icon: '🚌', label: 'Bus stop: ' + name, verb: 'Catch the bus at ' + name, stand: new T.Vector3(x + 1.1, 0, dir > 0 ? 4.1 : 12.1), top: new T.Vector3(x + 1.1, 3.4, z), use: () => o.onBus && o.onBus(id, dir) });
    }));
    // the bus itself
    const bus = grp(-60, 0, BUS_LANE[1], scene, 0); const paint = k.M(REG.bus || '#e3b23c', { pat: 'none', rough: 0.3, metal: 0.3 }), trim = k.M('#2f5d62', { pat: 'none', rough: 0.4 });
    { const bg = k.G('busBody', () => { const sh = new T.Shape(), w = 4.4, y0 = 0.5, y1 = 2.65, r = 0.4; sh.moveTo(-w + r, y0); sh.lineTo(w - 0.15, y0); sh.quadraticCurveTo(w, y0, w, y0 + 0.2); sh.lineTo(w, y1 - r); sh.quadraticCurveTo(w, y1, w - r, y1); sh.lineTo(-w + r, y1); sh.quadraticCurveTo(-w, y1, -w, y1 - r); sh.lineTo(-w, y0 + 0.2); sh.quadraticCurveTo(-w, y0, -w + r, y0); const ge = new T.ExtrudeGeometry(sh, { depth: 2.06, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.12, bevelSegments: 3, curveSegments: 8 }); ge.translate(0, 0, -1.03); ge.computeVertexNormals(); return ge; }); const bm = new T.Mesh(bg, paint); bm.castShadow = bm.receiveShadow = true; bus.add(bm); } B(8.4, 0.85, 2.36, GLASS(), -0.25, 1.6, 0, bus); B(0.08, 1.3, 2.0, GLASS(), 4.5, 1.2, 0, bus); B(9.04, 0.14, 2.34, trim, 0, 1.05, 0, bus); B(9.04, 0.12, 2.34, k.M('#f2efe6', { pat: 'none' }), 0, 2.75, 0, bus);
    for (let xx = -3.9; xx < 3.6; xx += 1.3) [-1, 1].forEach(sd => B(0.12, 0.85, 0.05, paint, xx, 1.6, sd * 1.17, bus)); B(8.7, 0.16, 2.1, k.M('#d7dadc', { pat: 'none', rough: 0.5 }), -0.1, 2.85, 0, bus); B(0.06, 0.5, 1.6, k.M('#20313a', { pat: 'none' }), 4.53, 0.55, 0, bus); const door = B(1.0, 1.95, 0.06, trim, 2.9, 0.5, -1.17, bus); B(1.0, 1.3, 0.07, GLASS(), 2.9, 1.0, -1.18, bus);
    sign('Wonderfield Loop', 2.0, 0.34, 4.55, 2.35, 0, bus, { ry: Math.PI / 2, bg: '#20313a', fg: '#f2c94c' }); sign('Wonderfield Loop', 2.0, 0.34, -4.55, 2.35, 0, bus, { ry: -Math.PI / 2, bg: '#20313a', fg: '#f2c94c' });
    const tyre = k.M('#1d1d1d', { pat: 'none', rough: 0.8 }), hub = k.M('#c9cfd4', { pat: 'none', metal: 0.8, rough: 0.3 });
    [-3, 2.9].forEach(xx => [-1, 1].forEach(sd => { C(0.48, 0.48, 0.3, tyre, xx, 0.48, sd * 1.05, bus, { rx: Math.PI / 2, seg: 16 }).position.y = 0.48; C(0.26, 0.26, 0.32, hub, xx, 0.48, sd * 1.06, bus, { rx: Math.PI / 2, seg: 10 }).position.y = 0.48; }));
    [-0.8, 0.8].forEach(zz => B(0.06, 0.2, 0.36, k.M('#fff8dc', { pat: 'none', emissive: '#fff3c0', emissiveIntensity: 0.4 }), 4.52, 0.75, zz, bus));
    const bl = X.blob(1, 0.32); bl.scale.set(10, 2.9, 1); bus.add(bl);
    const st = { g: bus, cg: bus, dir: 1, sp: 0, wait: 0, last: null, ride: null }; cars.push(st);
    const setDir = d => { st.dir = d; bus.position.z = BUS_LANE[d]; bus.rotation.y = d > 0 ? 0 : Math.PI; };
    const tip = m => scene.userData.tip && scene.userData.tip(m), fx = n => window.WF_SOUND && WF_SOUND.fx(n);
    const stopName = id => (BUS_STOPS.find(s => s[0] === id) || [])[1];
    const nextAhead = () => { let best = null, bd = 1e9; BUS_STOPS.forEach(s => { const d = (s[2] - 1.1 - st.g.position.x) * st.dir; if (d > -0.05 && d < bd && s[0] !== st.last) { bd = d; best = s; } }); return best ? [best, bd] : [null, 1e9]; };
    always.push((dt, t) => {
      const x = bus.position.x, sig = scene.userData.signal, pl = scene.userData.player, R = st.ride;
      door.position.z = st.wait > 0 ? -1.3 : -1.17; door.position.x = st.wait > 0 ? 2.0 : 2.9;
      if (st.wait > 0) { st.wait -= dt; st.sp = 0; if (st.wait <= 0 && st.onDone) { const f = st.onDone; st.onDone = null; f(); } return; }
      let block = false;
      let hardB = false; if (!scene.userData.riding) [pl, scene.userData.companion].forEach(q => { if (!q || !q.visible) return; const ahead = (q.position.x - x) * st.dir; if (Math.abs(q.position.z - bus.position.z) < 2.3 && ahead > -5.5 && ahead < 11) { block = true; if (ahead < 6.5) hardB = true; } });
      if (sig && !sig.carGo) { const toLine = (sig.stopX[st.dir] - x) * st.dir - 4.6; if (toLine > -0.2 && toLine < (sig.amber ? 3.5 : 14)) block = block || toLine < 2.5 + st.sp * 0.6; }
      if (sig) { const pedOn = (scene.userData.crossers || []).some(c => c.onRoad); if (pedOn) { const toZone = ((st.dir > 0 ? sig.zone[0] : sig.zone[1]) - x) * st.dir - 4.6; if (toZone > -0.5 && toZone < 7) block = true; } }
      cars.forEach(c => { if (c === st || c.dir !== st.dir) return; const gap = (c.cg.position.x - x) * st.dir; if (gap > 0 && gap < 7.2) block = true; });
      const [s, d] = nextAhead(); const want = block ? 0 : Math.min(7, 0.7 + d * 0.9);
      st.sp += (want - st.sp) * Math.min(1, dt * (block ? 4 : 1.6)); if (hardB) st.sp = 0; bus.position.x += st.dir * st.sp * dt;
      if (s && d < 0.25) { st.last = s[0]; const stopHere = !R || R.phase !== 'coming' || s[0] === R.from;
        if (!R) { st.wait = 2.2; }
        else if (R.phase === 'coming' && s[0] === R.from) { st.wait = 1.6; st.onDone = () => { R.phase = 'riding'; scene.userData.riding = { pos: () => bus.position }; pl.visible = false; fx('pop'); const ns = nextAhead()[0]; tip(`All aboard! Ticket checked. Next stop: ${ns ? ns[1] : stopName(R.to)}.`); }; }
        else if (R.phase === 'riding' && s[0] === R.to) { st.wait = 2; scene.userData.riding = null; pl.visible = true; const sx = s[2] - 1.1 + 2.9 * st.dir; scene.userData.teleport && scene.userData.teleport([sx, BUS_PAVE[st.dir], st.dir > 0 ? Math.PI : 0]); fx('portal'); tip(`This is ${s[1]}. You got off the bus. Stay on the pavement and use the crossing if you need to cross.`); st.ride = null; R.cb && R.cb(s[0]); }
        else if (R.phase === 'riding') { st.wait = 1.3; const ns = BUS_STOPS.filter(q => (q[2] - x) * st.dir > 2).sort((a, b) => (a[2] - b[2]) * st.dir)[0]; tip(`This is ${s[1]}. Next stop: ${ns ? ns[1] : stopName(R.to)}.`); }
        else if (!stopHere) { /* passing */ } }
      if (st.dir > 0 && bus.position.x > 112) { setDir(-1); st.last = null; } else if (st.dir < 0 && bus.position.x < -72) { setDir(1); st.last = null; }
      if (st.last && Math.abs(x - (BUS_STOPS.find(q => q[0] === st.last)[2] - 1.1)) > 3) st.last = st.last; // keep until another stop
    });
    scene.userData.bus = {
      stops: BUS_STOPS.map(([id, name, x]) => ({ id, name, x })),
      ride(from, to, cb) { const f = BUS_STOPS.find(s => s[0] === from), tt = BUS_STOPS.find(s => s[0] === to); if (!f || !tt || f === tt) return false; const dir = tt[2] > f[2] ? 1 : -1;
        setDir(dir); bus.position.x = f[2] - 1.1 - dir * 34; st.sp = 5; st.wait = 0; st.onDone = null; st.last = null; st.ride = { from, to, phase: 'coming', cb };
        scene.userData.teleport && scene.userData.teleport([f[2] + 1.6, BUS_PAVE[dir], dir > 0 ? Math.PI : 0]);
        tip(`Wait at ${f[1]} on the ${dir > 0 ? 'house' : 'park'} side of the road for buses going towards ${tt[1]}. Here it comes!`); return true; },
      get state() { return st.ride ? st.ride.phase : (st.wait > 0 ? 'stopped' : 'driving'); }, get x() { return bus.position.x; } };
    // bike rack by the house, and a signposted bike route along the path to the village
    const rack = grp(11.5, 0, 2.6, scene, 0); B(2.2, 0.06, 0.6, k.M('#b9b4aa', { pat: 'stone' }), 0, 0, 0, rack); [-0.7, 0, 0.7].forEach(xx => k.TOR(0.3, 0.025, pole, xx, 0.3, 0, rack, { ry: Math.PI / 2, arc: Math.PI })); scene.userData.rackBike = bikeMesh(rack, 0.35, '#4c8fb5'); scene.userData.rackBike.position.set(-0.35, 0, 0.05);
    sign('Bike route →', 1.5, 0.4, 0.6, 1.3, 0.3, rack, { bg: '#6aa36f', fg: '#fff' }); boxCol(cols, 10.4, 2.3, 12.6, 2.9);
    uses.push({ icon: '🚲', label: 'Bike', verb: 'Ride the bike', stand: new T.Vector3(11.5, 0, 3.7), top: new T.Vector3(11.5, 2.2, 2.6), use: () => scene.userData.setBike && scene.userData.setBike(true) });
    const FLAGS = [[-6, 3.9], [-26, 3.9], [-44, -1], [-44, -13], [-44, -25]];
    const flagMeshes = FLAGS.map(([x, z], i) => { const g = grp(x + (i < 2 ? 0 : 1.6), 0, z + (i < 2 ? -0.9 : 0), scene, 0); C(0.03, 0.03, 1.8, '#f2efe6', 0, 0, 0, g); const f = B(0.5, 0.32, 0.03, '#d9644a', 0.26, 1.45, 0, g); sign(String(i + 1), 0.3, 0.3, 0.26, 1.46, 0.03, g, { bg: '#d9644a', fg: '#fff' }); return f; });
    const route = scene.userData.bikeRoute = { next: 0, done: false };
    always.push(() => { const pl = scene.userData.player; if (!pl || !pl.userData.bike || route.done) return; const [fx0, fz] = FLAGS[route.next]; if (Math.hypot(pl.position.x - fx0, pl.position.z - fz) < 3.2) { flagMeshes[route.next].material = k.M('#6aa36f', { pat: 'none' }); route.next++; fx('pop');
      if (route.next >= FLAGS.length) { route.done = true; fx('finish'); tip('You rode the whole bike route! Helmet on, eyes ahead, and you stayed off the road. Brilliant.'); o.onJourney && o.onJourney('bike'); }
      else tip(`Flag ${route.next} of ${FLAGS.length}! Next flag: ${route.next < 2 ? 'along the pavement' : 'down the path to the village'}.`); } });
  }
  function bikeMesh(p, s = 0.35, col = '#d9644a') {
    const { C, B, grp } = k; const g = grp(0, 0, 0, p); const fr = k.M(col, { pat: 'none', metal: 0.4, rough: 0.35 }), tyre = k.M('#1d1d1d', { pat: 'none', rough: 0.8 });
    [-1, 1].forEach(sd => { const w = grp(0, s, sd * 0.42, g, Math.PI / 2); k.TOR(s, 0.04, tyre, 0, 0, 0, w); k.TOR(s * 0.15, 0.03, '#c9cfd4', 0, 0, 0, w); for (let i = 0; i < 3; i++) B(0.012, s * 2, 0.012, '#c9cfd4', 0, -s, 0, w, { rz: i / 3 * Math.PI }); g.userData[sd < 0 ? 'wb' : 'wf'] = w; });
    const tube = (a, b) => { const v = new T.Vector3(...b).sub(new T.Vector3(...a)); const m = C(0.025, 0.025, v.length(), fr, 0, 0, 0, g); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.clone().normalize()); m.position.copy(new T.Vector3(...a)).addScaledVector(v, 0.5); return m; };
    const bb = [0, s * 0.95, -0.02], seat = [0, s * 2.1, -0.18], head = [0, s * 2.15, 0.3];
    tube([0, s, -0.42], bb); tube(bb, seat); tube(seat, [0, s, -0.42]); tube(seat, head); tube(bb, head); tube(head, [0, s, 0.42]); tube(head, [0, s * 2.6, 0.26]);
    B(0.5, 0.04, 0.04, '#20313a', 0, s * 2.6, 0.26, g); B(0.16, 0.06, 0.28, '#20313a', 0, s * 2.12, -0.2, g);
    return g;
  }
  function fireEngine(g) {
    const { B, C, S } = k; const red = k.M('#c0392b', { pat: 'none', rough: 0.3, metal: 0.3 }), tyre = k.M('#1d1d1d', { pat: 'none', rough: 0.8 }), chrome = k.M('#c9cfd4', { pat: 'none', metal: 0.8, rough: 0.25 });
    B(2.3, 1.8, 5.6, red, 0, 0.45, 0, g); B(2.32, 0.8, 1.6, GLASS(), 0, 1.35, 2.05, g); B(2.34, 0.12, 5.62, k.M('#f2efe6', { pat: 'none' }), 0, 1.0, 0, g);
    for (let i = 0; i < 3; i++) B(2.34, 0.7, 0.05, chrome, 0, 0.6, -2.4 + i * 1.2, g);
    B(0.5, 0.08, 4.6, chrome, -0.5, 2.3, -0.4, g); B(0.5, 0.08, 4.6, chrome, 0.5, 2.3, -0.4, g); for (let i = 0; i < 9; i++) B(1.0, 0.05, 0.05, chrome, 0, 2.32, -2.5 + i * 0.5, g);
    [-0.6, 0.6].forEach(x => S(0.12, k.M('#3fa9f5', { pat: 'none', emissive: '#3fa9f5', emissiveIntensity: 0.8 }), x, 2.3, 2.6, g));
    [-1.9, 1.7].forEach(z => [-1, 1].forEach(sd => { C(0.48, 0.48, 0.3, tyre, sd * 1.05, 0.48, z, g, { rz: Math.PI / 2, seg: 16 }).position.y = 0.48; C(0.25, 0.25, 0.32, chrome, sd * 1.06, 0.48, z, g, { rz: Math.PI / 2, seg: 10 }).position.y = 0.48; }));
    [-0.7, 0.7].forEach(x => B(0.36, 0.2, 0.06, k.M('#fff8dc', { pat: 'none', emissive: '#fff3c0', emissiveIntensity: 0.4 }), x, 0.75, 2.81, g));
    const bl = X.blob(1, 0.32); bl.scale.set(2.8, 6.2, 1); g.add(bl); return g;
  }

  /* ---------- town events: one runs each season, with a stall to visit ---------- */
  const EVENTS = { winter: [['Winter lights festival', '💡', '#3f6f8a'], ['Warm soup day', '🍲', '#b5523b']], spring: [['Spring fair', '🌷', '#e0849a'], ['Bike to school week', '🚲', '#6aa36f']], summer: [['Summer fête', '🎪', '#e3b23c'], ['Outdoor cinema night', '🎬', '#5b3d6b']], autumn: [['Harvest market', '🎃', '#ef8a2c'], ['Lantern parade', '🏮', '#d9433b']] };
  function seasonNow(hemi) { const m = new Date().getMonth(); return ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'][hemi === 'S' ? (m + 6) % 12 : m]; }
  function eventNow(hemi) { const d = new Date(); return EVENTS[seasonNow(hemi)][Math.floor(d.getDate() / 16) % 2]; }
  function buildEvent(scene, o, cols) {
    const { B, C, grp, sign } = k; const [name, emo, col] = eventNow(o.hemisphere); const uses = scene.userData.uses;
    // banner across the road into town
    [3.3, 12.7].forEach(z => C(0.08, 0.08, 8.1, '#4a4a4a', 70.5, 0, z, scene)); const bn = sign(name.toUpperCase(), 8.6, 0.9, 70.5, 7.6, 8, scene, { bg: col, ry: Math.PI / 2 });
    // bunting along both pavements
    const flagCols = ['#d9433b', '#e3b23c', '#4c8fb5', '#6aa36f', '#e0849a'];
    [3.6, 12.4].forEach(z => { for (let x = 73; x < 112; x += 6) { C(0.04, 0.04, 3.4, '#6b4f36', x, 0, z, scene); for (let i = 0; i < 8; i++) { const fx = x + 0.4 + i * 0.7, sag = Math.sin((i + 0.5) / 8 * Math.PI) * 0.45; const f = k.K(0.16, 0.32, flagCols[i % 5], fx, 3.25 - sag - 0.32, z, scene, { rx: Math.PI, seg: 3 }); f.scale.z *= 0.2; } } });
    // the event stall
    const st = grp(100.5, 0, 1.6, scene, Math.PI); B(2.6, 0.9, 1.0, k.M('#f2efe6', { pat: 'wood' }), 0, 0, 0, st); for (let i = 0; i < 6; i++) B(0.45, 0.06, 1.4, i % 2 ? '#fbf8f2' : col, -1.12 + i * 0.45, 2.3, 0.1, st, { rx: -0.15 }); [-1.25, 1.25].forEach(x => C(0.04, 0.04, 2.3, '#6b4f36', x, 0, -0.4, st)); sign(emo + ' ' + name, 2.6, 0.5, 0, 2.7, 0.4, st, { bg: col });
    k.C(0.25, 0.22, 0.45, k.M('#cfe3f5', { pat: 'none', transparent: true, opacity: 0.6, rough: 0.05 }), -0.6, 0.9, 0, st, { seg: 16 }); boxCol(cols, 99.1, 1.0, 101.9, 2.2);
    uses.push({ icon: emo, label: name, verb: 'Join in at the ' + name, stand: new T.Vector3(100.5, 0, 3.0), top: new T.Vector3(100.5, 3.4, 1.6), use: () => o.onEvent && o.onEvent(name, emo) });
    scene.userData.event = { name, emo };
  }
  // rounded hatchback: a bevelled side profile, glass set into the sides, wheels, lights
  function car(scene, x, z, ry, col) {
    const { C, grp } = k; const g = grp(x, 0, z, scene, ry); const paint = k.M(col, { pat: 'none', rough: 0.22, metal: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.15 }), tyre = k.M('#1d1d1d', { pat: 'none', rough: 0.8 }), hub = k.M('#c9cfd4', { pat: 'none', rough: 0.3, metal: 0.8 }), glass = k.M('#2b3a48', { pat: 'none', rough: 0.08, metal: 0.3, side: T.DoubleSide });
    const body = k.G('carBody', () => { const sh = new T.Shape(); sh.moveTo(-1.85, 0.32); sh.lineTo(1.85, 0.32); sh.quadraticCurveTo(1.98, 0.34, 1.96, 0.62); sh.quadraticCurveTo(1.92, 0.86, 1.4, 0.94); sh.lineTo(0.62, 1.0); sh.quadraticCurveTo(0.42, 1.3, 0.2, 1.52); sh.quadraticCurveTo(0.1, 1.6, -0.2, 1.6); sh.lineTo(-1.05, 1.58); sh.quadraticCurveTo(-1.3, 1.55, -1.72, 1.1); sh.quadraticCurveTo(-1.95, 0.95, -1.95, 0.6); sh.quadraticCurveTo(-1.95, 0.34, -1.85, 0.32);
      const ge = new T.ExtrudeGeometry(sh, { depth: 1.46, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.12, bevelSegments: 3, curveSegments: 10 }); ge.translate(0, 0, -0.73); ge.computeVertexNormals(); return ge; });
    const m = new T.Mesh(body, paint); m.castShadow = m.receiveShadow = true; g.add(m);
    const winGeo = (key, pts) => k.G(key, () => new T.ShapeGeometry(new T.Shape(pts.map(([a, b]) => new T.Vector2(a, b)))));
    const fw = winGeo('carWinF', [[0.5, 1.1], [0.2, 1.48], [0.05, 1.53], [-0.32, 1.53], [-0.32, 1.1]]), rw = winGeo('carWinR', [[-0.44, 1.1], [-0.44, 1.53], [-1.02, 1.52], [-1.5, 1.12]]);
    [-1, 1].forEach(sd => [fw, rw].forEach(geo => { const w2 = new T.Mesh(geo, glass); w2.position.z = sd * 0.86; if (sd < 0) w2.rotation.y = Math.PI, w2.scale.x = -1; g.add(w2); }));
    const slope = (x0, y0, x1, y1, wd) => { const pl = new T.Mesh(k.G('carPl', () => new T.PlaneGeometry(1, 1)), glass); const L = Math.hypot(x1 - x0, y1 - y0); pl.scale.set(wd, L * 0.86, 1); pl.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0); pl.rotation.set(0, Math.PI / 2, 0, 'ZYX'); pl.rotation.z = Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2; pl.rotation.order = 'ZYX'; g.add(pl); };
    slope(0.75, 1.06, 0.31, 1.58, 1.36); slope(-1.13, 1.66, -1.8, 1.13, 1.3);
    [-1.2, 1.25].forEach(xx => [-0.8, 0.8].forEach(zz => { C(0.36, 0.36, 0.26, tyre, xx, 0.36, zz, g, { rx: Math.PI / 2, seg: 18 }).position.y = 0.36; C(0.2, 0.2, 0.28, hub, xx, 0.36, zz, g, { rx: Math.PI / 2, seg: 12 }).position.y = 0.36; }));
    [-0.55, 0.55].forEach(zz => { k.S(0.12, k.M('#fff8dc', { pat: 'none', emissive: '#fff3c0', emissiveIntensity: 0.5 }), 2.03, 0.7, zz, g, { s: [0.4, 0.8, 1.4], seg: 10 }); k.B(0.05, 0.14, 0.32, k.M('#c0392b', { pat: 'none', emissive: '#a01a10', emissiveIntensity: 0.35 }), -2.06, 0.74, zz, g); });
    k.B(0.08, 0.14, 1.5, '#2b2b2b', 2.06, 0.36, 0, g); k.B(0.08, 0.14, 1.5, '#2b2b2b', -2.07, 0.36, 0, g);
    [-1, 1].forEach(sd => k.B(0.12, 0.08, 0.14, paint, 0.42, 1.08, sd * 0.94, g));
    const bl = X.blob(1, 0.32); bl.scale.set(4.4, 2.4, 1); g.add(bl); return g;
  }

  /* ---------- destinations ---------- */
  const DEST_LAYOUT = {
    body: { skyO: { top: '#4a1422', horizon: '#c4646e', bottom: '#6a2430', sunDir: [0.3, 0.8, 0.4], sunCol: '#ffd6d6', sunLight: 0xffe0e0 }, floorPat: 'noise', bg: '#3a1e26', floor: '#c96a6a', hemi: 1.6, sky: 0xffd0d0, ground: 0x8a3a3a, spots: { heart: [0, -7, 0], lungs: [-7, -3, Math.PI / 4], brain: [7, -3, -Math.PI / 4], stomach: [-6, 5, Math.PI * 0.7], bones: [6, 5, -Math.PI * 0.7] } },
    ocean: { skyO: { top: '#0a3557', horizon: '#2a7aa6', bottom: '#1b5a7c', sunDir: [0.2, 0.9, 0.3], sunCol: '#bfefff', sunLight: 0xcdeeff }, floorPat: 'sand', bg: '#1f5f86', floor: '#d9c79a', hemi: 1.4, sky: 0x9fd1e8, ground: 0x3a6a7a, fogNear: 8, fogFar: 45, spots: { coral: [-6, -5, Math.PI / 4], whale: [4, -9, 0], kelp: [8, 2, -Math.PI / 2], bag: [-3, 5, Math.PI], vent: [-9, 4, Math.PI / 2], anemone: [-1, -2, 0], zones: [3, 8, Math.PI], angler: [-12, 8, Math.PI / 2] } },
    egypt: { skyO: { top: '#3d8ed6', horizon: '#f6e2b6', bottom: '#e0c08a', sunDir: [0.6, 0.55, 0.2], sunCol: '#fff1c8', sunLight: 0xfff0d0 }, floorPat: 'sand', bg: '#f2d9a6', floor: '#e3c27a', hemi: 1.6, sky: 0xfff2d0, ground: 0xc9a46a, spots: { pyramid: [0, -12, 0], nile: [9, -2, -Math.PI / 2], scribe: [-6, -3, Math.PI / 3], boat: [11, 6, -Math.PI / 2], artefact: [-5, 6, Math.PI * 0.8] } },
    space: { skyO: { top: '#02040d', horizon: '#141c3c', bottom: '#080b18', sunDir: [0.7, 0.4, 0.2], sunCol: '#ffffff', stars: true, sunLight: 0xffffff }, floorPat: 'sand', bg: '#060b1e', floor: '#a4a7ab', hemi: 1.1, sky: 0xc9d6ff, ground: 0x404a5a, fogNear: 60, fogFar: 200, spots: { rocket: [-6, -6, Math.PI / 4], planets: [5, -10, 0], astronaut: [7, 0, -Math.PI / 2], moon: [-6, 5, Math.PI * 0.8], stars: [2, 7, Math.PI] } }
  };
  function buildDest(scene, o, cols, spots, animated) {
    const WD = window.WF_WORLD; const isCity = !!(window.TRAVEL && TRAVEL.isCity(o.dest)); const L = DEST_LAYOUT[o.dest] || (window.TRAVEL && TRAVEL.layout(o.dest)); const d = WD.DESTS.find(x => x.id === o.dest) || o.destDef; const { B, C, S, K, grp, sign } = k;
    const floor = new T.Mesh(new T.CircleGeometry(24, 64), k.M(L.floor, { pat: L.floorPat || 'noise', rough: 0.95 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    const rand = rnd(o.dest.length * 31);
    if (o.dest === 'body') { for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; S(2 + rand() * 2, i % 2 ? '#b85a5a' : '#d47a7a', Math.cos(a) * 24, 1 + rand() * 4, Math.sin(a) * 24, scene, { seg: 10 }); } const cells = []; for (let i = 0; i < 18; i++) { const c = S(0.35, '#e04848', -15 + rand() * 30, 3 + rand() * 4, -15 + rand() * 30, scene, { s: [1, 0.45, 1], seg: 12 }); cells.push(c); } animated.push((dt, t) => cells.forEach((c, i) => { c.position.x += dt * (1 + i % 3); if (c.position.x > 18) c.position.x = -18; c.rotation.z += dt; })); }
    if (o.dest === 'ocean') { for (let i = 0; i < 30; i++) S(0.8 + rand() * 1.4, k.M('#b9ab88', { pat: 'noise', rough: 1 }), -22 + rand() * 44, 0, -22 + rand() * 44, scene, { seg: 14, s: [1, 0.45, 0.85] }); const fish = []; const KINDS = ['clown', 'bluetang', 'yellowtang', 'angel']; for (let i = 0; i < 26; i++) { const school = i < 10, f = fishMesh(school ? 'yellowtang' : KINDS[i % 4], school ? 0.8 : 1 + rand() * 0.4); f.position.y = school ? 3.2 + (i % 3) * 0.35 : 1.5 + rand() * 5; scene.add(f); f.userData.r = school ? 9 + (i % 4) * 0.5 : 4 + rand() * 12; f.userData.s = school ? 0.25 : 0.15 + rand() * 0.35; f.userData.o = school ? i * 0.12 : rand() * 6; fish.push(f); }
      const tu = turtleMesh(); tu.position.y = 4.5; scene.add(tu); const jel = [0, 1, 2, 3].map(i => { const j = jellyMesh(['#f0a8d8', '#a8d8f0', '#d8c0f8', '#f8d0a8'][i]); j.position.set(-12 + i * 3, 4 + i, 10 - i * 2); scene.add(j); return j; }); const ray = rayMesh(); ray.position.y = 1.2; scene.add(ray);
      animated.push((dt, t) => { fish.forEach(f => { const a = t * f.userData.s + f.userData.o; f.position.x = Math.cos(a) * f.userData.r; f.position.z = Math.sin(a) * f.userData.r; f.rotation.y = -a - Math.PI / 2; f.userData.tail.rotation.y = Math.sin(t * 10 + f.userData.o) * 0.5; });
        const ta = t * 0.08; tu.position.set(Math.cos(ta) * 15, 4.5 + Math.sin(t * 0.5) * 0.5, Math.sin(ta) * 15); tu.rotation.y = -ta - Math.PI / 2; tu.userData.flip.forEach((f, i) => f.rotation.x = Math.sin(t * 2 + i) * 0.5);
        jel.forEach((j, i) => { j.position.y = 4 + i + Math.sin(t * 0.7 + i) * 0.8; const sq = 1 + Math.sin(t * 2 + i) * 0.12; j.userData.bell.scale.set(sq, 2 - sq, sq); j.userData.tent.forEach((tt, q) => tt.rotation.z = Math.sin(t * 1.5 + q) * 0.2); });
        const ra = t * 0.12 + 2; ray.position.x = Math.cos(ra) * 18; ray.position.z = Math.sin(ra) * 12; ray.rotation.y = -ra - Math.PI / 2; ray.userData.body.rotation.y = Math.sin(t * 1.6) * 0.15; }); }
    if (o.dest === 'egypt') { B(6, 0.05, 48, '#4f9ac0', 13, 0.01, 0, scene, { cast: false }); boxCol(cols, 10, -24, 16, 24); for (let i = 0; i < 8; i++) { S(3 + rand() * 3, '#e8c98a', -20 + rand() * 20, -1, -22 + rand() * 44, scene, { seg: 10, s: [1.5, 0.4, 1] }); } }
    if (o.dest === 'space') { const g = new T.BufferGeometry(); const pts = []; for (let i = 0; i < 900; i++) { const a = rand() * Math.PI * 2, b = rand() * Math.PI * 0.5, rr = 120; pts.push(Math.cos(a) * Math.cos(b) * rr, Math.sin(b) * rr + 5, Math.sin(a) * Math.cos(b) * rr); } g.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); scene.add(new T.Points(g, new T.PointsMaterial({ color: 0xffffff, size: 0.6 }))); S(14, '#5b9bd5', -40, 30, -90, scene, { seg: 32, cast: false }); }
    try { destDress(scene, o, cols, animated, rand); } catch (e) { console.warn('destDress', e); }
    if (isCity) try { TRAVEL.dress3d(scene, o, cols, animated, k, T, rand); } catch (e) { console.warn('city', e); }
    for (const [key, [x, z, ry]] of Object.entries(L.spots)) { const label = d && d.spots && d.spots[key] ? d.spots[key][0] : key; const g = addSpot(scene, spots, o.dest, key, x, z, ry, label); if (g.userData.anim) animated.push(g.userData.anim); if (key === 'pyramid') { boxCol(cols, -4.5, -10.5, 4.5, -1.5); boxCol(cols, 4.5, -12, 9.5, -6); const it = spots[spots.length - 1]; it.stand = new T.Vector3(0, 0, 0.5); it.top.set(0, 8, -6); } else { const bb = new T.Box3().setFromObject(g); if (key !== 'whale' && key !== 'planets') boxCol(cols, bb.min.x + 0.1, bb.min.z + 0.1, bb.max.x - 0.1, bb.max.z - 0.1); }
      if (key === 'heart') animated.push((dt, t) => { const s = 1 + Math.max(0, Math.sin(t * 6)) * 0.08; g.userData.beat.scale.setScalar(s); });
      if (key === 'whale') animated.push((dt, t) => { g.userData.swim.position.y = 3 + Math.sin(t * 0.6) * 0.5; g.userData.swim.rotation.z = Math.sin(t * 0.6) * 0.06; });
      if (key === 'kelp') animated.push((dt, t) => g.userData.sway.forEach((s, i) => s.rotation.z = Math.sin(t + i) * 0.12));
      if (key === 'vent') animated.push((dt, t) => g.userData.puffs.forEach((p, i) => { p.position.y = 1.8 + ((t * 0.6 + i * 0.6) % 1.8); p.material.opacity = 0.5 - ((t * 0.6 + i * 0.6) % 1.8) / 4; }));
      if (key === 'planets') animated.push(dt => { g.userData.spin.rotation.y += dt * 0.3; });
    }
    // way home
    const px = 11, pz = 11, pry = Math.atan2(-px, -pz); const portal = grp(px, 0, pz, scene, pry); B(0.4, 3.2, 0.4, '#e3b23c', -1.2, 0, 0, portal); B(0.4, 3.2, 0.4, '#e3b23c', 1.2, 0, 0, portal); B(2.8, 0.4, 0.4, '#e3b23c', 0, 3.2, 0, portal); B(2.0, 3.0, 0.08, '#fff4c2', 0, 0.1, 0, portal, { mat: { transparent: true, opacity: 0.4 } }); sign(isCity ? '🏠 Travel home' : 'Back to the World Gate', 2.6, 0.45, 0, 3.9, 0.22, portal, { bg: '#2f6f9f' });
    const it = { portal: 'world', label: isCity ? 'Travel home' : 'the World Gate', key: 'portal:home', obj: portal, ...(isCity ? { use: () => TRAVEL.goHome(o.dest), icon: '🏠', verb: 'Travel home' } : {}), top: new T.Vector3(px, 4.8, pz), stand: new T.Vector3(px + Math.sin(pry) * 1.8, 0, pz + Math.cos(pry) * 1.8), env: 'portal', spot: 'home', isPortal: true }; portal.userData.pick = it; spots.push(it); cols.push({ x: px, z: pz, r: 1.3 });
    if (o.charKey) { const m = X.charMesh(o.charKey); m.position.set(-3, 0, 7); m.rotation.y = Math.PI * 0.8; cols.push({ x: -3, z: 7, r: 0.5 }); scene.add(m); }
    return { roads: [], spawn: [0, 10, Math.PI], bounds: [-21, -21, 21, 21], areas: {}, areaName: () => d ? d.name : 'Destination', bg: L.bg, skyO: L.skyO, envI: 0.6, hemi: L.hemi, sky: L.sky, groundTint: L.ground, fogNear: L.fogNear || 50, fogFar: L.fogFar || 140, sun: o.dest === 'space' ? 1.6 : 2.0 };
  }

  /* ---------- destinations: the scenery that makes each trip feel like a real place ---------- */
  function destDress(scene, o, cols, animated, rand) {
    const { B, C, S, K, grp, sign, TOR } = k; const ring = (x, z, r) => cols.push({ x, z, r });
    const person = (look, adult, x, z, ry, anim) => { const m = X.avatarMesh(Object.assign({ eyes: 0, acc: 'none', bottomStyle: 'trousers', shoeStyle: 'sandals' }, look), { adult }); m.position.set(x, 0, z); m.rotation.y = ry; scene.add(m); if (anim) animated.push((dt, t) => anim(m, dt, t)); else animated.push((dt, t) => { try { animateWalk(m, 0, t, dt, 'idle'); } catch (e) {} }); return m; };
    if (o.dest === 'egypt') {
      const lime = k.M('#e9d3a0', { pat: 'sand', rough: 0.95 }), stone = k.M('#d8b97c', { pat: 'brick', rough: 0.9 }), mud = k.M('#b98a5a', { pat: 'plaster', rough: 0.95 });
      // far pyramids and dunes on the horizon
      [[-34, -46, 16], [-8, -56, 22], [22, -50, 13], [44, -30, 9]].forEach(([x, z, r]) => K(r, r * 1.25, lime, x, 0, z, scene, { seg: 4, ry: Math.PI / 4, cast: false }));
      for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; S(6 + rand() * 5, '#e3c27a', Math.cos(a) * 38, -2.5, Math.sin(a) * 38, scene, { seg: 12, s: [1.8, 0.5, 1], cast: false }); }
      // the Nile: reeds, palms, a sailing felucca, a farmer
      for (let z = -20; z <= 20; z += 1.3) { if (Math.abs(z + 2) < 1.6 || Math.abs(z - 6) < 1.6) continue; for (let j = 0; j < 4; j++) C(0.015, 0.02, 0.9 + rand() * 0.7, '#6f8f3a', 9.75 + rand() * 0.4, 0, z + rand() * 0.9, scene, { seg: 4, rz: (rand() - 0.5) * 0.3, cast: false }); S(0.09, '#8a6a32', 9.9, 1.5, z + 0.4, scene, { s: [0.7, 1.6, 0.7], seg: 6 }); }
      palmTrees(scene, [[8.2, -17, 1.1], [7.6, -9, 0.95], [8.4, 2.5, 1.05], [7.8, 15, 1.0], [-18, -12, 0.9], [-19, 6, 1.1], [-8, 16, 0.85]], cols);
      const fel = grp(14, 0, -10, scene); B(1.0, 0.45, 3.2, k.M('#8a5a32', { pat: 'planks' }), 0, 0.05, 0, fel); K(0.5, 0.8, k.M('#8a5a32', { pat: 'planks' }), 0, 0.3, 1.9, fel, { rx: Math.PI / 2, seg: 4 }); C(0.05, 0.05, 4.2, '#6b4a2a', 0, 0.4, 0.2, fel, { seg: 6 });
      { const sail = new T.Mesh(new T.BufferGeometry().setFromPoints([new T.Vector3(0, 0.7, -1.4), new T.Vector3(0, 4.6, 0.3), new T.Vector3(0, 0.9, 1.4)]), k.M('#f6f0e0', { pat: 'fabric', side: T.DoubleSide })); sail.geometry.computeVertexNormals(); sail.castShadow = true; fel.add(sail); }
      const sailor = person({ skin: 5, hair: 'short', hairColour: 0, top: 7, topStyle: 'kurta' }, true, 0, -1.0, 0, null); scene.remove(sailor); fel.add(sailor); sailor.position.set(0, 0.45, -1.0);
      animated.push((dt, t) => { const z = ((t * 0.9) % 44) - 22; fel.position.set(13.6, 0.02 + Math.sin(t * 1.4) * 0.04, z); fel.rotation.z = Math.sin(t * 1.1) * 0.03; });
      person({ skin: 6, hair: 'short', hairColour: 0, top: 7, topStyle: 'kurta', headwear: 'sunhat' }, true, 7.2, -13, -Math.PI / 2, (m, dt, t) => { animateWalk(m, 0, t, dt, 'idle'); if (m.userData.parts.armR) m.userData.parts.armR.rotation.x = -0.6 + Math.sin(t * 2.2) * 0.5; });
      ring(7.2, -13, 0.5); const hoe = C(0.03, 0.03, 1.3, '#7a5a3c', 7.0, 0.2, -12.6, scene, { seg: 5, rx: 0.6 });
      // field of wheat by the river
      for (let i = 0; i < 70; i++) C(0.02, 0.02, 0.7, '#d9b44a', 4 + (i % 10) * 0.32, 0, -19 + Math.floor(i / 10) * 0.5, scene, { seg: 4, cast: false });
      // temple: an avenue of columns and two obelisks in front of the pyramid
      [-1, 1].forEach(sd => { for (let i = 0; i < 4; i++) { const z = -18.5 + i * 2.2; C(0.42, 0.48, 4.2, stone, sd * 6.8, 0, z, scene, { seg: 14 }); B(1.1, 0.3, 1.1, stone, sd * 6.8, 4.2, z, scene); ring(sd * 6.8, z, 0.6); }
        const ob = grp(sd * 4.6, 0, -1.2, scene); B(0.9, 0.4, 0.9, stone, 0, 0, 0, ob); C(0.24, 0.36, 4.6, k.M('#c9a56a', { pat: 'noise' }), 0, 0.4, 0, ob, { seg: 4, ry: Math.PI / 4 }); K(0.24, 0.5, '#e3b23c', 0, 5.0, 0, ob, { seg: 4, ry: Math.PI / 4 }); ring(sd * 4.6, -1.2, 0.6); });
      B(14.6, 0.5, 0.5, stone, 0, 4.4, -18.5, scene); sign('TEMPLE OF THE SUN', 3.4, 0.5, 0, 5.2, -18.2, scene, { bg: '#b5523b' });
      // sphinx
      const sx = grp(-13, 0, -15, scene, Math.PI * 0.15); B(2.0, 1.2, 4.6, lime, 0, 0, -0.4, sx); B(1.9, 0.5, 1.6, lime, 0, 0, 2.2, sx); [-0.55, 0.55].forEach(x => B(0.5, 0.35, 1.8, lime, x, 0, 2.5, sx)); const hd = grp(0, 1.2, 1.4, sx); B(1.1, 1.3, 1.0, lime, 0, 0, 0, hd); B(1.6, 1.0, 0.25, k.M('#4f7fb0', { pat: 'fabric' }), 0, 0.2, -0.25, hd); B(0.8, 0.12, 0.2, '#3a2a20', 0, 0.75, 0.52, hd); [-0.22, 0.22].forEach(x => S(0.07, '#2a1d18', x, 0.85, 0.52, hd)); B(0.16, 0.35, 0.1, '#c99a5a', 0, 0.45, 0.55, hd); boxCol(cols, -14.6, -18, -11.4, -12);
      // a village of mud-brick houses and a market
      [[-16, -6, 0.3], [-17.5, 0, 0.1], [-16.5, 9, -0.2], [-12, 15.5, Math.PI * 0.8]].forEach(([x, z, ry]) => { const h = grp(x, 0, z, scene, ry); B(3.2, 2.4, 3.0, mud, 0, 0, 0, h); B(3.4, 0.18, 3.2, k.M('#9a7048', { pat: 'wood' }), 0, 2.4, 0, h); B(0.8, 1.5, 0.05, '#3a2a20', 0.6, 0, 1.52, h); B(0.45, 0.45, 0.05, '#3a2a20', -0.8, 1.4, 1.52, h); B(1.2, 0.5, 0.9, k.M('#c9b58a', { pat: 'fabric' }), -0.6, 2.58, -0.4, h); boxCol(cols, x - 1.9, z - 1.9, x + 1.9, z + 1.9); });
      const st = grp(-11, 0, 2, scene, Math.PI / 2); B(2.4, 0.9, 1.0, k.M('#8a5a32', { pat: 'wood' }), 0, 0, 0, st); [-1.1, 1.1].forEach(x => C(0.05, 0.05, 2.3, '#6b4a2a', x, 0, 0.4, st, { seg: 5 })); B(2.6, 0.06, 1.4, k.M('#d9644a', { pat: 'fabric' }), 0, 2.3, 0.2, st, { rx: -0.15 });
      ['#e3b23c', '#6aa36f', '#d9644a', '#b98a5a', '#f2efe6'].forEach((c2, i) => S(0.16, c2, -0.9 + i * 0.45, 1.0, 0, st, { s: [1, 0.7, 1], seg: 8 })); [0, 1].forEach(i => C(0.2, 0.28, 0.6, k.M('#b5684e', { pat: 'noise' }), -0.6 + i * 1.2, 0, 0.9, st, { seg: 10 })); boxCol(cols, -11.7, 0.6, -10.3, 3.4);
      person({ skin: 4, hair: 'headscarf', hairColour: 1, top: 2, topStyle: 'kurta', bottomStyle: 'skirt' }, true, -12.4, 2, Math.PI / 2); ring(-12.4, 2, 0.45);
      // camels on a slow walk
      const camel = () => { const g = grp(0, 0, 0, scene); const fur = k.M('#c99a5a', { pat: 'noise', rough: 0.95 }); S(0.55, fur, 0, 1.55, 0, g, { s: [0.9, 0.75, 1.5] }); S(0.35, fur, 0, 2.05, -0.1, g, { s: [1, 0.9, 1.1] }); C(0.12, 0.16, 0.9, fur, 0, 1.6, 0.75, g, { rx: 0.7, seg: 8 }); S(0.17, fur, 0, 2.25, 1.15, g, { s: [0.8, 0.8, 1.5] }); const legs = [[-0.25, 0.55], [0.25, 0.55], [-0.25, -0.55], [0.25, -0.55]].map(([x, z]) => { const l = grp(x, 1.3, z, g); C(0.07, 0.08, 1.3, fur, 0, -1.3, 0, l, { seg: 6 }); return l; }); B(0.9, 0.08, 0.8, k.M('#d9644a', { pat: 'fabric' }), 0, 2.15, -0.1, g); g.userData.legs = legs; return g; };
      const cams = [camel(), camel()]; animated.push((dt, t) => cams.forEach((c, i) => { const a = t * 0.06 + i * 0.5; c.position.set(-2 + Math.cos(a) * 17, 0, 19.5 + Math.sin(a) * 2.5); c.rotation.y = Math.atan2(-Math.sin(a) * 17, Math.cos(a) * 2.5); c.userData.legs.forEach((l, j) => l.rotation.x = Math.sin(t * 3 + j * Math.PI / 2 + i) * 0.35); }));
    }
    if (o.dest === 'space') {
      const rock = k.M('#8d9096', { pat: 'noise', rough: 1 });
      // craters with rims instead of flat discs
      [[-14, -12, 2.6], [12, 12, 2.2], [-15, 13, 1.6], [14, -4, 1.8], [0, 16, 1.3], [-3, -16, 2.0]].forEach(([x, z, r]) => { TOR(r, r * 0.22, rock, x, 0.02, z, scene, { rx: Math.PI / 2, s: [1, 1, 0.6] }); C(r * 0.95, r * 0.95, 0.03, '#6f737a', x, 0.0, z, scene, { seg: 24, cast: false }); });
      for (let i = 0; i < 40; i++) { const a = rand() * Math.PI * 2, r = 9 + rand() * 13; S(0.15 + rand() * 0.45, rock, Math.cos(a) * r, 0.05, Math.sin(a) * r, scene, { seg: 6, s: [1, 0.6, 1] }); }
      // lunar lander with gold foil, flag, footprints
      const ld = grp(-14, 0, -2, scene, 0.4); B(2.0, 1.2, 2.0, k.M('#d8b04a', { pat: 'metal', metal: 0.8, rough: 0.35 }), 0, 1.0, 0, ld); C(1.0, 1.2, 1.1, k.M('#cfd3d8', { pat: 'metal', metal: 0.6 }), 0, 2.2, 0, ld, { seg: 8 }); [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([x, z]) => { C(0.05, 0.05, 1.6, '#cfd3d8', x * 1.1, 0.1, z * 1.1, ld, { rz: -x * 0.4, rx: z * 0.4, seg: 5 }); C(0.25, 0.25, 0.06, '#cfd3d8', x * 1.4, 0, z * 1.4, ld, { seg: 10 }); }); B(0.6, 0.6, 0.05, '#20313a', 0, 2.5, 0.85, ld); boxCol(cols, -15.6, -3.6, -12.4, -0.4);
      const fl = grp(-11.4, 0, 0.6, scene); C(0.03, 0.03, 2.2, '#dfe3e8', 0, 0, 0, fl, { seg: 6 }); B(0.9, 0.55, 0.02, k.M('#4c8fb5', { pat: 'fabric' }), 0.46, 1.6, 0, fl); sign('WONDER 1', 0.8, 0.2, 0.46, 1.6, 0.015, fl, { bg: '#4c8fb5' }); ring(-11.4, 0.6, 0.2);
      for (let i = 0; i < 14; i++) B(0.12, 0.01, 0.24, '#7f838a', -10 + i * 0.6, 0.02, 2 + Math.sin(i) * 0.5 + (i % 2) * 0.25, scene, { cast: false });
      // a moon buggy driving round
      const bug = grp(0, 0, 0, scene); B(1.6, 0.25, 2.2, k.M('#cfd3d8', { pat: 'metal', metal: 0.6 }), 0, 0.45, 0, bug); B(1.4, 0.06, 1.0, '#20313a', 0, 0.75, 0.1, bug); C(0.03, 0.03, 0.9, '#dfe3e8', 0.5, 0.7, -0.8, bug, { seg: 5 }); S(0.35, k.M('#e8e8e8', { pat: 'none', metal: 0.6, rough: 0.2, side: T.DoubleSide }), 0.5, 1.7, -0.8, bug, { s: [1, 0.3, 1] });
      const wheels = [[-0.85, 0.8], [0.85, 0.8], [-0.85, -0.8], [0.85, -0.8]].map(([x, z]) => C(0.32, 0.32, 0.22, '#3a3f45', x, 0.32, z, bug, { rz: Math.PI / 2, seg: 14 }));
      const driver = X.avatarMesh({ skin: 2, hair: 'short', top: 7, topStyle: 'puffer', bottomStyle: 'trousers', bottom: 7, shoeStyle: 'boots', shoes: 7 }, { adult: true }); bug.add(driver); driver.position.set(-0.3, 0.2, 0.1); driver.scale.setScalar(0.85); try { driver.userData.parts.legL.rotation.x = driver.userData.parts.legR.rotation.x = -1.4; driver.userData.parts.kneeL.rotation.x = driver.userData.parts.kneeR.rotation.x = 1.4; } catch (e) {}
      S(0.27, k.M('#e8f4ff', { pat: 'none', transparent: true, opacity: 0.35, rough: 0.05 }), 0, 1.45 * 0.85, 0, driver.userData.parts.chest || driver, { seg: 18 });
      animated.push((dt, t) => { const a = t * 0.18; bug.position.set(Math.cos(a) * 17.5, Math.abs(Math.sin(t * 3)) * 0.04, Math.sin(a) * 17.5); bug.rotation.y = -a; wheels.forEach(w => w.rotation.x += dt * 3); });
      // ringed planet, satellites and a shooting star
      const sat = grp(80, 55, -150, scene); S(16, k.M('#e0c08a', { pat: 'noise' }), 0, 0, 0, sat, { seg: 32, cast: false }); TOR(26, 3.2, k.M('#c9b08a', { pat: 'none', transparent: true, opacity: 0.75 }), 0, 0, 0, sat, { rx: Math.PI / 2 - 0.35, s: [1, 1, 0.12] });
      const orbit = [0, 1].map(i => { const g = grp(0, 0, 0, scene); B(0.7, 0.7, 0.7, '#d8b04a', 0, 0, 0, g); [-1, 1].forEach(sd => B(1.6, 0.04, 0.6, k.M('#2f4f8a', { pat: 'tiles', metal: 0.4 }), sd * 1.2, 0.33, 0, g)); return g; });
      animated.push((dt, t) => orbit.forEach((g, i) => { const a = t * (0.05 + i * 0.03) + i * 2; g.position.set(Math.cos(a) * 40, 22 + i * 8, Math.sin(a) * 40 - 20); g.rotation.y = -a; }));
    }
    if (o.dest === 'ocean') {
      // coral reef, sea grass, shells, starfish, a sunken ship, bubbles and light from above
      const corals = ['#f08a5d', '#e0849a', '#f2c94c', '#9a6fb0', '#6fd3c8'];
      [[-14, -6], [-16, 0], [12, 10], [15, 3], [-2, -15], [6, -15], [-10, 14], [2, 14]].forEach(([x, z], i) => { const c = corals[i % corals.length]; for (let j = 0; j < 5; j++) { const bx = x + (rand() - 0.5) * 2.4, bz = z + (rand() - 0.5) * 2.4; if (j % 2) S(0.4 + rand() * 0.4, k.M(c, { pat: 'noise', rough: 0.9 }), bx, 0.3, bz, scene, { seg: 10, s: [1, 0.8, 1] }); else for (let q = 0; q < 4; q++) C(0.05, 0.09, 0.6 + rand() * 0.8, c, bx + (q - 1.5) * 0.12, 0, bz, scene, { seg: 6, rz: (q - 1.5) * 0.35, rx: (rand() - 0.5) * 0.5 }); } ring(x, z, 1.2); });
      const grass = []; for (let i = 0; i < 60; i++) { const a = rand() * Math.PI * 2, r = 6 + rand() * 15; const g = C(0.03, 0.05, 0.8 + rand() * 0.9, '#4f8a43', Math.cos(a) * r, 0, Math.sin(a) * r, scene, { seg: 4, cast: false }); grass.push(g); } animated.push((dt, t) => grass.forEach((g, i) => g.rotation.z = Math.sin(t * 1.2 + i) * 0.15));
      for (let i = 0; i < 10; i++) { const a = rand() * Math.PI * 2, r = 4 + rand() * 14, sf = grp(Math.cos(a) * r, 0.04, Math.sin(a) * r, scene, rand() * 6); for (let j = 0; j < 5; j++) B(0.08, 0.04, 0.32, i % 2 ? '#f08a5d' : '#e0849a', Math.sin(j / 5 * Math.PI * 2) * 0.15, 0, Math.cos(j / 5 * Math.PI * 2) * 0.15, sf, { ry: j / 5 * Math.PI * 2 }); }
      const wr = grp(15, 0, -12, scene, 0.6); const plank = k.M('#5a4a3a', { pat: 'planks', rough: 0.95 }); B(3.2, 1.6, 8, plank, 0, 0, 0, wr, { rz: 0.25 }); B(3.0, 0.1, 7.6, k.M('#4a3a2a', { pat: 'planks' }), 0.3, 1.5, 0, wr, { rz: 0.25 }); C(0.15, 0.18, 5, '#4a3a2a', 0.8, 1.4, 1.5, wr, { rz: 0.55, seg: 8 }); B(1.6, 0.9, 0.1, k.M('#e9e2c4', { pat: 'fabric', transparent: true, opacity: 0.7 }), 1.9, 3.5, 1.5, wr, { rz: 0.55 }); C(0.4, 0.4, 0.6, '#c9a24a', -0.4, 0.2, -2.5, wr, { rz: Math.PI / 2, seg: 10 }); boxCol(cols, 12.5, -16, 17.5, -8);
      const bub = []; [[-9, 4], [15, -12], [-6, -5], [3, 8]].forEach(([x, z]) => { for (let i = 0; i < 8; i++) bub.push([S(0.06 + (i % 3) * 0.03, k.M('#e8f8ff', { pat: 'none', transparent: true, opacity: 0.55, rough: 0.05 }), x, 0, z, scene, { seg: 8 }), x, z, i]); });
      animated.push((dt, t) => bub.forEach(([m, x, z, i]) => { const y = ((t * 0.9 + i * 1.1) % 9); m.position.set(x + Math.sin(t * 2 + i) * 0.15, y, z); }));
      for (let i = 0; i < 5; i++) { const sh = new T.Mesh(new T.PlaneGeometry(2.4, 30), new T.MeshBasicMaterial({ color: 0xcff4ff, transparent: true, opacity: 0.06, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending })); sh.position.set(-12 + i * 6, 14, -8 + (i % 3) * 5); sh.rotation.set(0, i * 0.7, 0.18); scene.add(sh); }
    }
  }

  /* ---------- places you can walk into: corner shop and pizza parlour ---------- */
  function buildInside(scene, o, cols, spots, animated, hidden) {
    const { B, C, S, K, grp, sign } = k; const SIMD = window.SIM && SIM.INSIDES.find(x => x.id === o.inside) || { name: o.inside, spots: {} };
    const RST = window.RESTO && RESTO.is(o.inside) ? RESTO.THEME[o.inside] : null; const W = RST ? 9 : 8, D = RST ? 7 : 6, H = 3.2;
    const floorM = o.inside === 'fire' ? k.M('#b9b6ae', { pat: 'noise', rough: 0.8 }) : o.inside === 'library' ? k.M('#a8794f', { pat: 'planks', rough: 0.6 }) : RST ? k.M(RST.floor[0], { pat: RST.floor[1], rough: 0.6 }) : k.M('#e8e6e1', { pat: 'tiles', rough: 0.55 });
    const wallM = RST ? k.M(RST.wall[0], { pat: RST.wall[1] }) : o.inside === 'clinic' ? k.M('#e3eef0', { pat: 'plaster' }) : o.inside === 'fire' ? k.M('#a85a48', { pat: 'brick' }) : o.inside === 'library' ? k.M('#efe3cf', { pat: 'plaster' }) : o.inside === 'museum' ? k.M('#e8e2d4', { pat: 'stone' }) : o.inside === 'apparel' ? k.M('#f6eaee', { pat: 'plaster' }) : o.inside === 'salon' ? k.M('#ece6f4', { pat: 'plaster' }) : k.M('#f4efe6', { pat: 'plaster' }), lowM = k.M('#7a5a3c', { pat: 'wood' });
    B(W * 2 + 0.6, 0.1, D * 2 + 0.6, floorM, 0, 0, 0, scene, { cast: false });
    const out = new T.Mesh(new T.PlaneGeometry(200, 200), k.M('#9fbf86', { pat: 'grass' })); out.rotation.x = -Math.PI / 2; out.position.y = -0.02; scene.add(out);
    const wall = (x0, z0, x1, z1, h, m) => { B(Math.max(0.25, x1 - x0), h, Math.max(0.25, z1 - z0), m || wallM, (x0 + x1) / 2, 0, (z0 + z1) / 2, scene); boxCol(cols, x0, z0, x1, z1); };
    wall(-W - 0.2, -D - 0.2, W + 0.2, -D, o.inside === 'airport' ? 0.5 : H); if (o.inside === 'airport') { B(2 * W + 0.4, H - 0.5, 0.08, k.M('#bfe3f2', { pat: 'none', rough: 0.05, metal: 0.2, transparent: true, opacity: 0.25 }), 0, 0.5, -D - 0.1, scene, { cast: false }); for (let i = 0; i <= 8; i++) B(0.12, H - 0.5, 0.14, '#7a8a95', -W + i * 2, 0.5, -D - 0.1, scene); } wall(-W - 0.2, -D, -W, D, H); wall(W, -D, W + 0.2, D, H);
    wall(-W - 0.2, D, -1.4, D + 0.2, 0.9, lowM); wall(1.4, D, W + 0.2, D + 0.2, 0.9, lowM); // low front wall so the camera can see in
    B(2 * W + 0.4, 0.25, 0.3, k.M('#fbf8f2', { pat: 'noise' }), 0, H, -D - 0.1, scene);
    hidden.roof.push({ obj: grp(0, 0, 0, scene), x0: -W, x1: W, z0: -D, z1: D });
    const spot = (key, g, x, z, standX, standZ, topY) => { const sp = SIMD.spots[key]; const it = { key: o.inside + ':' + key, env: o.inside, spot: key, label: sp ? sp[0] : key, obj: g, top: new T.Vector3(x, topY || 3, z), stand: new T.Vector3(standX, 0, standZ) }; g.userData.pick = it; spots.push(it); return it; };
    const lamp = (x, z) => { const L = new T.PointLight(0xfff0d0, 2.2, 8, 1.8); L.position.set(x, H - 1.4, z); scene.add(L); };
    // door out
    const door = grp(0, 0, D + 0.1, scene); B(2.8, 0.1, 0.6, '#8a6a4a', 0, 0, 0, door); B(0.15, 2.4, 0.2, '#6b4f36', -1.35, 0, 0, door); B(0.15, 2.4, 0.2, '#6b4f36', 1.35, 0, 0, door); B(2.85, 0.2, 0.2, '#6b4f36', 0, 2.4, 0, door); sign('WAY OUT', 1.6, 0.35, 0, 2.15, -0.12, door, { bg: '#2f6f4f', ry: Math.PI });
    const ex = { portal: SIMD.parent || 'town', label: SIMD.parent === 'neighbourhood' ? 'Neighbourhood' : 'Town', key: o.inside + ':exit', env: 'portal', spot: 'exit', obj: door, top: new T.Vector3(0, 3.2, D), stand: new T.Vector3(0, 0, D - 0.7), isPortal: true }; door.userData.pick = ex; spots.push(ex);
    const shelfUnit = (x, z, ry, w, cols2, key, goods) => { const g = grp(x, 0, z, scene, ry); const wood = k.M('#b08a60', { pat: 'wood' });
      B(w, 2.0, 0.55, k.M('#e9e2d6', { pat: 'noise' }), 0, 0, -0.1, g); [0.25, 0.85, 1.45].forEach((y, r) => { B(w, 0.06, 0.6, wood, 0, y, 0.05, g); for (let i = 0; i < Math.floor(w / 0.42); i++) { const gd = goods[(i + r) % goods.length]; const gx = -w / 2 + 0.25 + i * 0.42; if (gd[0] === 'b') B(0.3, gd[2] || 0.4, 0.3, gd[1], gx, y + 0.06, 0.08, g); else if (gd[0] === 's') S(0.13, gd[1], gx, y + 0.2, 0.08, g, { seg: 10 }); else C(0.11, 0.11, gd[2] || 0.36, gd[1], gx, y + 0.06, 0.08, g, { seg: 10 }); } });
      boxCol(cols, ...(Math.abs(Math.sin(ry)) > 0.7 ? [x - 0.45, z - w / 2, x + 0.45, z + w / 2] : [x - w / 2, z - 0.45, x + w / 2, z + 0.45]));
      const sx = x + Math.sin(ry) * 1.3, sz = z + Math.cos(ry) * 1.3; spot(key, g, x, z, sx, sz, 2.7); return g; };
    if (o.inside === 'shop') {
      lamp(-4, -2); lamp(3, -2); lamp(0, 3);
      // fruit crates on the left wall
      const fr = grp(-W + 0.8, 0, -1, scene, Math.PI / 2); const crateM = k.M('#c49a6c', { pat: 'planks' }); const fruitCols = ['#d9433b', '#f2d14b', '#7a3f8f', '#ef8a2c', '#3f8f3f'];
      for (let i = 0; i < 5; i++) { const cz = -3.2 + i * 1.6; B(1.3, 0.75, 0.9, crateM, cz, 0.15, 0, fr, { rx: 0 }); for (let j = 0; j < 6; j++) S(0.14, k.M(fruitCols[i], { pat: 'none', rough: 0.4 }), cz - 0.4 + (j % 3) * 0.4, 1.0, -0.2 + Math.floor(j / 3) * 0.35, fr, { seg: 10 }); }
      B(8.2, 0.15, 1.0, k.M('#9a7a55', { pat: 'wood' }), 0, 0, 0, fr); sign('FRUIT & VEG', 2.4, 0.5, 0, 2.3, -0.45, fr, { bg: '#3f7f3f' }); boxCol(cols, -W, -5.2, -W + 1.4, 3.2); spot('fruit', fr, -W + 0.8, -1, -W + 2.4, -1, 2.6);
      shelfUnit(-4, -D + 0.5, 0, 3.6, 0, 'bakery', [['b', '#d9a35b', 0.3], ['s', '#e8c27a'], ['b', '#c98a4b', 0.25], ['s', '#f2b6c6']]); sign('BAKERY', 1.6, 0.4, -4, 2.3, -D + 0.25, scene, { bg: '#b5523b' });
      // glass fridge
      const fg = grp(2.6, 0, -D + 0.55, scene); B(4.2, 2.3, 0.9, k.M('#dfe6ea', { pat: 'metal', metal: 0.4 }), 0, 0, -0.05, fg); [0.3, 0.9, 1.5].forEach(y => { B(4, 0.04, 0.7, '#cfd8dd', 0, y, 0.05, fg); for (let i = 0; i < 9; i++) C(0.12, 0.12, 0.42, ['#ffffff', '#f2d14b', '#e9e2c4', '#ffffff'][i % 4], -1.8 + i * 0.45, y + 0.04, 0.05, fg, { seg: 10 }); }); B(4.1, 2.1, 0.04, k.M('#d8eef7', { pat: 'none', transparent: true, opacity: 0.22, rough: 0.05 }), 0, 0.1, 0.43, fg); S(0.1, k.M('#bfe8ff', { pat: 'none', emissive: '#bfe8ff', emissiveIntensity: 0.8 }), 0, 2.25, 0.4, fg);
      boxCol(cols, 0.4, -D, 4.8, -D + 1.1); sign('FRIDGE', 1.4, 0.35, 2.6, 2.55, -D + 1.02, scene, { bg: '#3f6f8a' }); spot('dairy', fg, 2.6, -D + 0.5, 2.6, -D + 2.2, 3.0);
      shelfUnit(-1.5, 0.4, 0, 4.2, 0, 'cupboard', [['b', '#e3b23c', 0.45], ['c', '#b5523b'], ['b', '#4c8fb5', 0.5], ['c', '#6aa36f'], ['b', '#f2efe6', 0.35]]); sign('CUPBOARD FOODS', 2.2, 0.4, -1.5, 2.3, 0.75, scene, { bg: '#5a4a7a' });
      shelfUnit(W - 0.7, -2.0, -Math.PI / 2, 3.0, 0, 'treats', [['c', '#ef8a2c', 0.3], ['b', '#f2d14b', 0.35], ['b', '#7a3f2a', 0.12], ['c', '#e0849a', 0.3]]);
      // till counter with Mei
      const till = grp(4.6, 0, 3.0, scene); B(3.2, 1.0, 1.0, k.M('#5f8a6f', { pat: 'wood' }), 0, 0, 0, till); B(3.3, 0.08, 1.1, k.M('#e9e2d6', { pat: 'noise' }), 0, 1.0, 0, till); B(0.5, 0.35, 0.4, '#2b3238', 0.6, 1.08, 0, till); B(0.42, 0.25, 0.04, k.M('#6fd3a8', { pat: 'none', emissive: '#6fd3a8', emissiveIntensity: 0.8 }), 0.6, 1.35, 0.21, till, { rx: -0.3 }); B(1.2, 0.04, 0.5, '#2b3238', -0.7, 1.08, 0, till);
      sign('PAY HERE', 1.4, 0.35, 0, 2.6, 0, till, { bg: '#2f6f4f' }); boxCol(cols, 2.9, 2.4, 6.3, 3.6); spot('till', till, 4.6, 3, 4.6, 4.4, 3.0);
      const mei = X.charMesh('priya'); mei.position.set(4.6, 0, 1.8); scene.add(mei); cols.push({ x: 4.6, z: 1.8, r: 0.4 }); animated.push((dt, t) => { mei.rotation.y = Math.sin(t * 0.4) * 0.25; });
      // basket stack and list board by the door
      const bs = grp(-3.5, 0, D - 0.9, scene); for (let i = 0; i < 4; i++) B(0.7, 0.12, 0.5, '#d9433b', 0, i * 0.13, 0, bs); B(0.06, 0.25, 0.5, '#d9433b', 0, 0.5, 0, bs);
      const lb = grp(-5.8, 0, D - 0.7, scene, Math.PI); C(0.05, 0.05, 1.4, '#555', 0, 0, 0, lb); B(1.1, 0.8, 0.06, '#fbf8f2', 0, 1.3, 0, lb); sign('SHOPPING LIST', 1.0, 0.25, 0, 1.95, -0.04, lb, { bg: '#e3b23c', fg: '#20313a', ry: Math.PI }); spot('list', lb, -5.8, D - 0.7, -5.8, D - 2.0, 2.6); cols.push({ x: -5.8, z: D - 0.7, r: 0.4 });
    } else if (RST) { const RID = o.inside, CU = RESTO.CUISINE[RID];
      lamp(-4, 2.5); lamp(3, 2.5); lamp(-3, -4.5);
      // counter separating the kitchen
      const ctr = grp(-1.5, 0, -1.6, scene); B(9, 1.05, 1.0, k.M('#7a5a3c', { pat: 'wood' }), 0, 0, 0, ctr); B(9.1, 0.08, 1.1, k.M(RST.top || '#4a3a30', { pat: 'wood', rough: 0.45 }), 0, 1.05, 0, ctr); boxCol(cols, -6, -2.1, 3, -1.1); boxCol(cols, -W, -2.1, -6, -1.1);
      const menu = grp(-3.5, 0, -D + 0.05, scene); sign('MENU', 2.6, 0.5, 0, 2.75, 0.02, menu, { bg: RST.accent }); const menuTex = sign(RST.menu, 3.6, 0.5, 0, 2.2, 0.02, menu, { bg: '#20313a', w: 1024, h: 128 });
      spot('menu', ctr, -3.5, -1.6, -3.5, -0.2, 2.6);
      // till on the counter
      const tg = grp(2.2, 1.13, -1.6, scene); B(0.55, 0.35, 0.45, '#2b3238', 0, 0, 0, tg); B(0.45, 0.28, 0.04, k.M('#ffd27a', { pat: 'none', emissive: '#ffd27a', emissiveIntensity: 0.8 }), 0, 0.3, 0.2, tg, { rx: -0.3 }); spot('till', tg, 2.2, -1.6, 2.2, -0.3, 2.8);
      // kitchen: pizza oven and prep table, reached through the gap at the right end of the counter
      if (RID === 'pizza') {
      const ov = grp(-5.6, 0, -D + 1.3, scene); B(2.6, 1.0, 2.0, k.M('#9a5a44', { pat: 'brick' }), 0, 0, 0, ov); S(1.2, k.M('#b5684e', { pat: 'brick' }), 0, 1.0, 0, ov, { s: [1, 0.75, 0.85], seg: 20 }); const fire = S(0.45, k.M('#ff8a2a', { pat: 'none', emissive: '#ff6a00', emissiveIntensity: 2 }), 0, 1.2, 0.7, ov, { s: [1, 0.6, 0.4] }); C(0.25, 0.25, 1.6, '#6b4f36', 0, 1.6, -0.4, ov);
      const fl = new T.PointLight(0xff8a3a, 4, 6, 2); fl.position.set(-5.6, 1.4, -D + 2.4); scene.add(fl); animated.push((dt, t) => { const f = 0.85 + Math.sin(t * 9) * 0.08 + Math.sin(t * 23) * 0.05; fire.scale.set(0.45 * f, 0.27 * f, 0.18); fl.intensity = 3.5 + f * 1.5; });
      } else { // the hot station: woks, grill and fryer, or stove pots and a jerk drum
        const hs = grp(-5.6, 0, -D + 1.3, scene), steel = k.M('#b9c0c5', { pat: 'metal', metal: 0.35, rough: 0.45 }); B(2.6, 0.9, 2.0, steel, 0, 0, 0, hs); B(2.7, 0.06, 2.1, k.M('#2b3238', { pat: 'none', rough: 0.5 }), 0, 0.9, 0, hs); B(2.6, 1.0, 0.1, steel, 0, 1.4, -1.0, hs); B(2.8, 0.3, 1.2, k.M('#8a949a', { pat: 'metal', metal: 0.3, rough: 0.5 }), 0, 2.5, -0.4, hs);
        const flames = []; [[-0.7, 0.3], [0.7, 0.3], [-0.7, -0.5], [0.7, -0.5]].forEach(([x, z], q) => { const fl2 = C(0.22, 0.22, 0.03, k.M('#3a8cff', { pat: 'none', emissive: '#3a8cff', emissiveIntensity: 0.9 }), x, 0.93, z, hs, { seg: 16 }); flames.push(fl2);
          if (RID === 'noodle') { S(0.34, k.M('#2a2a2a', { pat: 'none', metal: 0.2, rough: 0.6 }), x, 1.05, z, hs, { s: [1, 0.35, 1], seg: 20 }); C(0.02, 0.02, 0.5, '#20313a', x + 0.45, 1.08, z, hs, { rz: Math.PI / 2 }); }
          else if (RID === 'burger') { if (q < 2) B(0.9, 0.05, 0.7, k.M('#2b2b2b', { pat: 'metal', metal: 0.2, rough: 0.6 }), x, 0.96, z, hs); else { B(0.7, 0.4, 0.6, k.M('#aeb5ba', { pat: 'metal', metal: 0.3, rough: 0.5 }), x, 0.92, z, hs); B(0.5, 0.05, 0.4, '#e3b23c', x, 1.33, z, hs); } if (q === 0) [-0.25, 0, 0.25].forEach(dx => C(0.13, 0.13, 0.05, '#6b3a2a', x + dx, 1.0, z, hs, { seg: 14 })); }
          else { C(0.3, 0.27, 0.4, k.M(q % 2 ? '#7a8a95' : '#3a3a3a', { pat: 'none', metal: 0.25, rough: 0.55 }), x, 0.95, z, hs, { seg: 18 }); C(0.28, 0.28, 0.02, q % 2 ? '#e3b23c' : '#8a3a1a', x, 1.34, z, hs, { seg: 18 }); } });
        if (RID === 'caribbean') { const dr = grp(-3.6, 0, -D + 0.9, scene); C(0.45, 0.45, 0.9, k.M('#2b2b2b', { pat: 'metal', metal: 0.6 }), 0, 0.5, 0, dr, { rz: Math.PI / 2, seg: 18 }); [-0.3, 0.3].forEach(dx => B(0.06, 0.55, 0.06, '#20313a', dx, 0, 0, dr)); cols.push({ x: -3.6, z: -D + 0.9, r: 0.55 }); }
        const fl = new T.PointLight(0xff9a4a, 2.4, 5, 2); fl.position.set(-5.6, 1.6, -D + 2.4); scene.add(fl); animated.push((dt, t) => { const f = 0.85 + Math.sin(t * 11) * 0.1; flames.forEach(m => { const b = m.userData.s0 || (m.userData.s0 = m.scale.clone()); m.scale.set(b.x * f, b.y, b.z * f); }); fl.intensity = 2 + f; });
      }
      boxCol(cols, -6.9, -D, -4.3, -D + 2.4);
      const prep = grp(-1.5, 0, -D + 1.6, scene); B(3.2, 0.95, 1.2, k.M('#c9cfd4', { pat: 'metal', metal: 0.6, rough: 0.3 }), 0, 0, 0, prep); { const bowl = (c2, x2, z2, r2 = 0.16) => { C(r2, r2 * 0.8, 0.14, '#f4f0e6', x2, 0.95, z2, prep, { seg: 14 }); C(r2 * 0.9, r2 * 0.9, 0.02, c2, x2, 1.07, z2, prep, { seg: 14 }); };
        if (RID === 'pizza') { C(0.45, 0.45, 0.04, '#e6b26a', -0.6, 0.95, 0, prep, { seg: 24 }); C(0.4, 0.4, 0.045, '#d9533c', -0.6, 0.95, 0, prep, { seg: 24 }); [['#f7dd7a', 0.3], ['#6aa36f', 0.7], ['#7a5a3c', 1.1]].forEach(([c2, x2]) => bowl(c2, x2, -0.2)); }
        else if (RID === 'noodle') { bowl('#f2d98a', -0.9, 0, 0.22); bowl('#c98a4b', -0.4, 0.1, 0.2); [[-0.2, 0.35, '#3a2a1a'], [0.05, 0.35, '#d9433b']].forEach(([x2, z2, c2]) => C(0.05, 0.05, 0.22, c2, x2, 0.95, z2 - 0.6, prep, { seg: 10 })); B(0.5, 0.03, 0.3, '#7a5a3c', 0.6, 0.96, 0.1, prep); [0.45, 0.6, 0.75].forEach(x2 => B(0.08, 0.03, 0.18, '#5aa34a', x2, 0.99, 0.1, prep)); C(0.09, 0.09, 0.08, '#c9b08a', 1.15, 0.95, -0.25, prep, { seg: 12 }); }
        else if (RID === 'burger') { [-0.95, -0.65, -0.35].forEach(x2 => { S(0.13, '#d9a35b', x2, 1.0, -0.1, prep, { s: [1, 0.55, 1] }); }); B(0.5, 0.03, 0.3, '#6aa36f', 0.35, 0.96, 0.1, prep); [0.25, 0.4].forEach(x2 => C(0.07, 0.07, 0.02, '#d9433b', x2, 0.99, 0.1, prep, { seg: 12 })); [['#c0392b', 0.9], ['#e3b23c', 1.05]].forEach(([c2, x2]) => C(0.045, 0.045, 0.22, c2, x2, 0.95, -0.3, prep, { seg: 10 })); }
        else { // Caribbean: thyme, scotch bonnets, plantain, a pot of rice and peas, the green board with callaloo
          B(0.5, 0.03, 0.3, '#6aa36f', -0.85, 0.96, 0.1, prep); [[-0.95, 0.05], [-0.8, 0.15], [-0.7, 0.05]].forEach(([x2, z2]) => S(0.07, '#3f7a3a', x2, 1.0, z2, prep, { s: [1.3, 0.4, 1] }));
          [[-0.35, -0.25], [-0.25, -0.2], [-0.3, -0.12]].forEach(([x2, z2], q) => S(0.04, q === 1 ? '#f2c84b' : '#e85a2a', x2, 0.99, z2, prep, { s: [1, 0.8, 1] }));
          [0, 1].forEach(q => C(0.012, 0.012, 0.28, '#5a8a4a', -0.05 + q * 0.04, 0.97, 0.15, prep, { rz: Math.PI / 2, seg: 6 }));
          [0.3, 0.42].forEach(x2 => C(0.045, 0.04, 0.34, '#3a2a1a', x2, 1.0, 0.1, prep, { rx: Math.PI / 2, seg: 10 }));
          C(0.2, 0.18, 0.2, '#3a3a3a', 0.95, 0.95, -0.15, prep, { seg: 16 }); C(0.18, 0.18, 0.02, '#8a5a4a', 0.95, 1.15, -0.15, prep, { seg: 16 }); [[0.9, -0.2], [1.0, -0.1], [0.95, -0.12]].forEach(([x2, z2]) => S(0.02, '#7a2a2a', x2, 1.17, z2, prep)); } }
      { const fr = grp(-8.3, 0, -D + 0.8, scene); B(1.3, 2.2, 1.4, k.M('#dfe6ea', { pat: 'metal', metal: 0.5, rough: 0.3 }), 0, 0, 0, fr); B(0.04, 1.0, 0.05, '#7a8a95', 0.68, 1.0, 0.1, fr); sign('🧊 FRIDGE 3°C', 0.9, 0.22, 0.66, 1.9, 0, fr, { bg: '#3f6f8a', ry: Math.PI / 2 }); boxCol(cols, -9, -D, -7.6, -D + 1.6);
        const sk = grp(2.0, 0, -D + 0.45, scene); B(1.4, 0.9, 0.8, k.M('#c9cfd4', { pat: 'metal', metal: 0.6, rough: 0.3 }), 0, 0, 0, sk); B(0.8, 0.06, 0.5, k.M('#7a8a95', { pat: 'none', metal: 0.8, rough: 0.2 }), 0, 0.88, 0, sk); C(0.025, 0.025, 0.35, '#c9cfd4', 0, 0.9, -0.25, sk); C(0.05, 0.05, 0.12, '#6aa36f', 0.55, 0.9, 0.1, sk, { seg: 10 }); sign('WASH HANDS', 0.9, 0.2, 0, 1.75, -0.38, sk, { bg: '#2f8a86' }); boxCol(cols, 1.3, -D, 2.7, -D + 0.85);
        [['#d9433b', -0.2], ['#6aa36f', 0.2]].forEach(([c2, dx]) => B(0.36, 0.02, 0.26, c2, -1.5 + dx * 3, 0.96, -D + 1.6, scene)); }
      boxCol(cols, -3.1, -D, 0.1, -D + 2.2); spot('kitchen', prep, -1.5, -D + 1.6, -1.5, -D + 3.0, 2.6);
      const chef = X.charMesh(CU.chef); chef.position.set(-3.4, 0, -D + 2.6); chef.rotation.y = 0.4; scene.add(chef); cols.push({ x: -3.4, z: -D + 2.6, r: 0.4 }); C(0.22, 0.26, 0.35, '#ffffff', -3.4, 1.55, -D + 2.6, scene, { seg: 14 });
      // office in the back right corner
      wall(4.4, -D, 4.65, -3.6, H); const off = grp(6.6, 0, -D + 1.2, scene); B(2.2, 0.8, 1.0, k.M('#8a6a4a', { pat: 'wood' }), 0, 0, 0, off); B(0.7, 0.45, 0.05, '#2b3238', 0, 0.8, -0.2, off); B(0.65, 0.4, 0.02, k.M('#7fc4ff', { pat: 'none', emissive: '#7fc4ff', emissiveIntensity: 0.7 }), 0, 0.82, -0.17, off);
      sign('OFFICE', 1.2, 0.3, 6.6, 2.5, -D + 0.05, scene, { bg: '#3f6f8a' }); B(1.6, 1.0, 0.04, '#fbf8f2', 6.6, 1.4, -D + 0.04, scene); [0.3, 0.55, 0.45, 0.8].forEach((hh, i) => B(0.22, hh, 0.03, ['#6aa36f', '#e3b23c', '#d9644a', '#4c8fb5'][i], 6.1 + i * 0.32, 1.5, -D + 0.07, scene));
      boxCol(cols, 5.5, -D, 7.7, -D + 1.8); spot('office', off, 6.6, -D + 1.2, 6.6, -D + 2.6, 2.6);
      // tables with numbers
      const tables = [[-6.8, 2.0], [-3.5, 2.0], [3.5, 2.0], [6.8, 2.0], [-5.15, 5.6], [5.15, 5.6]]; let first = null; // wide aisles: a clear path from the door to the counter and around every table
      const ISLE = ['#f2d14b', '#2fa89a', '#ef7a5a', '#5aa34a', '#e86aa6', '#3fa0d8'];
      tables.forEach(([x, z], i) => { const g = grp(x, 0, z, scene); let chairC = RST.chair, backC = RST.chair;
        // each table dressed for its cuisine: gingham cloths at the trattoria, dark lacquer at the noodle bar, chrome-edged tops at the diner, bright cloths at the island kitchen
        if (RID === 'pizza') { C(0.66, 0.66, 0.05, k.M('#c0392b', { pat: 'tiles', rough: 0.8 }), 0, 0.76, 0, g, { seg: 24 }); C(0.665, 0.665, 0.22, k.M('#c0392b', { pat: 'fabric' }), 0, 0.59, 0, g, { seg: 24 }); C(0.06, 0.06, 0.24, '#3a6a3a', 0.2, 0.81, 0.2, g, { seg: 10 }); S(0.07, k.M('#f2e6c8', { pat: 'none', emissive: '#ffcf7a', emissiveIntensity: 0.9 }), 0.2, 1.08, 0.2, g, { seg: 8 }); }
        else if (RID === 'noodle') { C(0.62, 0.62, 0.06, k.M('#2a1a14', { pat: 'wood', rough: 0.25, clearcoat: 0.8 }), 0, 0.75, 0, g, { seg: 24 }); C(0.645, 0.645, 0.05, '#c9a227', 0, 0.74, 0, g, { seg: 24 }); chairC = '#2b2b2b'; backC = '#c0392b'; }
        else if (RID === 'burger') { C(0.62, 0.62, 0.06, k.M('#f4f1ea', { pat: 'none', rough: 0.3, clearcoat: 0.6 }), 0, 0.75, 0, g, { seg: 24 }); C(0.64, 0.64, 0.05, k.M('#c9cfd4', { pat: 'metal', metal: 0.9, rough: 0.15 }), 0, 0.74, 0, g, { seg: 24 }); C(0.07, 0.07, 0.3, k.M('#c9cfd4', { pat: 'metal', metal: 0.9 }), -0.2, 0.81, 0.15, g, { seg: 10 }); }
        else if (RID === 'caribbean') { const c1 = ISLE[i % ISLE.length]; C(0.66, 0.66, 0.05, k.M(c1, { pat: 'fabric' }), 0, 0.76, 0, g, { seg: 24 }); C(0.665, 0.665, 0.2, k.M(c1, { pat: 'fabric' }), 0, 0.6, 0, g, { seg: 24 }); chairC = backC = ISLE[(i + 2) % ISLE.length]; }
        else C(0.62, 0.62, 0.06, k.M(RST.cloth, { pat: 'fabric' }), 0, 0.75, 0, g, { seg: 24 });
        C(0.08, 0.12, 0.75, RID === 'burger' ? '#c9cfd4' : '#4b3a2a', 0, 0, 0, g, { seg: 10 }); [0, 1, 2].forEach(j => { const a = j / 3 * Math.PI * 2; const ch = grp(Math.cos(a) * 0.9, 0, Math.sin(a) * 0.9, g, -a - Math.PI / 2); B(0.42, 0.06, 0.42, chairC, 0, 0.45, 0, ch); B(0.42, 0.45, 0.06, backC, 0, 0.45, -0.19, ch); [-0.17, 0.17].forEach(cx => [-0.17, 0.17].forEach(cz => B(0.04, 0.45, 0.04, '#4b3a2a', cx, 0, cz, ch))); });
        sign(String(i + 1), 0.28, 0.28, 0, 1.0, 0, g, { bg: '#e3b23c', fg: '#20313a', w: 128, h: 128 }); cols.push({ x, z, r: 1.15 }); if (!first) first = g; });
      // diners: real people at some tables, eating, with their pizza and drinks in front of them
      const DINERS = [[0, [0, 1]], [2, [0]], [3, [0, 2]], [5, [1]]]; const looks = [{ skin: 1, hair: 'bob', hairColour: 2, top: 2 }, { skin: 5, hair: 'afro', hairColour: 0, top: 9 }, { skin: 3, hair: 'short', hairColour: 0, top: 10, facialHair: 'beard' }, { skin: 6, hair: 'braids', hairColour: 0, top: 5 }, { skin: 0, hair: 'ponytail', hairColour: 4, top: 3 }, { skin: 4, hair: 'shaved', hairColour: 0, top: 6 }]; let li = 0;
      const dg = grp(0, 0, 0, scene); dg.userData.seated = true; const foods = CU.dishes.map(d2 => d2.col);
      DINERS.forEach(([ti, seats]) => { const [tx, tz] = tables[ti]; seats.forEach(j => { const a = j / 3 * Math.PI * 2, cx = tx + Math.cos(a) * 0.9, cz = tz + Math.sin(a) * 0.9; const adult = li % 3 !== 2;
        const d = X.avatarMesh(Object.assign({ eyes: li % 3, acc: 'none', topStyle: li % 2 ? 'jacket' : 't-shirt', bottomStyle: 'trousers', bottom: li % 4, shoeStyle: 'trainers' }, looks[li % looks.length]), { adult }); li++;
        const P = d.userData.parts || {}; ['legL', 'legR'].forEach(n => P[n] && (P[n].rotation.x = -1.45)); ['kneeL', 'kneeR'].forEach(n => P[n] && (P[n].rotation.x = 1.45));
        d.position.set(cx, adult ? -0.2 : -0.08, cz); d.rotation.y = Math.atan2(tx - cx, tz - cz); d.userData.seated = true; scene.add(d);
        const px = tx + Math.cos(a) * 0.36, pz = tz + Math.sin(a) * 0.36; C(0.22, 0.22, 0.02, '#ffffff', px, 0.81, pz, dg, { seg: 20 }); C(0.17, 0.17, 0.03, foods[li % foods.length], px, 0.83, pz, dg, { seg: 20 }); C(0.14, 0.14, 0.032, RID === 'pizza' ? '#d9533c' : foods[(li + 1) % foods.length], px, 0.835, pz, dg, { seg: 20 });
        for (let q = 0; q < 4; q++) C(0.025, 0.025, 0.035, '#a8322a', px + Math.cos(q * 1.7) * 0.08, 0.84, pz + Math.sin(q * 1.7) * 0.08, dg, { seg: 8 });
        C(0.04, 0.035, 0.13, k.M('#cfe6f2', { pat: 'none', transparent: true, opacity: 0.6 }), tx + Math.cos(a + 0.5) * 0.4, 0.81, tz + Math.sin(a + 0.5) * 0.4, dg, { seg: 10 });
        const arm = P.armR || P.shoulderR; if (arm) animated.push((dt, t) => { arm.rotation.x = -0.9 - Math.max(0, Math.sin(t * 1.3 + li)) * 0.6; }); }); });
      spot('tables', first, -6.8, 2.0, -5.15, 0.4, 2.4);
      /* the dining room dressed for its food: walls, hanging lights, plants, pictures, music and table condiments */
      { const fr = (x, z, ry, txt, bg, w = 1.3, h = 0.9) => { const g = grp(x, 0, z, scene, ry); B(w + 0.12, h + 0.12, 0.05, k.M('#5a3a22', { pat: 'wood' }), 0, 1.55 - 0.06, -0.03, g); sign(txt, w, h, 0, 1.55 + h / 2, 0.01, g, { bg, fg: '#fff', w: 256, h: 192 }); };
        const plant = (x, z, big) => { C(0.28, 0.22, 0.45, k.M('#b5684e', { pat: 'noise' }), x, 0, z, scene, { seg: 14 }); for (let i = 0; i < 7; i++) { const a = i * 0.9; S(big ? 0.32 : 0.22, k.M('#3f7a3a', { pat: 'leaves' }), x + Math.cos(a) * 0.18, 0.75 + (i % 3) * 0.25, z + Math.sin(a) * 0.18, scene, { s: [1, 0.6, 1], seg: 8 }); } cols.push({ x, z, r: 0.35 }); };
        const palm = (x, z) => { C(0.3, 0.24, 0.45, k.M('#c98a4a', { pat: 'noise' }), x, 0, z, scene, { seg: 14 }); C(0.06, 0.08, 1.9, k.M('#8a6a3a', { pat: 'wood' }), x, 0.45, z, scene, { seg: 8 }); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; B(1.1, 0.03, 0.22, k.M('#3f8a3a', { pat: 'leaves' }), x + Math.cos(a) * 0.5, 2.3, z + Math.sin(a) * 0.5, scene, { ry: -a, rz: -0.35 }); } cols.push({ x, z, r: 0.4 }); };
        const string = (sd, cols3, kind) => { const x = sd * (W - 0.35); for (let i = 0; i < 15; i++) { const z = -0.8 + i * 0.52, c = cols3[i % cols3.length], y = H - 0.35 - Math.sin(i / 14 * Math.PI) * 0.25; if (kind === 'flag') K(0.13, 0.26, c, x, y - 0.26, z, scene, { rx: Math.PI, seg: 3 }); else S(0.07, k.M(c, { pat: 'none', emissive: c, emissiveIntensity: 1.2 }), x, y, z, scene, { seg: 8 }); } B(0.015, 0.015, 7.4, '#20313a', x, H - 0.4, 2.85, scene); }; // strung along the side walls so they never block the view
        if (RID === 'pizza') { // Italian trattoria: flag bunting, vines, framed views of Italy, olive oil on the tables
          string(-1, ['#2f8a4a', '#ffffff', '#d9433b'], 'flag'); string(1, ['#2f8a4a', '#ffffff', '#d9433b'], 'flag');
          fr(-W + 0.1, 0.6, Math.PI / 2, '🏛 Roma', '#b5523b'); fr(-W + 0.1, 3.8, Math.PI / 2, '🗼 Pisa', '#6a8a3a'); fr(W - 0.1, 0.6, -Math.PI / 2, '🌊 Napoli', '#3a6a9a'); fr(W - 0.1, 3.8, -Math.PI / 2, '🍅 Pomodori', '#b5523b');
          for (let i = 0; i < 10; i++) S(0.16, k.M('#3f7a3a', { pat: 'leaves' }), -W + 0.2, H - 0.3, -2 + i * 0.8, scene, { s: [0.6, 1, 1.4], seg: 8 }); for (let i = 0; i < 10; i++) S(0.16, k.M('#3f7a3a', { pat: 'leaves' }), W - 0.2, H - 0.3, -2 + i * 0.8, scene, { s: [0.6, 1, 1.4], seg: 8 });
          plant(-W + 0.7, -0.6, true); plant(W - 0.7, -0.6, true); }
        if (RID === 'noodle') { // noodle bar: red paper lanterns, bamboo, lattice screens, ink paintings, chopsticks and soy on the tables
          [[-5.5, -1.6], [-1.5, -1.6], [2.5, -1.6], [-W + 1.1, 1.0], [-W + 1.1, 4.6], [W - 1.1, 1.0], [W - 1.1, 4.6]].forEach(([x, z]) => { C(0.01, 0.01, 0.5, '#20313a', x, H - 0.5, z, scene); S(0.32, k.M('#d9433b', { pat: 'fabric', emissive: '#c0392b', emissiveIntensity: 0.5 }), x, H - 0.85, z, scene, { s: [1, 1.15, 1], seg: 14 }); [-0.3, 0.3].forEach(dy => C(0.2, 0.2, 0.05, '#c9a227', x, H - 0.85 + dy - 0.02, z, scene, { seg: 14 })); });
          [-1, 1].forEach(sd => { const x = sd * (W - 0.12); const ls = grp(x, 0, 2.2, scene, sd * -Math.PI / 2); B(3.2, 2.2, 0.06, k.M('#7a3a2a', { pat: 'wood' }), 0, 0.3, 0, ls); for (let i = 0; i < 7; i++) B(0.04, 2.1, 0.1, '#3a2a1a', -1.5 + i * 0.5, 0.35, 0.03, ls); for (let j = 0; j < 5; j++) B(3.1, 0.04, 0.1, '#3a2a1a', 0, 0.4 + j * 0.5, 0.03, ls); });
          fr(-W + 0.1, -1.0, Math.PI / 2, '🌸 Blossom', '#20313a', 1.0, 1.0); fr(W - 0.1, -1.0, -Math.PI / 2, '🏔 Mountains', '#20313a', 1.0, 1.0);
          [[-W + 0.6, 5.8], [W - 0.6, 5.8]].forEach(([x, z]) => { C(0.25, 0.25, 0.4, '#20313a', x, 0, z, scene, { seg: 12 }); for (let i = 0; i < 5; i++) { C(0.035, 0.035, 2.4 - i * 0.2, k.M('#7aa84a', { pat: 'noise' }), x + Math.cos(i * 1.3) * 0.12, 0.4, z + Math.sin(i * 1.3) * 0.12, scene, { seg: 6 }); for (let j = 0; j < 4; j++) B(0.3, 0.01, 0.06, '#5a9a3a', x + Math.cos(i * 1.3) * 0.12 + 0.12, 1.0 + j * 0.4, z + Math.sin(i * 1.3) * 0.12, scene, { ry: i + j }); } cols.push({ x, z, r: 0.35 }); }); }
        if (RID === 'burger') { // American diner: chrome, red booths, neon, a jukebox, posters, ketchup and mustard on every table
          { const n = Math.ceil(2 * W / 0.8) * Math.ceil((D + 7) / 0.8), im = new T.InstancedMesh(new T.PlaneGeometry(0.8, 0.8), k.M('#ffffff', { pat: 'none', rough: 0.35 }), n), m4 = new T.Matrix4(), q = new T.Quaternion().setFromEuler(new T.Euler(-Math.PI / 2, 0, 0)), one = new T.Vector3(1, 1, 1); let i = 0; for (let x = -W + 0.4; x < W; x += 0.8) for (let z = -1.0; z < 7; z += 0.8) { m4.compose(new T.Vector3(x, 0.106, z), q, one); im.setMatrixAt(i, m4); im.setColorAt(i, new T.Color((Math.round((x + W) / 0.8) + Math.round(z / 0.8)) % 2 ? '#1d2328' : '#f4f1ea')); i++; } im.count = i; im.receiveShadow = true; scene.add(im); } // black-and-white diner floor
          [-1, 1].forEach(sd => { const x = sd * (W - 0.6); for (let i = 0; i < 2; i++) { const z = -0.6 + i * 2.6; B(1.0, 0.45, 1.6, k.M('#d9433b', { pat: 'none', rough: 0.3, clearcoat: 0.5 }), x, 0, z, scene); B(0.25, 1.1, 1.6, k.M('#d9433b', { pat: 'none', rough: 0.3, clearcoat: 0.5 }), x + sd * 0.4, 0, z, scene); B(0.9, 0.06, 1.2, k.M('#c9cfd4', { pat: 'metal', metal: 0.8, rough: 0.2 }), x - sd * 0.2, 0.75, z + 1.2, scene); boxCol(cols, x - 0.6, z - 0.8, x + 0.6, z + 0.8); } });
          const neon = (txt, x, z, ry, c) => { const s2 = sign(txt, 1.8, 0.45, x, 2.35, z, scene, { bg: '#111a20', fg: c, ry }); };
          neon('★ OPEN 24/7 ★', -W + 0.12, 3.6, Math.PI / 2, '#ff5a7a'); neon('SHAKES ✦ FRIES', W - 0.12, 3.6, -Math.PI / 2, '#5ad8ff');
          const jb = grp(W - 0.7, 0, 5.7, scene, -Math.PI / 2); B(0.9, 1.4, 0.55, k.M('#8a3a2a', { pat: 'wood' }), 0, 0, 0, jb); S(0.45, k.M('#f2d14b', { pat: 'none', emissive: '#f2a43a', emissiveIntensity: 0.7 }), 0, 1.4, 0, jb, { s: [1, 0.7, 0.6] }); B(0.6, 0.4, 0.05, k.M('#5ad8ff', { pat: 'none', emissive: '#5ad8ff', emissiveIntensity: 0.8 }), 0, 0.8, 0.28, jb); cols.push({ x: W - 0.7, z: 5.7, r: 0.6 });
          [-4, 0, 4].forEach(x => { C(0.01, 0.01, 0.6, '#c9cfd4', x, H - 0.6, 3.2, scene); K(0.3, 0.3, k.M('#c9cfd4', { pat: 'metal', metal: 0.9, rough: 0.15 }), x, H - 0.95, 3.2, scene, { seg: 16 }); }); }
        if (RID === 'caribbean') { // island kitchen: palms, turquoise shutters, colourful lights, a steel pan, beach pictures, hot pepper sauce on the tables
          string(-1, ['#2f8a4a', '#f2d14b', '#d9433b', '#3557a8'], 'bulb'); string(1, ['#2f8a4a', '#f2d14b', '#d9433b', '#3557a8'], 'bulb');
          [-1, 1].forEach(sd => [0.4, 3.6].forEach(z => { const x = sd * (W - 0.1); const sh = grp(x, 0, z, scene, sd * -Math.PI / 2); B(1.4, 1.3, 0.04, '#bfe3f2', 0, 1.0, 0, sh); [-0.36, 0.36].forEach(dx => { B(0.7, 1.4, 0.06, k.M('#2fa89a', { pat: 'planks' }), dx * 2.05, 0.95, 0.03, sh); for (let j = 0; j < 6; j++) B(0.62, 0.04, 0.08, '#238a7e', dx * 2.05, 1.05 + j * 0.2, 0.07, sh); }); }));
          palm(-W + 0.7, -0.6); palm(W - 0.7, -0.6); fr(-W + 0.1, 5.6, Math.PI / 2, '🏝 Negril', '#2fa89a', 1.0, 0.8); fr(W - 0.1, 5.6, -Math.PI / 2, '🌺 Hibiscus', '#d9433b', 1.0, 0.8);
          const pan = grp(-W + 0.9, 0, 2.2, scene); C(0.04, 0.04, 0.75, '#20313a', 0, 0, 0, pan); C(0.38, 0.38, 0.16, k.M('#c9cfd4', { pat: 'metal', metal: 0.9, rough: 0.2 }), 0, 0.75, 0, pan, { seg: 24 }); for (let i = 0; i < 7; i++) C(0.07, 0.07, 0.01, '#9aa7ae', Math.cos(i) * 0.22, 0.915, Math.sin(i) * 0.22, pan, { seg: 10 }); cols.push({ x: -W + 0.9, z: 2.2, r: 0.45 }); }
        // condiments that belong to this food
        const COND = { pizza: [['#9aa83a', 0.13], ['#d9433b', 0.09]], noodle: [['#2b1a10', 0.12], ['#c9a227', 0.0]], burger: [['#d9433b', 0.16], ['#f2c230', 0.16]], caribbean: [['#e8641c', 0.12], ['#f2d14b', 0.08]] }[RID] || [];
        tables.forEach(([x, z]) => COND.forEach(([c2, h], j) => { if (h) C(0.035, 0.03, h, k.M(c2, { pat: 'none', rough: 0.25 }), x - 0.12 + j * 0.1, 0.81, z - 0.18, scene, { seg: 10 }); else { B(0.24, 0.012, 0.012, '#8a5a2a', x - 0.05, 0.82, z - 0.22, scene); B(0.24, 0.012, 0.012, '#8a5a2a', x - 0.05, 0.82, z - 0.25, scene); } }));
        window.WF_SOUND && WF_SOUND.ambient && WF_SOUND.ambient('resto-' + RID); }
      sign(RST.sign, RID === 'pizza' ? 2.6 : 4.2, 0.7, 0, 2.6, -D + 0.05, scene, { bg: RST.accent });
    } else if (o.inside === 'apparel') {
      lamp(-4, -2); lamp(3, -2); lamp(0, 3);
      const rackM = k.M('#c9cfd4', { pat: 'metal', metal: 0.7, rough: 0.3 });
      const rack = (key, x, z, ry, cols2, label) => { const g = grp(x, 0, z, scene, ry); [-1.1, 1.1].forEach(sx => k.C(0.03, 0.03, 1.6, rackM, sx, 0, 0, g)); B(2.3, 0.04, 0.04, rackM, 0, 1.58, 0, g);
        for (let i = 0; i < 7; i++) { const cx = -0.9 + i * 0.3; B(0.04, 0.05, 0.3, rackM, cx, 1.5, 0, g); B(0.26, 0.6, 0.42, k.M(cols2[i % cols2.length], { pat: 'fabric' }), cx, 0.88, 0, g); }
        sign(label, 1.4, 0.32, 0, 2.0, 0, g, { bg: '#e0849a' }); boxCol(cols, ...(Math.abs(Math.sin(ry)) > 0.7 ? [x - 0.4, z - 1.3, x + 0.4, z + 1.3] : [x - 1.3, z - 0.4, x + 1.3, z + 0.4])); spot(key, g, x, z, x + Math.sin(ry) * 1.4, z + Math.cos(ry) * 1.4, 2.6); };
      rack('tops', -4.5, -D + 1.2, 0, ['#4c8fb5', '#e3b23c', '#d9644a', '#6aa36f', '#9a6fb0'], 'TOPS & DRESSES');
      rack('bottoms', 0.5, -D + 1.2, 0, ['#26313c', '#4c6a8a', '#8b5b3d', '#e0849a'], 'BOTTOMS');
      const sh = grp(W - 0.6, 0, -1.2, scene, -Math.PI / 2); B(3.0, 1.6, 0.5, k.M('#f2efe6', { pat: 'wood' }), 0, 0, 0, sh); [0.4, 0.9, 1.4].forEach((y, r) => { for (let i = 0; i < 5; i++) { const sx = -1.1 + i * 0.55; B(0.36, 0.14, 0.22, ['#20313a', '#d9644a', '#7a5a3c', '#4c8fb5'][(i + r) % 4], sx, y - 0.02, 0.12, sh); } });
      sign('SHOES', 1.0, 0.3, 0, 1.95, 0.1, sh, { bg: '#e0849a' }); boxCol(cols, W - 0.9, -2.8, W, 0.4); spot('shoes', sh, W - 0.6, -1.2, W - 2.0, -1.2, 2.6);
      const ac = grp(-W + 1.2, 0, 1.5, scene, Math.PI / 2); B(1.4, 0.9, 1.0, k.M('#f2efe6', { pat: 'wood' }), 0, 0, 0, ac); k.S(0.18, k.M('#d9644a', { pat: 'fabric' }), -0.35, 1.0, 0, ac, { s: [1, 0.6, 1] }); B(0.3, 0.35, 0.18, '#e3b23c', 0.2, 0.9, -0.15, ac); k.TOR(0.1, 0.02, '#e3b23c', 0.3, 0.95, 0.25, ac, { rx: Math.PI / 2 });
      sign('HATS, BAGS & JEWELLERY', 1.8, 0.3, 0, 1.6, 0, ac, { bg: '#e0849a' }); boxCol(cols, -W + 0.6, 0.8, -W + 1.8, 2.2); spot('acc', ac, -W + 1.2, 1.5, -W + 2.6, 1.5, 2.4);
      // fitting room mirror and the shopkeeper
      B(0.9, 1.9, 0.06, k.M('#bcd6e4', { pat: 'none', metal: 0.7, rough: 0.08 }), 4.2, 0.1, -D + 0.12, scene); B(1.0, 2.05, 0.04, '#b08a60', 4.2, 0.05, -D + 0.08, scene);
      const mei = X.charMesh('bea'); mei.position.set(3.8, 0, 2.2); mei.rotation.y = Math.PI; scene.add(mei); cols.push({ x: 3.8, z: 2.2, r: 0.4 });
    } else if (o.inside === 'salon') {
      lamp(-3, -2); lamp(3, -2); lamp(0, 3);
      for (let i = 0; i < 3; i++) { const x = -4 + i * 3; const g = grp(x, 0, -D + 1.4, scene, 0); B(1.6, 1.5, 0.06, k.M('#bcd6e4', { pat: 'none', metal: 0.7, rough: 0.08 }), 0, 0.9, -1.15, g); B(1.8, 0.8, 0.4, '#f2efe6', 0, 0, -0.95, g);
        k.C(0.3, 0.3, 0.45, '#3a3a3a', 0, 0, 0, g); B(0.7, 0.12, 0.7, k.M('#7a5aa6', { pat: 'fabric' }), 0, 0.5, 0, g); B(0.7, 0.7, 0.12, k.M('#7a5aa6', { pat: 'fabric' }), 0, 0.6, -0.32, g); boxCol(cols, x - 0.9, -D, x + 0.9, -D + 1.8);
        if (i === 1) spot('chair', g, x, -D + 1.4, x, -D + 3.0, 2.8); }
      const sty = X.charMesh('jo'); sty.position.set(0.9, 0, -D + 2.4); sty.rotation.y = -0.6; scene.add(sty); cols.push({ x: 0.9, z: -D + 2.4, r: 0.4 }); animated.push((dt, t) => { sty.rotation.y = -0.6 + Math.sin(t * 0.6) * 0.3; });
      const sh = grp(W - 0.6, 0, 0.5, scene, -Math.PI / 2); B(2.4, 1.8, 0.45, k.M('#f2efe6', { pat: 'wood' }), 0, 0, 0, sh); [0.5, 1.1, 1.6].forEach(y => { for (let i = 0; i < 6; i++) k.C(0.07, 0.07, 0.3, ['#e0849a', '#6aa36f', '#e3b23c', '#4c8fb5'][i % 4], -0.9 + i * 0.36, y, 0.1, sh); });
      sign('HAIR CARE', 1.2, 0.3, 0, 2.05, 0.1, sh, { bg: '#7a5aa6' }); boxCol(cols, W - 0.9, -0.8, W, 1.8); spot('care', sh, W - 0.6, 0.5, W - 2.0, 0.5, 2.6);
      const wt = grp(-W + 0.8, 0, 2.6, scene, Math.PI / 2); [-0.6, 0.6].forEach(x => { B(0.9, 0.45, 0.7, k.M('#e0849a', { pat: 'fabric' }), x, 0, 0, wt); B(0.9, 0.6, 0.12, k.M('#e0849a', { pat: 'fabric' }), x, 0.45, -0.3, wt); }); boxCol(cols, -W, 1.6, -W + 1.3, 3.6);
    } else if (o.inside === 'airport') {
      lamp(-4, -2); lamp(4, -2); lamp(-4, 3); lamp(4, 3);
      const steelM = k.M('#c9cfd4', { pat: 'metal', metal: 0.6, rough: 0.3 }), navy = k.M('#20313a', { pat: 'none', rough: 0.4 }), teal = k.M('#2f5d62', { pat: 'none', rough: 0.4 }), seatM = k.M('#3557a8', { pat: 'fabric' }), belt = k.M('#2b2b2b', { pat: 'noise', rough: 0.8 });
      sign('✈ WONDERFIELD AIRPORT · DEPARTURES', 7.2, 0.42, 0, 2.85, D - 0.25, scene, { bg: '#2f5d62', ry: Math.PI });
      // outside the big windows: the apron, a plane at the gate with its jet bridge, and the runway beyond
      const tarmac = new T.Mesh(new T.PlaneGeometry(220, 120), k.M('#4a4f54', { pat: 'noise', rough: 0.95 })); tarmac.rotation.x = -Math.PI / 2; tarmac.position.set(0, 0.0, -D - 60); scene.add(tarmac);
      for (let i = 0; i < 14; i++) B(3, 0.02, 0.35, '#f2d14b', -30 + i * 5, 0.01, -D - 9, scene, { cast: false });
      B(200, 0.03, 14, k.M('#33373b', { pat: 'noise', rough: 0.9 }), 0, 0.01, -D - 40, scene, { cast: false }); for (let i = 0; i < 30; i++) B(4, 0.04, 0.5, '#f2efe6', -90 + i * 6.5, 0.02, -D - 40, scene, { cast: false });
      const Tp = window.TRANSPORT3D; if (Tp && Tp.plane) { const gp = Tp.plane(k, '#d9644a', 1.1); gp.position.set(2, 0, -D - 13); gp.rotation.y = Math.PI / 2; scene.add(gp); const p2 = Tp.plane(k, '#3557a8', 1.0); p2.position.set(-16, 0, -D - 15); p2.rotation.y = Math.PI / 2; scene.add(p2);
        const fly = Tp.plane(k, '#2f8a4a', 1.0); scene.add(fly); let fp = 0; animated.push(dt => { fp = (fp + dt / 30) % 1; const u = fp; const px = -120 + u * 260, py = u < 0.45 ? 0 : (u - 0.45) * 50; fly.position.set(px, py, -D - 40); fly.rotation.set(0, 0, u < 0.45 ? 0 : -0.18); fly.visible = u < 0.95; }); }
      // jet bridge from the gate door out to the plane
      const jb = grp(5.6, 0, -D - 0.2, scene); B(2.2, 2.4, 6, k.M('#d8dde0', { pat: 'metal', metal: 0.3 }), 0, 1.0, -3, jb); for (let i = 0; i < 3; i++) B(0.4, 1.0, 0.04, '#9fd0ea', -1.12, 2.0, -1 - i * 2, jb); C(0.25, 0.3, 1.0, '#7a8a95', 0, 0, -5.4, jb);
      // check-in desks with weighing belts
      sign('CHECK-IN', 2.6, 0.4, -5.2, 2.6, -D + 0.12, scene, { bg: '#2f5d62' });
      const ci = grp(-5.2, 0, -3.4, scene); for (let i = 0; i < 3; i++) { const x = -1.6 + i * 1.6; B(1.2, 1.05, 0.6, k.M('#e9eef0', { pat: 'noise' }), x, 0, 0, ci); B(1.25, 0.06, 0.65, teal, x, 1.05, 0, ci); B(0.5, 0.35, 0.05, navy, x, 1.12, -0.1, ci); B(0.7, 0.25, 0.7, belt, x + 0.95 * 0, 0, 0.75, ci); k.sign(String(i + 1), 0.3, 0.3, x, 1.7, 0.31, ci, { bg: '#f2d14b', fg: '#20313a' }); }
      boxCol(cols, -7.6, -3.8, -2.8, -2.9); spot('checkin', ci, -5.2, -3.4, -5.2, -1.8, 2.6);
      // security: a walk-through arch and an X-ray belt
      const sc = grp(0.4, 0, -2.6, scene); B(0.15, 2.2, 0.4, '#9aa7ae', -0.55, 0, 0, sc); B(0.15, 2.2, 0.4, '#9aa7ae', 0.55, 0, 0, sc); B(1.25, 0.2, 0.4, '#9aa7ae', 0, 2.2, 0, sc); S(0.06, k.M('#2f8a4a', { pat: 'none', emissive: '#2f8a4a', emissiveIntensity: 2 }), 0, 2.32, 0.2, sc);
      B(2.4, 0.8, 0.7, steelM, -1.9, 0, 0, sc); B(1.0, 0.7, 0.75, navy, -1.9, 0.8, 0, sc); B(2.4, 0.05, 0.6, belt, -1.9, 0.8, 0, sc); for (let i = 0; i < 3; i++) B(0.45, 0.12, 0.35, '#d9dee2', -2.9 + i * 0.7, 0.85, 0, sc);
      sign('SECURITY', 1.8, 0.34, 0.4, 2.85, -2.35, scene, { bg: '#20313a' }); boxCol(cols, -2.8, -3.0, -0.3, -2.2); spot('security', sc, 0.4, -2.6, 0.4, -1.2, 2.8);
      // departures board
      const fl = grp(-W + 0.25, 0, 1.0, scene, Math.PI / 2); B(3.4, 1.6, 0.1, '#111a20', 0, 1.3, 0, fl); const dTex = k.textTex('✈ DEPARTURES', { bg: '#111a20', fg: '#ffd27a', w: 512, h: 64 }); const dt0 = new T.Mesh(new T.PlaneGeometry(3.2, 0.3), new T.MeshBasicMaterial({ map: dTex })); dt0.position.set(0, 2.65, 0.06); fl.add(dt0);
      { const rowsM = [0, 1, 2, 3, 4].map(i => { const m2 = new T.Mesh(new T.PlaneGeometry(3.2, 0.26), new T.MeshBasicMaterial({ color: '#ffffff' })); m2.position.set(0, 2.3 - i * 0.3, 0.06); fl.add(m2); return m2; });
        const fillBoard = () => { const Dp = window.TRAVEL ? TRAVEL.departures() : { list: [] }; rowsM.forEach((m2, i) => { const r = Dp.list[i]; const txt = r ? `${r.time}  ${r.c.name.toUpperCase().padEnd(10, ' ')}  ${r.no}  GATE ${r.gate}  ${r.status.toUpperCase()}` : ''; if (m2.userData.txt === txt) return; m2.userData.txt = txt; if (m2.material.map) m2.material.map.dispose(); m2.material.map = k.textTex(txt || ' ', { bg: '#111a20', fg: r && /Boarding|gate/i.test(r.status) ? '#7fdc8a' : r && /Delayed/.test(r.status) ? '#ff8a7a' : '#ffd27a', w: 1024, h: 84 }); m2.material.needsUpdate = true; }); };
        fillBoard(); let bt = 0; animated.push(dt => { bt += dt; if (bt > 20) { bt = 0; fillBoard(); } }); }
      spot('departures', fl, -W + 0.3, 1.0, -W + 1.6, 1.0, 3.2);
      // the gate: seats facing the window and the boarding desk by the jet bridge door
      const gt = grp(4.6, 0, -3.6, scene); B(1.3, 1.05, 0.55, k.M('#e9eef0', { pat: 'noise' }), 1.0, 0, 0.2, gt); B(1.35, 0.06, 0.6, teal, 1.0, 1.05, 0.2, gt); sign('GATES A · B · C', 1.6, 0.36, 1.0, 2.6, -0.2, gt, { bg: '#f2d14b', fg: '#20313a' });
      B(1.8, 2.4, 0.1, '#7a8a95', 1.0, 0, -2.3, gt); for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { B(0.5, 0.45, 0.5, seatM, -2.6 + i * 0.6, 0, 1.4 + r * 1.1, gt); B(0.5, 0.5, 0.1, seatM, -2.6 + i * 0.6, 0.45, 1.65 + r * 1.1, gt); }
      boxCol(cols, 4.9, -3.7, 6.4, -3.0); boxCol(cols, 1.7, -2.4, 4.3, -1.0); spot('gate', gt, 5.6, -3.4, 5.6, -2.3, 2.8);
      // a bag drop belt and some travellers' suitcases
      [[-2.2, 3.4, '#c0392b'], [2.6, 2.6, '#3557a8'], [-6.2, 1.8, '#2f8a4a']].forEach(([x, z, c2]) => { B(0.45, 0.6, 0.25, k.M(c2, { pat: 'none', rough: 0.4 }), x, 0, z, scene); C(0.02, 0.02, 0.4, '#20313a', x, 0.6, z, scene); });
      // the flight booking desk: choose where to fly, see the time and the price
      const bk = grp(W - 0.9, 0, 2.2, scene, -Math.PI / 2); B(1.8, 1.05, 0.6, k.M('#e9eef0', { pat: 'noise' }), 0, 0, 0, bk); B(1.85, 0.06, 0.65, teal, 0, 1.05, 0, bk); B(0.55, 0.38, 0.05, navy, -0.4, 1.12, -0.1, bk); B(0.55, 0.38, 0.05, navy, 0.4, 1.12, -0.1, bk); sign('✈ BOOK A FLIGHT', 1.8, 0.34, 0, 2.5, -0.25, bk, { bg: '#3557a8' });
      { const ag = X.avatarMesh({ skin: 3, hair: 'bun', hairColour: 1, eyes: 1, top: 6, bottom: 1 }, { adult: true }); ag.position.set(0, 0, -0.75); bk.add(ag); }
      boxCol(cols, W - 1.6, 1.2, W - 0.2, 3.2); spot('book', bk, W - 0.9, 2.2, W - 2.2, 2.2, 2.8);
      // café and duty free by the entrance, like a real terminal
      const cf = grp(-W + 1.0, 0, 4.4, scene, Math.PI / 2); B(2.2, 1.0, 0.6, k.M('#8a6a4a', { pat: 'wood' }), 0, 0, 0, cf); B(2.25, 0.06, 0.65, '#20313a', 0, 1.0, 0, cf); C(0.15, 0.15, 0.35, '#c9cfd4', -0.6, 1.03, 0, cf); for (let i = 0; i < 4; i++) S(0.07, ['#d9a35b', '#c98a4b', '#e3b23c', '#f2efe6'][i], 0.1 + i * 0.2, 1.08, 0.1, cf, { s: [1.3, 0.6, 1] }); sign('☕ CAFÉ', 1.4, 0.32, 0, 2.3, -0.2, cf, { bg: '#6b4f36' }); boxCol(cols, -W + 0.4, 3.2, -W + 1.6, 5.6);
      const df = grp(W - 0.5, 0, -0.6, scene, -Math.PI / 2); for (let sh = 0; sh < 3; sh++) { B(1.6, 0.04, 0.4, '#c9cfd4', 0, 0.4 + sh * 0.55, 0, df); for (let i = 0; i < 6; i++) B(0.14, 0.3, 0.14, ['#e86aa6', '#f2d14b', '#3557a8', '#2f8a4a', '#d9433b', '#9b59b6'][(i + sh) % 6], -0.65 + i * 0.26, 0.44 + sh * 0.55, 0, df); } sign('DUTY FREE', 1.5, 0.3, 0, 2.2, 0, df, { bg: '#20313a' }); boxCol(cols, W - 0.8, -1.5, W - 0.1, 0.3);
      // the plane on the apron taxis out to the runway and back
      if (Tp && Tp.plane) { const tx = Tp.plane(k, '#e8eef2', 0.9); tx.rotation.y = Math.PI / 2; scene.add(tx); let tp = 0; animated.push(dt => { tp = (tp + dt / 40) % 1; const u = tp < 0.5 ? tp * 2 : 2 - tp * 2; tx.position.set(-40 + u * 70, 0, -D - 24); tx.rotation.y = tp < 0.5 ? Math.PI / 2 : -Math.PI / 2; }); }
      // travellers with suitcases: in through the door, check in, security, then the gate and onto the plane
      { let wk = null, nav = null, nextT = 1.5; const BAGS = ['#c0392b', '#3557a8', '#2f8a4a', '#20313a', '#e86aa6', '#f2d14b'];
        animated.push(dt => { if (!wk) { wk = walkers(scene, cols, animated); nav = navGrid(cols, [-W, -D, W, D + 0.6], 0.3, 0.28); } nextT -= dt; if (nextT > 0) return; nextT = 5 + Math.random() * 5; if (wk.list.length >= 6) return; const pl = scene.userData.player; if (pl && Math.hypot(pl.position.x, pl.position.z - (D - 0.3)) < 1.2) return;
          const w = wk.add(0, D - 0.3); w.nav = nav; w.m.rotation.y = Math.PI; const bag = grp(0.32, 0, -0.15, w.m); B(0.36, 0.5, 0.2, k.M(BAGS[Math.floor(Math.random() * BAGS.length)], { pat: 'none', rough: 0.4 }), 0, 0.05, 0, bag); C(0.012, 0.012, 0.35, '#20313a', 0, 0.55, 0, bag); [-0.12, 0.12].forEach(x => S(0.035, '#20313a', x, 0.04, 0.06, bag));
          const route = [[-5.2 + (Math.random() - 0.5) * 2.4, -1.9, -5.2, -3.4, 2.5], [0.4, -1.3, 0.4, -2.6, 1.5], [2.2 + Math.random() * 1.6, 0.4 + Math.random(), 5.6, -4, 3 + Math.random() * 4], [5.6, -D + 0.4, 5.6, -D - 2, 0]];
          const step = () => { const r = route.shift(); if (!r) return wk.remove(w); wk.go(w, r[0], r[1], () => { if (!route.length) return wk.remove(w); w.face = [r[2], r[3]]; w.wait = r[4]; w.done = () => { if (r === route0[0]) bag.visible = false; step(); }; }); }; const route0 = route.slice(); step(); }); }
      // announcements over the speakers
      { let at = 12; const pa = () => { const Dp = window.TRAVEL && TRAVEL.departures(); if (!Dp || !Dp.list.length) return; const mine = Dp.mine, r = mine ? Dp.list.find(x => x.no === mine.no) : Dp.list[Math.floor(Math.random() * 3)]; if (!r) return; const lines = [`Flight ${r.no} to ${r.c.name} is now boarding at gate ${r.gate}.`, `Please keep your bags with you at all times.`, `This is a call for passengers on flight ${r.no} to ${r.c.name}. Please go to gate ${r.gate}.`]; const ln = lines[Math.floor(Math.random() * lines.length)]; window.WF_SOUND && WF_SOUND.fx('bell'); scene.userData.tip && scene.userData.tip('🔊 “' + ln + '”'); setTimeout(() => { try { window.WF_SOUND && WF_SOUND.say ? WF_SOUND.say(ln) : speak(ln); } catch (e) {} }, 1300); };
        animated.push(dt => { at -= dt; if (at <= 0) { at = 45 + Math.random() * 20; if (!scene.userData.riding) pa(); } }); }
    } else if (o.inside === 'townhall') {
      lamp(-4, -2.5); lamp(4, -2.5); lamp(-3, 2.5); lamp(3, 2.5);
      const wd = k.M('#8a6a4a', { pat: 'wood' }), wd2 = k.M('#b08a60', { pat: 'wood' }), green = k.M('#3f7a52', { pat: 'fabric' }), red = k.M('#a8433b', { pat: 'fabric' }), navy = k.M('#2f4a6a', { pat: 'fabric' });
      B(2 * W, 0.02, 1.4, k.M('#7a2f36', { pat: 'fabric' }), 0, 0.05, 2.6, scene, { cast: false }); B(1.4, 0.02, 2 * D - 1, k.M('#7a2f36', { pat: 'fabric' }), 0, 0.05, 0, scene, { cast: false });
      sign('WONDERFIELD TOWN HALL · made-up simulations: nobody tells you what to think', 7.6, 0.32, 0, 2.75, -D + 0.08, scene, { bg: '#2f6f9f', fg: '#fff' });
      // council chamber: a horseshoe of desks with a chair at the head
      const cc = grp(-4.6, 0, -3.6, scene); for (let i = 0; i < 7; i++) { const a2 = -Math.PI * 0.9 + i / 6 * Math.PI * 0.8, x = Math.cos(a2) * 1.7, z = Math.sin(a2) * -1.3 + 0.4; const d2 = grp(x, 0, z, cc, -a2 - Math.PI / 2); B(0.7, 0.72, 0.4, wd, 0, 0, 0, d2); B(0.42, 0.45, 0.42, navy, 0, 0, -0.45, d2); C(0.015, 0.015, 0.25, '#20313a', 0.2, 0.72, 0.05, d2); }
      B(1.0, 0.95, 0.5, wd, 0, 0, -1.4, cc); B(0.5, 1.3, 0.12, red, 0, 0.4, -1.75, cc); sign('COUNCIL', 1.1, 0.26, 0, 1.25, -1.13, cc, { bg: '#7a2f36' }); boxCol(cols, -6.6, -5.4, -2.6, -2.4); spot('council', cc, -4.6, -3.6, -4.6, -1.7, 2.8);
      // Parliament: a model chamber with benches facing each other
      const pm = grp(0, 0, -4.4, scene); B(2.6, 0.8, 1.6, wd2, 0, 0, 0, pm); B(2.4, 0.05, 1.4, k.M('#2f6f4f', { pat: 'fabric' }), 0, 0.8, 0, pm); [-0.45, 0.45].forEach(z => { for (let r = 0; r < 3; r++) B(1.8, 0.08 + r * 0.07, 0.14, z < 0 ? green : red, 0, 0.82, z + Math.sign(z) * r * 0.15, pm); }); B(0.3, 0.2, 0.2, '#c9a24a', -1.0, 0.82, 0, pm); B(0.6, 0.06, 0.3, wd, 0, 0.82, 0, pm);
      sign('HOW A LAW IS MADE', 2.4, 0.3, 0, 1.9, -0.6, pm, { bg: '#2f6f4f' }); boxCol(cols, -1.4, -5.3, 1.4, -3.5); spot('parliament', pm, 0, -4.4, 0, -2.6, 2.6);
      // courtroom: raised judge's bench, witness box, two tables
      const ct = grp(4.6, 0, -3.8, scene); B(2.6, 0.35, 1.2, wd, 0, 0, -1.4, ct); B(2.2, 0.9, 0.5, wd, 0, 0.35, -1.15, ct); B(0.5, 1.0, 0.5, navy, 0, 0.35, -1.65, ct); S(0.12, '#c9a24a', 0.7, 1.35, -1.1, ct); C(0.03, 0.03, 0.25, '#6b4f36', -0.6, 1.25, -1.1, ct, { rz: 1.2 });
      B(0.8, 0.9, 0.8, wd2, 1.6, 0, -0.6, ct); [-0.8, 0.8].forEach(x => { B(1.2, 0.72, 0.6, wd2, x, 0, 0.6, ct); B(0.4, 0.45, 0.4, navy, x, 0, 1.15, ct); }); sign('COURT', 1.0, 0.26, 0, 1.75, -0.88, ct, { bg: '#20313a' }); B(0.2, 0.55, 0.02, '#c9a24a', 0, 2.1, -1.88, ct);
      boxCol(cols, 3.2, -5.4, 6.4, -2.9); spot('court', ct, 4.6, -3.8, 4.6, -1.7, 2.8);
      // polling station: two booths and a ballot box
      const pb = grp(-W + 0.9, 0, 0.6, scene, Math.PI / 2); [-0.7, 0.7].forEach(x => { B(1.1, 1.9, 0.05, k.M('#e9e4da', { pat: 'noise' }), x, 0, -0.55, pb); B(0.05, 1.9, 1.0, k.M('#e9e4da', { pat: 'noise' }), x - 0.55, 0, 0, pb); B(1.0, 0.04, 0.6, wd2, x, 0.95, -0.25, pb); }); B(0.05, 1.9, 1.0, k.M('#e9e4da', { pat: 'noise' }), 1.25, 0, 0, pb);
      B(0.55, 0.55, 0.45, k.M('#20313a', { pat: 'none', rough: 0.5 }), 0, 0, 1.0, pb); B(0.3, 0.02, 0.04, '#e3b23c', 0, 0.56, 1.0, pb); sign('POLLING STATION', 1.8, 0.3, 0, 2.15, -0.5, pb, { bg: '#20313a' }); boxCol(cols, -W, -0.8, -W + 1.6, 2.0); spot('ballot', pb, -W + 0.9, 0.6, -W + 2.6, 0.6, 2.8);
      // treasury table with piles of coins
      const tr = grp(-3.2, 0, 1.0, scene); C(0.9, 0.9, 0.06, wd2, 0, 0.72, 0, tr, { seg: 22 }); C(0.08, 0.12, 0.72, wd, 0, 0, 0, tr); for (let i = 0; i < 6; i++) { const a2 = i / 6 * Math.PI * 2; for (let j = 0; j < 1 + (i % 3); j++) C(0.09, 0.09, 0.03, '#d9b64a', Math.cos(a2) * 0.5, 0.79 + j * 0.035, Math.sin(a2) * 0.5, tr, { seg: 12 }); } sign('PUBLIC BUDGET', 1.6, 0.28, 0, 1.6, 0, tr, { bg: '#c9a24a', fg: '#20313a' }); cols.push({ x: -3.2, z: 1.0, r: 1.0 }); spot('budget', tr, -3.2, 1.0, -3.2, 2.5, 2.4);
      // world summit table with a globe
      const ws = grp(2.8, 0, 1.0, scene); C(0.95, 0.95, 0.06, wd2, 0, 0.72, 0, ws, { seg: 22 }); C(0.08, 0.12, 0.72, wd, 0, 0, 0, ws); S(0.28, k.M('#4c8fb5', { pat: 'noise' }), 0, 1.08, 0, ws, { seg: 18 }); C(0.02, 0.06, 0.1, wd, 0, 0.78, 0, ws); [[-0.6, '#7a2f36'], [0.6, '#2f6f4f']].forEach(([x, col]) => { C(0.012, 0.012, 0.45, '#9aa7ae', x, 0.78, -0.3, ws); B(0.22, 0.14, 0.01, col, x + 0.11, 1.1, -0.3, ws); }); sign('WORLD SUMMIT', 1.6, 0.28, 0, 1.75, 0, ws, { bg: '#3f6f8a' }); cols.push({ x: 2.8, z: 1.0, r: 1.0 }); spot('world', ws, 2.8, 1.0, 2.8, 2.6, 2.4);
      // news desk and notice board
      const nd = grp(W - 0.6, 0, 0.6, scene, -Math.PI / 2); B(2.4, 1.6, 0.06, k.M('#b08a60', { pat: 'noise' }), 0, 0.9, -0.3, nd); ['#fbf8f2', '#f4ead8', '#e8f1f6', '#fbf8f2'].forEach((c2, i) => B(0.45, 0.55, 0.01, c2, -0.8 + i * 0.53, 1.45 - (i % 2) * 0.35, -0.26, nd)); B(1.8, 0.75, 0.6, wd2, 0, 0, 0.3, nd); B(0.5, 0.35, 0.04, '#20313a', 0.4, 0.75, 0.25, nd); sign('NEWS DESK', 1.4, 0.28, 0, 2.0, -0.26, nd, { bg: '#20313a' }); boxCol(cols, W - 1.2, -0.7, W, 1.9); spot('news', nd, W - 0.6, 0.6, W - 2.2, 0.6, 2.8);
      // community action studio: a craft table with posters
      const ca = grp(-5.4, 0, 4.2, scene); B(1.8, 0.72, 0.9, k.M('#e3b23c', { pat: 'wood' }), 0, 0, 0, ca); ['#d9644a', '#4c8fb5', '#6aa36f'].forEach((c2, i) => B(0.4, 0.02, 0.3, c2, -0.55 + i * 0.55, 0.73, 0, ca, { ry: i * 0.3 })); C(0.06, 0.06, 0.18, '#9a6fb0', 0.7, 0.72, 0.3, ca, { seg: 8 }); sign('📣 COMMUNITY ACTION', 1.8, 0.3, 0, 1.4, -0.45, ca, { bg: '#d9644a' }); boxCol(cols, -6.4, 3.7, -4.4, 4.7); spot('action', ca, -5.4, 4.2, -3.9, 4.2, 2.4);
      // rules and fairness corner: a rug, cushions and a "our rules" poster
      const rc = grp(5.4, 0, 4.0, scene); C(1.2, 1.2, 0.02, k.M('#6aa36f', { pat: 'fabric' }), 0, 0.03, 0, rc, { seg: 24 }); [[-0.6, 0.3, '#e3b23c'], [0.6, 0.3, '#4c8fb5'], [0, -0.6, '#e0849a']].forEach(([x, z, c2]) => S(0.32, k.M(c2, { pat: 'fabric' }), x, 0.2, z, rc, { s: [1, 0.55, 1], seg: 14 })); sign('🤝 Take turns · Be kind · Listen', 2.2, 0.32, 0, 1.6, -1.2, rc, { bg: '#fbf8f2', fg: '#20313a' }); spot('rules', rc, 5.4, 4.0, 3.9, 4.0, 2.0);
      const pdoor = grp(-2.1, 0, -D + 0.15, scene); B(1.3, 2.3, 0.1, k.M('#6b4f36', { pat: 'wood' }), 0, 0, 0, pdoor); B(1.5, 0.15, 0.15, '#c9a24a', 0, 2.3, 0, pdoor); sign('➜ PARLIAMENT', 1.4, 0.3, 0, 2.6, 0.05, pdoor, { bg: '#2f4a6a' }); spot('parl', pdoor, -2.1, -D + 0.3, -2.1, -D + 1.4, 3.0);
      const gd = grp(3.4, 0, 4.6, scene); B(0.7, 1.1, 0.5, k.M('#b08a60', { pat: 'wood' }), 0, 0, 0, gd); B(0.6, 0.4, 0.04, '#fbf8f2', 0, 1.15, 0.1, gd, { rx: -0.4 }); cols.push({ x: 3.4, z: 4.6, r: 0.4 }); spot('hub', gd, 3.4, 4.6, 3.4, 3.4, 2.0);
      // Ms Mensah, the clerk, by the door
      const clerk = X.charMesh(SIMD.char); clerk.position.set(1.8, 0, 4.4); clerk.rotation.y = -0.5; scene.add(clerk); cols.push({ x: 1.8, z: 4.4, r: 0.35 }); animated.push((dt, t) => { clerk.rotation.y = -0.5 + Math.sin(t * 0.4) * 0.3; });
    } else if (o.inside === 'parliament') {
      lamp(-4, -2); lamp(4, -2); lamp(0, 2.5);
      const wd = k.M('#6b4f36', { pat: 'wood' }), bench = k.M('#3f6f8a', { pat: 'fabric' }), carpet = k.M('#5a7a6a', { pat: 'fabric' });
      B(3.2, 0.02, 9, carpet, 0, 0.05, -1.2, scene, { cast: false });
      // two sets of benches facing each other across the floor, the Speaker's chair at the end
      [-1, 1].forEach(sd => { for (let r = 0; r < 3; r++) { const x = sd * (2.2 + r * 0.9); B(0.7, 0.42 + r * 0.25, 7.0, wd, x, 0, -1.6, scene); B(0.55, 0.12, 6.8, bench, x, 0.42 + r * 0.25, -1.6, scene); B(0.12, 0.5, 6.8, bench, x + sd * 0.3, 0.54 + r * 0.25, -1.6, scene); } boxCol(cols, sd > 0 ? 1.8 : -4.4, -5.2, sd > 0 ? 4.4 : -1.8, 2.0); });
      const sc = grp(0, 0, -5.3, scene); B(1.4, 0.4, 0.9, wd, 0, 0, 0, sc); B(0.9, 2.4, 0.2, wd, 0, 0.4, -0.35, sc); B(0.8, 0.5, 0.6, bench, 0, 0.4, 0, sc); K(0.5, 0.5, '#c9a24a', 0, 2.8, -0.35, sc, { seg: 4, ry: Math.PI / 4 });
      B(1.6, 0.8, 1.0, k.M('#8a6a4a', { pat: 'wood' }), 0, 0, -3.6, scene); [-0.5, 0.5].forEach(x => B(0.4, 0.3, 0.3, '#c9a24a', x, 0.8, -3.6, scene)); boxCol(cols, -0.9, -6.0, 0.9, -3.0);
      sign('THE CHAMBER', 2.0, 0.35, 0, 2.7, -D + 0.1, scene, { bg: '#2f4a6a' }); spot('chamber', sc, 0, -4.2, 0, -2.2, 3.4);
      // committee room: a table in the corner
      const cr = grp(-6.2, 0, 3.6, scene); B(2.2, 0.72, 1.0, k.M('#b08a60', { pat: 'wood' }), 0, 0, 0, cr); [-0.7, 0, 0.7].forEach(x => [-1, 1].forEach(z => B(0.4, 0.45, 0.4, bench, x, 0, z * 0.75, cr))); B(0.3, 0.02, 0.4, '#fbf8f2', -0.4, 0.73, 0, cr); B(0.3, 0.02, 0.4, '#fbf8f2', 0.4, 0.73, 0, cr); sign('COMMITTEE ROOM', 1.8, 0.3, 0, 1.6, -1.1, cr, { bg: '#2f4a6a' }); boxCol(cols, -7.5, 2.6, -4.9, 4.6); spot('committee', cr, -6.2, 3.6, -4.2, 3.6, 2.4);
      // public gallery: raised seating behind a rail
      const pg2 = grp(6.0, 0, 3.6, scene); B(3.2, 0.9, 2.0, k.M('#d8d1c4', { pat: 'stone' }), 0, 0, 0, pg2); for (let i = 0; i < 4; i++) B(0.5, 0.45, 0.5, bench, -1.2 + i * 0.8, 0.9, 0.3, pg2); B(3.2, 0.5, 0.06, '#c9a24a', 0, 0.9, -0.95, pg2); sign('PUBLIC GALLERY', 1.8, 0.3, 0, 2.1, -1.0, pg2, { bg: '#2f4a6a' }); boxCol(cols, 4.4, 2.6, 7.6, 4.6); spot('gallery', pg2, 6.0, 3.6, 4.0, 3.0, 2.8);
      // a map of parliaments on the side wall
      const mp = grp(W - 0.1, 0, -2.6, scene, -Math.PI / 2); B(2.4, 1.4, 0.05, k.M('#e8f1f6', { pat: 'paper' }), 0, 1.0, 0, mp); [['#4f8a43', -0.6, 1.5], ['#e3b23c', 0.3, 1.8], ['#d9644a', 0.7, 1.2], ['#4c8fb5', -0.2, 1.1]].forEach(([c2, x, y]) => S(0.18, c2, x, y, 0.05, mp, { s: [1.4, 0.8, 0.2] })); sign('COMPARE COUNTRIES', 2.0, 0.3, 0, 2.6, 0.05, mp, { bg: '#2f4a6a' }); spot('compare', mp, W - 0.3, -2.6, W - 1.8, -2.6, 2.8);
      const clerk2 = X.charMesh(SIMD.char); clerk2.position.set(1.6, 0, 4.4); clerk2.rotation.y = -0.4; scene.add(clerk2); cols.push({ x: 1.6, z: 4.4, r: 0.35 });
    } else if (o.inside === 'museum') {
      lamp(-4, -2); lamp(3, -2); lamp(0, 3);
      // dinosaur skeleton on a plinth
      const dn = grp(-3.6, 0, -2.6, scene, 0.3); const bone = k.M('#e9e0c8', { pat: 'noise', rough: 0.7 }); B(5.2, 0.3, 2.0, k.M('#7a6a58', { pat: 'stone' }), 0, 0, 0, dn);
      for (let i = 0; i < 14; i++) { const x = -2.2 + i * 0.32, y = 2.1 + Math.sin(i / 13 * Math.PI) * 0.4 - (i > 10 ? (i - 10) * 0.25 : 0); S(0.12, bone, x, y, 0, dn, { seg: 8 }); if (i > 2 && i < 10) k.TOR(0.38, 0.03, bone, x, y - 0.38, 0, dn, { ry: Math.PI / 2, arc: Math.PI, rz: Math.PI }); }
      S(0.38, bone, 2.5, 2.4, 0, dn, { s: [1.4, 0.8, 0.7], seg: 12 }); B(0.6, 0.12, 0.4, bone, 2.9, 2.1, 0, dn); [[-0.9, 1], [0.9, 1]].forEach(([x]) => { C(0.07, 0.07, 1.8, bone, x, 0.3, 0.35, dn); C(0.07, 0.07, 1.8, bone, x, 0.3, -0.35, dn); });
      sign('DINOSAUR HALL', 1.8, 0.35, 0, 0.5, 1.02, dn, { bg: '#5a4a3a' }); boxCol(cols, -6.4, -4.0, -0.8, -1.2); spot('dino', dn, -3.6, -2.6, -3.0, -0.4, 3.6);
      // timeline wall along the back
      const tw = grp(3.4, 0, -D + 0.1, scene); B(5.4, 1.4, 0.06, k.M('#f4ead8', { pat: 'paper' }), 0, 0.9, 0, tw); B(5.0, 0.06, 0.04, '#7a5a2a', 0, 1.55, 0.05, tw);
      ['🦕', '🏺', '🏛', '🏰', '🚂', '🚀'].forEach((e, i) => sign(e, 0.5, 0.5, -2.1 + i * 0.84, 1.25, 0.06, tw, { bg: '#fbf8f2', fg: '#20313a' })); sign('TIMELINE', 1.4, 0.32, 0, 2.5, 0.06, tw, { bg: '#7a5a2a' }); spot('timeline', tw, 3.4, -D + 0.3, 3.4, -D + 1.8, 3.0);
      // then-and-now glass cases
      const cs = grp(W - 1.0, 0, 0.8, scene, -Math.PI / 2); [-1, 1].forEach(sd => { B(1.0, 0.9, 0.8, '#5a4a3a', sd * 0.8, 0, 0, cs); B(0.96, 0.6, 0.76, k.M('#cfe3f5', { pat: 'none', transparent: true, opacity: 0.35, rough: 0.05 }), sd * 0.8, 0.9, 0, cs); }); C(0.06, 0.08, 0.2, '#f2efe6', -0.8, 0.9, 0, cs); S(0.05, '#ffb347', -0.8, 1.15, 0, cs); B(0.3, 0.18, 0.2, '#20313a', 0.8, 0.9, 0, cs);
      sign('THEN AND NOW', 1.4, 0.3, 0, 1.9, 0, cs, { bg: '#3f6f8a' }); boxCol(cols, W - 1.5, -0.9, W, 2.5); spot('thennow', cs, W - 1.0, 0.8, W - 2.4, 0.8, 2.6);
      // Egypt doorway and art wall
      const eg = grp(-W + 0.1, 0, 2.6, scene, Math.PI / 2); B(2.2, 2.6, 0.1, '#d9b366', 0, 0, 0, eg); B(1.4, 2.0, 0.12, '#20313a', 0, 0, 0.02, eg); sign('ANCIENT EGYPT →', 1.8, 0.35, 0, 2.3, 0.1, eg, { bg: '#7a5a2a' }); spot('egypt', eg, -W + 0.2, 2.6, -W + 1.8, 2.6, 3.0);
      const art = grp(4.6, 0, D - 1.2, scene, Math.PI); [-1.2, 0, 1.2].forEach((x, i) => { B(0.9, 0.7, 0.05, '#b08a60', x, 1.3, 0, art); B(0.76, 0.56, 0.06, ['#e3b23c', '#4c8fb5', '#e0849a'][i], x, 1.37, 0.01, art); }); B(3.8, 1.9, 0.1, wallM, 0, 0.9, -0.08, art); boxCol(cols, 2.6, D - 1.4, 6.6, D - 1.0); spot('art', art, 4.6, D - 1.2, 4.6, D - 2.5, 2.8);
          { const cu = X.charMesh('hughes'); cu.position.set(1.2, 0, -1.6); cu.rotation.y = Math.PI * 0.85; scene.add(cu); cols.push({ x: 1.2, z: -1.6, r: 0.4 }); animated.push((dt, t) => { cu.rotation.y = Math.PI * 0.85 + Math.sin(t * 0.3) * 0.3; }); }
    } else if (o.inside === 'library') {
      lamp(-4, -2); lamp(3, -2); lamp(0, 3);
      const bookGoods = [['b', '#b5523b', 0.42], ['b', '#3f6f8a', 0.38], ['b', '#e3b23c', 0.45], ['b', '#5b3d6b', 0.4], ['b', '#6aa36f', 0.36], ['b', '#d9644a', 0.44]];
      shelfUnit(-4.2, -D + 0.5, 0, 5.2, 0, 'stories', bookGoods); sign('STORIES', 1.8, 0.4, -4.2, 2.35, -D + 0.25, scene, { bg: '#5b3d6b' });
      shelfUnit(-W + 0.7, -1.2, Math.PI / 2, 4.4, 0, 'facts', bookGoods.slice().reverse()); spots.pop();
      // returns trolley
      const tr = grp(1.2, 0, -1.6, scene, 0.3); B(1.6, 0.08, 0.7, '#7a8a95', 0, 0.35, 0, tr); B(1.6, 0.08, 0.7, '#7a8a95', 0, 0.85, 0, tr); [-0.75, 0.75].forEach(x => [-0.3, 0.3].forEach(z => { C(0.03, 0.03, 0.9, '#7a8a95', x, 0.1, z, tr); S(0.07, '#20313a', x, 0.07, z, tr); }));
      for (let i = 0; i < 7; i++) B(0.14, 0.38 + (i % 3) * 0.05, 0.5, ['#b5523b', '#3f6f8a', '#e3b23c', '#6aa36f'][i % 4], -0.6 + i * 0.2, 0.93, 0, tr, { rz: (i % 2 ? 0.08 : -0.05) });
      sign('RETURNS', 1.0, 0.25, 0, 1.6, 0.36, tr, { bg: '#e3b23c', fg: '#20313a' }); cols.push({ x: 1.2, z: -1.6, r: 0.9 }); spot('shelves', tr, 1.2, -1.6, 1.4, -0.2, 2.4);
      // borrowing desk with Nana Ife
      const dk = grp(4.2, 0, -D + 2.0, scene); B(3.4, 1.0, 1.0, k.M('#8b5b3d', { pat: 'wood' }), 0, 0, 0, dk); B(3.5, 0.08, 1.1, k.M('#e9e2d6', { pat: 'noise' }), 0, 1.0, 0, dk); B(0.5, 0.35, 0.05, '#2b3238', -0.8, 1.08, -0.2, dk); B(0.3, 0.12, 0.25, '#c0392b', 0.6, 1.08, 0.1, dk);
      sign('BORROW & RETURN', 1.8, 0.35, 0, 2.6, 0, dk, { bg: '#5b3d6b' }); boxCol(cols, 2.4, -D + 1.4, 6.0, -D + 2.6); spot('desk', dk, 4.2, -D + 2.0, 4.2, -D + 3.4, 3.0);
      const ife = X.charMesh('ife'); ife.position.set(4.2, 0, -D + 0.9); scene.add(ife); animated.push((dt, t) => { ife.rotation.y = Math.sin(t * 0.35) * 0.3; });
      // computers on the right wall
      const pc = grp(W - 0.9, 0, 2.2, scene, -Math.PI / 2); B(2.6, 0.75, 0.8, k.M('#e9e2d6', { pat: 'noise' }), 0, 0, 0, pc); [-0.6, 0.6].forEach(x => { B(0.55, 0.38, 0.05, '#20313a', x, 0.95, -0.15, pc); B(0.5, 0.32, 0.02, k.M('#7fb7d6', { pat: 'none', emissive: '#7fb7d6', emissiveIntensity: 0.7 }), x, 0.98, -0.12, pc); B(0.06, 0.2, 0.06, '#20313a', x, 0.75, -0.18, pc); C(0.22, 0.22, 0.06, '#4c8fb5', x, 0.45, 0.55, pc); });
      boxCol(cols, W - 1.4, 0.8, W, 3.6); spot('computer', pc, W - 0.9, 2.2, W - 2.2, 2.2, 2.4);
      // reading corner
      const rc = grp(-4.6, 0, 2.8, scene); C(1.7, 1.7, 0.03, k.M('#e0849a', { pat: 'fabric' }), 0, 0.01, 0, rc, { seg: 28 }); [[-0.9, 0.5, '#e3b23c'], [0.9, 0.6, '#4c8fb5'], [0, -0.9, '#6aa36f']].forEach(([x, z, c]) => S(0.5, k.M(c, { pat: 'fabric' }), x, 0.32, z, rc, { s: [1, 0.65, 1], seg: 16 }));
      B(1.8, 0.9, 0.4, k.M('#b08a60', { pat: 'wood' }), 0, 0, -1.6, rc); for (let i = 0; i < 6; i++) B(0.2, 0.3, 0.25, ['#b5523b', '#3f6f8a', '#e3b23c'][i % 3], -0.6 + i * 0.24, 0.9, -1.6, rc);
      sign('READING CORNER', 1.8, 0.35, 0, 1.6, -1.35, rc, { bg: '#e0849a' }); spot('corner', rc, -4.6, 2.8, -3.0, 2.2, 2.2);
    } else if (o.inside === 'school') {
      lamp(-4, -2.5); lamp(2, -2.5); lamp(-2, 2.5); lamp(4.5, 2.5);
      // whiteboard and teacher's desk
      const wb = grp(-3, 0, -D + 0.12, scene); B(4.2, 1.6, 0.06, '#fbfbf8', 0, 1.0, 0, wb); B(4.4, 0.08, 0.2, '#9aa7ae', 0, 0.95, 0.08, wb); sign((() => { try { return 'Today: ' + SIM.timetable().filter(x => !['Register', 'Lunch'].includes(x.sj)).map(x => x.sj).join(' · '); } catch (e) { return 'Today'; } })(), 4.0, 0.42, 0, 2.2, 0.04, wb, { bg: '#fbfbf8', fg: '#2f6f9f' }); sign('7 × 8 = ?    cat · hat · sat', 3.2, 0.35, 0, 1.55, 0.04, wb, { bg: '#fbfbf8', fg: '#20313a' }); boxCol(cols, -5.2, -D, -0.8, -D + 0.3);
      const td = grp(2.6, 0, -4.2, scene); B(2.0, 0.78, 0.9, k.M('#a8794f', { pat: 'wood' }), 0, 0, 0, td); B(0.4, 0.3, 0.3, '#e3b23c', -0.5, 0.78, 0, td); S(0.1, '#d9433b', 0.5, 0.88, 0, td); boxCol(cols, 1.5, -4.7, 3.7, -3.7);
      const teacher = X.charMesh('rivera'); teacher.position.set(3.4, 0, -5.1); scene.add(teacher); cols.push({ x: 3.4, z: -5.1, r: 0.4 }); animated.push((dt, t) => { teacher.rotation.y = Math.sin(t * 0.35) * 0.4; });
      spot('board', wb, -3, -D + 0.12, -3, -3.6, 3.0); spot('lesson', td, 2.6, -4.2, 2.6, -2.8, 2.8);
      // homework tray on Ms Rivera's desk: hand in what is in your book bag
      { const tr = grp(1.85, 0.78, -4.2, scene); B(0.42, 0.08, 0.32, '#4c8fb5', 0, 0, 0, tr); B(0.36, 0.03, 0.26, '#fbf8f2', 0, 0.06, 0, tr); sign('Homework', 0.36, 0.09, 0, 0.16, 0.17, tr, { bg: '#fbf8f2', fg: '#2f6f9f' });
        scene.userData.uses.push({ icon: '📥', label: 'Homework tray', verb: 'Hand in my homework', stand: new T.Vector3(1.3, 0, -3.2), top: new T.Vector3(1.85, 1.5, -4.2), use: () => { window.HW && HW.tray(); return true; } }); }
      // pupils' tables with classmates
      const kids = ['kofi', 'zara', 'finn', 'ama', 'rafi'], seatsAt = []; let ki = 0;
      [[-5, -1.4], [-2, -1.4], [-5, 1.2], [-2, 1.2]].forEach(([x, z], ti) => { B(1.8, 0.62, 0.9, k.M('#e3b23c', { pat: 'wood' }), x, 0, z, scene); boxCol(cols, x - 0.95, z - 0.5, x + 0.95, z + 0.5);
        [-0.45, 0.45].forEach((dx, j) => { const ch = grp(x + dx, 0, z + 0.85, scene, Math.PI); B(0.4, 0.38, 0.4, '#4c8fb5', 0, 0, 0, ch); B(0.4, 0.4, 0.05, '#4c8fb5', 0, 0.38, 0.18, ch); B(0.3, 0.02, 0.22, '#fbf8f2', x + dx, 0.63, z + 0.15, scene);
          if ((ti + j) % 2 === 0 && ki < kids.length) { const kd = X.charMesh(kids[ki++]); const P = kd.userData.parts || {}; ['legL', 'legR'].forEach(n => P[n] && (P[n].rotation.x = -1.45)); ['kneeL', 'kneeR'].forEach(n => P[n] && (P[n].rotation.x = 1.45)); kd.position.set(x + dx, -0.05, z + 0.85); kd.rotation.y = Math.PI; kd.userData.seated = true; scene.add(kd); animated.push((dt, t) => { if (P.armR) P.armR.rotation.x = -0.6 + Math.sin(t * 1.3 + ki) * 0.15; }); }
          else seatsAt.push([x + dx, z + 0.85]); }); });
      // the child's own seat: name card on the desk; sitting down starts the day's lesson
      { const [mx, mz] = seatsAt.find(([sx]) => sx > -3) || seatsAt[0]; let nm = 'Me'; try { nm = (typeof child === 'function' && child() && child().name) || 'Me'; } catch (e) {}
        const card = grp(mx, 0.63, mz - 0.55, scene); B(0.34, 0.12, 0.02, '#fbf8f2', 0, 0, 0, card, { rx: -0.35 }); sign(nm, 0.32, 0.1, 0, 0.065, 0.02, card, { bg: '#fbf8f2', fg: '#2f6f9f' }).rotation.x = -0.35;
        B(0.18, 0.02, 0.24, '#4c8fb5', mx - 0.15, 0.63, mz - 0.25, scene); C(0.012, 0.012, 0.18, '#e3b23c', mx + 0.12, 0.64, mz - 0.25, scene, { rx: Math.PI / 2, seg: 6 });
        const sit = () => { const pl = scene.userData.player; pl.position.set(mx, 0, mz); pl.rotation.y = Math.PI; pl.userData.sitting = { x: mx, z: mz }; };
        scene.userData.uses.push({ icon: '🪑', label: 'My seat', verb: 'Sit down for the lesson', stand: new T.Vector3(mx, 0, mz + 0.8), top: new T.Vector3(mx, 1.9, mz), use: () => { sit(); scene.userData.tip && scene.userData.tip('You sit down at your desk. Ms Rivera is starting the lesson…'); setTimeout(() => o.onSpot && o.onSpot('school', 'lesson'), 1200); return true; } }); }
      // coat pegs
      const pegs = grp(W - 0.12, 0, -2.4, scene, -Math.PI / 2); B(3.0, 0.12, 0.08, '#a8794f', 0, 1.5, 0, pegs); ['#d9644a', '#4c8fb5', '#e3b23c', '#6aa36f', '#9a6fb0'].forEach((c, i) => { C(0.03, 0.03, 0.12, '#9aa7ae', -1.2 + i * 0.6, 1.45, 0.08, pegs, { rx: Math.PI / 2 }); B(0.36, 0.6, 0.12, k.M(c, { pat: 'fabric' }), -1.2 + i * 0.6, 0.85, 0.12, pegs); }); boxCol(cols, W - 0.4, -4, W, -0.8); spot('pegs', pegs, W - 0.12, -2.4, W - 1.6, -2.4, 2.6);
      // book corner
      const bc = grp(5, 0, 3.4, scene); C(1.5, 1.5, 0.03, k.M('#9a6fb0', { pat: 'fabric' }), 0, 0.01, 0, bc, { seg: 28 }); [[-0.8, 0.4, '#e3b23c'], [0.8, 0.5, '#6aa36f']].forEach(([x, z, c]) => S(0.45, k.M(c, { pat: 'fabric' }), x, 0.3, z, bc, { s: [1, 0.65, 1], seg: 16 })); B(2.2, 1.0, 0.4, k.M('#b08a60', { pat: 'wood' }), 0, 0, 1.9, bc); for (let i = 0; i < 8; i++) B(0.2, 0.3, 0.25, ['#b5523b', '#3f6f8a', '#e3b23c', '#6aa36f'][i % 4], -0.85 + i * 0.24, 1.0, 1.9, bc); boxCol(cols, 3.8, 5.1, 6.2, 5.6); spot('books', bc, 5, 3.4, 3.4, 2.6, 2.4);
      // lunch hatch and PE corner
      const lh = grp(-W + 0.12, 0, 3.4, scene, Math.PI / 2); B(2.6, 1.0, 0.7, k.M('#c9d1d6', { pat: 'metal', metal: 0.4 }), 0, 0, 0.3, lh); [['#e3b23c', -0.8], ['#6aa36f', 0], ['#d9644a', 0.8]].forEach(([c, x]) => { C(0.25, 0.22, 0.12, '#fbf8f2', x, 1.0, 0.3, lh, { seg: 14 }); S(0.16, c, x, 1.12, 0.3, lh, { s: [1, 0.4, 1] }); }); sign('🍽 LUNCH', 1.4, 0.35, 0, 2.2, 0.02, lh, { bg: '#6aa36f' }); boxCol(cols, -W, 2.0, -W + 1.1, 4.8); spot('lunch', lh, -W + 0.4, 3.4, -W + 2.0, 3.4, 2.6);
      const pe = grp(-6, 0, -4.2, scene); B(1.8, 0.08, 1.2, k.M('#2f6f9f', { pat: 'fabric' }), 0, 0, 0, pe); [[-0.6, 0.9], [0.6, 0.9]].forEach(([x, z]) => K(0.15, 0.35, '#e07a3a', x, 0, z, pe)); S(0.16, '#d9433b', 0.5, 0.24, -0.2, pe); sign('🤸 PE', 0.8, 0.3, 0, 1.6, -0.62, pe, { bg: '#2f6f9f' }); spot('pe', pe, -6, -4.2, -6, -2.9, 2.2);
    } else if (o.inside === 'interiors') {
      lamp(-4, -2); lamp(3, -2); lamp(0, 3);
      const sofa = (x, z, ry, col) => { const g = grp(x, 0, z, scene, ry); const m = k.M(col, { pat: 'fabric', sheen: 0.5 }); B(2.2, 0.45, 0.9, m, 0, 0.1, 0, g); B(2.2, 0.6, 0.25, m, 0, 0.5, -0.35, g); [-1, 1].forEach(sd => B(0.25, 0.35, 0.9, m, sd * 1.0, 0.5, 0, g)); [-0.5, 0.5].forEach(dx => B(0.6, 0.15, 0.55, k.M(k.shade(col, 1.15), { pat: 'fabric' }), dx, 0.55, 0.05, g)); return g; };
      const s1 = sofa(-4.5, -D + 1.4, 0, '#6aa36f'); boxCol(cols, -5.7, -D + 0.8, -3.3, -D + 2.0); spot('showroom', s1, -4.5, -D + 1.4, -4.5, -D + 3.0, 2.4);
      sofa(0.5, -D + 1.4, 0, '#d9644a'); boxCol(cols, -0.7, -D + 0.8, 1.7, -D + 2.0);
      C(1.4, 1.4, 0.02, k.M('#e3b23c', { pat: 'fabric' }), 0.5, 0.06, -D + 2.6, scene, { seg: 32, cast: false });
      const bed = grp(W - 1.6, 0, -1.2, scene, -Math.PI / 2); PROPS.bed(bed); boxCol(cols, W - 2.4, -2.4, W, 0.0);
      [[-W + 1.0, -1.5], [-W + 1.0, 0.5]].forEach(([x, z], i) => { const g = grp(x, 0, z, scene, Math.PI / 2); B(1.6, 2.0, 0.45, k.M('#a77b52', { pat: 'wood' }), 0, 0, 0, g); [0.5, 1.1, 1.6].forEach(y => B(1.5, 0.05, 0.4, k.M('#8a6a4a', { pat: 'wood' }), 0, y, 0.02, g)); for (let j = 0; j < 5; j++) S(0.12, ['#4f8a43', '#e0849a', '#e3b23c', '#4c8fb5'][(j + i) % 4], -0.55 + j * 0.28, 1.25, 0.05, g); boxCol(cols, x - 0.35, z - 0.85, x + 0.35, z + 0.85); });
      [[3.6, 2.6], [-2.6, 2.8]].forEach(([x, z]) => { C(0.25, 0.18, 0.5, '#b5653c', x, 0, z, scene); S(0.45, k.M('#4d7a42', { pat: 'leaves' }), x, 0.9, z, scene, { seg: 8 }); cols.push({ x, z, r: 0.4 }); });
      const ctr = grp(4.2, 0, 3.4, scene, Math.PI); B(2.4, 1.0, 0.8, k.M('#5f7a4a', { pat: 'wood' }), 0, 0, 0, ctr); boxCol(cols, 3.0, 3.0, 5.4, 3.8); const mei = X.charMesh(SIMD.char); mei.position.set(4.2, 0, 2.5); scene.add(mei); cols.push({ x: 4.2, z: 2.5, r: 0.35 });
      sign('HOME & LIVING', 3.0, 0.5, 0, 2.6, -D + 0.08, scene, { bg: '#5f7a4a', w: 1024, h: 160 });
    } else if (['bakery', 'coffee', 'bank', 'post', 'dentist'].includes(o.inside)) {
      const id = o.inside; lamp(-3, -2); lamp(3, -2); lamp(0, 2.5);
      const tone = { bakery: '#b5793b', coffee: '#5a3d2b', bank: '#1f4e8c', post: '#c0392b', dentist: '#2f8a86' }[id];
      const keeper = X.charMesh(SIMD.char); keeper.position.set(-2.2, 0, -4.6); scene.add(keeper); cols.push({ x: -2.2, z: -4.6, r: 0.4 }); animated.push((dt, t) => { keeper.rotation.y = Math.sin(t * 0.4) * 0.3; });
      const ctr = grp(-1, 0, -3.6, scene); B(7, 1.05, 0.9, k.M(tone, { pat: 'wood' }), 0, 0, 0, ctr); B(7.1, 0.08, 1.0, k.M('#f2efe6', { pat: 'tiles' }), 0, 1.05, 0, ctr); boxCol(cols, -4.5, -4.1, 2.5, -3.1);
      sign(SIMD.name.toUpperCase(), 3.6, 0.55, 0, 2.6, -D + 0.08, scene, { bg: tone, w: 1024, h: 160 });
      const keys = Object.keys(SIMD.spots);
      if (id === 'bakery') { for (let i = 0; i < 9; i++) S(0.16, ['#d9a35b', '#c98a4b', '#e8c27a', '#f2b6c6'][i % 4], -3.8 + i * 0.7, 1.22, -3.6, scene, { s: [1.5, 0.7, 1] }); B(0.06, 0.6, 0.9, k.M('#bfe0f0', { pat: 'none', transparent: true, opacity: 0.4 }), -1, 1.13, -3.15, scene); const ov = grp(5.6, 0, -4.4, scene); /* the real oven itself is built by work3d buildOven() */ spot('counter', ctr, -1, -3.6, -1, -2.2, 2.6); spot('oven', ov, 5.6, -4.4, 5.6, -2.6, 2.8); }
      if (id === 'coffee') { const mach = grp(-3.4, 1.1, -3.6, scene); B(0.9, 0.7, 0.5, k.M('#9aa7ae', { pat: 'metal', metal: 0.7 }), 0, 0, 0, mach); for (let i = 0; i < 5; i++) C(0.07, 0.06, 0.12, '#ffffff', 0.5 + i * 0.3, 0, 0.1, ctr); [[3.2, 1.6], [5.6, 1.6], [3.2, 4.2]].forEach(([x, z]) => { C(0.5, 0.5, 0.05, k.M('#f2efe6', { pat: 'wood' }), x, 0.75, z, scene, { seg: 18 }); C(0.06, 0.1, 0.75, '#4b3a2a', x, 0, z, scene); [-0.75, 0.75].forEach(dx => { B(0.4, 0.06, 0.4, '#8a5a32', x + dx, 0.45, z, scene); }); cols.push({ x, z, r: 0.6 }); });
        const bst = grp(4.6, 0, -4.6, scene); B(2.4, 1.0, 1.0, k.M('#6b4a30', { pat: 'wood' }), 0, 0, 0, bst); boxCol(cols, 3.4, -5.1, 5.8, -4.1); spot('counter', ctr, -1, -3.6, -1, -2.2, 2.6); spot('barista', bst, 4.6, -4.6, 4.6, -3.0, 2.6); }
      if (id === 'bank') { [-3, 0, 3].forEach(x => B(0.04, 0.9, 0.9, k.M('#bfe0f0', { pat: 'none', transparent: true, opacity: 0.35 }), x - 1, 1.1, -3.6, scene)); const atm = grp(6.4, 0, -1.4, scene, -Math.PI / 2); B(1.0, 1.9, 0.6, k.M('#5a6a7a', { pat: 'metal', metal: 0.6 }), 0, 0, 0, atm); B(0.6, 0.4, 0.04, k.M('#7fc4ff', { pat: 'none', emissive: '#7fc4ff', emissiveIntensity: 0.6 }), 0, 1.3, 0.31, atm); boxCol(cols, 6.0, -2.0, 7.0, -0.8);
        const mg = grp(-5.6, 0, 1.8, scene); B(1.8, 0.8, 1.0, k.M('#8a6a4a', { pat: 'wood' }), 0, 0, 0, mg); const mgr = X.charMesh('adeyemi'); mgr.position.set(-6.6, 0, 1.8); mgr.rotation.y = Math.PI / 2; scene.add(mgr); boxCol(cols, -6.8, 1.2, -4.6, 2.4);
        spot('desk', ctr, -1, -3.6, -1, -2.2, 2.6); spot('atm', atm, 6.4, -1.4, 5.0, -1.4, 2.6); spot('manager', mg, -5.6, 1.8, -4.0, 1.8, 2.4); keeper.position.x = 0.6; }
      if (id === 'post') { for (let i = 0; i < 6; i++) B(0.4, 0.3, 0.3, ['#c49a6c', '#d8b98a', '#b88a5a'][i % 3], -4 + i * 0.5, 1.13, -3.7, scene); const sc = grp(4.6, 0, -4.4, scene); B(1.4, 0.9, 1.0, '#dfe6ea', 0, 0, 0, sc); B(0.9, 0.06, 0.7, '#9aa7ae', 0, 0.95, 0, sc); B(0.5, 0.35, 0.4, '#c49a6c', 0, 1.0, 0, sc); boxCol(cols, 3.8, -5.0, 5.4, -3.8);
        const pb = grp(6.6, 0, 2.4, scene); C(0.32, 0.32, 1.2, '#c0392b', 0, 0, 0, pb, { seg: 14 }); S(0.32, '#c0392b', 0, 1.2, 0, pb, { s: [1, 0.4, 1] }); cols.push({ x: 6.6, z: 2.4, r: 0.4 }); spot('letter', ctr, -1, -3.6, -1, -2.2, 2.6); spot('parcel', sc, 4.6, -4.4, 4.6, -2.8, 2.6); }
      if (id === 'dentist') { const ch = grp(3.4, 0, -1.4, scene, -Math.PI / 2); B(0.8, 0.5, 2.0, k.M('#2f8a86', { pat: 'fabric' }), 0, 0, 0, ch); B(0.8, 0.9, 0.2, k.M('#2f8a86', { pat: 'fabric' }), 0, 0.5, -0.9, ch, { rx: -0.4 }); C(0.25, 0.25, 0.05, k.M('#fffbe0', { pat: 'none', emissive: '#fffbe0', emissiveIntensity: 1 }), 0, 2.2, 0.2, ch); boxCol(cols, 2.4, -1.9, 4.4, -0.9);
        const doc = X.charMesh('lee'); doc.position.set(4.6, 0, -0.2); doc.rotation.y = -Math.PI * 0.8; scene.add(doc); cols.push({ x: 4.6, z: -0.2, r: 0.4 });
        const sk = grp(-6.4, 0, 1.6, scene, Math.PI / 2); B(1.2, 0.85, 0.6, '#f4f6f6', 0, 0, 0, sk); boxCol(cols, -7, 1.0, -5.8, 2.2); const pst = grp(-3, 0, -D + 0.1, scene); B(1.6, 1.1, 0.04, '#fbf8f2', 0, 1.3, 0, pst); sign('🍎🧀 vs 🍬🥤', 1.4, 0.4, 0, 1.9, 0.03, pst, { bg: '#2f8a86' });
        spot('chair', ch, 3.4, -1.4, 1.8, -0.4, 2.6); spot('sink', sk, -6.4, 1.6, -5.0, 1.6, 2.4); spot('poster', pst, -3, -D + 0.1, -3, -2.2, 2.6); keeper.position.set(-4, 0, -4.6); }
    } else if (o.inside === 'clinic') {
      lamp(-4, -3.5); lamp(3, -2); lamp(0, 3);
      // reception desk and nurse
      const rd = grp(3.6, 0, 1.6, scene); B(3.2, 1.05, 1.0, k.M('#4c8fb5', { pat: 'none', rough: 0.4 }), 0, 0, 0, rd); B(3.3, 0.08, 1.1, k.M('#f4f6f6', { pat: 'noise' }), 0, 1.05, 0, rd); B(0.5, 0.35, 0.05, '#2b3238', 0.6, 1.12, -0.2, rd);
      sign('RECEPTION', 1.5, 0.35, 0, 2.6, 0, rd, { bg: '#2f6f8a' }); boxCol(cols, 1.9, 1.0, 5.3, 2.2); spot('desk', rd, 3.6, 1.6, 3.6, 3.0, 3.0);
      const nurse = X.avatarMesh({ skin: 4, hair: 'bun', hairColour: 0, eyes: 1, top: 1, topStyle: 'shirt', acc: 'none' }, { adult: true }); nurse.position.set(3.6, 0, 0.5); scene.add(nurse); animated.push((dt, t) => { nurse.rotation.y = Math.sin(t * 0.4) * 0.3; });
      // waiting chairs
      const wt = grp(-W + 0.8, 0, 2.4, scene, Math.PI / 2); for (let i = 0; i < 4; i++) { const x = -2.2 + i * 1.1; B(0.9, 0.08, 0.7, k.M('#6aa36f', { pat: 'fabric' }), x, 0.45, 0, wt); B(0.9, 0.6, 0.08, k.M('#6aa36f', { pat: 'fabric' }), x, 0.5, -0.3, wt); C(0.03, 0.03, 0.45, '#7a8a95', x, 0, 0, wt); }
      boxCol(cols, -W, 0.0, -W + 1.3, 4.8); B(0.06, 1.0, 1.4, k.M('#fbf8f2', { pat: 'paper' }), -W + 0.05, 1.5, -0.6, scene); sign('HOW ARE YOU FEELING?', 1.3, 0.3, -W + 0.1, 2.2, -0.6, scene, { bg: '#e0849a', ry: Math.PI / 2 }); spot('waiting', wt, -W + 0.8, 2.4, -W + 2.2, 2.4, 2.2);
      // doctor's room behind a partition
      B(6.8, H, 0.15, wallM, -4.6, 0, -1.4, scene); boxCol(cols, -W, -1.5, -1.2, -1.3); sign('DOCTOR', 1.3, 0.35, -2.2, 2.4, -1.3, scene, { bg: '#2f6f8a' });
      const bed = grp(-5.6, 0, -4.2, scene, Math.PI / 2); B(2.0, 0.75, 0.8, '#7a8a95', 0, 0, 0, bed); B(2.0, 0.12, 0.8, k.M('#f2efe6', { pat: 'fabric' }), 0, 0.75, 0, bed); B(0.5, 0.1, 0.6, '#ffffff', -0.7, 0.87, 0, bed); boxCol(cols, -6.1, -5.3, -5.1, -3.1);
      const doc = X.charMesh('noor'); doc.position.set(-3.6, 0, -4.6); doc.rotation.y = 0.5; scene.add(doc);
      spot('doctor', bed, -5.6, -4.2, -3.4, -3.2, 2.4);
      // sink
      const sk = grp(W - 0.5, 0, -3.8, scene, -Math.PI / 2); B(1.2, 0.85, 0.6, '#f4f6f6', 0, 0, 0, sk); B(0.8, 0.12, 0.5, '#dfe6ea', 0, 0.85, 0, sk); C(0.03, 0.03, 0.3, '#c9cfd4', 0, 0.95, -0.2, sk); B(0.6, 0.8, 0.04, k.M('#bcd6e4', { pat: 'none', metal: 0.6, rough: 0.1 }), 0, 1.3, -0.28, sk); B(0.14, 0.24, 0.1, '#e3b23c', 0.4, 0.97, -0.15, sk);
      boxCol(cols, W - 0.9, -4.5, W, -3.1); spot('sink', sk, W - 0.5, -3.8, W - 1.8, -3.8, 2.3);
      // body model that takes you on the body journey
      const bm = grp(1.6, 0, -4.4, scene); C(0.3, 0.35, 0.8, '#7a8a95', 0, 0, 0, bm); S(0.42, k.M('#f2c4b0', { pat: 'none' }), 0, 1.3, 0, bm, { s: [1, 1.3, 0.7] }); S(0.14, '#c0392b', 0.05, 1.45, 0.24, bm); S(0.18, '#e88d84', -0.1, 1.55, 0.2, bm, { s: [1.3, 0.8, 0.5] }); S(0.2, k.M('#f2c4b0', { pat: 'none' }), 0, 2.05, 0, bm);
      cols.push({ x: 1.6, z: -4.4, r: 0.6 }); spot('body', bm, 1.6, -4.4, 1.6, -3.0, 2.8);
    } else if (o.inside === 'fire') {
      lamp(-4, -2); lamp(3, -2); lamp(0, 3);
      const eng = grp(-3.0, 0, -1.4, scene); fireEngine(eng); boxCol(cols, -4.3, -4.6, -1.7, 1.8); spot('engine', eng, -3.0, -1.4, -0.9, 0.6, 3.6);
      const ff = X.charMesh('sam'); ff.position.set(-0.6, 0, -2.8); ff.rotation.y = -0.4; scene.add(ff); animated.push((dt, t) => { ff.rotation.y = -0.4 + Math.sin(t * 0.5) * 0.25; });
      // kit pegs on the right wall
      const kt = grp(W - 0.3, 0, -1.0, scene, -Math.PI / 2); B(3.6, 0.1, 0.2, '#6b4f36', 0, 1.8, 0, kt); for (let i = 0; i < 4; i++) { const x = -1.35 + i * 0.9; B(0.7, 0.9, 0.25, k.M('#c9a227', { pat: 'fabric' }), x, 0.95, 0.12, kt); B(0.7, 0.06, 0.26, '#d8d8d0', x, 1.2, 0.13, kt); S(0.2, k.M('#f2efe6', { pat: 'none', rough: 0.3 }), x, 2.05, 0.1, kt, { s: [1, 0.8, 1.1] }); B(0.3, 0.35, 0.3, '#20313a', x - 0.15, 0, 0.3, kt); }
      sign('KIT', 0.9, 0.3, 0, 2.6, 0.05, kt, { bg: '#c0392b' }); boxCol(cols, W - 0.7, -2.9, W, 0.9); spot('kit', kt, W - 0.3, -1.0, W - 1.8, -1.0, 2.8);
      // smoke alarm and escape plan
      const al = grp(3.0, 0, -D + 0.12, scene); C(0.18, 0.18, 0.06, '#f4f6f6', 0, 2.5, 0.05, al, { rx: Math.PI / 2 }); const led = S(0.03, k.M('#ff3b30', { pat: 'none', emissive: '#ff3b30', emissiveIntensity: 1 }), 0.06, 2.5, 0.1, al);
      B(1.8, 1.1, 0.04, k.M('#fbf8f2', { pat: 'paper' }), 0, 1.1, 0.03, al); sign('GET OUT · STAY OUT · CALL ' + (window.SIM && SIM.emergencyNo ? SIM.emergencyNo() : '112'), 1.7, 0.3, 0, 1.95, 0.06, al, { bg: '#c0392b' });
      animated.push((dt, t) => { led.visible = (t % 2) < 0.15; }); spot('alarm', al, 3.0, -D + 0.3, 3.0, -D + 1.8, 3.0);
      // brass pole
      C(0.07, 0.07, H, k.M('#d4a93c', { pat: 'none', metal: 0.9, rough: 0.2 }), 4.8, 0, 2.4, scene); cols.push({ x: 4.8, z: 2.4, r: 0.15 });
    }
    if (SIMD.spots && SIMD.spots.jobs) { const sd = grp(-W + 0.12, 0, D - 1.6, scene, Math.PI / 2); B(1.1, 2.2, 0.08, k.M('#6b4f36', { pat: 'wood' }), 0, 0, 0, sd); S(0.04, '#e3b23c', 0.38, 1.05, 0.06, sd); sign('STAFF · WORK HERE', 1.3, 0.3, 0, 2.45, 0.06, sd, { bg: '#2f5d62', fg: '#fff' }); spot('jobs', sd, -W + 0.3, D - 1.6, -W + 1.3, D - 1.6, 2.9); }
    if (o.inside === 'apparel' && window.LIFE) { const win = LIFE.windowOf('apparel'); [[-3.2, D - 1.5], [3.2, D - 1.5]].forEach(([x, z], i) => { C(0.35, 0.4, 0.08, '#d9d1c0', x, 0, z, scene, { seg: 20 }); const mq = X.avatarMesh(win ? win.mannequins[i] : { skin: 7, hair: 'bald', hairColour: 6, eyes: 0, top: [3, 5][i], acc: 'none', mobility: 'none', topStyle: ['raincoat', 'dress'][i], bottomStyle: ['jeans', 'leggings'][i] }, { adult: true }); mq.position.set(x, 0.08, z); mq.rotation.y = Math.PI; scene.add(mq); cols.push({ x, z, r: 0.4 }); }); if (win) sign('WINDOW: ' + win.theme.toUpperCase() + ' · STYLED BY ' + String(win.by).toUpperCase(), 3.6, 0.32, 0, 2.6, D - 1.5, scene, { bg: '#e0849a', ry: Math.PI }); }
    // today's rota on the wall, and the staff on shift right now behind the counter
    // a school is not a shop: no staff rota board, no customers wandering in, no 'Work here'
    if (o.inside !== 'school' && window.LIFE && LIFE.rota && LIFE.TEAMS[o.inside]) { try { const rt = LIFE.rota(o.inside), onNow = LIFE.staffNow(o.inside).map(r => r.name), hr = h2 => (h2 % 12 || 12) + (h2 < 12 || h2 === 24 ? 'am' : 'pm');
      const bd = grp(-W + 0.12, 0, D - 3.6, scene, Math.PI / 2); B(1.5, 1.2, 0.05, k.M('#c49a6c', { pat: 'noise' }), 0, 1.0, 0, bd); sign('TODAY’S ROTA', 1.3, 0.22, 0, 2.05, 0.04, bd, { bg: '#20313a', fg: '#fff' });
      (rt.length ? rt : [{ name: 'Closed today', from: 0, to: 0, role: '' }]).slice(0, 3).forEach((r, i) => sign(r.role ? `${onNow.includes(r.name) ? '● ' : ''}${r.name} · ${hr(r.from)}–${hr(r.to)}` : r.name, 1.3, 0.22, 0, 1.75 - i * 0.28, 0.04, bd, { bg: onNow.includes(r.name) ? '#e2f2e6' : '#fbf6ea', fg: '#20313a' }));
      sign('● on shift now', 0.8, 0.16, 0, 0.82, 0.04, bd, { bg: '#fbf6ea', fg: '#2f6f4f' });
      scene.userData.staffOnShift = onNow; } catch (e) { console.warn('rota', e); } }
    scene.userData.inside = o.inside; scene.userData.room = { W, D, H };
    if (window.WORK3D && WORK3D.dress) try { WORK3D.dress(scene, o, cols, spots, animated, { W, D, H, spot, wall, wallM, floorM }); } catch (e) { console.warn('dress', e); }
    if (o.inside !== 'school') customersInside(scene, o, cols, animated, spots, W, D);
    return { roads: [], spawn: [0.5, D - 3.4, Math.PI], bounds: [-W, -D, W, D], areas: {}, areaName: () => SIMD.name, bg: '#e9dfd2', skyO: { top: '#8cc4e8', horizon: '#f4ead8', bottom: '#d8c9b0', sunDir: [0.35, 0.8, 0.45], sunCol: '#fff3dc', sunLight: 0xfff2dc }, envI: 0.5, hemi: 1.5, sun: 1.2, fogNear: 60, fogFar: 160 };
  }

  /* ---------- navigation grid: A* over walkable cells, built from the colliders ---------- */
  function navGrid(cols, b, cell = 0.35, pad = 0.3, block = []) {
    const [x0, z0, x1, z1] = b, nx = Math.ceil((x1 - x0) / cell), nz = Math.ceil((z1 - z0) / cell), g = new Uint8Array(nx * nz);
    const mark = (ax, az, bx, bz) => { const i0 = Math.max(0, Math.floor((ax - x0) / cell)), i1 = Math.min(nx - 1, Math.floor((bx - x0) / cell)), j0 = Math.max(0, Math.floor((az - z0) / cell)), j1 = Math.min(nz - 1, Math.floor((bz - z0) / cell)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) g[j * nx + i] = 1; };
    cols.forEach(c => { if (c.npc || c.dyn) return; if (c.x0 !== undefined) mark(c.x0 - pad, c.z0 - pad, c.x1 + pad, c.z1 + pad); else if (c.r != null) { const r = c.r + pad; mark(c.x - r, c.z - r, c.x + r, c.z + r); } });
    block.forEach(r => mark(...r));
    const ij = (x, z) => [Math.floor((x - x0) / cell), Math.floor((z - z0) / cell)], free = (i, j) => i >= 0 && j >= 0 && i < nx && j < nz && !g[j * nx + i], wc = (i, j) => [x0 + (i + 0.5) * cell, z0 + (j + 0.5) * cell];
    const near = (i, j) => { if (free(i, j)) return [i, j]; for (let r = 1; r < 8; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) if (free(i + di, j + dj)) return [i + di, j + dj]; return null; };
    const los = (a, c2) => { const d = Math.hypot(c2[0] - a[0], c2[1] - a[1]), n = Math.ceil(d / (cell * 0.5)); for (let k2 = 1; k2 < n; k2++) { const [i, j] = ij(a[0] + (c2[0] - a[0]) * k2 / n, a[1] + (c2[1] - a[1]) * k2 / n); if (!free(i, j)) return false; } return true; };
    function path(ax, az, bx, bz) { const s0 = near(...ij(ax, az)), t0 = near(...ij(bx, bz)); if (!s0 || !t0) return null; const S = s0[1] * nx + s0[0], Tg = t0[1] * nx + t0[0];
      const gs = new Map([[S, 0]]), from = new Map(), open = [[0, S]], closed = new Set(); let n = 0;
      while (open.length && n++ < 8000) { let bi = 0; for (let q = 1; q < open.length; q++) if (open[q][0] < open[bi][0]) bi = q; const [, c] = open.splice(bi, 1)[0]; if (c === Tg) break; if (closed.has(c)) continue; closed.add(c); const ci = c % nx, cj = (c / nx) | 0;
        for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (!di && !dj) continue; const ni = ci + di, nj = cj + dj; if (!free(ni, nj) || (di && dj && (!free(ci + di, cj) || !free(ci, cj + dj)))) continue; const nk = nj * nx + ni, ng = gs.get(c) + (di && dj ? 1.414 : 1); if (ng < (gs.has(nk) ? gs.get(nk) : 1e9)) { gs.set(nk, ng); from.set(nk, c); open.push([ng + Math.hypot(ni - t0[0], nj - t0[1]), nk]); } } }
      if (!gs.has(Tg)) return null; const cells = []; for (let c = Tg; c !== undefined; c = from.get(c)) { cells.push(wc(c % nx, (c / nx) | 0)); if (c === S) break; } cells.reverse();
      const pts = [[ax, az]]; let k2 = 0; while (k2 < cells.length - 1) { let far = cells.length - 1; while (far > k2 + 1 && !los(pts[pts.length - 1], cells[far])) far--; pts.push(cells[far]); k2 = far; } if (free(...ij(bx, bz))) pts.push([bx, bz]); return pts.slice(1); }
    return { path, free: (x, z) => free(...ij(x, z)) };
  }
  /* people who walk around on their own: they follow paths, wait for the player and each other, and never walk through things */
  const SHOPPERS = () => ({ skin: Math.floor(Math.random() * 8), hair: window.WF_WORLD.HAIRS[Math.floor(Math.random() * window.WF_WORLD.HAIRS.length)], hairColour: Math.floor(Math.random() * 7), eyes: Math.floor(Math.random() * 4), top: Math.floor(Math.random() * 12), acc: Math.random() < 0.15 ? 'glasses' : 'none', mobility: 'none', topStyle: ['t-shirt', 'hoodie', 'jacket', 'sweater', 'cardigan', 'raincoat', 'polo', 'shirt'][Math.floor(Math.random() * 8)], bottomStyle: ['jeans', 'trousers', 'skirt', 'joggers', 'shorts'][Math.floor(Math.random() * 5)], shoeStyle: ['trainers', 'boots', 'school'][Math.floor(Math.random() * 3)] });
  function walkers(scene, cols, animated) { const list = [];
    const add = (x, z, adult = Math.random() < 0.75) => { const m = X.avatarMesh(SHOPPERS(), { adult }); m.position.set(x, 0, z); scene.add(m); const w = { m, pts: [], wait: 0, tw: Math.random() * 5, block: 0, col: { x, z, r: 0.3, npc: true }, face: null, nav: null, done: null }; cols.push(w.col); list.push(w); return w; };
    const remove = w => { scene.remove(w.m); X.disposeTree && X.disposeTree(w.m); const i = cols.indexOf(w.col); if (i >= 0) cols.splice(i, 1); list.splice(list.indexOf(w), 1); };
    const go = (w, x, z, cb) => { w.pts = (w.nav && w.nav.path(w.m.position.x, w.m.position.z, x, z)) || [[x, z]]; w.done = cb || null; w.block = 0; };
    animated.push((dt, t) => { const pl = scene.userData.player, cp = scene.userData.companion;
      list.slice().forEach(w => { const p = w.m.position; w.col.x = p.x; w.col.z = p.z; if (!w.m.visible) return; if (w.seated) return;
        if (w.wait > 0) { w.wait -= dt; animateWalk(w.m, w.tw, t, dt, 'idle'); if (w.face) w.m.rotation.y += (Math.atan2(w.face[0] - p.x, w.face[1] - p.z) - w.m.rotation.y) * Math.min(1, dt * 5); if (w.wait <= 0 && w.done && !w.pts.length) { const f = w.done; w.done = null; f(); } return; }
        if (!w.pts.length) { if (w.done) { const f = w.done; w.done = null; f(); } else animateWalk(w.m, w.tw, t, dt, 'idle'); return; }
        const [tx, tz] = w.pts[0], dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz); if (d < 0.1) { w.pts.shift(); return; }
        const sp = 1.15, nx = p.x + dx / d * Math.min(d, sp * dt), nz = p.z + dz / d * Math.min(d, sp * dt);
        const close = q => q && Math.hypot(nx - q.x, nz - q.z) < 0.7 && Math.hypot(nx - q.x, nz - q.z) < Math.hypot(p.x - q.x, p.z - q.z);
        const blocked = (!w.ghost && (close(pl && pl.position) || close(cp && cp.visible && cp.position))) || list.some(o => o !== w && o.m.visible && Math.hypot(nx - o.m.position.x, nz - o.m.position.z) < 0.55 && Math.hypot(nx - o.m.position.x, nz - o.m.position.z) < Math.hypot(p.x - o.m.position.x, p.z - o.m.position.z) && list.indexOf(o) < list.indexOf(w) + 99);
        if (blocked) { w.block += dt; animateWalk(w.m, w.tw, t, dt, 'idle'); if (w.block > 3 && w.nav) { const ang = Math.random() * Math.PI * 2, sx = p.x + Math.cos(ang) * 0.7, sz = p.z + Math.sin(ang) * 0.7; if (w.nav.free(sx, sz)) { const last = w.pts[w.pts.length - 1]; w.pts = [[sx, sz], ...((w.nav.path(sx, sz, last[0], last[1])) || [last])]; } w.block = 0; } return; }
        w.block = 0; p.x = nx; p.z = nz; const ry = Math.atan2(dx, dz); let dr = ry - w.m.rotation.y; while (dr > Math.PI) dr -= Math.PI * 2; while (dr < -Math.PI) dr += Math.PI * 2; w.m.rotation.y += dr * Math.min(1, dt * 8); w.tw += dt; animateWalk(w.m, w.tw, t, dt, 'walk'); }); });
    return { list, add, remove, go };
  }
  // customers inside a shop: come in through the door, browse, queue, get served, maybe sit, pay, leave by the door
  function customersInside(scene, o, cols, animated, spots, W, D) { const est = o.inside; if (!window.LIFE || !LIFE.busy) return;
    const nav = navGrid(cols, [-W, -D, W, D + 0.6], 0.3, 0.28); const wk = walkers(scene, cols, animated);
    const mine = spots.filter(sp => sp.env === est && sp.spot !== 'exit' && sp.spot !== 'jobs');
    const SERVE = { apparel: [3.8, 3.3, 3.8, 2.2], interiors: [4.2, 4.4, 4.2, 2.5] };
    const svcSpot = mine.find(sp => ['till', 'counter', 'menu', 'desk', 'letter', 'chair'].includes(sp.spot)) || mine[0];
    const svc = SERVE[est] || (svcSpot && [svcSpot.stand.x, svcSpot.stand.z, svcSpot.top.x, svcSpot.top.z]);
    const browse = mine.filter(sp => sp !== svcSpot); const seats = est === 'coffee' ? [[2.45, 1.6], [6.35, 1.6], [2.45, 4.2]] : (window.RESTO && RESTO.is(est)) ? [1, 4].flatMap(ti => [0, 1, 2].map(j => { const [tx, tz] = RESTO.TABLES[ti], a = j / 3 * Math.PI * 2; return [tx + Math.cos(a) * 1.75, tz + Math.sin(a) * 1.75, tx + Math.cos(a) * 0.9, tz + Math.sin(a) * 0.9, Math.atan2(-Math.cos(a), -Math.sin(a))]; })) : est === 'salon' ? [[-W + 1.9, 2.0], [-W + 1.9, 3.2]] : [];
    const queue = []; let next = 2 + Math.random() * 3; scene.userData.customers = wk.list;
    const door = [0, D - 0.3];
    const leave = w => wk.go(w, door[0], door[1] + 0.2, () => { if (w.served) LIFE.npcServed(est); wk.remove(w); });
    const pump = () => { queue.forEach((w, i) => { if (!svc) return; const qx = svc[0], qz = svc[1] + i * 0.8; if (!w.inQ || Math.hypot(w.qx - qx, w.qz - qz) > 0.1) { w.qx = qx; w.qz = qz; w.inQ = true; wk.go(w, qx, qz, () => { w.face = [svc[2], svc[3]]; if (queue[0] === w) serve(w); }); } }); };
    const serve = w => { w.face = [svc[2], svc[3]]; w.wait = 3 + Math.random() * 3; w.done = () => { w.served = true; queue.shift(); pump(); window.WF_SOUND && scene.userData.player && Math.hypot(scene.userData.player.position.x - w.m.position.x, scene.userData.player.position.z - w.m.position.z) < 5 && WF_SOUND.fx('coin');
        const seat = seats.length && Math.random() < 0.7 && seats.find(s2 => !wk.list.some(o2 => o2.seat === s2)); if (seat) { w.seat = seat; wk.go(w, seat[0], seat[1], () => { if (seat.length > 2) { const P2 = w.m.userData.parts || {}, legs = v => { ['legL', 'legR'].forEach(n => P2[n] && (P2[n].rotation.x = -v)); ['kneeL', 'kneeR'].forEach(n => P2[n] && (P2[n].rotation.x = v)); }; legs(1.45); w.m.position.set(seat[2], -0.18, seat[3]); w.m.rotation.y = seat[4]; w.col.x = 9999; w.seated = true; setTimeout(() => { if (!w.m.parent) return; legs(0); w.m.position.set(seat[0], 0, seat[1]); w.seated = false; w.seat = null; leave(w); }, 9000 + Math.random() * 9000); return; } w.face = [seat[0] + 0.7, seat[1]]; w.wait = 6 + Math.random() * 8; w.done = () => { w.seat = null; leave(w); }; }); } else leave(w); }; };
    animated.push(dt => { if (!LIFE.busy(est) || scene.userData.workMode) return; next -= dt; const pl = scene.userData.player; if (next > 0) return; next = (7 + Math.random() * 8) / LIFE.busy(est);
      if (wk.list.length >= (W > 8 ? 5 : 4) || (pl && Math.hypot(pl.position.x - door[0], pl.position.z - door[1]) < 1.0)) return;
      const w = wk.add(door[0], door[1] + 0.3); w.nav = nav; w.m.rotation.y = Math.PI; const looks = browse.slice().sort(() => Math.random() - 0.5).slice(0, Math.random() < 0.5 ? 1 : 2);
      const step = () => { const sp = looks.shift(); if (sp) wk.go(w, sp.stand.x + (Math.random() - 0.5) * 0.6, sp.stand.z + (Math.random() - 0.5) * 0.4, () => { w.face = [sp.top.x, sp.top.z]; w.wait = 2.5 + Math.random() * 3; w.done = step; }); else if (svc) { queue.push(w); pump(); } else leave(w); };
      step(); });
  }
  // shoppers on the high street pavement who go into shops through their doors and come out again later
  function streetShoppers(scene, cols, animated, doors) { if (!window.LIFE || !LIFE.busy || !doors.length) return; const navN = navGrid(cols, [40, 11.9, 122, 22], 0.35, 0.3), navS = doors.some(d => d.south) ? navGrid(cols, [40, -8, 122, 3.6], 0.35, 0.3) : null; const wk = walkers(scene, cols, animated); let next = 1; scene.userData.streetShoppers = wk.list;
    animated.push(dt => { next -= dt; if (next > 0) return; next = 4 + Math.random() * 6; if (wk.list.filter(w => w.m.visible).length >= 7) return;
      const open = doors.filter(d => LIFE.busy(d.id) > 0); if (!open.length) return; const d = open[Math.floor(Math.random() * open.length)]; const sx = Math.max(42, Math.min(120, d.x + (Math.random() < 0.5 ? -1 : 1) * (8 + Math.random() * 8))), lane = d.south ? 3.0 : 12.5, inZ = d.south ? d.z + 0.3 : d.z - 0.3;
      const pl = scene.userData.player; if (pl && Math.hypot(pl.position.x - sx, pl.position.z - lane) < 4) return;
      const w = wk.add(sx, lane); w.nav = d.south ? navS : navN; wk.go(w, d.x, d.stand, () => wk.go(w, d.x, inZ, () => { w.m.visible = false; w.col.x = 9999; setTimeout(() => { if (!w.m.parent) return; w.m.visible = true; w.m.position.set(d.x, 0, inZ); w.m.rotation.y = d.south ? Math.PI : 0; LIFE.npcServed(d.id); const ex = Math.max(42, Math.min(120, d.x + (Math.random() < 0.5 ? -1 : 1) * (10 + Math.random() * 8))); wk.go(w, d.x, d.stand, () => wk.go(w, ex, lane, () => wk.remove(w))); }, 12000 + Math.random() * 15000); })); });
  }


  /* ---------- the bedroom, decorated from the child's room choices ---------- */
  function room(el, o) {
    T = X.T; k = X.kit; const { B, C, S, K, grp, sign } = k;
    const r = X.makeRenderer(el, {}); const scene = new T.Scene(); scene.background = new T.Color('#f3efe8');
    const roomSky = { top: '#dbe9f5', horizon: '#fff6ea', bottom: '#d8c3a5', sunDir: [0.3, 0.6, 0.7] }; scene.environment = X.envFrom(r, roomSky); scene.environmentIntensity = 0.6;
    scene.add(new T.HemisphereLight(0xfff8f0, 0xc9b8a0, 0.7)); const d = new T.DirectionalLight(0xfff0d6, 2.4); d.position.set(4, 8, 6); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); d.shadow.radius = 4; d.shadow.bias = -0.0005; Object.assign(d.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 }); scene.add(d);
    const glow = new T.PointLight(0xffd9a0, 6, 6, 1.6); glow.position.set(3.6, 1.6, -1.6); scene.add(glow);
    const cam = new T.PerspectiveCamera(40, 1, 0.1, 100);
    const wall = o.wall || '#f3e9de', sh = o.show || {};
    const wallM = k.M(wall, { pat: 'plaster' }), trimM = k.M('#fbf8f2', { pat: 'noise', rough: 0.5 });
    B(8, 0.1, 7, k.M('#c9a77a', { pat: 'planks', rough: 0.6 }), 0, 0, 0, scene); B(8, 3.2, 0.15, wallM, 0, 0, -3.5, scene); B(0.15, 3.2, 7, k.M(k.shade(wall, 0.95), { pat: 'plaster' }), -4, 0, 0, scene);
    B(8, 0.18, 0.06, trimM, 0, 0.1, -3.4, scene); B(0.06, 0.18, 7, trimM, -3.9, 0.1, 0, scene); B(8, 0.1, 0.1, trimM, 0, 3.1, -3.4, scene);
    C(1.8, 1.8, 0.03, k.M(o.rug || '#9a6fb0', { pat: 'fabric' }), 0.4, 0.1, 0.5, scene, { seg: 48 }); k.TOR(1.72, 0.035, k.M('#f6f2ea', { pat: 'fabric' }), 0.4, 0.14, 0.5, scene, { rx: Math.PI / 2 });
    // window with a view, curtains and a sill
    { const sk = k.canvasTex(128, 96, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6fb2e6'); gr.addColorStop(0.7, '#d8eef7'); gr.addColorStop(0.71, '#8cc46a'); gr.addColorStop(1, '#6aa64e'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; [[30, 22], [86, 30]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x, y, 16, 6, 0, 0, 6.3); g.fill(); }); g.fillStyle = '#4f8a43'; [[20, 66], [104, 62]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 9, 0, 6.3); g.fill(); }); });
      const v = new T.Mesh(new T.PlaneGeometry(1.4, 1.1), new T.MeshBasicMaterial({ map: sk })); v.position.set(1.8, 2.05, -3.41); scene.add(v);
      B(1.56, 0.08, 0.1, trimM, 1.8, 2.56, -3.38, scene); B(1.56, 0.08, 0.1, trimM, 1.8, 1.46, -3.38, scene); B(0.08, 1.18, 0.1, trimM, 1.08, 1.46, -3.38, scene); B(0.08, 1.18, 0.1, trimM, 2.52, 1.46, -3.38, scene); B(0.05, 1.1, 0.1, trimM, 1.8, 1.5, -3.37, scene);
      B(1.8, 0.07, 0.26, trimM, 1.8, 1.4, -3.3, scene); [-1, 1].forEach(sd => B(0.36, 1.6, 0.06, k.M('#e8b04a', { pat: 'fabric' }), 1.8 + sd * 0.95, 1.2, -3.3, scene)); B(2.4, 0.05, 0.05, k.M('#8a6a4a', { pat: 'wood' }), 1.8, 2.82, -3.3, scene); }
    // wall shelf, bunting and a reading lamp
    B(1.6, 0.06, 0.3, k.M('#a77b52', { pat: 'wood' }), -1.2, 2.55, -3.27, scene); ['#d9644a', '#4c8fb5', '#e3b23c', '#6aa36f'].forEach((c, i) => B(0.12, 0.34, 0.22, k.M(c, { pat: 'none', rough: 0.6 }), -1.8 + i * 0.16, 2.61, -3.27, scene)); k.S(0.12, k.M('#e0849a', { pat: 'none', rough: 0.3 }), -0.7, 2.73, -3.27, scene);
    for (let i = 0; i < 9; i++) { const fl = k.K(0.13, 0.3, k.M(['#d9644a', '#e3b23c', '#4c8fb5', '#6aa36f', '#e0849a'][i % 5], { pat: 'fabric', side: T.DoubleSide }), -3.86, 2.62 - Math.sin(i / 8 * Math.PI) * 0.25, -3 + i * 0.7, scene, { seg: 3, rx: Math.PI }); }
    { const lg = grp(3.6, 0, -1.6, scene); k.C(0.2, 0.25, 0.05, k.M('#2f3a40', { pat: 'metal', metal: 0.6, rough: 0.4 }), 0, 0, 0, lg); k.C(0.025, 0.025, 1.4, k.M('#2f3a40', { pat: 'metal', metal: 0.6, rough: 0.4 }), 0, 0.05, 0, lg); k.C(0.15, 0.3, 0.32, k.M('#fff3d6', { pat: 'fabric', emissive: '#ffcf80', emissiveIntensity: 0.5 }), 0, 1.4, 0, lg, { seg: 16 }); }
    const bed = grp(-2.6, 0, -1.8, scene); PROPS.bed(bed); bed.children.forEach(m => { if (m.material && m.material.color && m.material.color.getHexString() === '4c8fb5') m.material = k.M(o.duvet || '#4c8fb5'); });
    const items = { plant: g => { C(0.3, 0.22, 0.5, '#b5653c', 0, 0, 0, g); S(0.4, '#4d7a42', 0, 0.8, 0, g, { seg: 7 }); S(0.3, '#5f9a4e', 0.2, 1.05, 0.1, g, { seg: 7 }); }, books: g => PROPS.books(g), easel: g => PROPS.easel(g), drum: g => PROPS.drum(g),
      telescope: g => { B(0.05, 1.2, 0.05, '#7a5a3c', -0.2, 0, 0, g, { rz: 0.2 }); B(0.05, 1.2, 0.05, '#7a5a3c', 0.2, 0, 0, g, { rz: -0.2 }); C(0.1, 0.14, 0.9, '#20313a', 0, 1.1, 0, g, { rz: -1.0 }); },
      globe: g => { C(0.25, 0.3, 0.6, '#7a5a3c', 0, 0, 0, g); S(0.35, '#7fb7d6', 0, 0.95, 0, g); }, robot: g => PROPS.robot(g),
      fishtank: g => { B(1.2, 0.7, 0.5, '#9fd1e8', 0, 0.75, 0, g, { mat: { transparent: true, opacity: 0.6 } }); B(1.2, 0.75, 0.5, '#a77b52', 0, 0, 0, g); S(0.08, '#e3b23c', -0.2, 1.1, 0, g, { s: [1.6, 0.8, 0.5] }); S(0.07, '#d9644a', 0.25, 0.95, 0, g, { s: [1.6, 0.8, 0.5] }); } };
    const pos = { plant: [3.4, -3, 0], books: [-0.6, -3.2, 0], easel: [2.6, -1.4, -0.6], drum: [1.2, 1.6, 0], telescope: [3.2, 1.8, -0.8], globe: [-3.4, 0.8, 0], robot: [0.2, 2.2, 0.4], fishtank: [-3.5, 2.2, Math.PI / 2] };
    for (const [key, f] of Object.entries(items)) if (sh[key]) { const [x, z, ry] = pos[key]; const g = grp(x, 0, z, scene, ry); f(g); }
    if (sh.art && o.artUrl) { const tex = new T.TextureLoader().load(o.artUrl); tex.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(new T.PlaneGeometry(1.6, 1.1), new T.MeshBasicMaterial({ map: tex })); m.position.set(-1.2, 1.9, -3.4); scene.add(m); B(1.75, 1.25, 0.04, '#7a5a3c', -1.2, 1.32, -3.44, scene); }
    if (sh.pet && o.pet) { const g = grp(0.8, 0, 0.6, scene, -0.5); const col = { '🐱': '#e3a05a', '🐶': '#b5762e', '🐰': '#f2efe6', '🦉': '#8a6a4a', '🐢': '#4f8a43', '🤖': '#9aa7ae' }[o.pet] || '#e3a05a'; if (o.pet === '🦉') { const ow = X.owlMesh(); ow.scale.setScalar(0.6); g.add(ow); } else if (o.pet === '🐢') { S(0.35, col, 0, 0.2, 0, g, { s: [1, 0.5, 1.2] }); S(0.12, '#8fbf74', 0, 0.22, 0.42, g); } else if (o.pet === '🤖') PROPS.robot(g); else { S(0.3, col, 0, 0.35, 0, g, { s: [1, 0.85, 1.4] }); S(0.22, col, 0, 0.7, 0.35, g); [-1, 1].forEach(sd => K(0.07, o.pet === '🐰' ? 0.4 : 0.15, col, sd * 0.1, 0.85, 0.35, g)); S(0.03, '#20313a', -0.08, 0.75, 0.55, g); S(0.03, '#20313a', 0.08, 0.75, 0.55, g); } }
    const me = X.avatarMesh(o.player); me.position.set(0.2, 0, 0.2); scene.add(me);
    let yaw = 0.5, drag = null; const cv = r.domElement;
    cv.addEventListener('pointerdown', e => { drag = e.clientX; cv.setPointerCapture(e.pointerId); }); cv.addEventListener('pointermove', e => { if (drag !== null) { yaw = Math.max(-0.2, Math.min(1.4, yaw + (e.clientX - drag) * 0.006)); drag = e.clientX; } }); cv.addEventListener('pointerup', () => drag = null);
    scene.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    const view = { el, frame(dt, t) { X.fit(r, cam, el); cam.position.set(Math.sin(yaw) * 9, 5.2, Math.cos(yaw) * 9); cam.lookAt(0, 0.9, -0.5); if (!o.reduceMotion) { me.rotation.y = Math.sin(t * 0.5) * 0.5; X.life(me, t, dt); } r.render(scene, cam); }, dispose() { window.WF_SOUND && WF_SOUND.weather && WF_SOUND.weather(null); X.views.delete(view); X.disposeTree(scene); r.dispose(); cv.remove(); } };
    X.addView(view); return view;
  }

  /* a single catalogue item on its own, for the 3D preview on the home computer */
  function previewItem(type) { T = X.T; k = X.kit; const d = BUILD_CAT[type]; const g = new T.Group(); if (d) { const inner = new T.Group(); g.add(inner); try { d.make(inner); } catch (e) { console.warn('preview', e); } const bb = new T.Box3().setFromObject(inner), sz = new T.Vector3(), c = new T.Vector3(); bb.getSize(sz); bb.getCenter(c); const sc = 1.3 / Math.max(0.6, sz.x, sz.y, sz.z); inner.position.set(-c.x * sc, -bb.min.y * sc, -c.z * sc); inner.scale.setScalar(sc); } g.userData.headY = 0.8; return g; }
  const ROOMS = { living: ['Living room', 3.4, -2.6], bedroom: ['Bedroom', -4, -10], playroom: ['Playroom', 4, -10], front: ['Front room', -4, -2.8], garden: ['Garden', 0, -27] };
  window.WF3D_WORLD = { explore, room, AREAS, SPOTS, BUILD_CAT, walkers, navGrid, animateWalk, SHOPPERS, previewItem, ROOMS };
})();
