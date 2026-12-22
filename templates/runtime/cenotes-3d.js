// Escenas 3D de los cenotes de Yucatán (cen_*). Diseño propio con Three.js r149; solo depende de lt.
// cen_hook → cen_ring → cen_dive forman una sola toma: la cámara baja desde muy alto sobre la península, pasa sobre el
// anillo de cenotes del cráter de Chicxulub, atraviesa las nubes y llega a la boca de un cenote. Cada escena empieza
// donde terminó la anterior (en el guion van con "transition": "fade" para que no haya corte).
// La costa es un trazo simplificado hecho a mano a partir de coordenadas aproximadas (no copia ningún mapa).
(() => {
  'use strict';
  const K = window.VF && window.VF.three && window.VF.three.kit;
  if (!K || !K.piezas) return;
  const { T, PI, W, H, COL, clamp, smooth, lerp, prog, rng, stage, glowSprite, onGlow, rockTex, tr } = K;
  const { fade, std, basic, mesh, ball, rod, tube } = K.piezas;

  K.addEN({
    'península de Yucatán': 'Yucatán Peninsula', 'casi sin ríos en la superficie': 'almost no rivers on the surface',
    'unos 10.000 cenotes': 'about 10,000 cenotes', 'anillo de cenotes': 'ring of cenotes', 'cráter de Chicxulub': 'Chicxulub crater',
    '≈ 180 km': '≈ 180 km', 'cenote': 'cenote', 'roca caliza': 'limestone', 'la lluvia la disuelve': 'rain dissolves it',
    'el techo se cae': 'the roof collapses', 'Sac Actun': 'Sac Actun', 'más de 370 km': 'over 370 km',
    'agua dulce': 'fresh water', 'agua salada': 'salt water', 'haloclina': 'halocline', 'Cenote Sagrado': 'Sacred Cenote',
    'ofrendas a Chaac': 'offerings to Chaac', 'Golfo de México': 'Gulf of Mexico', 'Mar Caribe': 'Caribbean Sea', 'MÉXICO': 'MEXICO',
    'este cenote': 'this cenote',
  });

  // ================================================================== MAPA DE LA PENÍNSULA
  // Mapa de lon −96…−84 y lat 15…23. En el mundo: x = lon + 90, z = 19 − lat (1 unidad = 1 grado).
  const LON0 = -96, LAT1 = 23, TW = 2048, TH = 1366;
  const px = (lon) => (lon - LON0) / 12 * TW, py = (lat) => (LAT1 - lat) / 8 * TH;
  const COAST = [[-96, 19.2], [-95.2, 18.75], [-94.5, 18.15], [-93.5, 18.4], [-92.7, 18.6], [-92, 18.7], [-91.8, 18.65],
    [-91.2, 18.95], [-90.75, 19.4], [-90.55, 19.85], [-90.4, 20.4], [-90.42, 20.9], [-90.1, 21.15], [-89.7, 21.3], [-89, 21.38],
    [-88.2, 21.58], [-87.6, 21.55], [-87.1, 21.55], [-86.85, 21.2], [-86.95, 20.8], [-87.1, 20.6], [-87.45, 20.2], [-87.45, 19.8],
    [-87.55, 19.3], [-87.75, 18.7], [-88, 18.6], [-88.3, 18.45], [-88.2, 17.9], [-88.25, 17.3], [-88.45, 16.6], [-88.6, 16.1],
    [-88.9, 15.9], [-88.3, 15.7], [-87.5, 15.8], [-86.5, 15.8], [-85.5, 16], [-84, 15.9], [-84, 15], [-96, 15]];
  const CUBA = [[-84, 21.8], [-84.95, 21.88], [-84.35, 22.45], [-84, 22.6]];
  const poly = (pts) => { const p = new Path2D(); pts.forEach(([lo, la], i) => (i ? p.lineTo(px(lo), py(la)) : p.moveTo(px(lo), py(la)))); p.closePath(); return p; };
  const LAND = poly(COAST);
  const COZUMEL = new Path2D(); COZUMEL.ellipse(px(-86.92), py(20.42), 14, 30, -0.5, 0, PI * 2);
  let mapCanvas = null, landCtx = null;
  const isLand = (lon, lat) => landCtx.isPointInPath(LAND, px(lon), py(lat));

  function mapTexture() {
    if (mapCanvas) return new T.CanvasTexture(mapCanvas);
    const c = document.createElement('canvas'); c.width = TW; c.height = TH; const g = c.getContext('2d'); landCtx = g;
    const sea = g.createLinearGradient(0, 0, 0, TH); sea.addColorStop(0, '#0a3f78'); sea.addColorStop(1, '#0d5a92');
    g.fillStyle = sea; g.fillRect(0, 0, TW, TH);
    // Plataforma poco profunda (turquesa) alrededor de la costa, más ancha al norte y oeste de la península.
    g.save(); g.filter = 'blur(40px)'; g.strokeStyle = 'rgba(40,180,190,.85)'; g.lineWidth = 260; g.lineJoin = 'round'; g.stroke(LAND);
    g.filter = 'blur(14px)'; g.strokeStyle = 'rgba(120,230,215,.9)'; g.lineWidth = 70; g.stroke(LAND); g.stroke(COZUMEL); g.restore();
    const land = g.createLinearGradient(0, py(21.6), 0, py(15)); land.addColorStop(0, '#8db25a'); land.addColorStop(0.35, '#4f9a44'); land.addColorStop(1, '#2f6e33');
    g.fillStyle = land; g.fill(LAND); g.fill(poly(CUBA)); g.fill(COZUMEL);
    // Manchas de selva y monte, siempre dentro de la tierra.
    g.save(); g.clip(LAND); const r = rng(31);
    for (let i = 0; i < 900; i++) { const x = r() * TW, y = r() * TH, s = 6 + r() * 26; g.fillStyle = r() > 0.5 ? 'rgba(30,90,40,.28)' : 'rgba(150,180,90,.22)'; g.beginPath(); g.ellipse(x, y, s, s * 0.7, r() * 3, 0, PI * 2); g.fill(); }
    const hills = g.createLinearGradient(0, py(17.6), 0, py(15)); hills.addColorStop(0, 'rgba(20,50,25,0)'); hills.addColorStop(1, 'rgba(20,50,25,.55)'); g.fillStyle = hills; g.fillRect(0, 0, TW, TH);
    g.restore();
    g.fillStyle = 'rgba(255,255,255,.78)'; g.textAlign = 'center'; g.font = 'italic 600 46px sans-serif';
    g.fillText(tr('Golfo de México'), px(-92.3), py(22.1)); g.fillText(tr('Mar Caribe'), px(-85.6), py(18.6));
    g.font = '800 54px sans-serif'; g.fillStyle = 'rgba(255,255,255,.55)'; g.fillText(tr('MÉXICO'), px(-92.6), py(17.2));
    mapCanvas = c; return new T.CanvasTexture(c);
  }

  // Cráter: centro frente a Chicxulub Puerto; el anillo de cenotes mide unos 180 km (≈ 0,8° de radio).
  const CRATER = { x: -89.55 + 90, z: 19 - 21.35, r: 0.82 };
  const ringPoint = (a) => [CRATER.x + Math.cos(a) * CRATER.r, CRATER.z + Math.sin(a) * CRATER.r];
  const at3 = ([x, z]) => [x, 0, z];
  const TARGET = ringPoint(PI / 3); // cerca de Homún, sobre el anillo: aquí baja la cámara

  function mapWorld(scene) {
    const tex = mapTexture(); tex.anisotropy = 4;
    const m = mesh(scene, new T.PlaneGeometry(12, 8), new T.MeshStandardMaterial({ map: tex, roughness: 0.9 }));
    m.rotation.x = -PI / 2; m.userData.fx = true;
    // Cenotes repartidos por la península (más al norte) y los del anillo, más brillantes.
    const r = rng(7), dots = [];
    for (let i = 0; dots.length < 520 && i < 20000; i++) {
      const lon = -90.5 + r() * 3.6, lat = 19.4 + r() * 2.2;
      if (r() > (lat - 19.2) / 2.2 + 0.15) continue;
      if (isLand(lon, lat)) dots.push([lon + 90, 19 - lat, r()]);
    }
    const ring = [];
    for (let i = 0; i < 160; i++) { const a = -0.25 + (PI + 0.5) * (i / 159) + (r() - 0.5) * 0.02; const [x, z] = ringPoint(a); const rr = (r() - 0.5) * 0.06; const X = x + Math.cos(a) * rr, Z = z + Math.sin(a) * rr; if (isLand(X - 90, 19 - Z)) ring.push([X, Z, i / 159]); }
    const dotGeo = new T.CircleGeometry(1, 10); dotGeo.rotateX(-PI / 2);
    const inst = (list, color, size, glow) => { const im = new T.InstancedMesh(dotGeo, basic(color, { transparent: true }), list.length); if (glow) onGlow(im); scene.add(im); return { im, list, size }; };
    // Solo brillan los del anillo: con miles de puntos brillantes el mapa se empaña.
    const A = inst(dots, 0x9ff8ff, 0.03, false), B = inst(ring, 0xffd86a, 0.05, true);
    const crater = onGlow(mesh(scene, new T.TorusGeometry(CRATER.r, 0.016, 6, 160), basic(0xffb040, { transparent: true, opacity: 0 }), [CRATER.x, 0.012, CRATER.z]));
    crater.rotation.x = PI / 2;
    const mm = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), s = new T.Vector3();
    const show = ({ im, list, size }, f) => { list.forEach(([x, z, k], i) => { const a = Math.min(2, Math.max(0, f(k, x, z))); v.set(x, 0.01, z); s.setScalar(Math.max(1e-4, size * a)); mm.compose(v, q, s); im.setMatrixAt(i, mm); }); im.instanceMatrix.needsUpdate = true; };
    return { m, cenotes: (f) => show(A, f), ring: (f) => show(B, f), crater };
  }

  // Cámara de la toma larga: cada escena recorre un tramo y la siguiente empieza donde terminó.
  const KEYS = [
    { p: [1.3, 13.5, 8.5], l: [1.0, 0, -0.8] },
    { p: [1.0, 9.8, 4.8], l: [0.8, 0, -1.5] },
    { p: [CRATER.x + 0.15, 4.3, CRATER.z + 3.1], l: [CRATER.x, 0, CRATER.z + 0.05] },
    { p: [TARGET[0], 0.45, TARGET[1] + 0.32], l: [TARGET[0], 0, TARGET[1]] },
  ];
  const fly = (camera, a, b, u) => { const k = smooth(clamp(u)); camera.position.set(...a.p.map((v, i) => lerp(v, b.p[i], k))); camera.lookAt(...a.l.map((v, i) => lerp(v, b.l[i], k))); };

  function mapScene(canvas) {
    const st = stage(canvas, { bg: 0x2c5f9a, fog: null, stars: false, hemi: 1.0, moon: 1.1 }); const { scene, camera } = st;
    const M = mapWorld(scene);
    st.label({ text: 'anillo de cenotes', p: at3(ringPoint(PI * 0.62)), t0: (d) => d * 0.35, color: COL.gold, size: 44, dy: 130 });
    st.label({ text: 'cráter de Chicxulub', p: [CRATER.x, 0, CRATER.z - 0.45], t0: (d) => d * 0.55, color: COL.orange, size: 42, dy: 120 });
    st.label({ text: '≈ 180 km', screen: [540, 1000], t0: (d) => d * 0.6, color: COL.white, size: 42 });
    // Los cenotes ya vienen marcados del gancho; aquí el anillo late una vez cuando se nombra su tamaño.
    return (lt, d) => {
      M.cenotes(() => 1); M.ring(() => 1 + 0.6 * Math.sin(PI * prog(lt, d * 0.55, d * 0.3))); M.crater.material.opacity = 0.85; fly(camera, KEYS[1], KEYS[2], lt / d);
      st.draw(lt, d);
    };
  }

  // Nubes que la cámara atraviesa al subir o bajar (a = cuánto tapan, u = avance para que crezcan).
  const cloudRng = rng(4); const PUFFS = Array.from({ length: 16 }, () => ({ x: cloudRng(), y: 0.15 + cloudRng() * 0.6, s: 0.25 + cloudRng() * 0.35 }));
  function clouds(ctx, a, u) {
    if (a <= 0) return;
    ctx.fillStyle = `rgba(236,244,252,${(a * 0.92).toFixed(3)})`; ctx.fillRect(0, 0, W, H);
    PUFFS.forEach((pf) => { const zoom = 1 + u * 4; const R = pf.s * W * zoom; const x = W / 2 + (pf.x - 0.5) * W * zoom, y = H * pf.y; const g = ctx.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, `rgba(255,255,255,${a.toFixed(3)})`); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(x - R, y - R, 2 * R, 2 * R); });
  }

  // ================================================================== EL CENOTE (selva, boca, paredes, agua)
  function cenoteWorld(scene, { clear = [] } = {}) {
    const g = new T.Group(); scene.add(g); const R = 0.72, D = 2.1;
    const groundMat = std(0x3f7a34, { roughness: 1 });
    const gr = mesh(g, new T.RingGeometry(R, 14, 64, 2), groundMat); gr.rotation.x = -PI / 2;
    const rock = rockTex().clone(); rock.needsUpdate = true; rock.repeat.set(3, 1.4);
    const wall = mesh(g, new T.CylinderGeometry(R, R * 1.18, D, 48, 6, true), std(0xc9b48a, { map: rock, side: T.BackSide, roughness: 0.95 }), [0, -D / 2, 0]); wall.userData.fx = true;
    const rim = mesh(g, new T.TorusGeometry(R, 0.06, 8, 48), std(0xb8a27a, { map: rock }), [0, 0, 0]); rim.rotation.x = PI / 2;
    const water = mesh(g, new T.CircleGeometry(R * 1.16, 48), std(0x0fa3a8, { emissive: 0x04404a, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.92 }), [0, -D + 0.25, 0]); water.rotation.x = -PI / 2;
    const deep = mesh(g, new T.CircleGeometry(R * 1.18, 48), basic(0x053a48), [0, -D + 0.02, 0]); deep.rotation.x = -PI / 2;
    // Selva: copas de árboles alrededor de la boca, algunas asomadas sobre el borde.
    const r = rng(12), N = 260; const crowns = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), std(0xffffff, { roughness: 0.9, flatShading: true }), N); g.add(crowns);
    const mm = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), s = new T.Vector3(), p = new T.Vector3(), col = new T.Color();
    let n = 0;
    for (let i = 0; i < 4000 && n < N; i++) {
      const a = r() * PI * 2, d = R + 0.2 + Math.pow(r(), 0.7) * 9; const x = Math.cos(a) * d, z = Math.sin(a) * d;
      if (clear.some(([cx, cz, cr]) => Math.hypot(x - cx, z - cz) < cr)) continue;
      const sz = 0.22 + r() * 0.35; p.set(x, sz * 0.9 + r() * 0.15, z); e.set(r(), r() * 3, r()); q.setFromEuler(e); s.set(sz, sz * (0.75 + r() * 0.3), sz);
      mm.compose(p, q, s); crowns.setMatrixAt(n, mm); crowns.setColorAt(n, col.setHSL(0.25 + r() * 0.08, 0.5 + r() * 0.2, 0.22 + r() * 0.14)); n++;
    }
    crowns.count = n;
    const vine = std(0x2f6a2a); for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2 + 0.3; const x = Math.cos(a) * R * 0.98, z = Math.sin(a) * R * 0.98; const l = 0.5 + (i % 3) * 0.35; tube(g, [[x, 0.02, z], [x * 0.97, -l * 0.5, z * 0.97], [x * 0.95 + 0.02, -l, z * 0.95]], 0.012, vine); }
    // Rayo de sol que entra en diagonal por la boca y toca el agua, apartado del centro (donde se pone la cámara).
    const shaft = onGlow(mesh(g, new T.CylinderGeometry(0.08, 0.24, D + 1.2, 24, 1, true), basic(0xfff2c8, { transparent: true, opacity: 0.1, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending }), [0.3, -D / 2 + 0.3, -0.2]));
    shaft.rotation.z = 0.22;
    return { g, R, D, water, shaft };
  }

  // Gancho: empieza sobre UN cenote visto desde arriba, la cámara sube atravesando las nubes y, ya sobre el mapa,
  // los cenotes se van marcando en círculos que crecen desde ese mismo cenote hasta cubrir la península.
  // Termina en KEYS[1], donde empieza cen_ring; cen_dive vuelve a bajar a este mismo cenote (TARGET).
  function hookScene(canvas) {
    const st = stage(canvas, { bg: 0x5d97cf, fog: null, stars: false, hemi: 1.05, moon: 1.15 }); const { scene, camera } = st;
    const M = mapWorld(scene); M.crater.material.opacity = 0;
    const local = new T.Group(); scene.add(local); local.position.set(0, -60, 0);
    const C = cenoteWorld(local);
    const halo = onGlow(mesh(local, new T.TorusGeometry(C.R + 0.14, 0.03, 8, 64), basic(0xffd86a, { transparent: true }), [0, 0.06, 0])); halo.rotation.x = PI / 2;
    const pin = onGlow(mesh(scene, new T.TorusGeometry(0.07, 0.01, 6, 48), basic(0xffd86a, { transparent: true }), [TARGET[0], 0.015, TARGET[1]])); pin.rotation.x = PI / 2;
    const UP = 1.5, SW = 2.0; // segundos: empieza a subir / cambia de la selva al mapa (a mitad de las nubes)
    const dist = (x, z) => Math.hypot(x - TARGET[0], z - TARGET[1]);
    st.label({ text: 'este cenote', p: [0, -60, 0], t0: -0.4, t1: UP, color: COL.gold, size: 48, dy: 230 });
    st.label({ text: 'este cenote', p: [TARGET[0], 0, TARGET[1]], t0: SW, t1: SW + 1.3, color: COL.gold, size: 44, dy: 140 });
    st.label({ text: 'península de Yucatán', p: [1.1, 0, -0.9], t0: (d) => d * 0.6, color: COL.white, size: 44, dy: 150 });
    st.label({ text: 'unos 10.000 cenotes', screen: [540, 1000], t0: (d) => d * 0.8, color: COL.blue, size: 48 });
    st.overlay = (ctx, lt) => { const c = clamp((lt - (SW - 0.32)) / 0.64); clouds(ctx, Math.sin(PI * c), c); };
    return (lt, d) => {
      const inMap = lt >= SW; M.m.visible = inMap; scene.children.forEach((o) => { if (o !== local && !o.isLight) o.visible = inMap; }); local.visible = !inMap;
      if (!inMap) {
        const k = Math.pow(clamp((lt - UP) / (SW - UP)), 2);
        camera.position.set(lerp(0.05, 0.4, k), lerp(-60 + 4.4, -60 + 16, k), lerp(0.7, 1.6, k)); camera.lookAt(0, -60 - 1.0 * (1 - k), 0);
        halo.material.opacity = 0.75 + 0.25 * Math.sin(lt * 6);
      } else {
        const k = smooth(clamp((lt - SW) / (d - SW)));
        const a = [TARGET[0], 3.4, TARGET[1] + 1.4], l = [TARGET[0], 0, TARGET[1]];
        camera.position.set(...a.map((v, i) => lerp(v, KEYS[1].p[i], k))); camera.lookAt(...l.map((v, i) => lerp(v, KEYS[1].l[i], k)));
        const R = 0.05 + 4.4 * smooth(clamp((lt - SW - 0.15) / Math.max(0.5, d * 0.85 - SW)));
        const on = (kk, x, z) => (R - dist(x, z)) / 0.2;
        M.cenotes(on); M.ring(on); pin.material.opacity = 0.7 + 0.3 * Math.sin(lt * 6);
        M.crater.material.opacity = 0.85 * smooth(prog(lt, d * 0.82, 0.5));
      }
      C.shaft.material.opacity = 0.08 + 0.02 * Math.sin(lt * 1.3);
      st.draw(lt, d);
    };
  }

  function diveScene(canvas) {
    const st = stage(canvas, { bg: 0x5d97cf, fog: null, stars: false, hemi: 1.05, moon: 1.15 }); const { scene, camera } = st;
    const M = mapWorld(scene); M.cenotes(() => 1); M.ring(() => 1); M.crater.material.opacity = 0.85;
    const local = new T.Group(); scene.add(local); local.position.set(0, -60, 0); local.visible = false;
    const C = cenoteWorld(local);
    const SWAP = 0.48; // a mitad de las nubes cambia del mapa a la selva
    st.label({ text: 'cenote', p: [0, -60 - C.D + 0.25, 0], t0: (d) => d * 0.8, color: COL.blue, size: 46, dy: 170 });
    st.overlay = (ctx, lt, d) => { const u = lt / d; clouds(ctx, Math.sin(PI * clamp((u - 0.3) / 0.36)), u - 0.3); };
    return (lt, d) => {
      const u = lt / d; const inMap = u < SWAP; M.m.visible = inMap; scene.children.forEach((o) => { if (o !== local && o.type !== 'HemisphereLight' && !o.isLight) o.visible = inMap; }); local.visible = !inMap;
      if (inMap) fly(camera, KEYS[2], KEYS[3], u / SWAP);
      else { const k = smooth((u - SWAP) / (1 - SWAP)); camera.position.set(lerp(0.8, 0.05, k), lerp(-52, -60 + 2.4, k), lerp(3.6, 0.9, k)); camera.lookAt(0, lerp(-60, -60 - 1.4, k), 0); }
      C.shaft.material.opacity = 0.08 + 0.02 * Math.sin(lt * 1.3);
      st.draw(lt, d);
    };
  }

  // ================================================================== CÓMO SE FORMA (corte de la roca)
  function formScene(canvas) {
    const st = stage(canvas, { bg: 0x22344a, fog: null, stars: false, hemi: 1.0, moon: 1.1 }); const { scene, camera } = st;
    const BW = 3.2, BH = 2.2, BD = 1.2, TOP = 0.8, CY = -0.55;
    const tc = document.createElement('canvas'); tc.width = 640; tc.height = 440; const g = tc.getContext('2d'); const tex = new T.CanvasTexture(tc);
    const body = mesh(scene, new T.BoxGeometry(BW, BH, BD), std(0xd9caa4, { roughness: 1 }), [0, TOP - BH / 2, 0]); body.userData.fx = true;
    const face = mesh(scene, new T.PlaneGeometry(BW, BH), basic(0xffffff, { map: tex }), [0, TOP - BH / 2, BD / 2 + 0.002]); face.userData.fx = true;
    const grass = std(0x4c9a3c, { roughness: 1 }); const HW = 0.5;
    mesh(scene, new T.BoxGeometry(BW / 2 - HW, 0.12, BD), grass, [-(BW / 4 + HW / 2), TOP + 0.06, 0]);
    mesh(scene, new T.BoxGeometry(BW / 2 - HW, 0.12, BD), grass, [BW / 4 + HW / 2, TOP + 0.06, 0]);
    const lid = new T.Group(); scene.add(lid); mesh(lid, new T.BoxGeometry(2 * HW, 0.12, BD), grass, [0, 0.06, 0]); mesh(lid, new T.BoxGeometry(2 * HW, 0.3, BD), std(0xcdbd96), [0, -0.15, 0]); lid.position.y = TOP;
    // Gotas de lluvia que caen sobre la roca.
    const r = rng(3); const drops = Array.from({ length: 40 }, () => { const m = mesh(scene, new T.CapsuleGeometry(0.012, 0.09, 3, 6), basic(0x9fd8ff), [0, 0, 0]); return { m, x: (r() - 0.5) * BW, z: (r() - 0.5) * BD, ph: r() }; });
    const toTex = (x, y) => [(x / BW + 0.5) * 640, (TOP - y) / BH * 440]; // mundo → textura del frente
    const WATER = -0.85;
    function paint(grow, fall, lt) {
      g.fillStyle = '#e4d6b2'; g.fillRect(0, 0, 640, 440);
      for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? 'rgba(170,150,110,.22)' : 'rgba(255,250,235,.25)'; g.fillRect(0, 24 + i * 46 + Math.sin(i) * 6, 640, 18); }
      const [cx, cy] = toTex(0, CY); const rx = lerp(30, 260, grow), ry = lerp(14, 130, grow);
      g.save(); g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, PI * 2);
      if (fall > 0) { const [, ty] = toTex(0, TOP); g.rect(cx - 100, ty - 2, 200, cy - ty + 2); }
      g.fillStyle = '#1b2632'; g.fill(); g.clip();
      const [, wy] = toTex(0, WATER); const wg = g.createLinearGradient(0, wy, 0, 440); wg.addColorStop(0, '#2fd0d0'); wg.addColorStop(1, '#0a5c74');
      g.fillStyle = wg; g.fillRect(0, wy + Math.sin(lt * 2) * 2, 640, 440); g.restore();
      // Agua subterránea en toda la base y gotas que bajan por la roca.
      const [, wy2] = toTex(0, WATER); g.fillStyle = 'rgba(60,170,220,.35)'; g.fillRect(0, wy2, 640, 440 - wy2);
      for (let i = 0; i < 26; i++) { const u = (lt * 0.35 + i / 26) % 1; const x = 30 + ((i * 97) % 580), y = 10 + u * (wy2 - 10); g.fillStyle = `rgba(70,160,230,${(0.7 * Math.sin(u * PI)).toFixed(3)})`; g.beginPath(); g.arc(x, y, 4, 0, PI * 2); g.fill(); }
      tex.needsUpdate = true;
    }
    st.label({ text: 'roca caliza', p: [-1.1, 0.35, BD / 2], t0: 0.4, t1: (d) => d * 0.4, color: COL.white, size: 42, dy: 90 });
    st.label({ text: 'la lluvia la disuelve', screen: [540, 1000], t0: (d) => d * 0.3, t1: (d) => d * 0.66, color: COL.blue, size: 42 });
    st.label({ text: 'el techo se cae', screen: [540, 1000], t0: (d) => d * 0.72, color: COL.orange, size: 44 });
    return (lt, d) => {
      const grow = smooth(prog(lt, d * 0.2, d * 0.45)), fall = prog(lt, d * 0.7, d * 0.2);
      paint(grow, fall, lt);
      lid.position.y = TOP - 1.25 * fall * fall; lid.rotation.z = fall * 0.5; lid.visible = fall < 0.98;
      drops.forEach((o) => { const u = (lt * 0.9 + o.ph) % 1; o.m.position.set(o.x, lerp(2.4, TOP + 0.1, u), o.z); o.m.visible = lt < d * 0.72; });
      camera.position.set(Math.sin(lt * 0.3) * 0.6, 2.0, 7.2); camera.lookAt(0, -0.1, 0);
      st.draw(lt, d);
    };
  }

  // ================================================================== RÍOS ESCONDIDOS (cueva inundada)
  function caveScene(canvas) {
    const st = stage(canvas, { bg: 0x0a4f5e, fog: [0x0a4f5e, 1.5, 9], stars: false, hemi: 0.9, moon: 0.8 }); const { scene, camera } = st;
    const curve = new T.CatmullRomCurve3([[0, 0, 5], [0.5, -0.2, 1], [-0.5, 0.15, -3], [0.4, -0.25, -7], [-0.2, 0, -11], [0.3, 0.1, -15]].map((p) => new T.Vector3(...p)));
    const rock = rockTex().clone(); rock.needsUpdate = true; rock.repeat.set(14, 2);
    const tun = mesh(scene, new T.TubeGeometry(curve, 240, 1.05, 28, false), std(0xb9a27a, { map: rock, side: T.BackSide, roughness: 0.95 })); tun.userData.fx = true;
    const lamp = new T.PointLight(0xfff0d0, 2.2, 7, 1.5); scene.add(lamp);
    const r = rng(9), stal = std(0xd8c7a0, { roughness: 0.8 });
    for (let i = 0; i < 70; i++) { const u = r() * 0.95, c = curve.getPointAt(u); const h = 0.15 + r() * 0.35; const m = mesh(scene, new T.ConeGeometry(0.05 + r() * 0.04, h, 8), stal, [c.x + (r() - 0.5) * 1.2, c.y + 0.95 - h / 2, c.z]); m.rotation.x = PI; m.userData.fx = true; }
    const motes = Array.from({ length: 60 }, () => { const s = glowSprite(0xbff6ff, 0.05, 0.5); scene.add(s); const u = r(); const c = curve.getPointAt(u); s.position.set(c.x + (r() - 0.5) * 1.4, c.y + (r() - 0.5) * 1.2, c.z); return { s, ph: r() * 6 }; });
    // Rayos pegados a una pared (no en el centro, por donde pasa la cámara) y que se apagan si la cámara se acerca:
    // atravesar un rayo aditivo deja el cuadro casi blanco.
    const shafts = [0.25, 0.55, 0.8].map((u, i) => { const c = curve.getPointAt(u); return onGlow(mesh(scene, new T.CylinderGeometry(0.06, 0.24, 2.0, 20, 1, true), basic(0xd8fbff, { transparent: true, opacity: 0.16, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }), [c.x + (i % 2 ? 0.62 : -0.62), c.y + 0.1, c.z])); });
    st.label({ text: 'Sac Actun', screen: [540, 520], t0: 0.4, color: COL.white, size: 46 });
    st.label({ text: 'más de 370 km', screen: [540, 1000], t0: (d) => d * 0.45, color: COL.gold, size: 48 });
    return (lt, d) => {
      const u = lerp(0.03, 0.62, lt / d); const p = curve.getPointAt(u), a = curve.getPointAt(Math.min(1, u + 0.04));
      camera.position.copy(p); camera.lookAt(a); lamp.position.copy(p);
      motes.forEach((o) => { o.s.position.y += Math.sin(lt * 0.8 + o.ph) * 0.0015; });
      shafts.forEach((s, i) => { s.material.opacity = (0.12 + 0.04 * Math.sin(lt * 1.2 + i)) * smooth(clamp((s.position.distanceTo(p) - 0.7) / 1.3)); });
      st.draw(lt, d);
    };
  }

  // ================================================================== AGUA DULCE SOBRE AGUA SALADA
  function haloScene(canvas) {
    const st = stage(canvas, { bg: 0x0f6a78, fog: [0x0f6a78, 3, 14], stars: false, hemi: 1.0, moon: 0.9 }); const { scene, camera } = st;
    const rock = rockTex().clone(); rock.needsUpdate = true; rock.repeat.set(2, 2);
    [-1, 1].forEach((s) => { const w = mesh(scene, new T.BoxGeometry(2, 6, 10), std(0xb59f78, { map: rock, roughness: 1 }), [s * 2.6, 0, -2]); w.rotation.y = s * 0.15; });
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const r = rng(21);
    for (let i = 0; i < 180; i++) { const x = r() * 256, y = r() * 256, s = 10 + r() * 30; const k = g.createRadialGradient(x, y, 0, x, y, s); k.addColorStop(0, 'rgba(255,255,255,.55)'); k.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = k; g.fillRect(x - s, y - s, 2 * s, 2 * s); }
    const mist = new T.CanvasTexture(c); mist.wrapS = mist.wrapT = T.RepeatWrapping; mist.repeat.set(3, 3);
    const layers = [0, 0.06, -0.06].map((y, i) => { const m = mesh(scene, new T.PlaneGeometry(12, 12), basic(0xd6f4ff, { map: mist, transparent: true, opacity: i ? 0.35 : 0.55, depthWrite: false, side: T.DoubleSide }), [0, y, -2]); m.rotation.x = -PI / 2; return m; });
    mesh(scene, new T.BoxGeometry(12, 4, 12), basic(0x08343c, { transparent: true, opacity: 0.6, depthWrite: false }), [0, -2.05, -2]);
    const fish = [0, 1, 2].map((i) => { const f = new T.Group(); ball(f, 0.1, std(0xf0c040), [0, 0, 0], [1.6, 0.8, 0.6]); const t = mesh(f, new T.ConeGeometry(0.07, 0.12, 6), std(0xf0c040), [-0.2, 0, 0]); t.rotation.z = PI / 2; scene.add(f); return { f, i }; });
    const shaft = onGlow(mesh(scene, new T.CylinderGeometry(0.2, 0.8, 5, 20, 1, true), basic(0xe8fbff, { transparent: true, opacity: 0.14, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }), [0.4, 2.2, -2.5]));
    st.label({ text: 'agua dulce', screen: [540, 560], t0: 0.3, color: COL.blue, size: 44 });
    st.label({ text: 'haloclina', p: [0.8, 0, -0.6], t0: (d) => d * 0.35, color: COL.white, size: 42, dy: 60 });
    st.label({ text: 'agua salada', screen: [540, 990], t0: (d) => d * 0.55, color: '#5fe0c0', size: 44 });
    return (lt, d) => {
      layers.forEach((m, i) => { m.material.map.offset.set(lt * 0.02 * (i + 1), lt * 0.012 * (i ? -1 : 1)); });
      fish.forEach(({ f, i }) => { const u = ((lt * 0.12 + i * 0.33) % 1); f.position.set(lerp(-2.5, 2.5, u), 0.55 + i * 0.25 + Math.sin(lt * 2 + i) * 0.04, -1.5 - i * 0.8); });
      shaft.material.opacity = 0.12 + 0.03 * Math.sin(lt * 1.1);
      camera.position.set(Math.sin(lt * 0.25) * 0.4, 0.75, 3.4); camera.lookAt(0, -0.15, -1.5);
      st.draw(lt, d);
    };
  }

  // ================================================================== LOS MAYAS Y EL CIERRE
  function pyramid(parent, pos) {
    const g = new T.Group(); g.position.set(...pos); parent.add(g); const stone = std(0xd8ccb0, { roughness: 0.95 }), dark = std(0xb8aa8a);
    for (let i = 0; i < 9; i++) { const w = 1.6 - i * 0.14; mesh(g, new T.BoxGeometry(w, 0.13, w), i % 2 ? stone : dark, [0, 0.065 + i * 0.13, 0]); }
    const top = 9 * 0.13; // Escalinata: rampa desde el pie del frente (z = 0,8) hasta la cima.
    const stair = mesh(g, new T.BoxGeometry(0.32, 0.04, Math.hypot(top, 0.63)), std(0xc8bc9e), [0, top / 2, 0.8 - 0.63 / 2]); stair.rotation.x = Math.atan2(top, 0.63);
    mesh(g, new T.BoxGeometry(0.5, 0.32, 0.5), stone, [0, top + 0.16, 0]); mesh(g, new T.BoxGeometry(0.16, 0.2, 0.02), basic(0x2a2420), [0, top + 0.12, 0.26]);
    return g;
  }

  function mayaScene(canvas) {
    const st = stage(canvas, { bg: 0x6fa6d6, fog: [0x9cc4e2, 8, 26], stars: false, hemi: 1.05, moon: 1.2 }); const { scene, camera } = st;
    const PP = [-2.3, -2.4]; const C = cenoteWorld(scene, { clear: [[PP[0], PP[1], 1.6], [3, 3.6, 3.2], [1.2, 1.4, 1.3]] }); pyramid(scene, [PP[0], 0, PP[1]]);
    const r = rng(5); const offer = Array.from({ length: 6 }, (_, i) => { const jade = i % 2 === 0; const m = onGlow(ball(scene, jade ? 0.05 : 0.045, basic(jade ? 0x3be08a : 0xffc94a), [0, 0, 0], jade ? null : [1, 0.35, 1])); return { m, x: (r() - 0.5) * 0.6, z: (r() - 0.5) * 0.6, t0: 0.15 + i * 0.11 }; });
    st.label({ text: 'Cenote Sagrado', p: [0, 0, 0], t0: 0.4, color: COL.white, size: 44, dy: 160 });
    st.label({ text: 'ofrendas a Chaac', screen: [540, 1000], t0: (d) => d * 0.45, color: COL.green, size: 44 });
    return (lt, d) => {
      offer.forEach((o) => { const u = prog(lt, o.t0 * d, d * 0.35); o.m.visible = u > 0 && u < 1; o.m.position.set(o.x * (1 - u * 0.3), lerp(0.6, -C.D + 0.3, u * u), o.z * (1 - u * 0.3)); });
      const k = smooth(clamp(lt / d)); camera.position.set(lerp(3.6, 2.9, k), lerp(4.2, 3.6, k), lerp(4.8, 4.0, k)); camera.lookAt(lerp(-0.9, -1.1, k), 0.45, -1.3);
      st.draw(lt, d);
    };
  }

  function outroScene(canvas) {
    const st = stage(canvas, { bg: 0x6fb0e6, fog: null, stars: false, hemi: 1.0, moon: 1.2 }); const { scene, camera } = st;
    const C = cenoteWorld(scene); fade(st);
    return (lt, d) => {
      C.shaft.material.opacity = 0.09 + 0.02 * Math.sin(lt * 1.4);
      camera.position.set(-0.25, -C.D + 0.45, 0.2); camera.lookAt(0.1 + Math.sin(lt * 0.3) * 0.15, 2, -0.1);
      st.draw(lt, d);
    };
  }

  const reg = (name, fn) => window.VF.three.register(name, fn, { full: true });
  reg('cen_hook', (c) => hookScene(c));
  reg('cen_ring', (c) => mapScene(c));
  reg('cen_dive', (c) => diveScene(c));
  reg('cen_form', (c) => formScene(c));
  reg('cen_cave', (c) => caveScene(c));
  reg('cen_halo', (c) => haloScene(c));
  reg('cen_maya', (c) => mayaScene(c));
  reg('cen_outro', (c) => outroScene(c));
})();
