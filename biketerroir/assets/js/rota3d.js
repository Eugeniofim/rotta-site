// Bike & Terroir — sobrevoo 3D dos circuitos (Three.js r170)
// Serve a qualquer rota desenhada no mini-mapa: as paradas, os vilarejos do caminho e os pontos fora da rota
// chegam por o.stops / o.minors / o.sides; o.relevo diz de que lado ficam as montanhas ('oeste' Vosges, 'leste' Floresta Negra).
// Cenário estilizado nas cores do manual: azul (céu e relevo), dourado (vinhedos e estrada),
// bordô (telhados) e branco (casas e cartões-postais). A câmera percorre a rota conforme a rolagem.
import * as THREE from 'three';

const C = { navy: 0x00143D, navyD: 0x000C28, haze: 0x0B2257, gold: 0xD4A569, goldL: 0xE8CFA9, bordo: 0x6E1220, paper: 0xF5F5F5, wall: 0xF5F5F5 };
const K = 0.1; // unidade do mapa (SVG) -> unidade do mundo

function hash(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function smooth(a, b, x) { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
function rnd(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

// relevo: montanhas de um lado (MX = 1 a oeste, -1 a leste), planície do Reno do outro; a estrada corre no sopé
let MX = 1;
function ground(x0, z) {
  const x = x0 * MX;
  const west = smooth(1.5, 24, -x - 4);
  const n = noise(x * 0.075 + 3.1, z * 0.075 + 9.7) * 0.62 + noise(x * 0.19 + 11, z * 0.19 - 4) * 0.28 + noise(x * 0.47, z * 0.47) * 0.10;
  const hills = west * (1.2 + n * 11);
  const plain = (noise(x * 0.06 + 40, z * 0.06 + 17) - 0.5) * 1.6 * (1 - west * 0.7);
  return hills + plain;
}

export function mount(o) {
  const canvas = o.canvas, host = canvas.parentElement;
  MX = o.relevo === 'leste' ? -1 : 1;
  // tema: 'bordo' (Alsácia) troca o azul do céu e do relevo por bordô e os telhados por azul; sem tema, o azul de sempre
  const TEMA = o.tema === 'bordo'
    ? { ceu: 0x2A060B, nevoa: 0x6C1824, chao: 0x5A0F1A, morro: 0x812A37, telhado: 0x00143D }
    : { ceu: C.navyD, nevoa: C.haze, chao: C.navy, morro: 0x0B2257, telhado: 0x6E1220 };
  const mobile = Math.min(window.innerWidth, window.innerHeight) < 700 || window.innerWidth < 900;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping; // cores da marca exatas (materiais sem luz)

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(TEMA.ceu);
  scene.fog = new THREE.Fog(TEMA.nevoa, 26, 150);
  const camera = new THREE.PerspectiveCamera(mobile ? 66 : 50, 1, 0.1, 800);

  // ---------- rota ----------
  const paths = o.paths, lens = paths.map(p => p.getTotalLength()), total = lens.reduce((a, b) => a + b, 0);
  const cum = [0]; lens.forEach((l, i) => cum.push(cum[i] + l));
  function mapPoint(L) { let k = 0, l = L; while (k < paths.length - 1 && l > lens[k]) { l -= lens[k]; k++; } return paths[k].getPointAtLength(Math.min(Math.max(l, 0), lens[k])); }
  const mpts = []; let bx0 = 1e9, bx1 = -1e9, by0 = 1e9, by1 = -1e9;
  for (let i = 0; i <= 220; i++) { const p = mapPoint(total * i / 220); mpts.push(p); bx0 = Math.min(bx0, p.x); bx1 = Math.max(bx1, p.x); by0 = Math.min(by0, p.y); by1 = Math.max(by1, p.y); }
  const CX = (bx0 + bx1) / 2, CY = (by0 + by1) / 2; // centro da rota no mapa
  const W = (x, y) => new THREE.Vector3((x - CX) * K, 0, (y - CY) * K);
  const rpts = [];
  for (let i = 0; i <= 220; i++) { const v = W(mpts[i].x, mpts[i].y); v.y = ground(v.x, v.z) + 0.16; rpts.push(v); }
  const curve = new THREE.CatmullRomCurve3(rpts, false, 'centripetal');
  const stopT = cum.map(c => c / total);

  // ---------- céu ----------
  const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(TEMA.ceu) }, mid: { value: new THREE.Color(TEMA.nevoa) }, glow: { value: new THREE.Color(C.gold) } },
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'precision mediump float; varying vec3 vP; uniform vec3 top; uniform vec3 mid; uniform vec3 glow;\nvoid main(){ vec3 d = normalize(vP); float t = smoothstep(-0.02, 0.5, d.y); vec3 c = mix(mid, top, t);\n float g = exp(-pow(max(d.y, 0.0) * 8.0, 1.25)); float s = smoothstep(-0.3, 1.0, d.z * 0.92 - d.x * 0.38);\n c = mix(c, glow, g * 0.42 * s); gl_FragColor = vec4(c, 1.0);\n #include <colorspace_fragment>\n}'
  }));
  sky.renderOrder = -10; scene.add(sky);
  // brilho do sol baixo, ao sul
  const gc = document.createElement('canvas'); gc.width = gc.height = 256; const g2 = gc.getContext('2d');
  const gr = g2.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(232,207,169,.95)'); gr.addColorStop(0.25, 'rgba(212,165,105,.5)'); gr.addColorStop(1, 'rgba(212,165,105,0)');
  g2.fillStyle = gr; g2.fillRect(0, 0, 256, 256);
  const sunTex = new THREE.CanvasTexture(gc); sunTex.colorSpace = THREE.SRGBColorSpace;
  const sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunTex, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true, opacity: 0.85 }));
  sun.scale.set(230, 230, 1); scene.add(sun);
  const sunDir = new THREE.Vector3(-0.36, 0.035, 0.93).normalize();
  // estrelas discretas
  const sr = rnd(91), sp = [];
  for (let i = 0; i < 140; i++) { const a = sr() * Math.PI * 2, e = 0.22 + sr() * 1.2; sp.push(Math.cos(a) * Math.cos(e) * 460, Math.sin(e) * 460, Math.sin(a) * Math.cos(e) * 460); }
  const stg = new THREE.BufferGeometry(); stg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  const stars = new THREE.Points(stg, new THREE.PointsMaterial({ color: 0xffffff, size: 1.5, sizeAttenuation: false, transparent: true, opacity: 0.5, fog: false, depthWrite: false }));
  scene.add(stars);

  // ---------- relevo ----------
  const X0 = MX > 0 ? -78 : -62, X1 = MX > 0 ? 62 : 78, Z0 = -62, Z1 = 112, SX = mobile ? 84 : 112, SZ = mobile ? 104 : 136;
  const tg = new THREE.PlaneGeometry(X1 - X0, Z1 - Z0, SX, SZ); tg.rotateX(-Math.PI / 2); tg.translate((X0 + X1) / 2, 0, (Z0 + Z1) / 2);
  const tp = tg.attributes.position, tc = new Float32Array(tp.count * 3);
  const cA = new THREE.Color(TEMA.chao), cB = new THREE.Color(TEMA.morro), cc = new THREE.Color();
  for (let i = 0; i < tp.count; i++) {
    const x = tp.getX(i), z = tp.getZ(i), h = ground(x, z); tp.setY(i, h);
    cc.copy(cA).lerp(cB, smooth(0.5, 12, h) * 0.9 + (noise(x * 0.3, z * 0.3) - 0.5) * 0.08); tc[i * 3] = cc.r; tc[i * 3 + 1] = cc.g; tc[i * 3 + 2] = cc.b;
  }
  tg.setAttribute('color', new THREE.BufferAttribute(tc, 3));
  const terrain = new THREE.Mesh(tg, new THREE.MeshBasicMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 }));
  scene.add(terrain);

  // ---------- vinhedos: retalhos de fileiras douradas ----------
  const lp = [], lc = [], pr = rnd(7), gold = new THREE.Color(C.gold);
  const cell = mobile ? 10.5 : 8.6, baseGap = mobile ? 0.62 : 0.46;
  for (let gx = X0 + 6; gx < X1 - 6; gx += cell) for (let gz = Z0 + 4; gz < Z1 - 6; gz += cell) {
    const cx = gx + cell / 2 + (pr() - 0.5) * 2.2, cz = gz + cell / 2 + (pr() - 0.5) * 2.2, h = ground(cx, cz);
    if (h > 7.2 && pr() > 0.22) continue;
    if (pr() < 0.1) continue;
    const half = cell * 0.5 - 0.45 - pr() * 0.9, ang = [0.2, 0.92, 1.76, 2.5][Math.floor(pr() * 4)] + (pr() - 0.5) * 0.3;
    const gap = baseGap + pr() * 0.26, b = (0.55 + pr() * 0.45) * (h > 7.2 ? 0.5 : 1);
    const dx = Math.cos(ang), dz = Math.sin(ang), nx = -dz, nz = dx;
    for (let off = -half * 1.42; off <= half * 1.42; off += gap) {
      let s0 = -half * 1.5, s1 = half * 1.5, ok = true;
      [[nx, dx], [nz, dz]].forEach(([a, bb]) => {
        const p = off * a;
        if (Math.abs(bb) < 1e-6) { if (Math.abs(p) > half) ok = false; }
        else { let t0 = (-half - p) / bb, t1 = (half - p) / bb; if (t0 > t1) { const q = t0; t0 = t1; t1 = q; } s0 = Math.max(s0, t0); s1 = Math.min(s1, t1); }
      });
      if (!ok || s1 - s0 < 0.7) continue;
      const steps = Math.max(1, Math.ceil((s1 - s0) / 1.35));
      for (let k = 0; k < steps; k++) {
        const a = s0 + (s1 - s0) * k / steps, e = s0 + (s1 - s0) * (k + 1) / steps;
        const ax = cx + off * nx + a * dx, az = cz + off * nz + a * dz, bx = cx + off * nx + e * dx, bz = cz + off * nz + e * dz;
        lp.push(ax, ground(ax, az) + 0.07, az, bx, ground(bx, bz) + 0.07, bz);
        lc.push(gold.r * b, gold.g * b, gold.b * b, gold.r * b, gold.g * b, gold.b * b);
      }
    }
  }
  const lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3)); lg.setAttribute('color', new THREE.Float32BufferAttribute(lc, 3));
  scene.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.85 })));

  // ---------- estrada ----------
  const RN = 520, rp = [], ri = [], T = new THREE.Vector3(), P = new THREE.Vector3(), S = new THREE.Vector3();
  for (let i = 0; i <= RN; i++) {
    curve.getPointAt(i / RN, P); curve.getTangentAt(i / RN, T); S.set(-T.z, 0, T.x).normalize();
    const w = 0.34;
    const lx = P.x + S.x * w, lz = P.z + S.z * w, rx = P.x - S.x * w, rz = P.z - S.z * w;
    rp.push(lx, ground(lx, lz) + 0.17, lz, rx, ground(rx, rz) + 0.17, rz);
    if (i < RN) { const a = i * 2; ri.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const rgBase = new THREE.BufferGeometry(); rgBase.setAttribute('position', new THREE.Float32BufferAttribute(rp, 3)); rgBase.setIndex(ri);
  scene.add(new THREE.Mesh(rgBase, new THREE.MeshBasicMaterial({ color: C.gold, transparent: true, opacity: 0.5, side: THREE.DoubleSide })));
  const rgDone = rgBase.clone(); rgDone.translate(0, 0.03, 0);
  const roadDone = new THREE.Mesh(rgDone, new THREE.MeshBasicMaterial({ color: C.goldL, side: THREE.DoubleSide }));
  rgDone.setDrawRange(0, 0); scene.add(roadDone);
  // ponto atual (farol)
  const beacon = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.56, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, side: THREE.DoubleSide, fog: false }));
  beacon.rotation.x = -Math.PI / 2; scene.add(beacon);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.4, 6), new THREE.MeshBasicMaterial({ color: C.goldL, transparent: true, opacity: 0.55, fog: false }));
  scene.add(beam);

  // ---------- vilarejos (casas claras, telhados bordô) ----------
  scene.add(new THREE.HemisphereLight(0xffffff, TEMA.morro, 1.15));
  const dl = new THREE.DirectionalLight(0xE8CFA9, 1.9); dl.position.set(-30, 26, 60); scene.add(dl);
  const MAXI = 260, boxG = new THREE.BoxGeometry(1, 1, 1); boxG.translate(0, 0.5, 0);
  const roofG = new THREE.ConeGeometry(0.74, 1, 4); roofG.rotateY(Math.PI / 4); roofG.translate(0, 0.5, 0);
  const walls = new THREE.InstancedMesh(boxG, new THREE.MeshLambertMaterial({ color: 0xffffff }), MAXI);
  const roofs = new THREE.InstancedMesh(roofG, new THREE.MeshLambertMaterial({ color: 0xffffff }), MAXI);
  let wi = 0, rI = 0; const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), SC = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), col = new THREE.Color();
  const wallCols = [0xF5F5F5, 0xFFFFFF, 0xE8CFA9], roofCols = [TEMA.telhado];
  function box(x, y, z, w, h, d, ry, c) { if (wi >= MAXI) return; Q.setFromAxisAngle(UP, ry); M.compose(V.set(x, y, z), Q, SC.set(w, h, d)); walls.setMatrixAt(wi, M); walls.setColorAt(wi, col.setHex(c)); wi++; }
  function roof(x, y, z, w, h, d, ry, c) { if (rI >= MAXI) return; Q.setFromAxisAngle(UP, ry); M.compose(V.set(x, y, z), Q, SC.set(w, h, d)); roofs.setMatrixAt(rI, M); roofs.setColorAt(rI, col.setHex(c)); rI++; }
  function house(x, z, r, big) {
    const HS = 0.6, w = (0.55 + r() * 0.4) * HS, d = (0.7 + r() * 0.5) * HS, h = (0.45 + r() * 0.4) * HS, ry = Math.floor(r() * 4) * Math.PI / 2 + (r() - 0.5) * 0.5, y = ground(x, z) - 0.05;
    box(x, y, z, w, h, d, ry, wallCols[Math.floor(r() * wallCols.length)]); roof(x, y + h, z, w * 1.1, (0.4 + r() * 0.3) * 0.6, d * 1.1, ry, roofCols[Math.floor(r() * roofCols.length)]);
  }
  function nearRoad(x, z) { let m = 1e9; for (let i = 0; i < rpts.length; i += 2) { const dx = rpts[i].x - x, dz = rpts[i].z - z, dd = dx * dx + dz * dz; if (dd < m) m = dd; } return Math.sqrt(m); }
  function village(c, n, rad, seed) {
    const r = rnd(seed); let tries = 0, made = 0;
    while (made < n && tries < n * 14) { tries++; const a = r() * Math.PI * 2, q = Math.sqrt(r()) * rad, x = c.x + Math.cos(a) * q, z = c.z + Math.sin(a) * q; if (nearRoad(x, z) < 1.3) continue; house(x, z, r); made++; }
  }
  function spire(x, z, h, s) { const y = ground(x, z) - 0.05; box(x, y, z, 0.28 * s, h * 0.62, 0.28 * s, 0.3, 0xF5F5F5); roof(x, y + h * 0.62, z, 0.34 * s, h * 0.6, 0.34 * s, 0.3, TEMA.telhado); }
  const stopsW = o.stops.map(s => { const v = W(s.x, s.y); v.y = ground(v.x, v.z); return v; });
  // lado livre da estrada em cada parada
  function sideOf(t) { curve.getTangentAt(Math.min(Math.max(t, 0.002), 0.998), T); return new THREE.Vector3(-T.z, 0, T.x).normalize(); }
  // tipos de parada: c = cidade com catedral, g = cidade, m = vila, p = vilarejo
  const TIPO = { c: { n: [30, 18], rad: 3.9, sp: [3.6, 1.5], lab: 4.6, off: 4.6 }, g: { n: [26, 16], rad: 3.5, sp: [2.2, 1.2], lab: 3.2, off: 3.7 }, m: { n: [15, 9], rad: 2.5, sp: [1.45, 1], lab: 2.6, off: 3.7 }, p: { n: [12, 8], rad: 2.2, sp: [1.3, 0.9], lab: 2.6, off: 3.7 } };
  const tipos = o.stops.map(s => TIPO[s.t] || TIPO.m);
  const vCenters = stopsW.map((p, i) => p.clone().addScaledVector(sideOf(stopT[i]), -tipos[i].off * MX));
  o.stops.forEach((st, i) => {
    const c = vCenters[i], tp = tipos[i];
    village(c, tp.n[mobile ? 1 : 0], tp.rad, 11 + i * 13);
    if (st.t === 'c') { const y = ground(c.x, c.z) - 0.05; box(c.x, y, c.z, 0.8, 0.9, 2.0, 0.3, 0xE8CFA9); roof(c.x, y + 0.9, c.z, 0.9, 0.55, 2.1, 0.3, TEMA.telhado); spire(c.x + 0.25, c.z - 1.2, tp.sp[0], tp.sp[1]); }
    else spire(c.x + (st.t === 'g' ? 0.4 : 0), c.z, tp.sp[0], tp.sp[1]);
    if (st.torre) { const k = c.clone().addScaledVector(sideOf(stopT[i]), -2.6 * MX), y = ground(k.x, k.z); box(k.x, y, k.z, 0.5, 1.5, 0.5, 0.2, 0xE8CFA9); }
  });
  // vilarejos do caminho
  const minor = (o.minors || []).map((m, i) => {
    const t = stopT[m.seg] + (stopT[m.seg + 1] - stopT[m.seg]) * m.f;
    const c = curve.getPointAt(t).addScaledVector(sideOf(t), -3.2 * MX); c.y = ground(c.x, c.z); village(c, mobile ? 7 : 10, 1.8, 61 + i * 6); spire(c.x, c.z, 1.2, 0.85); return { pos: c, name: m.name };
  });
  // pontos fora da rota: castelo no alto ou vila no vale
  const sides = (o.sides || []).map((sd, i) => {
    const c = W(sd.x, sd.y); c.x -= 2.5 * MX; c.y = ground(c.x, c.z);
    if (sd.kind === 'castelo') {
      const y = c.y - 0.1; box(c.x, y, c.z, 1.9, 0.9, 1.1, 0.5, 0xE8CFA9); box(c.x - 0.9, y, c.z + 0.15, 0.55, 1.7, 0.55, 0.5, 0xE8CFA9); box(c.x + 0.8, y, c.z - 0.2, 0.5, 1.4, 0.5, 0.5, 0xE8CFA9);
      roof(c.x - 0.9, y + 1.7, c.z + 0.15, 0.66, 0.7, 0.66, 0.5, TEMA.telhado); roof(c.x + 0.8, y + 1.4, c.z - 0.2, 0.6, 0.6, 0.6, 0.5, TEMA.telhado); roof(c.x, y + 0.9, c.z, 2.05, 0.5, 1.25, 0.5, TEMA.telhado);
    } else { village(c, mobile ? 8 : 12, 2.1, 97 + i * 9); spire(c.x, c.z, 1.3, 0.9); }
    return { pos: c, name: sd.name };
  });
  walls.count = wi; roofs.count = rI; walls.instanceMatrix.needsUpdate = true; roofs.instanceMatrix.needsUpdate = true;
  if (walls.instanceColor) walls.instanceColor.needsUpdate = true; if (roofs.instanceColor) roofs.instanceColor.needsUpdate = true;
  scene.add(walls, roofs);

  // ---------- floresta: pinheiros nas encostas ----------
  if (o.floresta) {
    const fr = rnd(207), TN = mobile ? 520 : 1100;
    const treeG = new THREE.ConeGeometry(0.34, 1, 5); treeG.translate(0, 0.5, 0);
    const trees = new THREE.InstancedMesh(treeG, new THREE.MeshLambertMaterial({ color: TEMA.morro }), TN); let ti = 0;
    for (let i = 0; i < TN * 8 && ti < TN; i++) {
      const x = X0 + 4 + fr() * (X1 - X0 - 8), z = Z0 + 4 + fr() * (Z1 - Z0 - 8), h = ground(x, z);
      if (h < 2.6 + fr() * 2.4 || nearRoad(x, z) < 1.7) continue;
      const sz = 0.8 + fr() * 1.2; Q.setFromAxisAngle(UP, fr() * 3); M.compose(V.set(x, h - 0.06, z), Q, SC.set(sz, sz * 2.1, sz)); trees.setMatrixAt(ti++, M);
    }
    trees.count = ti; trees.instanceMatrix.needsUpdate = true; scene.add(trees);
  }

  // ---------- cartões-postais ----------
  const loader = new THREE.TextureLoader(), cards = [];
  const CW = mobile ? 2.7 : 3.1, CH = mobile ? 3.4 : 3.9;
  function card(pos, url, tIn) {
    const g = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.PlaneGeometry(CW + 0.34, CH + 0.92), new THREE.MeshBasicMaterial({ color: C.paper }));
    frame.position.y = -0.29;
    const mat = new THREE.MeshBasicMaterial({ color: TEMA.morro });
    const photo = new THREE.Mesh(new THREE.PlaneGeometry(CW, CH), mat); photo.position.z = 0.02;
    loader.load(url, tex => {
      tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
      const ia = tex.image.width / tex.image.height, pa = CW / CH;
      if (ia > pa) { tex.repeat.x = pa / ia; tex.offset.x = (1 - tex.repeat.x) / 2; } else { tex.repeat.y = ia / pa; tex.offset.y = (1 - tex.repeat.y) / 2; }
      mat.map = tex; mat.color.set(0xffffff); mat.needsUpdate = true;
    });
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.0, 6), new THREE.MeshBasicMaterial({ color: C.gold }));
    pole.position.y = -(CH + 0.92) / 2 - 0.29 - 1.0;
    g.add(frame, photo, pole);
    g.position.copy(pos); g.position.y = ground(pos.x, pos.z) + 2.0 + (CH + 0.92) / 2 + 0.29;
    g.scale.setScalar(0.001); g.rotation.order = 'YXZ'; scene.add(g);
    cards.push({ g, tIn, s: 0, base: g.position.y, ph: Math.random() * 6.28 });
  }
  const rotaLen = curve.getLength();
  stopsW.forEach((p, i) => {
    const t = stopT[i], side = sideOf(t); curve.getTangentAt(Math.min(Math.max(t, 0.002), 0.998), T); T.y = 0; T.normalize();
    // quando a parada seguinte está logo ali (Bergheim → Ribeauvillé), o cartão fica antes da vila, para não cair em cima do nome da seguinte
    const perto = i < stopsW.length - 1 && (stopT[i + 1] - t) * rotaLen < 12;
    const pos = p.clone().addScaledVector(side, (mobile ? 3.0 : 4.9) * MX).addScaledVector(T, perto ? -2.5 : (mobile ? 8.5 : 8));
    if (o.photos[i]) card(pos, o.photos[i], t - 0.15);
  });
  sides.forEach((sd, i) => { const u = o.photos[stopsW.length + i]; if (u) card(sd.pos.clone().add(new THREE.Vector3(2.6 * MX, 0, 1.8)), u, 2); });

  // ---------- pólen dourado ----------
  const PN = mobile ? 120 : 260, pp = new Float32Array(PN * 3), pb = new Float32Array(PN * 2), r3 = rnd(131);
  for (let i = 0; i < PN; i++) { curve.getPointAt(r3(), P); pp[i * 3] = P.x + (r3() - 0.5) * 26; pp[i * 3 + 1] = 0; pp[i * 3 + 2] = P.z + (r3() - 0.5) * 12; pb[i * 2] = ground(pp[i * 3], pp[i * 3 + 2]) + 0.7 + r3() * 6.5; pb[i * 2 + 1] = r3() * 6.28; pp[i * 3 + 1] = pb[i * 2]; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  const dust = new THREE.Points(pg, new THREE.PointsMaterial({ color: C.goldL, map: sunTex, size: mobile ? 0.34 : 0.28, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(dust);

  // ---------- rótulos (HTML sobre o 3D) ----------
  const labels = [];
  function label(pos, h, title, small, cls) {
    const el = document.createElement('div'); el.className = 'gl-label' + (cls ? ' ' + cls : '');
    el.innerHTML = (small ? '<small>' + small + '</small>' : '') + '<b>' + title + '</b>';
    o.labels.appendChild(el); labels.push({ el, pos: pos.clone().setY(pos.y + h), shown: -1 });
    return labels.length - 1;
  }
  o.stops.forEach((s, i) => label(vCenters[i].clone().setY(ground(vCenters[i].x, vCenters[i].z)), tipos[i].lab, s.name, ''));
  minor.forEach(m => label(m.pos, 2.2, m.name, '', 'minor'));
  const sideFrom = labels.length;
  sides.forEach(sd => label(sd.pos, 3.1, sd.name, '', 'castle'));

  // ---------- câmera ----------
  const tgt = { q: 0, f: 0, idx: 0 }, cur = { q: 0, f: 0 };
  const rigP = new THREE.Vector3(), rigL = new THREE.Vector3(), camP = new THREE.Vector3(), camL = new THREE.Vector3(), tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
  const oPos = new THREE.Vector3((mobile ? 6 : 20) * MX, mobile ? 104 : 70, mobile ? 64 : 66), oLook = new THREE.Vector3((mobile ? -2 : 1) * MX, 0, mobile ? 4 : 2);
  function rig(q, f) {
    const t = Math.min(Math.max(q, 0), 1);
    curve.getPointAt(t, P); curve.getTangentAt(Math.min(Math.max(t, 0.002), 0.998), T); T.y = 0; T.normalize();
    const back = mobile ? 12.5 : 11, hh = mobile ? 6.2 : 5.2;
    tmp.copy(P).addScaledVector(T, -back); tmp.y = Math.max(ground(tmp.x, tmp.z), P.y) + hh;
    tmp2.copy(P).addScaledVector(T, 9); tmp2.y = P.y + 0.9;
    const e = f * f * (3 - 2 * f);
    rigP.lerpVectors(tmp, oPos, e); rigL.lerpVectors(tmp2, oLook, e);
  }
  rig(0, 0); camP.copy(rigP); camL.copy(rigL);
  let w = 1, h = 1;
  function resize() {
    w = Math.max(1, host.clientWidth); h = Math.max(1, host.clientHeight);
    renderer.setSize(w, h, false); camera.aspect = w / h;
    if (w > 900) camera.setViewOffset(w, h, -w * 0.13 * MX, 0, w, h); else camera.setViewOffset(w, h, 0, h * 0.1, w, h);
    camera.updateProjectionMatrix();
  }
  resize();
  if (window.ResizeObserver) new ResizeObserver(resize).observe(host); else window.addEventListener('resize', resize);

  const clock = new THREE.Clock(); let time = 0, running = false;
  const pv = new THREE.Vector3();
  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05); time += dt;
    const k = 1 - Math.pow(1 - 0.085, dt * 60), kc = 1 - Math.pow(1 - 0.13, dt * 60);
    cur.q += (tgt.q - cur.q) * k; cur.f += (tgt.f - cur.f) * k;
    rig(cur.q, cur.f); camP.lerp(rigP, kc); camL.lerp(rigL, kc);
    camera.position.copy(camP); camera.lookAt(camL);
    sky.position.copy(camP); stars.position.copy(camP); sun.position.copy(camP).addScaledVector(sunDir, 430);
    // estrada percorrida e farol
    const q = Math.min(Math.max(cur.q, 0), 1);
    rgDone.setDrawRange(0, Math.floor(q * RN) * 6);
    curve.getPointAt(q, P); beacon.position.set(P.x, P.y + 0.08, P.z); const pulse = 1 + Math.sin(time * 2.6) * 0.14; beacon.scale.setScalar(pulse * (1 + cur.f * 2.2));
    beam.position.set(P.x, P.y + 1.7, P.z); beam.material.opacity = 0.55 * (1 - cur.f);
    // cartões: surgem ao se aproximar e encaram a câmera
    for (let i = 0; i < cards.length; i++) {
      // some quando a câmera chega perto demais (senão o cartão toma a tela ao passar por ele)
      const c = cards[i], near = camP.distanceTo(c.g.position) < 13.5, want = cur.f > 0.25 ? 1 : (cur.q > c.tIn && !near ? 1 : 0);
      c.s += (want - c.s) * (1 - Math.pow(1 - 0.09, dt * 60));
      const e = c.s < 0.999 ? 1 - Math.pow(1 - c.s, 3) : 1;
      c.g.scale.setScalar(Math.max(0.001, e * (1 + cur.f * (mobile ? 1.3 : 0.9))));
      c.g.position.y = c.base + Math.sin(time * 0.9 + c.ph) * 0.12 + cur.f * 2.5;
      c.g.rotation.y = Math.atan2(camP.x - c.g.position.x, camP.z - c.g.position.z); c.g.rotation.x = -cur.f * 0.8;
    }
    // pólen
    const pa = pg.attributes.position;
    for (let i = 0; i < PN; i++) pa.array[i * 3 + 1] = pb[i * 2] + Math.sin(time * 0.6 + pb[i * 2 + 1]) * 0.35;
    pa.needsUpdate = true;
    renderer.render(scene, camera);
    // rótulos
    for (let i = 0; i < labels.length; i++) {
      const L = labels[i]; pv.copy(L.pos).project(camera);
      const d = camP.distanceTo(L.pos);
      let op = pv.z < 1 && pv.z > -1 ? (1 - smooth(24, 40, d)) : 0;
      if (cur.f > 0.02) op = pv.z < 1 ? Math.max(op, smooth(0.15, 0.7, cur.f)) : 0;
      if (L.el.classList.contains('minor')) op *= 1 - smooth(0.05, 0.4, cur.f);
      if (i >= sideFrom) op *= Math.max(smooth(0.2, 0.7, cur.f), d < 30 ? 1 : 0.0);
      const rx = (pv.x * 0.5 + 0.5) * w, y = Math.max((-pv.y * 0.5 + 0.5) * h, 96), x = w > 900 ? rx : Math.min(Math.max(rx, 64), w - 64);
      const sx = MX > 0 ? rx : w - rx; // lado do painel de texto (esquerda na Alsácia, direita na Floresta Negra)
      // 0,46 (era 0,34): o nome é centrado no ponto, e um nome comprido como "Europa-Park" entrava por cima do texto do painel
      if (w > 900 ? ((sx < w * 0.46 && cur.f < 0.5) || sx > w - 40) : (rx < -50 || rx > w + 50)) op = 0;
      if (op < 0.02) { if (L.shown !== 0) { L.el.style.opacity = 0; L.shown = 0; } continue; }
      L.shown = 1; L.el.style.opacity = op.toFixed(2);
      L.el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) translate(-50%,-100%)';
      L.el.classList.toggle('is-now', i === tgt.idx);
    }
  }
  return {
    set(q, f, idx) { tgt.q = q; tgt.f = f; tgt.idx = idx; },
    active(on) { if (on === running) return; running = on; clock.getDelta(); renderer.setAnimationLoop(on ? frame : null); },
    resize
  };
}
