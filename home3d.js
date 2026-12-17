/* Les Sauvajoncs · scènes 3D de l'accueil
   1. Un panier d'osier qui se tresse au fil du défilement (fond, montants, clôture, bordure, anse)
   2. Une boule tressée qui s'allume et projette ses ombres sur les murs */
import * as THREE from './vendor/three.module.min.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (g, a, b) => clamp((g - a) / (b - a));
const ease = x => x * x * (3 - 2 * x);
const lerp = (a, b, t) => a + (b - a) * t;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = matchMedia('(max-width: 860px)').matches;
let rngS = 7;
const rnd = () => { rngS = (rngS * 16807) % 2147483647; return (rngS - 1) / 2147483646; };

function renderer(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.5 : 2));
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  return r;
}
/* Courbe paramétrée directement (pas de reparamétrage par longueur d'arc : la vitesse est quasi constante) */
class Fn extends THREE.Curve {
  constructor(f) { super(); this.f = f; }
  getPoint(t, o = new THREE.Vector3()) { return this.f(t, o); }
  getUtoTmapping(u) { return u; }
}
function tint(geo, tubular, radial, colorAt) {
  const n = geo.attributes.position.count, col = new Float32Array(n * 3), c = new THREE.Color();
  for (let i = 0; i <= tubular; i++) { colorAt(i / tubular, c); for (let j = 0; j <= radial; j++) { const k = (i * (radial + 1) + j) * 3; col[k] = c.r; col[k + 1] = c.g; col[k + 2] = c.b; } }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
}

/* ====================== 1. LE PANIER ====================== */
function basket() {
  const canvas = document.getElementById('hero-canvas'), hero = document.querySelector('.hero');
  if (!canvas || !hero) return;
  const R = renderer(canvas); R.toneMappingExposure = 1.2;
  if (!mobile) { R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; }
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50);

  const N = 33, H = 1.5, TURNS = 31, PITCH = H / TURNS, rS = 0.019, rW = 0.0215, R0 = 0.78;
  const prof = y => R0 + 0.42 * Math.sin(clamp(y / H) * Math.PI * 0.56);
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.52, metalness: 0 });
  const g = new THREE.Group(); scene.add(g);
  const add = m => { m.castShadow = m.receiveShadow = !mobile; g.add(m); return m; };
  const honey = new THREE.Color('#c9914a'), russet = new THREE.Color('#7d4022'), dark = new THREE.Color('#472715'), blond = new THREE.Color('#e6d2a4'), olive = new THREE.Color('#7f7a3d'), tan = new THREE.Color('#b98a52');

  /* Fond : spirale à plat, dessus dessous les rayons */
  const BT = 13, bSeg = BT * N * 4;
  const baseGeo = new THREE.TubeGeometry(new Fn((t, o) => { const th = t * BT * 2 * Math.PI, r = 0.07 + (R0 - 0.02 - 0.07) * t; return o.set(Math.cos(th) * r, (rS + rW) * 0.85 * Math.cos(th * N / 2) * clamp(r / 0.3), Math.sin(th) * r); }), bSeg, rW * 0.95, 5, false);
  tint(baseGeo, bSeg, 5, (t, c) => { c.copy(russet).lerp(dark, 0.35 + 0.3 * Math.sin(t * 90)); });
  const base = add(new THREE.Mesh(baseGeo, mat));

  /* Montants : partent du centre, courent sous le fond, puis montent */
  const stakes = [], SS = 64;
  let fBase = 0.3, fTop = 0.85;
  for (let k = 0; k < N; k++) {
    const a = (k / N) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), pts = [], lean = (rnd() - 0.5) * 0.05, extra = 0.3 + rnd() * 0.16;
    for (let i = 0; i <= 5; i++) { const r = 0.05 + (R0 - 0.05) * (i / 5); pts.push(new THREE.Vector3(ca * r, 0, sa * r)); }
    const iCorner = pts.length - 1;
    let iTop = 0;
    for (let i = 1; i <= 16; i++) { const y = (H + extra) * (i / 16), r = y <= H ? prof(y) : prof(H) + (y - H) * (0.3 + lean * 3); if (y <= H) iTop = pts.length; pts.push(new THREE.Vector3(ca * r + -sa * lean * (y > H ? (y - H) * 2 : 0), y, sa * r + ca * lean * (y > H ? (y - H) * 2 : 0))); }
    let L = 0; const cum = [0]; for (let i = 1; i < pts.length; i++) { L += pts[i].distanceTo(pts[i - 1]); cum.push(L); }
    const fb = cum[iCorner] / L, ft = cum[iTop] / L; if (k === 0) { fBase = fb; fTop = ft; }
    const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.25), SS, rS, 5, false);
    const sh = 0.85 + rnd() * 0.3;
    tint(geo, SS, 5, (t, c) => { c.copy(tan).multiplyScalar(sh).lerp(russet, t < fb ? 0.6 : 0.15); });
    const m = add(new THREE.Mesh(geo, mat)); m.userData = { fb, ft, k };
    stakes.push(m);
  }

  /* Clôture : un brin continu, devant derrière chaque montant (nombre impair de montants) */
  const wSeg = TURNS * N * 5;
  const weaveGeo = new THREE.TubeGeometry(new Fn((t, o) => { const th = t * TURNS * 2 * Math.PI, y = t * (H - PITCH) + PITCH * 0.6, r = prof(y) + (rS + rW) * 0.92 * Math.cos(th * N / 2); return o.set(Math.cos(th) * r, y, Math.sin(th) * r); }), wSeg, rW, 6, false);
  const band = (turn, c) => { if (turn < 3.5) c.copy(russet); else if (turn < 11) c.copy(honey); else if (turn < 12.5) c.copy(dark); else if (turn < 15) c.copy(blond); else if (turn < 16.5) c.copy(dark); else if (turn < 24) c.copy(honey); else if (turn < 27.5) c.copy(olive); else c.copy(russet); };
  const rod = []; for (let i = 0; i < 400; i++) rod.push(0.84 + rnd() * 0.32);
  tint(weaveGeo, wSeg, 6, (t, c) => { const turn = t * TURNS; band(turn, c); c.multiplyScalar(rod[Math.floor(turn * 2.7) % 400]); });
  const weave = add(new THREE.Mesh(weaveGeo, mat));

  /* Bordure : trois brins torsadés autour du bord */
  const rim = [], RT = prof(H), rimSeg = 420;
  for (let s = 0; s < 3; s++) {
    const geo = new THREE.TubeGeometry(new Fn((t, o) => { const ph = t * Math.PI * 2, tw = ph * 24 + s * Math.PI * 2 / 3, r = RT + 0.012 + Math.cos(tw) * 0.03, y = H + 0.012 + Math.sin(tw) * 0.03; return o.set(Math.cos(ph) * r, y, Math.sin(ph) * r); }), rimSeg, 0.024, 6, false);
    tint(geo, rimSeg, 6, (t, c) => { c.copy(s === 1 ? honey : russet).multiplyScalar(0.9 + 0.2 * Math.sin(t * 200 + s)); });
    rim.push(add(new THREE.Mesh(geo, mat)));
  }

  /* Anse : une âme cintrée, puis un brin enroulé autour */
  const HA = 1.02, hSeg = 160;
  const hPt = (t, o) => { const dn = 0.42, arc = Math.PI * Math.sqrt((RT * RT + HA * HA) / 2), tot = dn * 2 + arc, s = t * tot; if (s < dn) { const y = H - dn + s; return o.set(prof(y) + 0.04, y, 0); } if (s > dn + arc) { const y = H - (s - dn - arc); return o.set(-(prof(y) + 0.04), y, 0); } const a = ((s - dn) / arc) * Math.PI; return o.set(Math.cos(a) * (RT + 0.04), H + Math.sin(a) * HA, 0); };
  const coreGeo = new THREE.TubeGeometry(new Fn(hPt), hSeg, 0.036, 7, false);
  tint(coreGeo, hSeg, 7, (t, c) => c.copy(russet).multiplyScalar(0.8));
  const core = add(new THREE.Mesh(coreGeo, mat));
  const wrapSeg = 900, tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3(), tan3 = new THREE.Vector3(), nrm = new THREE.Vector3(), bin = new THREE.Vector3(0, 0, 1);
  const wrapGeo = new THREE.TubeGeometry(new Fn((t, o) => { const tt = 0.06 + t * 0.88; hPt(tt, tmpA); hPt(Math.min(1, tt + 0.002), tmpB); tan3.subVectors(tmpB, tmpA).normalize(); nrm.crossVectors(bin, tan3).normalize(); const w = t * Math.PI * 2 * 44; return o.copy(tmpA).addScaledVector(nrm, Math.cos(w) * 0.05).addScaledVector(bin, Math.sin(w) * 0.05); }), wrapSeg, 0.017, 5, false);
  tint(wrapGeo, wrapSeg, 5, (t, c) => c.copy(honey).multiplyScalar(0.92 + 0.16 * Math.sin(t * 300)));
  const wrap = add(new THREE.Mesh(wrapGeo, mat));

  /* Ombre de contact, poussières, lumières */
  const sc = document.createElement('canvas'); sc.width = sc.height = 256; const sx = sc.getContext('2d'); const gr = sx.createRadialGradient(128, 128, 20, 128, 128, 128); gr.addColorStop(0, 'rgba(0,0,0,.6)'); gr.addColorStop(0.55, 'rgba(0,0,0,.22)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); sx.fillStyle = gr; sx.fillRect(0, 0, 256, 256);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -0.06; scene.add(shadow);
  const DN = mobile ? 70 : 150, dp = new Float32Array(DN * 3); for (let i = 0; i < DN; i++) { dp[i * 3] = (rnd() - 0.5) * 7; dp[i * 3 + 1] = rnd() * 4 - 0.6; dp[i * 3 + 2] = (rnd() - 0.5) * 5; }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xffd9a0, size: 0.022, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(dust);
  scene.add(new THREE.HemisphereLight(0xfff1dc, 0x241710, 0.85));
  const key = new THREE.DirectionalLight(0xffe7c6, 3.1); key.position.set(-3.2, 5.2, 4.2);
  if (!mobile) { key.castShadow = true; key.shadow.mapSize.set(2048, 2048); const s = key.shadow.camera; s.left = s.bottom = -2.4; s.right = s.top = 2.4; s.near = 1; s.far = 14; key.shadow.bias = -0.0005; key.shadow.normalBias = 0.012; }
  scene.add(key);
  const rimL = new THREE.DirectionalLight(0xff9548, 2.4); rimL.position.set(4, 2.2, -4.5); scene.add(rimL);
  const fill = new THREE.DirectionalLight(0x9fb4c8, 0.5); fill.position.set(3, 1, 4); scene.add(fill);

  const range = (mesh, f, tub, rad) => mesh.geometry.setDrawRange(0, Math.round(tub * clamp(f)) * rad * 6);
  function build(G) {
    range(base, seg(G, 0.0, 0.11), bSeg, 5);
    const up = seg(G, 0.11, 0.22), fold = seg(G, 0.70, 0.84);
    stakes.forEach(m => { const { fb, ft, k } = m.userData; const grow = seg(G, 0, 0.09), rise = ease(clamp(up * 1.5 - (k / N) * 0.5)), down = ease(clamp(fold * 1.5 - (((k * 7) % N) / N) * 0.5)); let f = fb * ease(grow); f = lerp(f, 1, rise); f = lerp(f, ft + 0.012, down); range(m, f, SS, 5); });
    range(weave, seg(G, 0.21, 0.71), wSeg, 6);
    const rr = seg(G, 0.71, 0.85); rim.forEach((m, i) => range(m, clamp(rr * 1.25 - i * 0.12), rimSeg, 6));
    range(core, ease(seg(G, 0.84, 0.93)), hSeg, 7);
    range(wrap, seg(G, 0.9, 0.995), wrapSeg, 5);
  }

  /* Défilement, intro, pointeur */
  const txt = document.querySelector('.hero__txt'), hint = document.querySelector('.hero__hint'), stages = [...document.querySelectorAll('.stage')], steps = [...document.querySelectorAll('.steps li')];
  const START = 0.275; let p = 0, G = reduce ? 1 : 0, intro = reduce ? 1 : 0, mx = 0, my = 0, tx = 0, ty = 0, inView = true, t0 = performance.now(), last = t0;
  const readP = () => { const r = hero.getBoundingClientRect(); p = clamp(-r.top / (r.height - innerHeight)); };
  addEventListener('scroll', readP, { passive: true }); readP();
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });
  new IntersectionObserver(e => { inView = e[0].isIntersecting; }).observe(hero);
  const bounds = [0.11, 0.22, 0.71, 0.85, 1.01];
  function ui(Gv) {
    txt && txt.classList.toggle('is-out', p > 0.07);
    hint && hint.classList.toggle('is-out', p > 0.03);
    const which = p <= 0.09 ? -1 : Gv < 0.71 ? 0 : Gv < 0.85 ? 1 : 2;
    stages.forEach((s, i) => s.classList.toggle('is-on', i === which));
    const cur = bounds.findIndex(b => Gv < b);
    steps.forEach((s, i) => { s.classList.toggle('is-on', i === cur); s.classList.toggle('is-done', i < cur); });
  }
  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight; R.setSize(w, h, false); cam.aspect = w / h;
    cam.fov = w < h ? 56 : 30; cam.clearViewOffset();
    if (w > 860) cam.setViewOffset(w, h, -w * 0.2, 0, w, h); else cam.setViewOffset(w, h, 0, -h * 0.17, w, h);
    cam.updateProjectionMatrix();
  }
  addEventListener('resize', size); size();
  function frame(now) {
    requestAnimationFrame(frame);
    if (!inView || document.hidden) { last = now; return; }
    const dt = Math.min(0.05, (now - last) / 1000); last = now; const t = (now - t0) / 1000;
    if (!reduce) intro = Math.min(1, intro + dt / 3.2);
    const target = reduce ? 1 : START * ease(intro) + (1 - START) * p;
    G += (target - G) * Math.min(1, dt * 5.5);
    build(G); ui(G);
    tx += (mx - tx) * 0.05; ty += (my - ty) * 0.05;
    g.rotation.y = t * 0.11 + G * 2.6 + tx * 0.5;
    const elev = lerp(0.86, 0.25, ease(seg(G, 0.05, 0.8))) + ty * 0.12, rad = lerp(6.7, 7.6, ease(seg(G, 0.1, 0.95))), ly = lerp(0.55, 1.05, ease(seg(G, 0.1, 0.95)));
    cam.position.set(0, ly + Math.sin(elev) * rad, Math.cos(elev) * rad); cam.lookAt(0, ly, 0);
    dust.rotation.y = t * 0.02; dust.position.y = Math.sin(t * 0.3) * 0.08;
    R.render(scene, cam);
  }
  requestAnimationFrame(frame);
}

/* ====================== 2. LA BOULE LUMINEUSE ====================== */
function lamp() {
  const canvas = document.getElementById('lamp-canvas'), sec = document.querySelector('.lum'), sw = document.getElementById('lamp-switch');
  if (!canvas || !sec) return;
  const R = renderer(canvas); R.toneMappingExposure = 1.05; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0e0a07);
  const cam = new THREE.PerspectiveCamera(40, 1, 0.1, 40);
  const room = new THREE.Mesh(new THREE.BoxGeometry(9, 4.6, 7), new THREE.MeshStandardMaterial({ color: 0xd9c4a3, roughness: 0.96, side: THREE.BackSide }));
  room.position.set(0, 0.5, 0.6); room.receiveShadow = true; scene.add(room);

  const RS = 0.82, rings = [], NR = mobile ? 34 : 58, u = new THREE.Vector3(), v = new THREE.Vector3(), n = new THREE.Vector3();
  for (let i = 0; i < NR; i++) {
    n.set(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize(); u.set(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).cross(n).normalize(); v.crossVectors(n, u);
    const U = u.clone(), V = v.clone(), Nn = n.clone(), c = (rnd() - 0.5) * 0.9, p1 = rnd() * 6.28, p2 = rnd() * 6.28, w = 0.14 + rnd() * 0.2, rr = RS * (0.97 + rnd() * 0.06), q = Math.sqrt(1 - c * c);
    const geo = new THREE.TubeGeometry(new Fn((t, o) => { const ph = t * Math.PI * 2; o.set(0, 0, 0).addScaledVector(U, Math.cos(ph) * q).addScaledVector(V, Math.sin(ph) * q).addScaledVector(Nn, c + w * Math.sin(2 * ph + p1) + 0.06 * Math.sin(5 * ph + p2)); return o.normalize().multiplyScalar(rr); }), 110, 0.0095, 5, true);
    rings.push(geo);
  }
  let vc = 0, ic = 0; rings.forEach(gq => { vc += gq.attributes.position.count; ic += gq.index.count; });
  const pos = new Float32Array(vc * 3), nor = new Float32Array(vc * 3), idx = new Uint32Array(ic); let vo = 0, io = 0;
  rings.forEach(gq => { pos.set(gq.attributes.position.array, vo * 3); nor.set(gq.attributes.normal.array, vo * 3); const gi = gq.index.array; for (let i = 0; i < gi.length; i++) idx[io + i] = gi[i] + vo; vo += gq.attributes.position.count; io += gi.length; gq.dispose(); });
  const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); mg.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); mg.setIndex(new THREE.BufferAttribute(idx, 1));
  const ball = new THREE.Mesh(mg, new THREE.MeshStandardMaterial({ color: 0x7a4f26, roughness: 0.7 })); ball.castShadow = true;
  const lampG = new THREE.Group(); lampG.position.set(0, 0.55, 0); lampG.add(ball); scene.add(lampG);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1.45, 6), new THREE.MeshStandardMaterial({ color: 0x1a1410 })); cord.position.y = 1.54; lampG.add(cord);
  const bulbM = new THREE.MeshBasicMaterial({ color: 0xffd9a0 }); const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 20, 14), bulbM); lampG.add(bulb);
  const gc = document.createElement('canvas'); gc.width = gc.height = 128; const gx = gc.getContext('2d'); const gg = gx.createRadialGradient(64, 64, 0, 64, 64, 64); gg.addColorStop(0, 'rgba(255,214,150,1)'); gg.addColorStop(0.25, 'rgba(255,180,90,.45)'); gg.addColorStop(1, 'rgba(255,160,60,0)'); gx.fillStyle = gg; gx.fillRect(0, 0, 128, 128);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(gc), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); glow.scale.set(2.6, 2.6, 1); lampG.add(glow);
  const light = new THREE.PointLight(0xffb866, 0, 0, 2); light.castShadow = true; light.shadow.mapSize.set(mobile ? 512 : 1024, mobile ? 512 : 1024); light.shadow.camera.near = 0.1; light.shadow.camera.far = 12; light.shadow.bias = -0.003; lampG.add(light);
  const amb = new THREE.HemisphereLight(0x9fb0c8, 0x1c130d, 0.5); scene.add(amb);
  const moon = new THREE.DirectionalLight(0xa9bcd6, 0.5); moon.position.set(-3, 2, 5); scene.add(moon);
  const front = new THREE.DirectionalLight(0xffd6a6, 0); front.position.set(0.5, 0.8, 6); scene.add(front);

  let on = false, k = 0, rotY = 0, rotX = 0, vy = 0.12, vxr = 0, drag = false, lx = 0, ly = 0, inView = false, last = performance.now(), auto = true;
  const set = s => { on = s; sw && sw.setAttribute('aria-pressed', s); if (sw) sw.querySelector('span:last-child').textContent = s ? 'Éteindre' : 'Allumer'; };
  sw && sw.addEventListener('click', () => { auto = false; set(!on); });
  canvas.addEventListener('pointerdown', e => { drag = true; lx = e.clientX; ly = e.clientY; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (!drag) return; vy = (e.clientX - lx) * 0.4; rotY += (e.clientX - lx) * 0.008; rotX = clamp(rotX + (e.clientY - ly) * 0.005, -0.7, 0.7); lx = e.clientX; ly = e.clientY; });
  const up = () => { drag = false; }; canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  new IntersectionObserver(e => { inView = e[0].isIntersecting; if (auto && e[0].intersectionRatio > 0.45) set(true); }, { threshold: [0, 0.45] }).observe(sec);
  function size() { const w = canvas.clientWidth, h = canvas.clientHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.clearViewOffset(); if (w > 860) { cam.fov = 40; cam.position.set(0, 0.35, 5.4); cam.setViewOffset(w, h, -w * 0.17, 0, w, h); } else { cam.fov = 58; cam.position.set(0, 0.2, 5.8); cam.setViewOffset(w, h, 0, h * 0.22, w, h); } cam.lookAt(0, 0.45, 0); cam.updateProjectionMatrix(); }
  addEventListener('resize', size); size();
  function frame(now) {
    requestAnimationFrame(frame);
    if (!inView || document.hidden) { last = now; return; }
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    k += ((on ? 1 : 0) - k) * Math.min(1, dt * 3.2);
    const fl = on ? 1 + Math.sin(now * 0.0031) * 0.012 : 1;
    light.intensity = 21 * k * fl; front.intensity = 0.75 * k; bulbM.color.setRGB(0.16 + 0.84 * k, 0.13 + 0.72 * k, 0.1 + 0.52 * k); glow.material.opacity = k * 0.9;
    amb.intensity = lerp(0.55, 0.24, k); moon.intensity = lerp(0.6, 0.05, k);
    if (!drag && !reduce) { vy += (0.12 - vy) * 0.02; rotY += vy * dt; }
    ball.rotation.y = rotY; ball.rotation.x = rotX;
    R.render(scene, cam);
  }
  requestAnimationFrame(frame);
  if (reduce) set(true);
}

try {
  const t = document.createElement('canvas'); if (!(t.getContext('webgl2') || t.getContext('webgl'))) throw new Error('no webgl');
  basket(); lamp();
} catch (e) { document.documentElement.classList.add('no-webgl'); console.warn('3D indisponible :', e.message); }
