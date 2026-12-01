// Perazzo Paris — a estrada em 3D (Three.js r170).
// Mapa noturno da França, Bélgica e Países Baixos: placas em marinho com bordas de champanhe,
// luzes das cidades, Torre Eiffel em filigrana em Paris e um carro que percorre a rota conforme a rolagem.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const C = { bg: 0x030817, ground: 0x02061A, grid: 0x13225A, plate: 0x13307F, side: 0x081440, edge: 0xE6CFA2, light: 0xF4DDB0, road: 0xF2C98C, ghost: 0xDDC7A1 };
const LON0 = 2.35, LAT0 = 48.86, S = 10, CL = Math.cos(LAT0 * Math.PI / 180);
const X = (lon) => (lon - LON0) * CL * S;
const Z = (lat) => -(lat - LAT0) * S;
const TOP = 0.5; // altura do tampo das placas

// contornos simplificados (lon, lat)
const FR = [[2.55,51.09],[1.95,50.99],[1.6,50.87],[1.58,50.4],[1.45,50.12],[0.6,49.86],[0.18,49.7],[0.1,49.47],[-0.2,49.3],[-1.0,49.39],[-1.27,49.69],[-1.94,49.72],[-1.6,49.2],[-1.55,48.75],[-1.38,48.65],[-2.0,48.6],[-2.7,48.5],[-3.2,48.84],[-4.0,48.72],[-4.77,48.5],[-4.6,48.05],[-4.35,47.82],[-3.5,47.7],[-2.9,47.5],[-2.2,47.25],[-2.15,46.85],[-1.8,46.5],[-1.2,46.2],[-1.15,45.7],[-1.25,45.2],[-1.2,44.6],[-1.4,44.0],[-1.5,43.4],[-1.0,43.05],[-0.2,42.8],[0.7,42.85],[1.45,42.6],[2.2,42.42],[3.17,42.45],[3.05,42.9],[3.25,43.25],[4.05,43.55],[4.65,43.38],[5.05,43.33],[5.4,43.2],[6.0,43.08],[6.65,43.2],[7.0,43.55],[7.5,43.78],[7.65,44.15],[6.9,44.4],[6.95,44.95],[6.65,45.1],[7.1,45.3],[6.8,45.85],[6.15,46.15],[6.1,46.45],[6.45,46.95],[6.95,47.45],[7.55,47.6],[7.6,48.1],[7.95,48.7],[8.2,48.97],[7.45,49.17],[6.75,49.17],[6.37,49.46],[5.8,49.55],[5.4,49.62],[4.85,49.8],[4.85,50.13],[4.15,49.98],[3.7,50.33],[3.2,50.7],[2.55,51.09]];
const BE = [[2.55,51.09],[3.2,50.7],[3.7,50.33],[4.15,49.98],[4.85,50.13],[4.85,49.8],[5.4,49.62],[5.8,49.55],[5.9,49.8],[6.2,50.3],[6.05,50.73],[5.7,50.76],[5.85,51.1],[5.25,51.27],[4.8,51.5],[4.35,51.4],[3.85,51.3],[3.37,51.37],[2.55,51.09]];
const NL = [[3.37,51.37],[3.85,51.3],[4.35,51.4],[4.8,51.5],[5.25,51.27],[5.85,51.1],[5.7,50.76],[6.05,50.83],[6.1,51.2],[6.2,51.5],[5.95,51.8],[6.8,51.95],[7.05,52.25],[6.75,52.65],[7.2,53.2],[6.9,53.45],[6.0,53.4],[5.2,53.3],[4.75,52.95],[4.6,52.5],[4.2,52.05],[3.6,51.85],[3.5,51.55],[3.37,51.37]];
// cidades que concentram as luzes (lon, lat, peso)
const CITIES = [[2.35,48.86,3],[4.84,45.76,1.2],[5.37,43.3,1.1],[3.06,50.63,1],[-0.58,44.84,.9],[1.44,43.6,.9],[-1.55,47.22,.8],[7.75,48.58,.8],[7.26,43.7,.8],[1.1,49.44,.6],[4.03,49.26,.5],[5.04,47.32,.5],[-1.68,48.11,.6],[0.69,47.39,.5],[4.35,50.85,1.4],[4.4,51.22,.9],[5.57,50.63,.6],[3.72,51.05,.6],[4.9,52.37,1.4],[4.48,51.92,1.1],[4.3,52.08,.9],[5.12,52.09,.8],[5.47,51.44,.5]];

function inPoly(lon, lat, poly) {
  let ins = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > lat) !== (yj > lat) && lon < (xj - xi) * (lat - yi) / (yj - yi) + xi) ins = !ins;
  }
  return ins;
}
function rnd(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

function dotTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,246,225,.85)'); r.addColorStop(1, 'rgba(255,240,210,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function textPlane(text, size, opacity) {
  const c = document.createElement('canvas'); const g = c.getContext('2d');
  const font = 'italic 500 120px "Bodoni Moda", Didot, Georgia, serif';
  g.font = font; const w = Math.ceil(g.measureText(text).width) + 40; c.width = w; c.height = 170;
  g.font = font; g.fillStyle = '#DDC7A1'; g.textBaseline = 'middle'; g.fillText(text, 20, 88);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size * w / 170, size), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; return m;
}

export function mount(o) {
  const canvas = o.canvas, host = canvas.parentElement, mobile = !!o.mobile;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.6 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(C.bg);
  scene.fog = new THREE.Fog(C.bg, mobile ? 55 : 45, mobile ? 170 : 150);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; // reflexo só no carro
  const camera = new THREE.PerspectiveCamera(mobile ? 58 : 42, 1, 0.1, 600);

  scene.add(new THREE.HemisphereLight(0x6F86D9, 0x04060F, 0.55));
  const sun = new THREE.DirectionalLight(0xFFE0B0, 0.9); sun.position.set(-40, 50, 35); scene.add(sun);

  // chão e grade de navegação (meridianos e paralelos)
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshStandardMaterial({ color: C.ground, roughness: 1, metalness: 0 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; scene.add(ground);
  const gp = [];
  for (let lon = -8; lon <= 12; lon++) gp.push(X(lon), 0, Z(40), X(lon), 0, Z(56));
  for (let lat = 40; lat <= 56; lat++) gp.push(X(-8), 0, Z(lat), X(12), 0, Z(lat));
  const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(gp, 3));
  scene.add(new THREE.LineSegments(gg, new THREE.LineBasicMaterial({ color: C.grid, transparent: true, opacity: 0.7 })));

  // países: placas em relevo
  const plateMat = [new THREE.MeshStandardMaterial({ color: C.plate, roughness: 0.85, metalness: 0.05 }), new THREE.MeshStandardMaterial({ color: C.side, roughness: 0.9, metalness: 0, emissive: 0x9A7444, emissiveIntensity: 0.35 })];
  const edgeMat = new THREE.LineBasicMaterial({ color: C.edge, transparent: true, opacity: 0.95 });
  [FR, BE, NL].forEach((poly, k) => {
    const sh = new THREE.Shape(poly.map(([lon, lat]) => new THREE.Vector2(X(lon), -Z(lat))));
    const geo = new THREE.ExtrudeGeometry(sh, { depth: TOP, bevelEnabled: false });
    geo.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(geo, plateMat); m.position.y = k === 0 ? 0 : 0.001 * k; scene.add(m);
    const lp = poly.map(([lon, lat]) => new THREE.Vector3(X(lon), TOP + 0.01, Z(lat)));
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(lp), edgeMat));
  });

  // luzes das cidades
  const R = rnd(1997), pts = [], cols = [], dot = dotTexture();
  const want = mobile ? [1500, 320, 380] : [3200, 650, 750];
  [FR, BE, NL].forEach((poly, k) => {
    let minLo = 99, maxLo = -99, minLa = 99, maxLa = -99;
    poly.forEach(([a, b]) => { minLo = Math.min(minLo, a); maxLo = Math.max(maxLo, a); minLa = Math.min(minLa, b); maxLa = Math.max(maxLa, b); });
    let n = 0, guard = 0;
    while (n < want[k] && guard++ < want[k] * 40) {
      const lon = minLo + R() * (maxLo - minLo), lat = minLa + R() * (maxLa - minLa);
      if (!inPoly(lon, lat, poly)) continue;
      let wgt = 0.12;
      CITIES.forEach(([cl, ca, cw]) => { const dx = (lon - cl) * CL, dy = lat - ca; wgt += cw * Math.exp(-(dx * dx + dy * dy) / 0.09); });
      if (R() > Math.min(1, wgt)) continue;
      pts.push(X(lon), TOP + 0.03, Z(lat));
      const warm = 0.75 + R() * 0.25; cols.push(1, warm, warm * 0.72);
      n++;
    }
  });
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  pg.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  scene.add(new THREE.Points(pg, new THREE.PointsMaterial({ size: (mobile ? 4.2 : 4.6) * Math.min(window.devicePixelRatio || 1, 2) / 2 + 1.5, map: dot, vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: false })));

  // nomes dos países deitados nas placas
  document.fonts && document.fonts.ready.then(() => {
    [['França', 2.2, 46.4, 3.4, .5], ['Bélgica', 4.55, 50.45, 1.05, .55], ['Países Baixos', 5.6, 52.75, 1.0, .55]].forEach(([t, lon, lat, s, op]) => {
      const m = textPlane(t, s, op); m.position.set(X(lon), TOP + 0.02, Z(lat)); scene.add(m);
    });
  });

  // a rota
  const stops = o.stops.map(s => new THREE.Vector3(X(s.lon), TOP + 0.08, Z(s.lat)));
  const ctrl = [];
  stops.forEach((p, i) => {
    ctrl.push(p);
    if (i < stops.length - 1) { // curva suave entre paradas, levemente para o lado
      const q = stops[i + 1], mid = p.clone().lerp(q, 0.5), dir = q.clone().sub(p), side = new THREE.Vector3(-dir.z, 0, dir.x).normalize();
      mid.addScaledVector(side, dir.length() * (i % 2 ? 0.08 : -0.08)); ctrl.push(mid);
    }
  });
  const curve = new THREE.CatmullRomCurve3(ctrl, false, 'centripetal');
  const TS = 1600, RS = 8;
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, TS, mobile ? 0.16 : 0.085, RS, false), new THREE.MeshBasicMaterial({ color: C.road, toneMapped: false }));
  tube.material.color.multiplyScalar(1.12);
  scene.add(tube);
  const ghostPts = curve.getSpacedPoints(800);
  const ghost = new THREE.Line(new THREE.BufferGeometry().setFromPoints(ghostPts), new THREE.LineDashedMaterial({ color: C.ghost, dashSize: 0.25, gapSize: 0.22, transparent: true, opacity: 0.4 }));
  ghost.computeLineDistances(); scene.add(ghost);
  // parâmetro (0..1, por comprimento) de cada parada
  const samples = curve.getSpacedPoints(3000);
  const stopT = stops.map(p => { let best = 0, bd = 1e9; samples.forEach((q, i) => { const dd = q.distanceToSquared(p); if (dd < bd) { bd = dd; best = i; } }); return best / 3000; });

  // marcadores das paradas: anel + feixe de luz
  const beamMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { col: { value: new THREE.Color(0xF2D7A6) } },
    vertexShader: 'varying float vY; void main(){ vY = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'precision mediump float; varying float vY; uniform vec3 col; void main(){ gl_FragColor = vec4(col, pow(1.0 - vY, 2.2) * 0.85); }'
  });
  const markers = stops.map((p, k) => {
    const g = new THREE.Group(); g.position.copy(p);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.3, 40), new THREE.MeshBasicMaterial({ color: 0xF4DDB0, transparent: true, opacity: 0.9, side: THREE.DoubleSide, toneMapped: false }));
    ring.rotation.x = -Math.PI / 2; g.add(ring);
    const halo = new THREE.Mesh(new THREE.RingGeometry(0.34, 0.38, 48), new THREE.MeshBasicMaterial({ color: 0xF4DDB0, transparent: true, opacity: 0, side: THREE.DoubleSide }));
    halo.rotation.x = -Math.PI / 2; g.add(halo);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 12, 1, true), beamMat.clone());
    beam.geometry.translate(0, 0.5, 0); beam.scale.y = 1.2; g.add(beam);
    scene.add(g); return { g, ring, halo, beam, k };
  });

  // Torre Eiffel em filigrana, em Paris
  (function eiffel() {
    const H = 2.3, seg = [], P = (sx, sz, h) => { const w = 0.5 * Math.pow(1 - h, 2.4) + 0.025; return [sx * w, h * H, sz * w]; };
    const corners = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
    const lv = [0, .06, .13, .2, .3, .4, .5, .62, .74, .86, .95];
    corners.forEach(([sx, sz]) => { for (let i = 0; i < lv.length - 1; i++) seg.push(...P(sx, sz, lv[i]), ...P(sx, sz, lv[i + 1])); });
    lv.forEach((h, li) => {
      for (let c = 0; c < 4; c++) {
        const a = corners[c], b = corners[(c + 1) % 4];
        seg.push(...P(a[0], a[1], h), ...P(b[0], b[1], h));
        if (li < lv.length - 1) { const h2 = lv[li + 1]; seg.push(...P(a[0], a[1], h), ...P(b[0], b[1], h2), ...P(b[0], b[1], h), ...P(a[0], a[1], h2)); }
      }
    });
    for (let c = 0; c < 4; c++) { // arcos da base
      const a = corners[c], b = corners[(c + 1) % 4];
      for (let i = 0; i < 10; i++) {
        const t1 = i / 10, t2 = (i + 1) / 10, f = (t) => { const pa = P(a[0], a[1], 0), pb = P(b[0], b[1], 0); return [pa[0] + (pb[0] - pa[0]) * t, Math.sin(t * Math.PI) * 0.2 * H * 0.5, pa[2] + (pb[2] - pa[2]) * t]; };
        seg.push(...f(t1), ...f(t2));
      }
    }
    seg.push(0, .95 * H, 0, 0, 1.08 * H, 0);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(seg, 3));
    const t = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xF6E2BA, transparent: true, opacity: 0.95, toneMapped: false }));
    t.position.set(X(2.294), TOP + 0.02, Z(48.858)); scene.add(t);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: 0xFFE7B8, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending }));
    glow.scale.set(0.28, 0.28, 1); glow.material.opacity = 0.7; glow.position.set(X(2.294), TOP + 1.08 * H, Z(48.858)); scene.add(glow);
  })();

  // o carro: sedã executivo estilizado, laca preta, faróis acesos
  const car = new THREE.Group();
  const lacquer = new THREE.MeshPhysicalMaterial({ color: 0x05070D, metalness: 0.6, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08, envMap: envTex, envMapIntensity: 0.3 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x0B1430, metalness: 0.2, roughness: 0.05, clearcoat: 1, envMap: envTex, envMapIntensity: 0.3 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 1.0), lacquer); body.position.y = 0.11; car.add(body);
  const cab = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.13, 0.52), glass); cab.position.set(0, 0.24, -0.04); car.add(cab);
  const hl = new THREE.MeshBasicMaterial({ color: 0xFFF4DA, toneMapped: false }); hl.color.multiplyScalar(1.6);
  [-0.14, 0.14].forEach(x => { const l = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), hl); l.position.set(x, 0.12, 0.5); car.add(l); });
  const tl = new THREE.MeshBasicMaterial({ color: 0xFF3B2E, toneMapped: false }); tl.color.multiplyScalar(2);
  [-0.15, 0.15].forEach(x => { const l = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 0.02), tl); l.position.set(x, 0.13, -0.5); car.add(l); });
  const beamCone = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.2), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'precision mediump float; varying vec2 vU; void main(){ float w = abs(vU.x - 0.5) * 2.0; float spread = mix(0.25, 1.0, vU.y); float a = (1.0 - smoothstep(spread * 0.5, spread, w)) * (1.0 - vU.y) * 0.22; gl_FragColor = vec4(1.0, 0.92, 0.75, a); }'
  }));
  beamCone.rotation.x = -Math.PI / 2; beamCone.position.set(0, 0.04, 1.6); car.add(beamCone);
  const pool = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: 0xF2C98C, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
  pool.scale.set(1.3, 1.3, 1); pool.material.opacity = 0.22; pool.position.y = 0.05; car.add(pool);
  car.scale.setScalar(mobile ? 1.25 : 1); scene.add(car);

  // rótulos em HTML (nítidos e legíveis)
  const labels = o.stops.map(s => { const el = document.createElement('div'); el.className = 'rota-label'; el.textContent = s.name; o.labels.appendChild(el); return el; });

  // pós-processamento: brilho suave só no computador
  let composer = null;
  if (!mobile) {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.55, 0.45, 0.82));
    composer.addPass(new OutputPass());
  }

  // tamanho
  function resize() {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    if (composer) composer.setSize(w, h);
  }
  resize();
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(host); else window.addEventListener('resize', resize);

  // câmera
  const box = new THREE.Box3().setFromPoints(stops), center = box.getCenter(new THREE.Vector3());
  const state = { s: 0, ov: 0, card: 0 }, camPos = new THREE.Vector3(), look = new THREE.Vector3(), tPos = new THREE.Vector3(), tLook = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0), tmp = new THREE.Vector3(), clock = new THREE.Clock();
  function stopParam(s) { const k = Math.min(Math.floor(s), stopT.length - 2), f = s - k; return stopT[k] + (stopT[k + 1] - stopT[k]) * f; }
  function targets() {
    const tc = Math.min(0.9999, Math.max(0.0001, stopParam(state.s)));
    const p = curve.getPointAt(tc), tan = curve.getTangentAt(Math.min(0.999, tc + 0.002)).setY(0).normalize();
    const side = tmp.crossVectors(tan, up).normalize().clone();
    const close = 1 - sstep(0, 1.1, state.s); // começo bem perto da Torre Eiffel
    const D = (mobile ? 9 : 7.2) - close * (mobile ? 4.2 : 3.4), H = (mobile ? 9.5 : 6.4) - close * (mobile ? 6.4 : 4.1), Sx = (mobile ? 1.5 : 2.6) + close * 1.4;
    tPos.copy(p).addScaledVector(tan, -D).addScaledVector(up, H).addScaledVector(side, Sx);
    tLook.copy(p).addScaledVector(tan, 1.6).addScaledVector(up, close * 1.1);
    if (state.ov > 0) { // visão geral da rota inteira
      const ovPos = mobile ? new THREE.Vector3(center.x - 2, 132, center.z + 30) : new THREE.Vector3(center.x - 9, 74, center.z + 44);
      const ovLook = center.clone().add(new THREE.Vector3(mobile ? 0 : -9, 0, mobile ? 13 : 5));
      tPos.lerp(ovPos, state.ov); tLook.lerp(ovLook, state.ov);
    }
    return { tc, p, tan };
  }
  let first = true, active = false;
  function frame() {
    if (!active) return;
    const dt = Math.min(clock.getDelta(), 0.05), time = clock.elapsedTime;
    const { tc, p, tan } = targets();
    const k = first ? 1 : 1 - Math.pow(1 - 0.075, dt * 60); first = false;
    camPos.lerp(tPos, k); look.lerp(tLook, k);
    camera.position.copy(camPos); camera.lookAt(look);
    // estrada revelada até o carro
    const segs = Math.floor(tc * TS);
    tube.geometry.setDrawRange(0, segs * RS * 6);
    car.position.copy(p); car.position.y = TOP + 0.02;
    tmp.copy(p).add(tan); tmp.y = car.position.y; car.lookAt(tmp);
    // marcadores
    markers.forEach((m) => {
      const on = m.k === state.card, passed = stopT[m.k] <= tc + 0.002;
      m.ring.material.opacity = on ? 1 : passed ? 0.85 : 0.45;
      const pulse = (time * 0.8 + m.k * 0.13) % 1;
      m.halo.scale.setScalar(on ? 1 + pulse * 2.2 : 1); m.halo.material.opacity = on ? (1 - pulse) * 0.8 : 0;
      const bh = on ? 4.2 : passed ? 1.6 : 0.9; m.beam.scale.y += (bh - m.beam.scale.y) * 0.08;
      m.beam.material.uniforms.col.value.setHex(on ? 0xFFE6B5 : 0xC9AF82);
    });
    // rótulos
    const w = host.clientWidth, h = host.clientHeight;
    labels.forEach((el, i) => {
      tmp.copy(stops[i]); tmp.y += 0.5; tmp.project(camera);
      const vis = tmp.z < 1 && Math.abs(tmp.x) < 1.1 && Math.abs(tmp.y) < 1.1;
      const near = Math.abs(i - state.card) <= 1 || state.ov > 0.5;
      const show = vis && (i === state.card || (state.ov > .5 ? !o.stops[i].hideOv : (near && !o.stops[i].hideNear)));
      el.style.opacity = show ? (i === state.card ? '1' : '0.8') : '0';
      el.classList.toggle('on', i === state.card);
      el.style.transform = 'translate(' + ((tmp.x * .5 + .5) * w).toFixed(1) + 'px,' + ((-tmp.y * .5 + .5) * h).toFixed(1) + 'px) translate(-50%,-160%)';
    });
    if (composer) composer.render(); else renderer.render(scene, camera);
  }
  renderer.setAnimationLoop(frame);

  return {
    update(s, ov, card) { if (Math.abs(s - state.s) > 1.5 || Math.abs(ov - state.ov) > .5) first = true; state.s = s; state.ov = ov; state.card = card; },
    active(v) { active = !!v; if (active) clock.getDelta(); },
  };
}
