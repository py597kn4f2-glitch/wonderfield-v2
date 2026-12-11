/* 3D engine: shared helpers, avatars, characters, viewers and the render loop.
   Uses three.js (vendored in js/vendor). Everything falls back to the 2D pictures when WebGL is unavailable. */
window.WF3D = (function () {
  let T = null, ok = false;
  const W = () => window.WF_WORLD;

  function init() {
    T = window.THREE; if (!T) return false;
    try { const c = document.createElement('canvas'); ok = !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { ok = false; }
    return ok;
  }

  /* ---------- tiny modelling kit ---------- */
  /* ---------- materials: physically based, with surface patterns drawn in the shader (no image files needed) ---------- */
  const mats = {}, geos = {};
  const U = { time: { value: 0 } };
  const PAT = { none: 0, noise: 1, grass: 2, brick: 3, siding: 4, tiles: 5, planks: 6, road: 7, water: 8, paving: 9, wood: 10, leaves: 11, plaster: 12, cobble: 13, sand: 14, fabric: 15, metal: 16 };
  const GLSL = `
float wfH(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float wfN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wfH(i),wfH(i+vec2(1,0)),f.x),mix(wfH(i+vec2(0,1)),wfH(i+vec2(1,1)),f.x),f.y);}
float wfF(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*wfN(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
vec2 wfUV(vec3 p,vec3 n){vec3 a=abs(n);return (a.y>a.x&&a.y>a.z)?p.xz:((a.x>a.z)?p.zy:p.xy);}
float wfVor(vec2 p){vec2 i=floor(p),f=fract(p);float d=8.,d2=8.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec2 o=vec2(wfH(i+g),wfH(i+g+7.3))*.8+.1;float dd=length(g+o-f);if(dd<d){d2=d;d=dd;}else if(dd<d2)d2=dd;}return d2-d;}
vec3 wfPat(vec3 p,vec3 n,inout float rough){
  vec2 uv=wfUV(p,n); bool up=abs(n.y)>.6; vec3 c=vec3(1.);
#if WF_PAT==1
  c=vec3(.95+.1*wfF(uv*1.7));
#elif WF_PAT==2
  float big=wfF(p.xz*.05),mid=wfF(p.xz*.45),sm=wfN(p.xz*9.);
  c=mix(vec3(.82,.93,.72),vec3(1.12,1.06,.86),smoothstep(.3,.7,big));c*=.88+.16*mid+.07*sm;
#elif WF_PAT==3
  if(up)c=vec3(.95+.1*wfN(uv*3.));else{float bh=.26,bw=.6;float row=floor(uv.y/bh);float u=uv.x/bw+mod(row,2.)*.5;float id=wfH(vec2(floor(u),row));float fu=fract(u),fv=fract(uv.y/bh);
  float m=1.-smoothstep(0.,.05,fu)*smoothstep(1.,.95,fu)*smoothstep(0.,.1,fv)*smoothstep(1.,.9,fv);c=vec3(.82+.24*id)*(.94+.12*wfN(uv*9.));c=mix(c,vec3(1.22),m);}
#elif WF_PAT==4
  if(up)c=vec3(1.);else{float fv=fract(uv.y/.3);c=vec3(.8+.2*smoothstep(0.,.16,fv))*(.97+.06*wfN(vec2(uv.x*2.,uv.y*30.)));}
#elif WF_PAT==5
  float row=floor(p.y/.2);float u=(p.x+p.z)/.42+mod(row,2.)*.5;float fv=fract(p.y/.2),fu=fract(u);float id=wfH(vec2(floor(u),row));
  c=vec3(.72+.34*fv)*(.9+.18*id);c*=mix(.7,1.,smoothstep(0.,.06,fu)*smoothstep(1.,.94,fu));
#elif WF_PAT==6
  if(up){float row=floor(uv.y/.32);float u=uv.x/2.2+wfH(vec2(row,3.));float id=wfH(vec2(floor(u),row));float fv=fract(uv.y/.32),fu=fract(u);
  c=vec3(.82+.26*id)*(.92+.1*wfN(vec2(uv.x*1.2,uv.y*45.)));c*=mix(.72,1.,smoothstep(0.,.06,fv)*smoothstep(1.,.94,fv)*smoothstep(0.,.01,fu));}
  else c=vec3(.92+.12*wfN(vec2(uv.x*30.,uv.y*1.5)));
#elif WF_PAT==7
  c=vec3(.86+.16*wfF(uv*.35))*(.95+.1*wfH(floor(uv*48.)));rough=.92;
#elif WF_PAT==8
  vec2 q=p.xz;float t=wfTime;float w=wfN(q*1.1+vec2(t*.35,t*.22))+wfN(q*2.3-vec2(t*.3,-t*.17));
  float l=smoothstep(1.15,1.6,w);c=vec3(.86+.12*wfF(q*.2))+vec3(.35,.4,.42)*l;rough=.06;
#elif WF_PAT==9
  float s=.9;vec2 g=uv/s+vec2(0.,mod(floor(uv.x/s),2.)*.5);vec2 f=fract(g);float id=wfH(floor(g));
  c=vec3(.9+.14*id)*(.95+.08*wfN(uv*6.));c*=mix(.74,1.,smoothstep(0.,.05,f.x)*smoothstep(1.,.95,f.x)*smoothstep(0.,.05,f.y)*smoothstep(1.,.95,f.y));
#elif WF_PAT==10
  c=vec3(.86+.2*wfN(vec2(uv.x*24.,uv.y*1.3)))*(.95+.08*wfN(uv*3.));
#elif WF_PAT==11
  c=vec3(.74+.45*wfF(p.xz*1.3+p.y*.9));c=mix(c*vec3(.95,1.,.9),c*vec3(1.08,1.05,.9),smoothstep(-.2,.9,n.y));
#elif WF_PAT==12
  c=vec3(.95+.08*wfF(uv*1.8)+.03*wfH(floor(uv*60.)));
#elif WF_PAT==13
  float e=wfVor(uv*2.4);c=vec3(.84+.24*wfH(floor(uv*2.4)))*(.92+.1*wfN(uv*10.));c*=mix(.55,1.,smoothstep(0.,.14,e));rough=.9;
#elif WF_PAT==14
  c=vec3(.93+.1*wfF(uv*.6)+.05*wfN(uv*20.));c*=.97+.05*sin(uv.x*2.2+wfN(uv*.8)*5.);
#elif WF_PAT==15
  c=vec3(.94+.07*wfN(uv*14.)+.04*wfN(uv*3.));
#elif WF_PAT==16
  c=vec3(.94+.1*wfN(vec2(uv.x*2.,uv.y*60.)));rough=.35;
#endif
#if WF_PAT!=8
  if(!up)c*=mix(.7,1.,smoothstep(0.,.55,p.y));
#endif
  return c;}
`;
  function stdMat(params, pat, sway) {
    const phys = params.sheen != null || params.clearcoat != null; const m = new (phys ? T.MeshPhysicalMaterial : T.MeshStandardMaterial)(Object.assign({ roughness: 0.82, metalness: 0 }, params));
    const id = PAT[pat] == null ? 1 : PAT[pat];
    if (!id && !sway) return m;
    m.onBeforeCompile = sh => {
      sh.uniforms.wfTime = U.time; sh.defines = Object.assign(sh.defines || {}, { WF_PAT: id });
      sh.vertexShader = 'uniform float wfTime;\nvarying vec3 vWP;\nvarying vec3 vWN;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        vec4 wfp = vec4(transformed, 1.0); vec3 wfn = objectNormal;
        #ifdef USE_INSTANCING
          wfp = instanceMatrix * wfp; wfn = mat3(instanceMatrix) * wfn;
        #endif
        ${sway ? `{ vec3 base = (modelMatrix * wfp).xyz; float sw = sin(wfTime * 1.7 + base.x * 0.35 + base.z * 0.27) + 0.4 * sin(wfTime * 3.1 + base.z); vec3 off = vec3(sw, 0.0, sw * 0.6) * ${sway.toFixed(3)} * max(transformed.y + ${sway > 0.1 ? '0.0' : '1.4'}, 0.0); transformed += off; wfp.xyz += off; }` : ''}
        vWP = (modelMatrix * wfp).xyz; vWN = normalize(mat3(modelMatrix) * wfn);`);
      sh.fragmentShader = 'uniform float wfTime;\nvarying vec3 vWP;\nvarying vec3 vWN;\n' + GLSL + sh.fragmentShader
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = wfRough;')
        .replace('#include <color_fragment>', '#include <color_fragment>\n float wfRough = roughness; diffuseColor.rgb *= wfPat(vWP, normalize(vWN), wfRough);');
    };
    m.customProgramCacheKey = () => 'wf' + id + ':' + (sway || 0) + (phys ? 'p' : '');
    return m;
  }
  /* M(colour, options): shared material. Options: pat (surface pattern), rough, metal, emissive, sway, plus any three.js material field. */
  const M = (c, o) => {
    const key = c + (o ? JSON.stringify(o) : ''); if (mats[key]) return mats[key];
    const q = Object.assign({}, o || {}); const pat = q.pat == null ? 'noise' : q.pat, sway = q.sway || 0; delete q.pat; delete q.sway;
    if (q.rough != null) { q.roughness = q.rough; delete q.rough; } if (q.metal != null) { q.metalness = q.metal; delete q.metal; }
    return (mats[key] = stdMat(Object.assign({ color: c }, q), pat, sway));
  };
  const G = (k, f) => geos[k] || (geos[k] = f());
  function put(geo, color, x, y, z, p, o = {}) {
    const m = new T.Mesh(geo, typeof color === 'string' || typeof color === 'number' ? M(color, o.mat) : color);
    m.position.set(x, y, z); m.castShadow = o.cast !== false; m.receiveShadow = o.receive !== false;
    if (o.rx) m.rotation.x = o.rx; if (o.ry) m.rotation.y = o.ry; if (o.rz) m.rotation.z = o.rz; if (o.s) m.scale.set(...o.s);
    if (p) p.add(m); return m;
  }
  /* box with its base at y */
  const B = (w, h, d, c, x = 0, y = 0, z = 0, p, o = {}) => { const m = put(G('box', () => new T.BoxGeometry(1, 1, 1)), c, x, y + h / 2, z, p, o); m.scale.set(w, h, d); return m; };
  /* cylinder with its base at y */
  const C = (rt, rb, h, c, x = 0, y = 0, z = 0, p, o = {}) => { const seg = o.seg || 16; const m = put(G(`cyl${(rt / rb).toFixed(3)}:${seg}`, () => new T.CylinderGeometry(rt / rb, 1, 1, seg)), c, x, y + h / 2, z, p, o); m.scale.set(rb, h, rb); return m; };
  const S = (r, c, x = 0, y = 0, z = 0, p, o = {}) => { const seg = o.seg || 16; const m = put(G('sph' + seg, () => new T.SphereGeometry(1, seg, Math.max(8, seg * 0.75 | 0))), c, x, y, z, p, o); m.scale.multiplyScalar(r); if (o.s) m.scale.set(r * o.s[0], r * o.s[1], r * o.s[2]); return m; };
  const K = (r, h, c, x = 0, y = 0, z = 0, p, o = {}) => { const seg = o.seg || 12; const m = put(G('cone' + seg, () => new T.ConeGeometry(1, 1, seg)), c, x, y + h / 2, z, p, o); m.scale.set(r, h, r); return m; };
  const TOR = (r, tube, c, x, y, z, p, o = {}) => put(G(`tor${r}:${tube}:${o.arc || 'f'}`, () => new T.TorusGeometry(r, tube, 8, 20, o.arc || Math.PI * 2)), c, x, y, z, p, o);
  const CAP = (r, len, c, x, y, z, p, o = {}) => put(G(`cap${r}:${len}`, () => new T.CapsuleGeometry(r, len, 6, 16)), c, x, y, z, p, o);
  const grp = (x = 0, y = 0, z = 0, p, ry = 0) => { const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; if (p) p.add(g); return g; };
  function textTex(text, o = {}) {
    const w = o.w || 512, h = o.h || 128; const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d');
    x.fillStyle = o.bg || '#18333d'; x.fillRect(0, 0, w, h); x.fillStyle = o.fg || '#fff';
    let fs = o.size || h * 0.5; x.font = `800 ${fs}px Inter, system-ui, sans-serif`; while (x.measureText(text).width > w * 0.9 && fs > 10) { fs -= 2; x.font = `800 ${fs}px Inter, system-ui, sans-serif`; }
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, h / 2 + 2);
    const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  /* a flat sign; faces +z */
  function sign(text, w, h, x, y, z, p, o = {}) { const m = new T.Mesh(G('plane', () => new T.PlaneGeometry(1, 1)), new T.MeshBasicMaterial({ map: textTex(text, o) })); const bk = new T.Mesh(m.geometry, m.material); bk.rotation.y = Math.PI; m.add(bk); m.scale.set(w, h, 1); m.position.set(x, y, z); if (o.ry) m.rotation.y = o.ry; p.add(m); return m; }
  function canvasTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; return t; }

  /* ---------- sky and light ---------- */
  function skyMat(o) {
    return new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new T.Color(o.top || '#5d9fe0') }, hor: { value: new T.Color(o.horizon || '#d8ecf6') }, bot: { value: new T.Color(o.bottom || '#9fbf8a') }, sun: { value: new T.Vector3(...(o.sunDir || [0.5, 0.55, 0.35])).normalize() }, sunCol: { value: new T.Color(o.sunCol || '#fff2d6') }, stars: { value: o.stars ? 1 : 0 } },
      vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }',
      fragmentShader: `uniform vec3 top, hor, bot, sun, sunCol; uniform float stars; varying vec3 vD;
        float h1(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
        void main(){ vec3 d = normalize(vD); float h = d.y;
          vec3 c = h > 0.0 ? mix(hor, top, pow(smoothstep(0.0, 0.55, h), 0.75)) : mix(hor, bot, smoothstep(0.0, 0.12, -h));
          float s = max(dot(d, sun), 0.0); c += sunCol * (pow(s, 900.0) * 2.0 + pow(s, 12.0) * 0.22 + pow(s, 3.0) * 0.06);
          if (stars > 0.5 && h > 0.0) { vec3 q = floor(d * 260.0); float st = step(0.9975, h1(q)); c += vec3(st) * (0.6 + 0.4 * h1(q + 1.0)); }
          gl_FragColor = vec4(c, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    });
  }
  function sky(scene, o) { const m = new T.Mesh(new T.SphereGeometry(1, 32, 16), skyMat(o)); m.scale.setScalar(o.radius || 300); m.frustumCulled = false; m.renderOrder = -1; scene.add(m); return m; }
  /* image-based light from the same sky, so every material picks up soft colour from above and below */
  function envFrom(renderer, o) {
    const es = new T.Scene(); const m = new T.Mesh(new T.SphereGeometry(10, 32, 16), skyMat(Object.assign({}, o, { stars: false }))); es.add(m);
    const pm = new T.PMREMGenerator(renderer); const rt = pm.fromScene(es, 0.02); pm.dispose(); m.geometry.dispose(); m.material.dispose(); return rt.texture;
  }
  let blobTex = null;
  function blob(r = 0.5, op = 0.35) {
    if (!blobTex) blobTex = canvasTex(64, 64, (g, w, h) => { const gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.55, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    const mk = '__blob' + op; const mat = mats[mk] || (mats[mk] = new T.MeshBasicMaterial({ map: blobTex, transparent: true, opacity: op, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    const m = new T.Mesh(G('plane', () => new T.PlaneGeometry(1, 1)), mat);
    m.rotation.x = -Math.PI / 2; m.scale.set(r * 2, r * 2, 1); m.position.y = 0.03; m.renderOrder = 1; m.userData.blob = true; return m;
  }

  /* ---------- avatars ---------- */
  const lighten = (hex, f) => '#' + new T.Color(hex).lerp(new T.Color('#ffffff'), f).getHexString();
  const shade = (hex, f) => { const c = new T.Color(hex); c.multiplyScalar(f); return '#' + c.getHexString(); };
  // sculpted head: jaw taper, chin, fuller back of skull, slightly flat sides (not a ball)
  const sculpt = (x, y, z, face) => { const jaw = { heart: 0.28, wide: 0.08, round: 0.07, oval: 0.2 }[face] ?? 0.17;
    if (y < 0) { const d = -y; x *= 1 - jaw * Math.pow(d, 1.6); if (z < 0) z *= 1 - 0.22 * d * d; else z *= 1 + 0.04 * d * d; y *= 1.0; }
    if (z > 0.2 && y < 0.02 && y > -0.62) { const c = Math.sin((y + 0.62) / 0.64 * Math.PI) * Math.min(1, Math.abs(x) * 2.2); z *= 1 + 0.05 * c; x *= 1 + 0.03 * c; }
    if (z < 0 && y > -0.45) z *= 1.07;
    if (z > 0.2 && y < 0.15 && y > -0.6) x *= 1 + 0.05 * z;
    return [x * 0.93, y, z]; };
  const headGeo = face => G('headS' + face, () => { const g = new T.SphereGeometry(1, 44, 32); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const v = sculpt(p.getX(i), p.getY(i), p.getZ(i), face); p.setXYZ(i, v[0], v[1], v[2]); } g.computeVertexNormals(); return g; });
  // hair shell that follows the sculpted head: forehead hairline at the front, rises over the ears, nape at the back,
  // hugs the scalp at its edge (no helmet rim), with strand grooves that run from the crown
  /* a cloud of curl clusters merged into one mesh: big, soft volume for curly, coily and long curly hair */
  const curlCloud = (key, n, rx, ry, rz, yMin, blobR, longBack) => G('curl' + key, () => {
    let sd = 9173 + n; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; const pos = [], nor = []; const ball = new T.SphereGeometry(1, 12, 9).toNonIndexed(); const bp = ball.attributes.position.array, bn = ball.attributes.normal.array;
    const add = (cx, cy, cz, r) => { for (let i = 0; i < bp.length; i += 3) { const j = 1 + (Math.sin(bp[i] * 7 + cx * 13) * Math.sin(bp[i + 1] * 7 + cz * 11)) * 0.12; pos.push(cx + bp[i] * r * j, cy + bp[i + 1] * r * j * 1.05, cz + bp[i + 2] * r * j); nor.push(bn[i], bn[i + 1], bn[i + 2]); } };
    for (let i = 0; i < n; i++) { const yy = 1 - 2 * (i + 0.5) / n, rr = Math.sqrt(1 - yy * yy), a = i * 2.39996; let x = Math.cos(a) * rr, y = yy, z = Math.sin(a) * rr;
      if (longBack && y < 0.1) { y = 0.1 - (0.1 - y) * 2.1; const out = 1 + (0.1 - yy) * 0.25; x *= out; z *= out; }
      if (y < yMin) continue; if (z > 0.35 && y < 0.62 && Math.abs(x) < 0.82) continue; if (longBack && y < -0.35 && z > 0.05) continue;
      const jit = 0.06 * (rnd() - 0.5); add(x * rx + jit, y * ry + jit, z * rz + jit, blobR * (0.78 + rnd() * 0.45)); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); return g; });
  const hairGeo = (face, front, back, lift, ridges, notch = 0.13, flare = 0) => G(`hairS${face}:${front}:${back}:${lift}:${ridges}:${notch}:${flare}`, () => {
    const NU = 72, NV = 18, pos = [], idx = [];
    for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const az = i / NU * Math.PI * 2, v = j / NV, as = Math.abs(az > Math.PI ? az - Math.PI * 2 : az);
      const fm = (front + (back - front) * (1 - Math.cos(as)) / 2 - notch * Math.exp(-Math.pow((as - Math.PI / 2) / 0.34, 2))) * Math.PI, ph = v * fm;
      const d = sculpt(Math.sin(az) * Math.sin(ph), Math.cos(ph), Math.cos(az) * Math.sin(ph), face);
      const rid = ridges > 0 ? 0.022 * Math.pow(Math.abs(Math.sin(az * ridges + Math.sin(az * 3) * 0.8 + v * 1.4)), 0.5) : ridges < 0 ? 0.11 * Math.pow(Math.abs(Math.sin(az * -ridges + Math.sin(ph * 5) * 1.5) * Math.sin(ph * -ridges * 1.15 + az * 2)), 0.7) : 0;
      const r = 1.012 + (lift + rid) * (1 - Math.pow(v, 2.4)) * (1 - 0.35 * Math.max(0, Math.cos(as)) * v) + flare * Math.pow(v, 3) * (1 - 0.7 * Math.max(0, Math.cos(as)));
      pos.push(d[0] * r, d[1] * r, d[2] * r); }
    for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + NU + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const n = g.attributes.normal, k = (NV >> 1) * (NU + 1); if (n.getY(k) * pos[k * 3 + 1] + n.getZ(k) * pos[k * 3 + 2] + n.getX(k) * pos[k * 3] < 0) { for (let q = 0; q < idx.length; q += 3) { const t = idx[q]; idx[q] = idx[q + 1]; idx[q + 1] = t; } g.setIndex(idx); g.computeVertexNormals(); }
    return g; });
  const fringeGeo = (face, spread, n, len, lift) => G(`fringeS${face}:${spread}:${n}:${len}:${lift}`, () => {
    const NU = n * 8, NV = 10, pos = [], idx = [];
    for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const u = i / NU, az = (u - 0.5) * spread, v = j / NV, tip = Math.pow(Math.abs(Math.sin(u * n * Math.PI)), 0.7);
      const fm = (0.3 + len * (0.55 + 0.45 * tip) * (1 - 0.5 * Math.pow(Math.abs(u - 0.5) * 2, 2))) * Math.PI, ph = 0.12 * Math.PI + v * (fm - 0.12 * Math.PI);
      const sw = 0.18 * v * v; const azz = az + sw; const d = sculpt(Math.sin(azz) * Math.sin(ph), Math.cos(ph), Math.cos(azz) * Math.sin(ph), face);
      const r = 1.02 + lift * (1 - 0.6 * v * v) + 0.012 * Math.sin(u * n * Math.PI * 2);
      pos.push(d[0] * r, d[1] * r, d[2] * r); }
    for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + NU + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; });
  function avatarMesh(cfg, o = {}) {
    const wd = W(); cfg = Object.assign({ skin: 2, hair: 'short', hairColour: 0, eyes: 0, top: 0, acc: 'none', mobility: 'none', topStyle: 't-shirt', bottomStyle: 'trousers', face: 'soft', brows: 'natural', nose: 'soft', mouth: 'smile', bodyShape: 'classic', shoeStyle: 'trainers' }, cfg || {});
    const skinHex = wd.SKIN[cfg.skin] || wd.SKIN[2], hairHex = wd.HAIRC[cfg.hairColour] || wd.HAIRC[0], eye = wd.EYES[cfg.eyes] || wd.EYES[0], topHex = cfg.topHex || wd.TOPS[cfg.top] || wd.TOPS[0];
    const palette = ['#263b4b', '#4c8fb5', '#d9644a', '#e3b23c', '#6aa36f', '#9a6fb0', '#e0849a', '#f2efe6', '#26313c', '#8b5b3d', '#a08c62', '#6b6a45', '#6d4c9e'];
    const botHex = cfg.botHex || palette[cfg.bottom] || o.trousers || '#2f4250', shoeHex = palette[cfg.shoes] || '#2b2b2b';
    const skin = M(skinHex, { rough: 0.6, pat: 'none', sheen: 0.4, sheenRoughness: 0.5, sheenColor: '#ffc9b0', clearcoat: 0.06, clearcoatRoughness: 0.6, emissive: '#b8573e', emissiveIntensity: 0.07 }), skinD = M(shade(skinHex, 0.88), { rough: 0.6, pat: 'none' });
    const hairM = M(hairHex, { rough: 0.48, pat: 'noise', sheen: 0.7, sheenRoughness: 0.35, sheenColor: lighten(hairHex, 0.45) }), hairD = M(shade(hairHex, 0.78), { rough: 0.55, pat: 'noise', sheen: 0.5, sheenRoughness: 0.4, sheenColor: lighten(hairHex, 0.3) });
    const ts0 = cfg.topStyle, glossy = ts0 === 'raincoat' || ts0 === 'puffer'; const top = M(topHex, glossy ? { rough: 0.3, pat: ts0 === 'puffer' ? 'fabric' : 'none', clearcoat: 0.6, clearcoatRoughness: 0.25 } : { rough: 0.88, pat: 'fabric', sheen: 0.6, sheenRoughness: 0.7, sheenColor: lighten(topHex, 0.35) }), topD = M(shade(topHex, 0.78), { rough: glossy ? 0.35 : 0.9, pat: 'fabric' });
    const bot = M(botHex, { rough: 0.85, pat: 'fabric', sheen: 0.5, sheenRoughness: 0.7, sheenColor: lighten(botHex, 0.35) }), botD = M(shade(botHex, 0.75), { rough: 0.9, pat: 'fabric' }); const stitch = M(cfg.bottomStyle === 'jeans' ? '#d9a55a' : shade(botHex, 1.3), { rough: 0.8, pat: 'none' });
    const shoeM = M(shoeHex, { rough: 0.45, pat: 'none' }), soleM = M('#f1ede4', { rough: 0.7, pat: 'none' });
    const gloss = c => M(c, { rough: 0.06, pat: 'none' }); const lip = M(shade(skinHex, 0.62), { rough: 0.45, pat: 'none' });
    const adult = !!o.adult; const hgt = Math.max(0.9, Math.min(1.1, +cfg.height || 1)); const sc = (adult ? 1.3 : 1) * hgt;
    const bs = { classic: 1, slim: 0.88, round: 1.14, broad: 1.12 }[cfg.bodyShape] || 1, depth = cfg.bodyShape === 'round' ? 0.92 : 0.8;
    const root = grp(); const body = grp(0, 0, 0, root); root.userData = { parts: {} };
    const P = root.userData.parts; const seated = cfg.mobility === 'wheelchair';
    const legLen = adult ? 0.66 : 0.6, torso = adult ? 0.55 : 0.46, headR = adult ? 0.19 : 0.226;
    const hipY = seated ? 0.5 : legLen + 0.07;
    const lath = (pts, mat, x, y, z, p, o2 = {}) => put(G('lathe' + pts.map(q => q[0].toFixed(3) + ',' + q[1].toFixed(3)).join(';'), () => new T.LatheGeometry(pts.map(([r, yy]) => new T.Vector2(r, yy)), 28)), mat, x, y, z, p, o2);
    const dress = cfg.topStyle === 'dress', bs2 = cfg.bottomStyle, cargo = bs2 === 'cargo', explorer = cfg.topStyle === 'explorer';
    const accentHex = typeof cfg.accent === 'string' ? cfg.accent : ['#e9cf9c', '#f0b6c0', '#f2c94c', '#f2a65a', '#f4d58d', '#bfe0f0'][(cfg.top || 0) % 6]; const accent = M(accentHex, { rough: 0.85, pat: 'fabric' });
    const innerM = M(cfg.inner != null && palette[cfg.inner] ? palette[cfg.inner] : '#efe6d2', { rough: 0.9, pat: 'fabric' }); const strapM = M('#7a5232', { rough: 0.6, pat: 'none' });
    const longSleeve = ['hoodie', 'sweater', 'jacket', 'shirt', 'explorer', 'puffer', 'raincoat', 'cardigan', 'tracksuit', 'kurta', 'pyjamas', 'uniform'].includes(cfg.topStyle);
    // legs: hip > thigh > knee > shin > foot, so walking can bend the knees
    const thighM = dress || bs2 === 'skirt' ? (bs2 === 'leggings' ? bot : skin) : bot;
    const tunic = ['kurta', 'dashiki', 'raincoat', 'puffer'].includes(cfg.topStyle); const longLeg = ['trousers', 'leggings', 'jeans', 'joggers', 'dungarees', 'pyjamas'].includes(bs2); const shinM = longLeg || cargo ? bot : skin; const bag = cargo ? 1.28 : bs2 === 'joggers' ? 1.12 : 1;
    const tl = legLen * 0.5;
    [-1, 1].forEach(sd => {
      const hip = grp(sd * 0.088 * bs, hipY, 0, body);
      CAP(0.074 * Math.sqrt(bs) * bag, tl - 0.05, thighM, 0, -tl / 2, 0, hip);
      if (cargo) { const pk = grp(sd * 0.082 * Math.sqrt(bs) * bag, -tl * 0.62, 0.005, hip); B(0.03, 0.12, 0.11, botD, 0, -0.06, 0, pk); B(0.036, 0.035, 0.115, bot, 0, 0.0, 0, pk); S(0.009, '#c9a24a', sd * 0.02, 0.01, 0, pk); }
      if (bs2 === 'shorts' && !dress) C(0.085 * Math.sqrt(bs), 0.08, tl * 0.75, bot, 0, -tl * 0.78, 0, hip, { seg: 14 });
      const knee = grp(0, -tl, 0, hip); S(0.064, shinM, 0, 0, 0, knee, { seg: 12 });
      CAP(0.062 * (cargo ? 1.22 : 1), tl - 0.07, shinM, 0, -tl / 2 + 0.01, 0, knee);
      if (cargo) { TOR(0.066, 0.022, botD, 0, -tl + 0.075, 0, knee, { rx: Math.PI / 2 }); C(0.052, 0.05, 0.05, '#f4f1ea', 0, -tl + 0.02, 0, knee, { seg: 12 }); }
      if ((bs2 === 'trousers' || bs2 === 'dungarees') && !dress) C(0.072, 0.075, 0.05, botD, 0, -tl + 0.05, 0, knee, { seg: 14 });
      if (bs2 === 'jeans' && !dress) { TOR(0.07, 0.016, M(shade(botHex, 1.25), { rough: 0.85, pat: 'fabric' }), 0, -tl + 0.06, 0, knee, { rx: Math.PI / 2 }); B(0.004, tl * 0.9, 0.004, stitch, sd * 0.062, -tl * 0.95, 0, knee); CAP(0.004, tl - 0.1, stitch, sd * 0.07, -tl / 2, 0, hip); }
      if (bs2 === 'joggers' && !dress) { TOR(0.058, 0.02, botD, 0, -tl + 0.07, 0, knee, { rx: Math.PI / 2 }); B(0.006, tl * 0.85, 0.006, '#fbf8f2', sd * 0.074, -tl * 0.95, 0, knee); B(0.006, tl * 0.8, 0.006, '#fbf8f2', sd * 0.082, -tl * 0.55, 0, hip); }
      const foot = grp(0, -tl + 0.02, 0, knee);
      if (cfg.shoeStyle === 'boots') C(0.072, 0.078, 0.14, shoeM, 0, -0.1, 0, foot, { seg: 14 });
      if (cfg.shoeStyle === 'wellies') { const wm = M(shoeHex, { rough: 0.25, pat: 'none', clearcoat: 0.8, clearcoatRoughness: 0.2 }); C(0.078, 0.074, tl * 0.75, wm, 0, -0.06, 0, foot, { seg: 16 }); TOR(0.078, 0.012, wm, 0, tl * 0.69 - 0.06, 0, foot, { rx: Math.PI / 2 }); }
      if (cfg.shoeStyle === 'sandals') { S(0.07, skin, 0, -0.045, 0.045, foot, { s: [0.9, 0.55, 1.5], seg: 14 }); S(0.078, M('#8a5a32', { rough: 0.7, pat: 'none' }), 0, -0.085, 0.045, foot, { s: [1, 0.2, 1.62], seg: 16 }); [0.0, 0.07].forEach(z2 => TOR(0.058, 0.01, shoeM, 0, -0.05, z2, foot, { arc: Math.PI, s: [1, 0.8, 1] })); TOR(0.06, 0.01, shoeM, 0, -0.04, -0.04, foot, { rx: Math.PI / 2 }); }
      else if (cfg.shoeStyle === 'school') { const sm = M('#1d1d1f', { rough: 0.2, pat: 'none', clearcoat: 0.9, clearcoatRoughness: 0.15 }); S(0.072, sm, 0, -0.05, 0.045, foot, { s: [0.95, 0.55, 1.55], seg: 16 }); S(0.076, '#2b2b2b', 0, -0.086, 0.045, foot, { s: [1, 0.18, 1.6], seg: 16 }); B(0.07, 0.01, 0.03, sm, 0, -0.01, 0.08, foot, { rx: -0.4 }); }
      else if (cfg.shoeStyle === 'chunky') { foot.scale.setScalar(1.22); S(0.088, shoeM, 0, -0.04, 0.05, foot, { s: [1.02, 0.72, 1.62], seg: 18 }); S(0.094, soleM, 0, -0.088, 0.05, foot, { s: [1.06, 0.34, 1.7], seg: 18 }); S(0.05, soleM, 0, -0.06, 0.15, foot, { s: [1.3, 0.75, 0.9], seg: 12 }); S(0.06, M(accentHex, { rough: 0.5, pat: 'none' }), 0, -0.02, -0.07, foot, { s: [1.3, 1, 0.8], seg: 12 }); [0, 1, 2].forEach(i => B(0.085, 0.012, 0.014, '#fbf8f2', 0, 0.012 - i * 0.008, 0.045 + i * 0.03, foot, { rx: -0.55 })); }
      else if (cfg.shoeStyle !== 'wellies') {
      S(0.074, shoeM, 0, -0.045, 0.045, foot, { s: [0.95, 0.62, 1.55], seg: 16 });
      S(0.078, soleM, 0, -0.082, 0.045, foot, { s: [1, 0.22, 1.62], seg: 16 });
      if (cfg.shoeStyle !== 'boots') [0, 1].forEach(i => B(0.07, 0.008, 0.012, '#f7f4ee', 0, -0.0 - i * 0.004, 0.06 + i * 0.03, foot, { rx: -0.5 })); }
      if (seated) { hip.rotation.x = -Math.PI / 2 + 0.05; knee.rotation.x = Math.PI / 2 - 0.1; }
      P[sd < 0 ? 'legL' : 'legR'] = hip; P[sd < 0 ? 'kneeL' : 'kneeR'] = knee;
    });
    // hips
    const hipsM = lath([[0.001, -0.075], [0.12 * bs, -0.075], [0.158 * bs, -0.035], [0.168 * bs, 0.04], [0.162 * bs, 0.09]], dress ? top : bot, 0, hipY, 0, body, { s: [1, 1, depth] });
    if (bs2 === 'joggers' && !dress && !tunic) { TOR(0.165 * bs, 0.024, botD, 0, hipY + 0.07, 0, body, { rx: Math.PI / 2, s: [1, depth, 1] }); [-1, 1].forEach(sd => CAP(0.004, 0.05, '#fbf8f2', sd * 0.02, hipY + 0.02, 0.165 * bs * depth + 0.01, body)); }
    if (bs2 === 'jeans' && !dress && !tunic) { TOR(0.163 * bs, 0.016, botD, 0, hipY + 0.075, 0, body, { rx: Math.PI / 2, s: [1, depth, 1] }); S(0.012, '#c9a24a', 0, hipY + 0.075, 0.163 * bs * depth + 0.012, body); [-1, 1].forEach(sd => TOR(0.045, 0.004, stitch, sd * 0.08 * bs, hipY + 0.03, 0.15 * bs * depth, body, { arc: Math.PI, rz: Math.PI })); }
    if ((bs2 === 'trousers' || cargo) && !dress && !tunic) { TOR(0.163 * bs, cargo ? 0.02 : 0.014, M('#3a2a20', { rough: 0.5, pat: 'none' }), 0, hipY + 0.075, 0, body, { rx: Math.PI / 2, s: [1, depth, 1] }); if (cargo) B(0.05, 0.04, 0.02, M('#c9a24a', { rough: 0.3, metal: 0.6, pat: 'none' }), 0, hipY + 0.055, 0.163 * bs * depth + 0.01, body); }
    // torso
    const chest = grp(0, hipY, 0, body); P.body = body; P.chest = chest;
    const belly = cfg.bodyShape === 'round' ? 1.08 : 1;
    lath([[0.156 * bs, 0.02], [0.168 * bs * belly, torso * 0.28], [0.188 * bs, torso * 0.6], [0.192 * bs, torso * 0.76], [0.16 * bs, torso * 0.92], [0.085, torso * 0.99], [0.055, torso * 1.01]], top, 0, 0, 0, chest, { s: [1, 1, depth] });
    TOR(0.158 * bs, 0.02, topD, 0, 0.03, 0, chest, { rx: Math.PI / 2, s: [1, depth, 1] });
    const tProf = [[0.158 * bs, 0.02], [0.168 * bs * belly, torso * 0.28], [0.188 * bs, torso * 0.6], [0.192 * bs, torso * 0.76], [0.16 * bs, torso * 0.92]];
    const shell = (grow, p0, pl, mat, y0 = 0, y1 = 1) => { const pts = tProf.filter(q => q[1] >= torso * y0 - 1e-6 && q[1] <= torso * y1 + 1e-6).map(([r, y]) => new T.Vector2(r + grow, y)); const key = 'shl' + pts.map(v => v.x.toFixed(3) + ',' + v.y.toFixed(3)).join(';') + p0.toFixed(2) + pl.toFixed(2); const m = put(G(key, () => new T.LatheGeometry(pts, 10, p0, pl)), mat, 0, 0, 0, chest, { s: [1, 1, depth] }); m.material = m.material.clone(); m.material.side = T.DoubleSide; return m; };
    if (dress) lath([[0.16 * bs, 0.04], [0.2 * bs, -0.08], [0.27 * bs, -0.24], [0.3 * bs, -0.32], [0.29 * bs, -0.335]].reverse(), top, 0, 0, 0, chest, { s: [1, 1, 0.9] });
    else if (bs2 === 'skirt') lath([[0.165 * bs, 0.08], [0.2 * bs, -0.04], [0.25 * bs, -0.17], [0.27 * bs, -0.22], [0.26 * bs, -0.235]].reverse(), bot, 0, hipY, 0, body, { s: [1, 1, 0.9] });
    // dungarees: bib and straps over the top
    if (bs2 === 'dungarees' && !dress) { const fz2 = 0.16 * depth * bs * belly; B(0.2 * bs, torso * 0.5, 0.03, bot, 0, -0.02, fz2, chest); B(0.09, 0.07, 0.01, botD, 0, torso * 0.24, fz2 + 0.016, chest); [-1, 1].forEach(sd => { B(0.035, torso * 0.62, 0.02, bot, sd * 0.075 * bs, torso * 0.42, fz2 - 0.004, chest, { rz: sd * 0.1 }); B(0.035, torso * 0.7, 0.02, bot, sd * 0.075 * bs, torso * 0.3, -fz2, chest); S(0.014, '#c9a24a', sd * 0.075 * bs, torso * 0.46, fz2 + 0.016, chest); }); TOR(0.163 * bs, 0.016, botD, 0, 0.0, 0, chest, { rx: Math.PI / 2, s: [1, depth, 1] }); }
    // tops
    const ts = cfg.topStyle; const fzT = 0.165 * depth * bs * belly;
    if (ts === 'puffer') { const prof = f => { const P2 = [[0.02, 0.156], [0.28, 0.168 * belly], [0.6, 0.188], [0.76, 0.192], [0.92, 0.16]]; for (let i = 1; i < P2.length; i++) if (f <= P2[i][0]) { const a = P2[i - 1], b2 = P2[i], u = (f - a[0]) / (b2[0] - a[0]); return a[1] + (b2[1] - a[1]) * u; } return 0.16; }; [0.1, 0.3, 0.5, 0.7].forEach(f => TOR(prof(f) * bs + 0.004, 0.013, topD, 0, torso * f, 0, chest, { rx: Math.PI / 2, s: [1, depth, 1] })); C(0.085, 0.09, 0.1, top, 0, torso * 0.93, 0, chest, { seg: 16 }); B(0.008, torso * 0.92, 0.03, '#b8c0c6', 0, 0.02, fzT + 0.02, chest); }
    if (ts === 'raincoat') { lath([[0.17 * bs, 0.04], [0.2 * bs, -0.06], [0.23 * bs, -0.2], [0.225 * bs, -0.215]].reverse(), top, 0, 0, 0, chest, { s: [1, 1, depth * 1.05] }); for (let i = 0; i < 4; i++) S(0.014, topD, 0.035, torso * (0.75 - i * 0.22), fzT + 0.006, chest); const hd2 = put(G('hood', () => new T.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.55)), top, 0, torso * 0.9, -0.13 * depth * bs, chest); hd2.scale.set(0.17 * bs, 0.12, 0.11); hd2.rotation.x = -1.2; [-1, 1].forEach(sd => B(0.07, 0.05, 0.02, topD, sd * 0.1 * bs, torso * 0.1, fzT, chest)); }
    if (ts === 'cardigan') { B(0.07 * bs, torso * 0.86, 0.02, innerM, 0, 0.03, fzT - 0.006, chest); [-1, 1].forEach(sd => B(0.03, torso * 0.86, 0.025, topD, sd * 0.048 * bs, 0.03, fzT, chest)); for (let i = 0; i < 4; i++) S(0.011, '#f2efe6', 0.05 * bs, torso * (0.75 - i * 0.2), fzT + 0.012, chest); TOR(0.158 * bs, 0.026, topD, 0, 0.03, 0, chest, { rx: Math.PI / 2, s: [1, depth, 1] }); }
    if (ts === 'polo') { [-1, 1].forEach(sd => B(0.08, 0.012, 0.06, topD, sd * 0.04, torso * 0.98, 0.055, chest, { rz: sd * 0.45, rx: -0.5 })); B(0.035, torso * 0.22, 0.01, topD, 0, torso * 0.74, fzT * 0.98, chest); [0, 1].forEach(i => S(0.008, '#fbf8f2', 0, torso * (0.9 - i * 0.1), fzT + 0.004, chest)); }
    if (ts === 'tracksuit') { B(0.008, torso * 0.92, 0.03, '#d7dadc', 0, 0.02, fzT + 0.005, chest); C(0.08, 0.085, 0.07, top, 0, torso * 0.93, 0, chest, { seg: 16 }); B(0.012, 0.03, 0.012, '#d7dadc', 0.01, torso * 0.92, fzT * 0.6, chest); TOR(0.158 * bs, 0.02, topD, 0, 0.03, 0, chest, { rx: Math.PI / 2, s: [1, depth, 1] }); }
    if (ts === 'kurta') { lath([[0.168 * bs, 0.04], [0.19 * bs, -0.1], [0.205 * bs, -0.26], [0.2 * bs, -0.27]].reverse(), top, 0, 0, 0, chest, { s: [1, 1, depth * 1.02] }); B(0.03, torso * 0.36, 0.01, accent, 0, torso * 0.6, fzT, chest); [0, 1, 2].forEach(i => S(0.008, '#e3b23c', 0, torso * (0.9 - i * 0.1), fzT + 0.008, chest)); TOR(0.065, 0.012, accent, 0, torso * 0.97, 0, chest, { rx: Math.PI / 2 }); }
    if (ts === 'dashiki') { const emb = M(accentHex, { rough: 0.8, pat: 'fabric' }); TOR(0.085, 0.022, emb, 0, torso * 0.96, 0.01, chest, { rx: Math.PI / 2 - 0.35, s: [1.1, 1, 1] }); B(0.03, torso * 0.3, 0.012, emb, 0, torso * 0.62, fzT * 0.99, chest); B(0.14 * bs, 0.025, 0.012, emb, 0, torso * 0.56, fzT, chest); for (let i = 0; i < 5; i++) S(0.012, i % 2 ? '#20313a' : '#d9644a', -0.05 + i * 0.025, torso * 0.6, fzT + 0.008, chest); lath([[0.165 * bs, 0.04], [0.19 * bs, -0.08], [0.19 * bs, -0.1]].reverse(), top, 0, 0, 0, chest, { s: [1, 1, depth] }); }
    if (ts === 'football') { TOR(0.07, 0.016, accent, 0, torso * 0.985, 0.005, chest, { rx: Math.PI / 2, s: [1.1, 0.9, 1] }); [-1, 1].forEach(sd => B(0.03, torso * 0.8, 0.2 * depth * bs, accent, sd * 0.178 * bs, torso * 0.08, 0, chest)); sign(String(cfg.kitNo || 10), 0.13, 0.13, 0, torso * 0.55, -fzT - 0.006, chest, { ry: Math.PI, bg: topHex, fg: '#ffffff' }); }
    if (ts === 't-shirt' || ts === 'dress' || !ts) TOR(0.07, 0.016, topD, 0, torso * 0.985, 0.005, chest, { rx: Math.PI / 2, s: [1.1, 0.9, 1] });
    if (ts === 'sweater') TOR(0.072, 0.028, topD, 0, torso * 0.97, 0, chest, { rx: Math.PI / 2 });
    if (ts === 'pyjamas') { const pip = M(cfg.pjTrim || '#fbf8f2', { rough: 0.8, pat: 'fabric' }); [-1, 1].forEach(sd => B(0.085, 0.014, 0.07, pip, sd * 0.045, torso * 0.97, 0.06, chest, { rz: sd * 0.5, rx: -0.45 })); B(0.016, torso * 0.8, 0.012, pip, 0.012, torso * 0.42, fzT, chest); for (let i = 0; i < 4; i++) S(0.01, pip, 0.03, torso * (0.78 - i * 0.18), fzT + 0.008, chest); [[-0.08, 0.6], [0.07, 0.3], [-0.05, 0.22], [0.09, 0.72]].forEach(([x, y], i) => S(0.016 - (i % 2) * 0.004, '#f2c94c', x * bs, torso * y, fzT + 0.004, chest, { s: [1, 1, 0.35] })); B(0.06, 0.05, 0.01, pip, -0.075 * bs, torso * 0.68, fzT + 0.002, chest); }
    if (ts === 'uniform') { TOR(0.072, 0.026, topD, 0, torso * 0.97, 0, chest, { rx: Math.PI / 2 }); const wc = M('#fbfbf7', { rough: 0.85, pat: 'fabric' }); [-1, 1].forEach(sd => B(0.075, 0.012, 0.06, wc, sd * 0.038, torso * 1.0, 0.07, chest, { rz: sd * 0.5, rx: -0.55 })); if (cfg.tie) { B(0.03, torso * 0.34, 0.01, M(cfg.tie, { rough: 0.6, pat: 'fabric' }), 0, torso * 0.68, fzT + 0.006, chest); } const cr = grp(-0.075 * bs, torso * 0.66, fzT + 0.006, chest); C(0.03, 0.03, 0.008, '#f2c94c', 0, 0, 0, cr, { rx: Math.PI / 2, seg: 14 }); C(0.022, 0.022, 0.01, M(cfg.crest || '#20313a', { pat: 'none' }), 0, 0, 0.001, cr, { rx: Math.PI / 2, seg: 14 }); }
    if (ts === 'shirt') { [-1, 1].forEach(sd => B(0.09, 0.012, 0.07, '#fbf8f2', sd * 0.045, torso * 0.97, 0.06, chest, { rz: sd * 0.5, rx: -0.4 })); for (let i = 0; i < 3; i++) S(0.01, '#fbf8f2', 0, torso * (0.78 - i * 0.2), 0.16 * depth * bs + 0.008, chest); }
    if (ts === 'hoodie') { S(0.14, topD, 0, torso * 0.95, -0.1, chest, { s: [1.05, 0.8, 0.7] }); [-1, 1].forEach(sd => CAP(0.006, 0.09, '#f1ede4', sd * 0.035, torso * 0.8, 0.158 * depth * bs, chest)); B(0.2 * bs, 0.09, 0.02, topD, 0, torso * 0.2, 0.15 * depth * bs * belly + 0.005, chest); }
    if (ts === 'jacket') { B(0.06, torso * 0.9, 0.02, M('#f1ede4', { pat: 'fabric' }), 0, 0.03, 0.155 * depth * bs, chest); B(0.008, torso * 0.9, 0.025, '#b8c0c6', 0.034, 0.03, 0.158 * depth * bs, chest); [-1, 1].forEach(sd => B(0.06, 0.13, 0.02, topD, sd * 0.06, torso * 0.8, 0.14 * depth * bs, chest, { rz: sd * 0.35 })); }
    if (cfg.top === 7) B(0.3 * bs, 0.05, 0.18, '#d8d2c0', 0, torso * 0.9, 0.0, chest);
    if (explorer) { const fz = 0.17 * depth * bs;
      { const arc = (r, t0, tl, h, mat, y) => { const m = put(G(`arc${t0.toFixed(2)}:${tl.toFixed(2)}`, () => new T.CylinderGeometry(1, 1, 1, 24, 1, true, t0, tl)), mat, 0, y + h / 2, 0, chest); m.scale.set(r * bs, h, r * bs * depth); m.material = m.material.clone(); m.material.side = T.DoubleSide; return m; }; shell(0.006, -0.42, 0.84, innerM, 0, 0.92); [-1, 1].forEach(sd => shell(0.011, sd < 0 ? -0.62 : 0.42, 0.2, topD, 0, 0.92)); } TOR(0.06, 0.012, innerM, 0, torso * 0.95, 0.03, chest, { rx: Math.PI / 2 - 0.3 });
      [-1, 1].forEach(sd => {
        B(0.075, 0.14, 0.03, topD, sd * 0.065, torso * 0.8, fz - 0.03, chest, { rz: sd * 0.55, rx: -0.35 });
        const pk = grp(sd * 0.115 * bs, torso * 0.58, fz - 0.002, chest); B(0.075, 0.075, 0.025, topD, 0, -0.07, 0, pk); B(0.082, 0.03, 0.03, top, 0, 0, 0.002, pk); S(0.008, '#c9a24a', 0, -0.005, 0.02, pk);
        B(0.07, 0.12, 0.025, topD, sd * 0.12 * bs, torso * 0.1, fz - 0.006, chest); });
      const hood = put(G('hood', () => new T.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.55)), accent, 0, torso * 0.9, -0.13 * depth * bs, chest); hood.scale.set(0.16 * bs, 0.11, 0.1); hood.rotation.x = -1.2;
      const hoodOut = put(G('hoodo', () => new T.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.55)), top, 0, torso * 0.9 - 0.005, -0.135 * depth * bs, chest); hoodOut.scale.set(0.168 * bs, 0.118, 0.105); hoodOut.rotation.x = -1.25;
      { const hem = put(G('jhem' + bs.toFixed(2), () => new T.LatheGeometry([[0.186, -0.13], [0.176, -0.06], [0.166, 0.0], [0.16, 0.05]].map(([r2, y2]) => new T.Vector2(r2 * bs, y2)), 22, 0.42, Math.PI * 2 - 0.84)), M(topHex, { rough: 0.88, pat: 'fabric', side: T.DoubleSide }), 0, 0, 0, chest, { s: [1, 1, depth * 1.04] });
 }
      TOR(0.172 * bs, 0.022, accent, 0, -0.12, 0, chest, { rx: Math.PI / 2, s: [1, depth * 1.04, 1] }); }
    // arms: shoulder > upper arm > elbow > forearm > hand
    const ul = adult ? 0.24 : 0.2;
    [-1, 1].forEach(sd => {
      const sh = grp(sd * (0.18 * bs + 0.02), torso * 0.82, 0, chest); S(0.06, top, 0, 0, 0, sh, { seg: 16, s: [1, 0.9, 1] });
      if (longSleeve) CAP(0.058, ul - 0.06, top, 0, -ul / 2, 0, sh);
      else { C(0.07, 0.064, ul * 0.55, top, 0, -ul * 0.55, 0, sh, { seg: 14 }); CAP(0.05, ul - 0.07, skin, 0, -ul / 2 - 0.01, 0, sh); }
      const el = grp(0, -ul, 0, sh); S(longSleeve ? 0.054 : 0.048, longSleeve ? top : skin, 0, 0, 0, el, { seg: 14 });
      CAP(longSleeve ? 0.053 : 0.047, ul - 0.07, longSleeve ? top : skin, 0, -ul / 2 + 0.01, 0, el);
      if (longSleeve) TOR(0.05, explorer ? 0.022 : 0.013, explorer ? accent : topD, 0, -ul + 0.045, 0, el, { rx: Math.PI / 2 });
      if (cfg.topStyle === 'puffer') { [0.35, 0.75].forEach(f => TOR(0.058, 0.011, topD, 0, -ul * f, 0, sh, { rx: Math.PI / 2 })); TOR(0.054, 0.011, topD, 0, -ul * 0.5, 0, el, { rx: Math.PI / 2 }); }
      if (cfg.topStyle === 'tracksuit') { B(0.012, ul, 0.02, '#fbf8f2', sd * 0.056, -ul, 0, sh); B(0.012, ul * 0.9, 0.02, '#fbf8f2', sd * 0.052, -ul * 0.95, 0, el); }
      if (cfg.topStyle === 'dashiki' || cfg.topStyle === 'football') TOR(0.066, 0.011, cfg.topStyle === 'football' ? accent : M(accentHex, { rough: 0.8, pat: 'fabric' }), 0, -ul * 0.53, 0, sh, { rx: Math.PI / 2 });
      const hd = grp(0, -ul + 0.02, 0, el);
      S(0.052, skin, 0, -0.035, 0.0, hd, { s: [0.82, 1.08, 0.66], seg: 14 }); CAP(0.017, 0.028, skin, -sd * 0.04, -0.02, 0.02, hd, { rz: sd * 0.6 }); [-0.024, -0.008, 0.008, 0.024].forEach((fz, fi) => CAP(0.0115, 0.022 + (fi === 1 || fi === 2 ? 0.006 : 0), skin, -sd * 0.006, -0.083 - (fi === 1 || fi === 2 ? 0.003 : 0), fz, hd, { rx: 0.08 * (fi - 1.5) }));
      sh.rotation.z = sd * 0.1; P[sd < 0 ? 'armL' : 'armR'] = sh; P[sd < 0 ? 'elbowL' : 'elbowR'] = el; P[sd < 0 ? 'handL' : 'handR'] = hd;
    });
    // neck and head
    C(adult ? 0.05 : 0.046, adult ? 0.058 : 0.054, 0.15, skin, 0, torso * 0.9, 0, chest, { seg: 16 });
    const head = grp(0, torso + 0.045 + headR * 1.02, 0, chest); P.head = head;
    const fs = { soft: [1, 1, 1], round: [1.06, 1.02, 1], oval: [0.94, 1.1, 0.98], wide: [1.12, 0.97, 1], heart: [1.05, 1.03, 1] }[cfg.face] || [1, 1, 1];
    { const hm = put(headGeo(cfg.face), skin, 0, 0, 0, head); hm.scale.set(headR * fs[0], headR * fs[1], headR * fs[2]); }
    [-1, 1].forEach(sd => { const eg = grp(sd * headR * 0.9 * fs[0], -headR * 0.06, -headR * 0.06, head); eg.rotation.y = sd * 0.35; S(headR * 0.2, skin, 0, 0, 0, eg, { s: [0.36, 1, 0.68], seg: 16 }); S(headR * 0.12, skinD, sd * headR * 0.04, -headR * 0.01, headR * 0.01, eg, { s: [0.3, 0.85, 0.55], seg: 10 }); S(headR * 0.07, skin, sd * headR * 0.03, -headR * 0.15, headR * 0.02, eg, { s: [0.5, 0.9, 0.7], seg: 10 }); });
    // eyes with iris, pupil, two highlights, lid line and optional lashes; scaled on y to blink
    const almond = cfg.eyeShape === 'almond';
    P.eyes = [-1, 1].map(sd => { const eg = grp(sd * headR * 0.37 * fs[0], -headR * 0.01, headR * 0.83, head); eg.scale.setScalar(1.32);
      S(headR * 0.17, gloss('#fbfbf8'), 0, 0, 0, eg, { s: almond ? [1.18, 0.92, 0.45] : [1, 1.18, 0.45], seg: 18 });
      S(headR * 0.12, M(eye, { rough: 0.12, pat: 'none' }), 0, -headR * 0.01, headR * 0.05, eg, { s: [1, 1.1, 0.42], seg: 16 });
      S(headR * 0.062, gloss('#0d0d0d'), 0, -headR * 0.01, headR * 0.075, eg, { s: [1, 1.08, 0.4], seg: 12 });
      S(headR * 0.032, M('#ffffff', { pat: 'none', emissive: '#ffffff', emissiveIntensity: 0.9 }), headR * 0.04, headR * 0.05, headR * 0.1, eg, { seg: 8 });
      S(headR * 0.016, M('#ffffff', { pat: 'none', emissive: '#ffffff', emissiveIntensity: 0.7 }), -headR * 0.035, -headR * 0.05, headR * 0.1, eg, { seg: 6 });
      { const lid = put(G('lid', () => new T.SphereGeometry(1, 20, 8, 0, Math.PI * 2, 0, Math.PI * 0.3)), skin, 0, 0, 0, eg); lid.scale.set(headR * 0.178 * (almond ? 1.18 : 1), headR * 0.178 * (almond ? 0.95 : 1.2), headR * 0.08); lid.rotation.x = 0.5; }
      TOR(headR * 0.165, headR * 0.016, M('#2a1d18', { rough: 0.6, pat: 'none' }), 0, 0, headR * 0.02, eg, { arc: Math.PI * 0.8, rz: Math.PI * 0.1, s: [almond ? 1.15 : 1, almond ? 0.95 : 1.15, 1] });
      if (cfg.lashes) [0, 1, 2].forEach(i => CAP(0.004, 0.018, '#1c1412', sd * headR * (0.12 + i * 0.03), headR * (0.15 - i * 0.03), headR * 0.03, eg, { rz: -sd * (0.6 + i * 0.35) }));
      return eg; });
    const browM = M(shade(hairHex, 0.75), { rough: 0.7, pat: 'none' }); const bt = cfg.brows === 'bold' ? 0.032 : cfg.brows === 'soft' ? 0.015 : 0.023;
    [-1, 1].forEach(sd => TOR(headR * 0.19, bt, browM, sd * headR * 0.38 * fs[0], headR * 0.25, headR * 0.9, head, { arc: Math.PI * 0.55, rz: Math.PI * (sd < 0 ? 0.26 : 0.19), s: [1, cfg.brows === 'soft' ? 0.45 : 0.6, 1] }));
    const noseS = cfg.nose === 'button' ? [0.9, 0.9, 0.9] : cfg.nose === 'wide' ? [1.45, 0.8, 0.8] : [1, 0.85, 0.95];
    S(headR * 0.095, skinD, 0, -headR * 0.15, headR * 0.95, head, { s: noseS, seg: 14 }); CAP(headR * 0.035, headR * 0.12, skin, 0, -headR * 0.04, headR * 0.93, head, { rx: -0.25 }); [-1, 1].forEach(sd => S(headR * 0.022, M(shade(skinHex, 0.6), { pat: 'none', rough: 0.8 }), sd * headR * 0.04 * noseS[0], -headR * 0.165, headR * 1.0, head, { s: [1.2, 0.6, 0.6], seg: 8 }));
    if (cfg.mouth === 'grin') { S(headR * 0.15, M('#5a2323', { rough: 0.6, pat: 'none' }), 0, -headR * 0.37, headR * 0.84, head, { s: [1.3, 0.62, 0.45], seg: 16 }); B(headR * 0.3, headR * 0.05, headR * 0.05, '#fbf8f2', 0, -headR * 0.335, headR * 0.89, head); }
    else if (cfg.mouth === 'gentle') TOR(headR * 0.12, headR * 0.016, lip, 0, -headR * 0.35, headR * 0.92, head, { arc: Math.PI, rz: Math.PI, s: [1, 0.6, 1] });
    else { const mo = S(headR * 0.2, M('#6a2a2a', { rough: 0.6, pat: 'none' }), 0, -headR * 0.4, headR * 0.885, head, { s: [1.15, 0.42, 0.3], seg: 18 }); S(headR * 0.16, M('#fbf8f2', { rough: 0.3, pat: 'none' }), 0, -headR * 0.36, headR * 0.915, head, { s: [1.2, 0.22, 0.25], seg: 14 }); S(headR * 0.08, M('#e07a7a', { rough: 0.6, pat: 'none' }), 0, -headR * 0.45, headR * 0.935, head, { s: [1.4, 0.4, 0.3], seg: 10 }); TOR(headR * 0.235, headR * 0.02, lip, 0, -headR * 0.3, headR * 0.905, head, { arc: Math.PI, rz: Math.PI, s: [1, 0.55, 1] }); }
    [-1, 1].forEach(sd => S(headR * 0.11, '#e88d84', sd * headR * 0.56 * fs[0], -headR * 0.2, headR * 0.8, head, { s: [1, 0.6, 0.35], mat: { transparent: true, opacity: 0.38 } }));
    if (cfg.freckles) [-1, 1].forEach(sd => [-0.12, -0.04, 0.04, 0.12].forEach(dx => S(0.01, shade(skinHex, 0.68), sd * headR * 0.48 + dx * headR, -headR * 0.16 + Math.abs(dx) * 0.04, headR * 0.9, head, { seg: 6 })));
    if (adult && cfg.facialHair && cfg.facialHair !== 'none') { const fh = M(hairHex, { rough: 0.8, pat: 'noise' });
      if (cfg.facialHair === 'moustache') S(headR * 0.13, fh, 0, -headR * 0.24, headR * 0.93, head, { s: [1.6, 0.4, 0.5] });
      if (cfg.facialHair === 'beard' || cfg.facialHair === 'stubble') { const b2 = S(headR * 0.82, cfg.facialHair === 'stubble' ? M(hairHex, { rough: 0.9, pat: 'noise', transparent: true, opacity: 0.35 }) : fh, 0, -headR * 0.36, headR * 0.12, head, { s: [0.97, 0.78, 0.95], seg: 20 }); if (cfg.facialHair === 'beard') S(headR * 0.13, fh, 0, -headR * 0.24, headR * 0.93, head, { s: [1.6, 0.4, 0.5] }); } }
    // hair
    const hg = grp(0, 0, 0, head); const hr = headR * 1.05;
    const smooth = ['curly', 'coils', 'cornrows', 'afro', 'long-curls', 'shaved'].includes(cfg.hair);
    const cap = (squash = 1, frontOpen = 0.55) => { const tight = frontOpen < 0.54; const m = put(hairGeo(cfg.face || 'soft', tight ? 0.4 : 0.34, tight ? 0.74 : 0.8, tight ? 0.015 : +(0.05 * squash + (squash > 1 ? 0.03 : 0)).toFixed(3), smooth ? 0 : 30), hairM, 0, 0, 0, hg); m.scale.set(headR * fs[0], headR * fs[1], headR * fs[2]); return m; };
    const tuft = (x, y, z, r, rx, rz, mat = hairM) => CAP(r, r * 1.6, mat, x, y, z, hg, { rx, rz });
    const fringe = (n, spread, y, len) => { const m = put(fringeGeo(cfg.face || 'soft', spread, n, +(len * 0.9).toFixed(3), 0.07), M(hairHex, { rough: 0.48, pat: 'noise', side: T.DoubleSide, sheen: 0.7, sheenRoughness: 0.35, sheenColor: lighten(hairHex, 0.45) }), 0, 0, 0, hg); m.scale.set(headR * fs[0], headR * fs[1], headR * fs[2]); return m; };
    const fluff = (n, r, out, yMin) => { for (let i = 0; i < n; i++) { const a = i * 2.39996, y = yMin + (i / n) * (headR * 1.05 - yMin); const rr = Math.sqrt(Math.max(0, headR * headR - Math.min(headR * headR, y * y))) + out; const x = Math.cos(a) * rr, z = Math.sin(a) * rr; if (z > headR * 0.45 && y < headR * 0.5) continue; if (hatOn && y > headR * 0.12) continue; S(r * (0.85 + (i % 3) * 0.12), i % 4 ? hairM : hairD, x, y, z - 0.02, hg, { seg: 9 }); } };
    const hatOn = cfg.acc === 'cap' || ['cap', 'beanie', 'sunhat', 'bucket'].includes(cfg.headwear);
    const wrapped = ['bonnet', 'durag', 'satin-scarf'].includes(cfg.headwear);
    if (!wrapped) switch (cfg.hair) {
      case 'short': cap(); fringe(6, 1.7, headR * 0.6, 0.13); break;
      case 'spiky': cap(); for (let i = 0; i < (hatOn ? 0 : 11); i++) { const a = i * 2.4, rr = headR * 0.55; K(headR * 0.14, headR * 0.4, i % 3 ? hairM : hairD, Math.cos(a) * rr * 0.8, headR * 0.75, Math.sin(a) * rr * 0.7 - 0.03, hg, { rx: Math.sin(a) * 0.6, rz: -Math.cos(a) * 0.6, seg: 6 }); } break;
      case 'curly': { const m = put(hairGeo(cfg.face || 'soft', 0.33, 0.78, 0.18, -9, 0.05, 0.06), hairD, 0, 0, 0, hg); m.scale.set(headR * fs[0], headR * fs[1], headR * fs[2]); if (!hatOn) { const c2 = put(curlCloud('curly', 110, 1.04, 1.08, 1.04, 0.05, 0.2), hairM, 0, headR * 0.06, -headR * 0.03, hg); c2.scale.set(headR * fs[0], headR * fs[1], headR * fs[2]); } } break;
      case 'coils': { const m = put(hairGeo(cfg.face || 'soft', 0.33, 0.8, 0.26, -11, 0.0, 0.1), hairD, 0, 0, 0, hg); m.scale.set(headR * fs[0], headR * fs[1], headR * fs[2]); if (!hatOn) { const c2 = put(curlCloud('coils', 150, 1.2, 1.18, 1.16, -0.15, 0.23), hairM, 0, headR * 0.1, -headR * 0.05, hg); c2.scale.set(headR * fs[0], headR * fs[1], headR * fs[2]); } } break;
      case 'afro': { const R = headR * 1.34, cy = headR * 0.3, cz = -headR * 0.48; S(R, hairM, 0, cy, cz, hg, { seg: 24 }); for (let i = 0; i < 70; i++) { const y = 1 - (i + 0.5) / 70 * 1.6, rr = Math.sqrt(1 - y * y), a = i * 2.39996; const x = Math.cos(a) * rr, z = Math.sin(a) * rr; if (z > 0.35 && y < 0.55) continue; if (hatOn && y > 0.1) continue; S(headR * 0.24, i % 4 ? hairM : hairD, x * R, cy + y * R, cz + z * R, hg, { seg: 9 }); } } break;
      case 'braids': cap(); TOR(headR * 0.95, 0.006, hairD, 0, headR * 0.15, -0.02, hg, { arc: Math.PI, ry: Math.PI / 2, rz: Math.PI / 2 }); [-1, 1].forEach(sd => { for (let i = 0; i < 8; i++) S(headR * (0.12 - i * 0.004), i % 2 ? hairD : hairM, sd * headR * (0.72 - i * 0.012), -headR * 0.1 - i * headR * 0.17, -headR * 0.42 + i * 0.012, hg, { seg: 9, s: [1, 0.85, 1] }); S(headR * 0.07, '#e3b23c', sd * headR * 0.64, -headR * 1.5, -headR * 0.33, hg); }); break;
      case 'cornrows': cap(0.98, 0.52); for (let i = 0; i < 6; i++) { const x = (-2.5 + i) * headR * 0.24; const rr = Math.sqrt(Math.max(0.0001, hr * hr - x * x)) * 1.0; TOR(rr, 0.016, hairD, x * 1.02, 0.015, -0.015, hg, { arc: Math.PI * 0.78, ry: Math.PI / 2, rz: Math.PI * 0.06, seg: 10 }); } break;
      case 'locs': { cap(); fringe(5, 1.4, headR * 0.62, 0.12); const locM = M(hairHex, { rough: 0.6, pat: 'noise', sheen: 0.5, sheenRoughness: 0.5, sheenColor: lighten(hairHex, 0.35) }), locD = M(shade(hairHex, 0.8), { rough: 0.65, pat: 'noise' });
        for (let i = 0; i < 22; i++) { const a = Math.PI * 0.22 + i / 21 * Math.PI * 1.56; const sx = Math.sin(a), cz = -Math.cos(a); if (cz > 0.55) continue; const len = 1.35 + (i % 3) * 0.12;
          const geo = G(`loc${i}:${headR.toFixed(3)}`, () => { const R = headR; const pts = [new T.Vector3(sx * R * 0.9, R * 0.35, cz * R * 0.92), new T.Vector3(sx * R * 1.06, -R * 0.2, cz * R * 1.05), new T.Vector3(sx * R * 1.1, -R * 0.75, cz * R * 1.05 - R * 0.05), new T.Vector3(sx * R * 1.08 + Math.sin(i) * R * 0.06, -R * len, cz * R * 0.95 - R * 0.12)]; return new T.TubeGeometry(new T.CatmullRomCurve3(pts), 14, 0.024, 7, false); });
          const m = new T.Mesh(geo, i % 3 ? locM : locD); m.castShadow = true; hg.add(m); S(0.026, i % 3 ? locM : locD, sx * headR * 1.08 + Math.sin(i) * headR * 0.06, -headR * len, cz * headR * 0.95 - headR * 0.12, hg, { seg: 8 }); } } break;
      case 'long': cap(); fringe(5, 1.3, headR * 0.62, 0.12); { const back = put(G('hback2', () => new T.CylinderGeometry(1, 1.12, 1, 20, 1, true, Math.PI * 0.42, Math.PI * 1.16)), M(hairHex, { side: T.DoubleSide, rough: 0.5, pat: 'noise' }), 0, -headR * 0.6, -0.02, hg); back.scale.set(hr * 1.0, headR * 1.7, hr * 0.98); [-1, 1].forEach(sd => CAP(headR * 0.13, headR * 1.0, hairM, sd * headR * 0.88, -headR * 0.5, headR * 0.25, hg, { rz: sd * 0.06 })); } break;
      case 'bob': { const m = put(hairGeo(cfg.face || 'soft', 0.34, 0.7, 0.07, 30, -0.18, 0.16), M(hairHex, { rough: 0.48, pat: 'noise', side: T.DoubleSide, sheen: 0.7, sheenRoughness: 0.35, sheenColor: lighten(hairHex, 0.45) }), 0, 0, 0, hg); m.scale.set(headR * fs[0], headR * fs[1], headR * fs[2]); fringe(7, 1.6, headR * 0.58, 0.12); } break;
      case 'ponytail': cap(); fringe(5, 1.2, headR * 0.64, 0.11); TOR(headR * 0.12, 0.02, '#d9644a', 0, headR * 0.55, -headR * 0.9, hg, { rx: 0.3 }); { const pt = grp(0, headR * 0.55, -headR * 0.98, hg); for (let i = 0; i < 6; i++) S(headR * (0.17 - i * 0.015), hairM, 0, -i * headR * 0.2, -i * headR * 0.06, pt, { seg: 10, s: [1, 1.3, 1] }); P.tail = pt; } break;
      case 'bun': cap(); fringe(5, 1.2, headR * 0.64, 0.1); S(headR * 0.36, hairM, 0, headR * 0.92, -headR * 0.38, hg, { seg: 16 }); TOR(headR * 0.22, 0.02, hairD, 0, headR * 0.78, -headR * 0.32, hg, { rx: 1.2 }); break;
      case 'puffs': cap(); [-1, 1].forEach(sd => { S(headR * 0.42, hairM, sd * headR * 0.78, headR * 0.72, -headR * 0.1, hg, { seg: 14 }); TOR(headR * 0.2, 0.02, '#e0849a', sd * headR * 0.58, headR * 0.5, -headR * 0.08, hg, { ry: sd * 0.9, rx: 0.6 }); }); break;
      case 'headscarf': { const m = put(G('scarf2', () => new T.SphereGeometry(1, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.66)), hairM, 0, 0.0, -0.035, hg); m.scale.set(hr * 1.1, hr * 1.12, hr * 1.14); m.rotation.x = -0.62; lath([[headR * 0.62, -headR * 0.1], [headR * 0.75, -headR * 0.6], [headR * 0.95, -headR * 1.05], [headR * 1.05, -headR * 1.15]], M(hairHex, { side: T.DoubleSide, rough: 0.8, pat: 'fabric' }), 0, 0, -headR * 0.08, hg, { s: [1, 1, 0.95] }); } break;
      case 'shaved': { const m = cap(); m.material = M(hairHex, { transparent: true, opacity: 0.5, pat: 'noise' }); m.scale.multiplyScalar(0.975); } break;
      case 'bald': break;
      case 'long-curls': { const m = put(hairGeo(cfg.face || 'soft', 0.33, 0.8, 0.22, -10, 0.0, 0.12), hairD, 0, 0, 0, hg); m.scale.set(headR * fs[0], headR * fs[1], headR * fs[2]); const c2 = put(curlCloud('long', 260, 1.24, 1.12, 1.12, -2.2, 0.25, true), hairM, 0, headR * 0.05, -headR * 0.08, hg); c2.scale.set(headR * fs[0], headR * fs[1], headR * fs[2]); } break;
      case 'tousled': cap(1.02); if (!hatOn) { const c2 = put(curlCloud('tousled', 80, 1.07, 1.06, 1.08, 0.3, 0.27), hairM, 0, headR * 0.06, -headR * 0.04, hg); c2.scale.set(headR * fs[0], headR * fs[1], headR * fs[2]); } fringe(7, 1.7, headR * 0.6, 0.14); for (let i = 0; i < (hatOn ? 0 : 16); i++) { const a = i * 2.39996, rr = headR * (0.25 + (i % 4) * 0.15); tuft(Math.cos(a) * rr, headR * (0.86 - (i % 4) * 0.08), Math.sin(a) * rr * 0.9 + headR * 0.1, headR * 0.12, -0.5 + Math.sin(a) * 0.5, -Math.cos(a) * 0.7, i % 3 ? hairM : hairD); } break;
      default: cap();
    }
    // accessories
    const acc = cfg.acc; const capHat = col => { const m = put(G('ccap', () => new T.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2)), M(col, { pat: 'fabric' }), 0, headR * 0.12, -0.01, head); m.scale.set(hr * 1.06, hr * 0.95, hr * 1.06); B(headR * 0.9, 0.025, headR * 0.7, shade(col, 0.85), 0, headR * 0.14, headR * 0.88, head, { rx: 0.12 }); S(0.02, shade(col, 0.8), 0, headR * 1.05, 0, head); };
    if (acc === 'glasses') { [-1, 1].forEach(sd => TOR(headR * 0.2, 0.011, '#20313a', sd * headR * 0.355 * fs[0], headR * 0.03, headR * 1.0, head)); B(headR * 0.18, 0.012, 0.012, '#20313a', 0, headR * 0.06, headR * 1.02, head); [-1, 1].forEach(sd => B(0.01, 0.01, headR * 0.9, '#20313a', sd * headR * 0.56 * fs[0], headR * 0.04, headR * 0.5, head)); }
    if (acc === 'hearing aid') CAP(0.025, 0.055, '#c98a6a', headR * 1.0 * fs[0], 0.0, -0.05, head, { rx: 0.4 });
    if (acc === 'cochlear implant') { C(0.05, 0.05, 0.025, '#7a8a95', headR * 0.88 * fs[0], headR * 0.38, -headR * 0.25, head, { rz: Math.PI / 2 }); CAP(0.022, 0.05, '#7a8a95', headR * 1.0 * fs[0], -0.02, -0.03, head); }
    if (acc === 'headband' || cfg.headwear === 'headband') TOR(headR * 1.0, 0.026, '#d9644a', 0, headR * 0.32, -0.02, head, { rx: Math.PI / 2 - 0.4 });
    if (acc === 'cap' || cfg.headwear === 'cap') capHat('#d9644a');
    if (cfg.headwear === 'beanie') { S(headR * 1.06, M('#d9644a', { pat: 'fabric' }), 0, headR * 0.2, -0.01, head, { s: [1.02, 0.85, 1.04] }); TOR(headR * 0.98, 0.04, M('#b84f39', { pat: 'fabric' }), 0, headR * 0.12, 0, head, { rx: Math.PI / 2 - 0.15 }); S(headR * 0.18, '#f2efe6', 0, headR * 1.05, -0.03, head); }
    if (cfg.headwear === 'sunhat') { const hm = M('#e9d39a', { pat: 'fabric', rough: 0.9 }); C(headR * 1.75, headR * 1.75, 0.012, hm, 0, headR * 0.42, -0.01, head, { seg: 28, rx: -0.12 }); S(headR * 1.02, hm, 0, headR * 0.45, -0.02, head, { s: [1.02, 0.62, 1.02], seg: 20 }); TOR(headR * 0.98, 0.018, '#d9644a', 0, headR * 0.5, -0.02, head, { rx: Math.PI / 2 - 0.12 }); }
    if (cfg.headwear === 'bucket') { const hm = M('#6aa36f', { pat: 'fabric', rough: 0.9 }); lath([[headR * 1.06, 0], [headR * 1.0, headR * 0.4], [headR * 0.86, headR * 0.62], [0.001, headR * 0.68]], hm, 0, headR * 0.5, -0.02, head); lath([[headR * 1.06, 0.01], [headR * 1.32, -headR * 0.14], [headR * 1.34, -headR * 0.16]], M('#5a9060', { pat: 'fabric', rough: 0.9, side: T.DoubleSide }), 0, headR * 0.5, -0.02, head); }
    if (wrapped) { const big = ['afro', 'puffs', 'locs', 'braids', 'long', 'long-curls', 'coils', 'bun', 'ponytail', 'curly', 'cornrows'].includes(cfg.hair) ? 1 : 0, sc = cfg.wrapColour || (cfg.headwear === 'durag' ? '#20313a' : '#9a6fb0'); const sat = M(sc, { rough: 0.22, pat: 'none', sheen: 1, sheenRoughness: 0.25, sheenColor: lighten(sc, 0.6), clearcoat: 0.4, clearcoatRoughness: 0.3 }), satD = M(shade(sc, 0.8), { rough: 0.3, pat: 'none', sheen: 0.8, sheenColor: lighten(sc, 0.4) });
      if (cfg.headwear === 'bonnet') { const R = headR * (1.12 + big * 0.22); S(R, sat, 0, headR * (0.28 + big * 0.12), -headR * (0.12 + big * 0.18), head, { s: [1.0, 0.9, 1.05], seg: 24 }); TOR(headR * 1.0, 0.03, satD, 0, headR * 0.2, -0.02, head, { rx: Math.PI / 2 - 0.42 }); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; S(0.03, satD, Math.cos(a) * headR * 0.98, headR * 0.2 + Math.sin(a) * 0.012, Math.sin(a) * headR * 0.36 - 0.02 - Math.sin(a) * 0.05, head); } }
      else if (cfg.headwear === 'durag') { const m = put(G('dcap', () => new T.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.58)), sat, 0, 0.01, -0.02, head); m.scale.set(hr * 1.03 * fs[0], hr * (1.02 + big * 0.12), hr * (1.04 + big * 0.1)); m.rotation.x = -0.4; B(headR * 1.6, 0.03, 0.05, satD, 0, headR * 0.28, headR * 0.86, head, { rx: -0.3 }); [-1, 1].forEach(sd => B(0.05, headR * 1.5, 0.012, sat, sd * 0.03, -headR * 0.45, -headR * 1.02, head, { rx: 0.18, rz: sd * 0.08 })); }
      else { S(headR * (1.1 + big * 0.18), sat, 0, headR * (0.3 + big * 0.1), -headR * (0.1 + big * 0.14), head, { s: [1.02, 0.88, 1.06], seg: 22 }); S(headR * 0.26, satD, 0, headR * (1.08 + big * 0.18), headR * 0.36, head, { s: [1.3, 0.8, 0.9] }); [-1, 1].forEach(sd => CAP(0.05, 0.1, satD, sd * headR * 0.22, headR * (1.12 + big * 0.18), headR * 0.4, head, { rz: sd * 1.1 })); } }
    if (cfg.neck === 'scarf') { const scm = M(cfg.scarfColour || '#d9644a', { pat: 'fabric', rough: 0.9, sheen: 0.6, sheenRoughness: 0.8, sheenColor: '#ffffff' }); TOR(0.085, 0.032, scm, 0, torso * 0.96, 0.005, chest, { rx: Math.PI / 2 - 0.15 }); B(0.06, torso * 0.5, 0.022, scm, 0.05, torso * 0.36, 0.172 * depth * bs * belly + 0.008, chest, { rz: 0.08, rx: -0.06 }); B(0.062, 0.025, 0.024, '#f2efe6', 0.05, torso * 0.38, 0.172 * depth * bs * belly + 0.009, chest, { rz: 0.08 }); }
    if (cfg.headwear === 'flower-clip') { S(0.035, '#e3b23c', -headR * 0.78, headR * 0.5, headR * 0.5, head); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; S(0.03, '#e0849a', -headR * 0.78 + Math.cos(a) * 0.04, headR * 0.5 + Math.sin(a) * 0.04, headR * 0.48, head, { s: [1, 1, 0.5] }); } }
    if (cfg.jewellery === 'bracelet' && P.handR) TOR(0.05, 0.014, '#e3b23c', 0, 0.01, 0, P.handR, { rx: Math.PI / 2 });
    if (cfg.jewellery === 'necklace') { TOR(0.09, 0.009, '#e3b23c', 0, torso * 0.93, 0.02, chest, { rx: Math.PI / 2 - 0.25 }); S(0.02, '#e0849a', 0, torso * 0.84, 0.1, chest); }
    if (cfg.jewellery === 'earrings') [-1, 1].forEach(sd => S(0.022, '#e3b23c', sd * headR * 1.0 * fs[0], -headR * 0.22, 0.01, head));
    if (cfg.backpack) { const pc = cfg.packColour || '#c98a4a', pm = M(pc, { pat: 'fabric', rough: 0.85 }), pd = M(shade(pc, 0.78), { pat: 'fabric', rough: 0.85 }); const bp = grp(0, torso * 0.5, -0.17 * depth * bs, chest);
      CAP(0.12, 0.14, pm, 0, -0.04, -0.07, bp, { s: [1.15, 1, 0.7] }); B(0.2, 0.1, 0.05, pd, 0, -0.13, -0.15, bp); B(0.2, 0.025, 0.05, pm, 0, -0.04, -0.15, bp); S(0.01, '#c9a24a', 0, -0.05, -0.18, bp); B(0.24, 0.07, 0.16, pd, 0, 0.1, -0.07, bp);
      [-1, 1].forEach(sd => { B(0.03, 0.12, 0.08, pd, sd * 0.13, -0.08, -0.07, bp); shell(0.02, sd < 0 ? -0.78 : 0.62, 0.16, strapM, 0.28, 0.92); TOR(0.1, 0.016, strapM, sd * 0.13 * bs, torso * 0.86, 0, chest, { ry: Math.PI / 2, arc: Math.PI, s: [1, 0.8, 1] }); });
      if (cfg.gear === 'bedroll') { C(0.055, 0.055, 0.28, M('#3f8f8f', { pat: 'fabric' }), 0, 0.2, -0.07, bp, { rz: Math.PI / 2 }); } }
    const gear = cfg.gear, metal = M('#c9a24a', { rough: 0.3, metal: 0.7, pat: 'none' }), dark = M('#2b2b2b', { rough: 0.4, pat: 'none' });
    if (gear === 'compass') { TOR(0.075, 0.006, strapM, 0, torso * 0.85, 0.06, chest, { rx: Math.PI / 2 - 0.35 }); const cp = grp(0, torso * 0.56, 0.17 * depth * bs + 0.025, chest); C(0.04, 0.04, 0.015, metal, 0, 0, 0, cp, { rx: Math.PI / 2, seg: 18 }); C(0.032, 0.032, 0.017, '#fbf8f2', 0, 0, 0.001, cp, { rx: Math.PI / 2, seg: 18 }); B(0.006, 0.05, 0.004, '#d9433b', 0, -0.025, 0.012, cp); }
    if (gear === 'binoculars') { TOR(0.08, 0.006, dark, 0, torso * 0.82, 0.05, chest, { rx: Math.PI / 2 - 0.3 }); const bn = grp(0, torso * 0.5, 0.17 * depth * bs + 0.04, chest); [-1, 1].forEach(sd => { C(0.026, 0.03, 0.09, dark, sd * 0.032, -0.045, 0, bn); C(0.022, 0.022, 0.01, M('#6fa8c8', { rough: 0.05, pat: 'none' }), sd * 0.032, -0.05, 0, bn); }); B(0.03, 0.03, 0.03, dark, 0, -0.02, 0, bn); }
    if (gear === 'goggles') { TOR(headR * 1.0, 0.018, strapM, 0, headR * 0.55, -0.03, head, { rx: Math.PI / 2 - 0.5 }); [-1, 1].forEach(sd => { const gg = grp(sd * headR * 0.3, headR * 0.78, headR * 0.62, head); gg.rotation.x = -0.75; C(headR * 0.17, headR * 0.17, 0.05, metal, 0, 0, 0, gg, { rx: Math.PI / 2, seg: 18 }); C(headR * 0.13, headR * 0.13, 0.052, M('#e39a3b', { rough: 0.05, pat: 'none', transparent: true, opacity: 0.85 }), 0, 0, 0.002, gg, { rx: Math.PI / 2, seg: 18 }); }); }
    if ((gear === 'watch' || gear === 'compass' || gear === 'goggles') && P.handL) { C(0.046, 0.046, 0.04, dark, 0, 0.02, 0, P.handL, { seg: 14 }); C(0.022, 0.022, 0.012, '#bfe0f0', 0, 0.02, 0.045, P.handL, { rx: Math.PI / 2, seg: 12 }); }
    if (gear === 'lantern' && P.handR) { const ln = grp(0, -0.09, 0.03, P.handR); TOR(0.03, 0.005, dark, 0, 0.02, 0, ln); B(0.06, 0.012, 0.06, dark, 0, -0.01, 0, ln); C(0.026, 0.026, 0.07, M('#ffd36b', { pat: 'none', emissive: '#ffb84a', emissiveIntensity: 1.2 }), 0, -0.085, 0, ln, { seg: 10 }); B(0.065, 0.014, 0.065, dark, 0, -0.1, 0, ln); }
    // mobility
    if (seated) {
      const ch = grp(0, 0, 0, root); P.chair = ch; const fr = M('#3a4a55', { pat: 'metal', metal: 0.6, rough: 0.35 });
      B(0.46, 0.06, 0.44, M('#26313c', { pat: 'fabric' }), 0, 0.42, 0.04, ch); B(0.46, 0.46, 0.05, M('#26313c', { pat: 'fabric' }), 0, 0.46, -0.19, ch);
      P.wheels = [-1, 1].map(sd => { const w = grp(sd * 0.29, 0.34, -0.02, ch); TOR(0.32, 0.035, '#2b2b2b', 0, 0, 0, w, { ry: Math.PI / 2 }); TOR(0.28, 0.012, '#c9d1d6', 0, 0, 0, w, { ry: Math.PI / 2 }); for (let i = 0; i < 4; i++) B(0.012, 0.56, 0.012, '#9aa7ae', 0, -0.28, 0, w, { rx: i / 4 * Math.PI }); C(0.04, 0.04, 0.06, '#c9d1d6', 0, -0.03, 0, w, { rz: Math.PI / 2 }); return w; });
      [-1, 1].forEach(sd => { C(0.05, 0.05, 0.035, '#2b2b2b', sd * 0.2, 0.02, 0.33, ch, { rz: Math.PI / 2 }); B(0.025, 0.36, 0.025, fr, sd * 0.2, 0.06, 0.3, ch); B(0.025, 0.025, 0.2, fr, sd * 0.24, 0.72, -0.26, ch); });
      B(0.36, 0.02, 0.12, fr, 0, 0.12, 0.34, ch);
      body.position.y = 0.0; body.position.z = 0.02;
    }
    if (cfg.mobility === 'walking frame') { const fg = grp(0, 0, 0.36, root); [-1, 1].forEach(sd => { [-0.1, 0.12].forEach(dz => C(0.02, 0.02, 0.62, '#9aa7ae', sd * 0.26, 0, dz, fg)); }); [-1, 1].forEach(sd => B(0.03, 0.03, 0.26, '#9aa7ae', sd * 0.26, 0.6, 0.01, fg)); B(0.55, 0.03, 0.03, '#9aa7ae', 0, 0.6, 0.12, fg); P.armL.rotation.x = P.armR.rotation.x = -0.9; }
    if (sc !== 1) root.scale.setScalar(sc);
    root.userData.headY = (hipY + torso + headR * 0.92) * sc;
    // longer legs than the furniture was built for: when sat down (thighs forward), drop the body so the hips meet the seat
    { const extra = seated ? 0 : hipY - (adult ? 0.61 : 0.56); let low = false; root.userData.legExtra = extra; if (extra > 0.001) hipsM.onBeforeRender = () => { const sit = P.legL && P.legL.rotation.x < -1.1 && P.legR && P.legR.rotation.x < -1.1; if (sit) { low = true; body.position.y = (body.userData.y0 ?? 0) - extra; } else if (low) { low = false; body.position.y = body.userData.y0 ?? 0; } }; }
    root.userData.seated = seated; root.userData.frame = cfg.mobility === 'walking frame';
    root.traverse(m => { if (m.isMesh) m.castShadow = true; });
    // vitiligo: lighter patches painted into the skin, on the face, the hands, or all over
    const vit = cfg.vitiligo && cfg.vitiligo !== 'none' ? cfg.vitiligo : null;
    if (vit) { const seed = (cfg.vitSeed || 7) + cfg.skin * 13; let sd0 = seed; const rnd = () => (sd0 = (sd0 * 16807) % 2147483647) / 2147483647;
      const light = lighten(skinHex, 0.62);
      const tex = (face) => G(`vit${skinHex}${face}${seed}`, () => canvasTex(256, 128, (g, w, h) => { g.fillStyle = skinHex; g.fillRect(0, 0, w, h); g.fillStyle = light;
        const blob2 = (cx, cy, r) => { g.beginPath(); for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI * 2, rr = r * (0.7 + rnd() * 0.5); g.lineTo(cx + Math.cos(a) * rr * 1.3, cy + Math.sin(a) * rr); } g.closePath(); g.fill(); };
        if (face) { [[0.2, 0.42, 9], [0.3, 0.44, 8], [0.25, 0.62, 10], [0.31, 0.3, 6], [0.17, 0.66, 5]].forEach(([u, v, r]) => blob2(u * w, v * h, r * (0.8 + rnd() * 0.6))); }
        else if (face === 'hand') { for (let i = 0; i < 6; i++) blob2((0.1 + i * 0.16) * w, (0.3 + rnd() * 0.4) * h, 18 + rnd() * 12); }
        else for (let i = 0; i < 9; i++) blob2(rnd() * w, rnd() * h, 6 + rnd() * 10); }));
      const mk = face => { const m2 = skin.clone(); m2.map = tex(face); m2.color = new T.Color('#ffffff'); m2.needsUpdate = true; return m2; };
      const faceM = mk(true), bodyM = mk(false), handM = mk('hand');
      const under = (m, anc) => { for (let q = m; q; q = q.parent) if (q === anc) return true; return false; };
      root.traverse(m => { if (!m.isMesh || m.material !== skin) return; const inHead = under(m, P.head), inHand = (P.handL && under(m, P.handL)) || (P.handR && under(m, P.handR));
        if (inHead && (vit === 'face' || vit === 'face and hands' || vit === 'all over')) m.material = m.parent === P.head && m.geometry === headGeo(cfg.face) ? faceM : bodyM;
        else if (inHand && vit !== 'face') m.material = handM;
        else if (!inHead && !inHand && vit === 'all over') m.material = bodyM; }); }
    const bl = blob(seated ? 0.6 : 0.42, 0.32); bl.position.y = 0.03 / sc; root.add(bl);
    return root;
  }
  /* Nova the owl */
  function owlMesh() {
    const r = grp(); const b = '#8a6a4a';
    S(0.42, b, 0, 0.5, 0, r, { s: [1, 1.12, 0.95], seg: 20 }); S(0.3, '#f2e3c7', 0, 0.44, 0.17, r, { s: [1, 1.1, 0.6] });
    [-1, 1].forEach(sd => { S(0.15, '#fff', sd * 0.15, 0.72, 0.31, r, { s: [1, 1, 0.5] }); S(0.08, '#20313a', sd * 0.15, 0.72, 0.38, r, { s: [1, 1, 0.5] }); S(0.025, '#fff', sd * 0.15 + 0.02, 0.75, 0.41, r); K(0.07, 0.2, b, sd * 0.25, 0.88, 0, r, { rz: -sd * 0.4 }); S(0.2, shade(b, 0.85), sd * 0.4, 0.45, -0.02, r, { s: [0.45, 1, 0.8] }); S(0.06, '#e3b23c', sd * 0.1, 0.06, 0.18, r, { s: [1.3, 0.5, 1.5] }); });
    K(0.06, 0.12, '#e3b23c', 0, 0.56, 0.38, r, { rx: Math.PI });
    r.userData = { parts: {}, headY: 0.7 }; return r;
  }
  function charMesh(k) { const ch = W().CHARACTERS[k]; if (!ch) return grp(); return k === 'nova' ? owlMesh() : avatarMesh(ch.look, { adult: !!ch.adult || k === 'ife' || k === 'mei' }); }

  /* soft studio light for portraits and turntables: sky-coloured fill, warm key, cool rim */
  function studio(renderer, scene, key) {
    scene.environment = envFrom(renderer, { top: '#cfe3f5', horizon: '#fff7ec', bottom: '#d9c9b4', sunDir: [0.4, 0.7, 0.6], sunCol: '#ffffff' }); scene.environmentIntensity = 0.75;
    scene.add(new T.HemisphereLight(0xfaf6ff, 0xc9b49a, 0.55));
    const d = new T.DirectionalLight(0xfff1dc, key); d.position.set(1.6, 3.2, 3.6); scene.add(d);
    const rim = new T.DirectionalLight(0xbfd8ff, 0.9); rim.position.set(-2.5, 2.5, -3); scene.add(rim); return d;
  }

  /* ---------- offscreen portraits ---------- */
  let portrait = null; const pcache = new Map();
  function portraitRig() {
    if (portrait) return portrait;
    const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); renderer.setSize(256, 256); renderer.setPixelRatio(1); renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.NeutralToneMapping || T.ACESFilmicToneMapping;
    const scene = new T.Scene(); studio(renderer, scene, 1.6);
    const cam = new T.PerspectiveCamera(24, 1, 0.1, 50);
    portrait = { renderer, scene, cam }; return portrait;
  }
  function snapshot(obj, bg, frame = 'head') {
    const { renderer, scene, cam } = portraitRig();
    scene.background = bg ? new T.Color(bg) : null; scene.add(obj);
    const hy = obj.userData.headY || 1;
    if (frame === 'head') { cam.position.set(0.25, hy + 0.05, 2.1); cam.lookAt(0, hy - 0.12, 0); }
    else { cam.position.set(0.8, hy * 0.75, 4.4); cam.lookAt(0, hy * 0.5, 0); }
    renderer.render(scene, cam); const url = renderer.domElement.toDataURL('image/png'); scene.remove(obj); return url;
  }
  function avatarImg(cfg, size = 40, alt = '') {
    if (!ok) return null;
    const key = 'a' + JSON.stringify(cfg);
    if (!pcache.has(key)) { try { pcache.set(key, snapshot(avatarMesh(cfg), (cfg && cfg.bg) || '#f3e3d6')); } catch (e) { console.warn(e); return null; } }
    return `<img class="av3d" src="${pcache.get(key)}" width="${size}" height="${size}" alt="${alt.replace(/"/g, '')}">`;
  }
  function charImg(k, size = 64) {
    if (!ok) return null; const ch = W().CHARACTERS[k]; if (!ch) return '';
    const key = 'c' + k;
    if (!pcache.has(key)) { try { pcache.set(key, snapshot(charMesh(k), (ch.look && ch.look.bg) || '#ece6f4')); } catch (e) { return null; } }
    return `<img class="av3d" src="${pcache.get(key)}" width="${size}" height="${size}" alt="${ch.name.replace(/"/g, '')}">`;
  }

  /* small signs of life: breathing, blinking, a look around */
  function life(a, t, dt, moving) {
    const P = a.userData.parts; if (!P) return; const ph = a.id * 0.37;
    // Breathing, tiny balance shifts and natural blinks keep idle characters from feeling frozen.
    if (P.chest && !moving) P.chest.scale.set(1, 1 + Math.sin(t * 2.05 + ph) * 0.014, 1);
    if (P.body && !moving && !a.userData.seated) P.body.rotation.z += (Math.sin(t * 0.72 + ph) * 0.008 - P.body.rotation.z) * Math.min(1, dt * 2);
    if (P.eyes) { const cycle = (t + ph) % 4.1; const blink = cycle < 0.14 ? Math.max(0.08, Math.abs(cycle - 0.07) / 0.07) : 1; P.eyes.forEach(e => e.scale.y += (blink - e.scale.y) * Math.min(1, dt * 24)); }
  }

  /* ---------- render loop shared by every live view ---------- */
  const views = new Set(); let raf = 0, last = 0;
  function loop(t) {
    raf = requestAnimationFrame(loop); const dt = Math.min(0.05, (t - last) / 1000 || 0.016) * (window.WF_TIMESCALE || 1); last = t; U.time.value = t / 1000;
    for (const v of views) { if (!v.el.isConnected) { v.dispose(); continue; } if (document.visibilityState === 'visible') v.frame(dt, t / 1000); }
    if (!views.size) { cancelAnimationFrame(raf); raf = 0; }
  }
  function addView(v) { views.add(v); if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }
  function makeRenderer(el, o = {}) {
    const lowPower = matchMedia('(max-width: 700px)').matches;
    const r = new T.WebGLRenderer({ antialias: !lowPower, alpha: !!o.alpha, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowPower ? 1.5 : 2)); r.outputColorSpace = T.SRGBColorSpace;
    r.toneMapping = T.NeutralToneMapping || T.ACESFilmicToneMapping; r.toneMappingExposure = o.exposure || 1.0;
    if (o.shadows !== false) { r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; }
    el.appendChild(r.domElement); r.domElement.style.display = 'block'; r.domElement.style.width = '100%'; r.domElement.style.height = '100%'; r.domElement.style.touchAction = 'none';
    return r;
  }
  function fit(r, cam, el) { const w = el.clientWidth || 300, h = el.clientHeight || 300; const c = r.domElement; if (c.width !== Math.floor(w * r.getPixelRatio()) || c.height !== Math.floor(h * r.getPixelRatio())) { r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); } }
  function disposeTree(o) { o.traverse(m => { if (m.isMesh && m.material && m.material.map && !Object.values(mats).includes(m.material)) { m.material.map.dispose(); m.material.dispose(); } }); }

  /* A turntable viewer for an avatar or character. */
  function viewer(el, build, o = {}) {
    if (!ok) return null;
    const r = makeRenderer(el, { alpha: true }); const scene = new T.Scene();
    const d = studio(r, scene, 1.8); d.castShadow = true; d.shadow.mapSize.set(1024, 1024); d.shadow.radius = 4; d.shadow.bias = -0.0005;
    const floor = new T.Mesh(new T.CircleGeometry(1.1, 40), new T.ShadowMaterial({ opacity: 0.22 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    const cam = new T.PerspectiveCamera(30, 1, 0.1, 50);
    let obj = null, yaw = 0.35, drag = null, idle = 0;
    const set = b => { if (obj) scene.remove(obj); obj = b(); scene.add(obj); const hy = obj.userData.headY || 1.2; cam.position.set(0, hy * 0.75, (o.dist || 3.4) * Math.max(1, hy / 1.25)); cam.lookAt(0, hy * 0.55, 0); };
    set(build);
    const cv = r.domElement;
    cv.addEventListener('pointerdown', e => { drag = e.clientX; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', e => { if (drag !== null) { yaw += (e.clientX - drag) * 0.012; drag = e.clientX; idle = 0; } });
    cv.addEventListener('pointerup', () => drag = null);
    const v = { el, frame(dt, t) { fit(r, cam, el); idle += dt; if (o.spin !== false && idle > 1.5 && !o.reduceMotion) yaw += dt * 0.5; if (obj) { obj.rotation.y = yaw; if (!o.reduceMotion) life(obj, t, dt); } r.render(scene, cam); }, dispose() { views.delete(v); r.dispose(); cv.remove(); }, set };
    addView(v); return v;
  }

  return {
    init, get ok() { return ok; }, get T() { return T; },
    kit: { M, G, put, B, C, S, K, TOR, CAP, grp, sign, textTex, canvasTex, shade, stdMat },
    avatarMesh, owlMesh, charMesh, life, sky, envFrom, blob, U, avatarImg, charImg, viewer, addView, views, makeRenderer, fit, disposeTree
  };
})();
