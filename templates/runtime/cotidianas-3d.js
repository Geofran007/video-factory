// Escenas 3D de la tanda 14: bostezos (bos_*), hipo (hip_*), la fresa que no es baya (fre_*), tardígrados (tar_*),
// flamencos (fla_*) y estrellas de neutrones (neu_*). Usa las piezas comunes de curiosas-3d.js (kit.piezas).
(() => {
  'use strict';
  const K = window.VF && window.VF.three && window.VF.three.kit;
  if (!K || !K.piezas) return;
  const { T, PI, COL, clamp, smooth, lerp, prog, rng, stage, glowSprite, onGlow } = K;
  const { fade, std, basic, mesh, ball, ground, rod, tube, dog, earthMat, page } = K.piezas;

  K.addEN({
    'se contagia': "it's contagious", 'también a los perros': 'dogs catch it too', '¿enfría el cerebro?': 'does it cool the brain?',
    '¡hip!': 'hic!', 'diafragma': 'diaphragm', 'la garganta se cierra': 'the throat snaps shut', 'renacuajo': 'tadpole',
    'AÑOS CON HIPO': 'YEARS OF HICCUPS', 'unos 430 millones de hipos': 'about 430 million hiccups',
    'cada puntito es un fruto': 'each dot is a fruit', 'estas sí son bayas': 'these are berries', 'banana': 'banana', 'tomate': 'tomato', 'uvas': 'grapes',
    'la base de la flor crece': 'the base of the flower grows',
    'unos 0,5 mm': 'about 0.5 mm', 'modo «barril»': '"tun" mode', '−272 °C': '−272 °C', '149 °C': '149 °C', 'por poco tiempo': 'for a short time', '10 días en el espacio': '10 days in space',
    'nace grisáceo': 'born grayish', 'carotenoides en su comida': 'carotenoids in their food', '¿ahorra calor?': 'saving heat?', 'sin carotenoides: pálido': 'no carotenoids: pale',
    'estrella gigante': 'giant star', 'unos 20 km de ancho': 'about 20 km wide', 'una caja de fósforos': 'one matchbox', '≈ 3.000 millones de toneladas': '≈ 3 billion tonnes',
    '716 vueltas por segundo': '716 spins per second', '(aquí, en cámara lenta)': '(shown in slow motion)',
  });

  // Cámara común: la acción se centra en y = 0, con ±1,1 unidades libres entre el título y Leo.
  const shoot = (st, up, { y = 0.25, near = 6, far = 6.6, sway = 0.35 } = {}) => (lt, dur) => {
    const k = smooth(clamp(lt / dur)); up(lt, dur); st.camera.position.set(lerp(-sway, sway, k), y, lerp(far, near, k)); st.camera.lookAt(0, 0, 0); st.draw(lt, dur);
  };
  const grow = (o, a) => { o.visible = a > 0.01; o.scale.setScalar(Math.max(0.001, a)); };

  // ================================================================== BOSTEZOS E HIPO
  function face(skin = 0xe8b08c, hair = 0x4a2e1e) {
    const g = new T.Group(); ball(g, 0.6, std(skin), [0, 0, 0], [0.95, 1.08, 0.92]);
    mesh(g, new T.SphereGeometry(0.63, 32, 20, 0, PI * 2, 0, PI * 0.42), std(hair), [0, 0.06, -0.05], [1, 1.1, 1]);
    const eyes = [-1, 1].map((s) => { const e = new T.Group(); e.position.set(s * 0.21, 0.1, 0.5); g.add(e); ball(e, 0.1, basic(0xffffff), [0, 0, 0], [1, 1.15, 0.6]); ball(e, 0.055, basic(0x1a1210), [0, 0, 0.05]); ball(g, 0.11, std(skin), [s * 0.58, 0, 0], [0.5, 1, 0.8]); return e; });
    const lids = [-1, 1].map((s) => { const l = tube(g, [[s * 0.21 - 0.1, 0.1, 0.565], [s * 0.21, 0.075, 0.59], [s * 0.21 + 0.1, 0.1, 0.565]], 0.018, basic(0x3a2418)); l.visible = false; return l; });
    ball(g, 0.075, std(0xd89a78), [0, -0.06, 0.57]);
    const mouth = ball(g, 0.17, basic(0x4a1014), [0, -0.3, 0.46], [1, 0.12, 0.5]); const tongue = ball(g, 0.1, basic(0xd8606a), [0, -0.38, 0.5], [1, 0.4, 0.4]);
    // a: 0 reposo … 1 bostezo completo.
    const yawn = (a) => { mouth.scale.set(lerp(0.75, 1, a), lerp(0.12, 1.3, a), 0.55); mouth.position.y = lerp(-0.3, -0.33, a); tongue.visible = a > 0.45; const shut = a > 0.5; eyes.forEach((e) => { e.visible = !shut; e.scale.y = Math.max(0.1, 1 - a * 1.4); }); lids.forEach((l) => { l.visible = shut; }); g.rotation.x = -a * 0.16; };
    yawn(0); return { g, yawn };
  }
  const yawnAt = (t) => { const u = ((t % 4.2) + 4.2) % 4.2; return u < 3 ? Math.sin(smooth(u / 3) * PI) : 0; };

  function yawnScene(canvas, v) {
    const st = stage(canvas, { bg: 0x2a2148, fog: null, stars: false, hemi: 1.05, moon: 1.0 }); const { scene } = st; let up;
    if (v === 'spread') {
      const fs = [[-1.0, 0xe8b08c, 0x4a2e1e], [0, 0x9a6242, 0x1a1210], [1.0, 0xf0c8a4, 0xc88a3a]].map(([x, s, h], i) => { const f = face(s, h); f.g.position.set(x, 0.1 + (i === 1 ? 0.2 : 0), i === 1 ? -0.4 : 0); f.g.scale.setScalar(0.72); scene.add(f.g); return f; });
      up = (lt) => fs.forEach((f, i) => f.yawn(lt > i * 0.8 ? yawnAt(lt - i * 0.8) : 0)); st.label({ text: 'se contagia', screen: [540, 1000], t0: (d) => d * 0.35, color: COL.gold, size: 46 });
    } else if (v === 'dogs') {
      const f = face(); f.g.position.set(-0.95, 0.25, 0); f.g.scale.setScalar(0.85); scene.add(f.g); const D = dog(); D.g.scale.setScalar(0.6); D.g.position.set(0.62, -0.95, 0); D.g.rotation.y = PI * 0.82; scene.add(D.g); ground(scene, 0x3a3060, -0.95);
      const m = ball(D.head, 0.13, basic(0x5a1418), [0.34, -0.2, 0], [1.2, 0.1, 0.8]);
      up = (lt) => { f.yawn(yawnAt(lt)); const a = lt > 1.2 ? yawnAt(lt - 1.2) : 0; m.scale.y = 0.1 + a * 1.1; m.position.y = -0.18 - a * 0.08; D.head.rotation.z = a * 0.4; D.tail.rotation.x = Math.sin(lt * 6) * 0.35; }; st.label({ text: 'también a los perros', screen: [540, 1000], t0: (d) => d * 0.35, color: COL.gold, size: 42 });
    } else if (v === 'brain') {
      const f = face(); f.g.scale.setScalar(1.35); scene.add(f.g); const head = f.g.children[0]; head.material.transparent = true; head.material.opacity = 0.35; head.material.depthWrite = false; f.g.children[1].visible = false;
      const bm = std(0xff6a5a, { emissive: 0x401010 }); const r = rng(5), b = new T.Group(); b.position.set(0, 0.26, -0.08); f.g.add(b); for (let i = 0; i < 46; i++) { const a = r() * PI * 2, c = r() * 2 - 1, s = Math.sqrt(1 - c * c); ball(b, 0.095, bm, [Math.cos(a) * s * 0.35, c * 0.21, Math.sin(a) * s * 0.33]); }
      const hot = new T.Color(0xff6a5a), cold = new T.Color(0x6ab8ff); const air = Array.from({ length: 16 }, (_, i) => { const s = glowSprite(0x8fd0ff, 0.26, 0); scene.add(s); return { s, ph: i / 16, x: (r() - 0.5) * 0.5 }; });
      up = (lt, d) => { f.yawn(yawnAt(lt)); bm.color.copy(hot).lerp(cold, smooth(prog(lt, d * 0.2, d * 0.6))); air.forEach((o) => { const u = (o.ph + lt * 0.5) % 1; o.s.position.set(o.x * (1 - u), -0.45 + (1 - u) * -0.15, lerp(2.2, 0.8, u)); o.s.material.opacity = 0.22 * Math.sin(u * PI); }); }; st.label({ text: '¿enfría el cerebro?', screen: [540, 1000], t0: (d) => d * 0.35, color: COL.blue, size: 44 });
    } else { const f = face(); f.g.scale.setScalar(1.45); f.g.position.y = 0.05; scene.add(f.g); up = (lt) => { f.yawn(yawnAt(lt + 0.2)); f.g.rotation.y = Math.sin(lt * 0.7) * 0.12; }; if (v === 'outro') fade(st); }
    return shoot(st, up);
  }

  // Sacudida del hipo: golpe rápido cada 1,5 s.
  const jolt = (lt) => { const u = lt % 1.5; return u < 0.35 ? Math.sin(u / 0.35 * PI) : 0; };
  function hiccupScene(canvas, v) {
    const water = v === 'tadpole'; const st = stage(canvas, { bg: water ? 0x0a4a4a : 0x163a4a, fog: water ? [0x0a4a4a, 8, 24] : null, stars: false, hemi: 1.05, moon: 1.05 }); const { scene } = st; let up;
    if (v === 'diaphragm') {
      const lung = std(0xf09aa4), g = new T.Group(); g.position.y = 0.1; scene.add(g); const L = [-1, 1].map((s) => ball(g, 0.45, lung, [s * 0.44, 0.2, 0], [0.82, 1.35, 0.7])); rod(g, [0, 0.55, 0], [0, 1.05, 0], 0.09, std(0xf4e0d0)); [-1, 1].forEach((s) => tube(g, [[0, 0.58, 0], [s * 0.15, 0.42, 0.05], [s * 0.35, 0.3, 0.1]], 0.06, std(0xf4e0d0)));
      const flaps = [-1, 1].map((s) => mesh(g, new T.BoxGeometry(0.16, 0.05, 0.2), basic(0xffc94a), [s * 0.17, 0.92, 0])); const D = mesh(g, new T.SphereGeometry(0.95, 40, 16, 0, PI * 2, 0, PI / 2), std(0xc8343a, { side: T.DoubleSide }), [0, -0.85, 0], [1, 0.4, 0.75]);
      up = (lt) => { const j = jolt(lt); D.scale.y = lerp(0.42, 0.14, j); L.forEach((l) => { l.scale.y = 1.35 + j * 0.16; l.position.y = 0.2 - j * 0.06; }); flaps.forEach((f, i) => { f.position.x = (i ? 1 : -1) * lerp(0.17, 0.06, smooth(clamp(prog(lt % 1.5, 0.12, 0.06) - prog(lt % 1.5, 0.45, 0.2)))); }); };
      st.label({ text: 'la garganta se cierra', screen: [300, 470], t0: (d) => d * 0.5, color: COL.gold, size: 34 }); st.label({ text: 'diafragma', screen: [540, 1000], t0: 0.4, color: '#ff8a7a', size: 44 });
    } else if (water) {
      const t = new T.Group(); t.scale.setScalar(0.85); scene.add(t); const m = std(0x4a5a3a), belly = std(0xc8c89a); ball(t, 0.5, m, [0.3, 0, 0], [1.2, 0.95, 0.95]); ball(t, 0.4, belly, [0.36, -0.14, 0], [1.1, 0.75, 0.9]); [-1, 1].forEach((s) => { ball(t, 0.11, basic(0xf4f0c0), [0.66, 0.2, s * 0.3]); ball(t, 0.06, basic(0x101010), [0.74, 0.21, s * 0.33]); });
      const mouth = ball(t, 0.12, basic(0x2a1410), [0.9, -0.06, 0.05], [0.5, 0.4, 0.9]); const segs = Array.from({ length: 12 }, (_, i) => ball(t, 0.3 * (1 - i / 14), m, [-0.25 - i * 0.12, 0, 0], [0.7, 1, 0.35]));
      const r = rng(3); const bub = Array.from({ length: 22 }, () => ({ b: ball(scene, 0.02 + r() * 0.04, basic(0xc8fff0, { transparent: true, opacity: 0.4 })), x: (r() - 0.5) * 4, y: r() * 5, z: -r() * 2 })); for (let i = 0; i < 9; i++) { const x = (i - 4) * 0.55; tube(scene, [[x, -2.2, -1.6], [x + 0.15, -1.2, -1.6], [x - 0.1, -0.3 + r() * 0.5, -1.6]], 0.05, std(0x3a8a4a)); }
      up = (lt) => { const j = jolt(lt); t.position.set(Math.sin(lt * 0.6) * 0.1, 0.1 + Math.sin(lt) * 0.06 + j * 0.06, 0); t.rotation.y = -0.35; mouth.scale.y = 0.35 + j * 1.1; segs.forEach((s, i) => { s.position.z = Math.sin(lt * 7 - i * 0.5) * 0.022 * i; }); bub.forEach((o) => o.b.position.set(o.x, -2 + (o.y + lt * 0.5) % 5, o.z)); }; st.label({ text: 'renacuajo', screen: [540, 1000], t0: 0.4, color: COL.green, size: 46 });
    } else if (v === 'record') {
      const p = page('AÑOS CON HIPO', '68', '#2a7a9a'); p.position.y = 0.05; scene.add(p); up = (lt) => { const j = jolt(lt); p.position.y = 0.05 + j * 0.14; p.rotation.y = Math.sin(lt * 0.8) * 0.25; p.rotation.z = j * 0.05; }; st.label({ text: 'unos 430 millones de hipos', screen: [540, 1005], t0: (d) => d * 0.45, color: COL.gold, size: 40 });
    } else {
      const f = face(0xd89a70, 0x2a1a14); f.g.scale.setScalar(1.2); scene.add(f.g); ball(scene, 0.75, std(0x3a8ac8), [0, -1.45, -0.1], [1.15, 0.85, 0.7]);
      up = (lt) => { const j = jolt(lt); f.yawn(j * 0.42); f.g.position.y = 0.12 + j * 0.16; f.g.rotation.z = j * 0.05; }; if (v === 'hook') [0, 1, 2, 3].forEach((i) => st.label({ text: '¡hip!', screen: [i % 2 ? 250 : 830, 520], t0: i * 1.5 + 0.05, t1: i * 1.5 + 0.8, color: COL.gold, size: 58 })); else fade(st);
    }
    return shoot(st, up);
  }

  // ================================================================== LA FRESA
  const FRUIT = [[0.01, -1], [0.28, -0.82], [0.56, -0.35], [0.72, 0.15], [0.66, 0.5], [0.38, 0.68], [0.01, 0.7]];
  function strawberry() {
    const g = new T.Group(); const c = new T.SplineCurve(FRUIT.map(([x, y]) => new T.Vector2(x, y))); const pts = c.getPoints(50).map((p) => new T.Vector2(Math.max(0.001, p.x), p.y)); mesh(g, new T.LatheGeometry(pts, 40), std(0xe0222e, { roughness: 0.35 }));
    const sm = std(0xf4d060); const seeds = []; for (let k = 0; k < 8; k++) { const p = c.getPoint(0.14 + k * 0.1), n = Math.max(4, Math.round(p.x * 17)); for (let i = 0; i < n; i++) { const a = (i + (k % 2) * 0.5) / n * PI * 2; seeds.push(ball(g, 0.034, sm, [Math.cos(a) * p.x, p.y, Math.sin(a) * p.x], [0.8, 1.35, 0.8])); } }
    const leaf = std(0x3a9a3a); for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; const l = ball(g, 0.25, leaf, [Math.cos(a) * 0.27, 0.72, Math.sin(a) * 0.27], [1.15, 0.16, 0.5]); l.rotation.set(0, -a, -0.22); } tube(g, [[0, 0.7, 0], [0.04, 0.9, 0], [0.14, 1.05, 0]], 0.04, leaf);
    return { g, seeds };
  }
  function banana() { const g = new T.Group(); const pts = [[-0.62, 0.32, 0], [-0.38, -0.08, 0], [0, -0.24, 0], [0.38, -0.08, 0], [0.62, 0.32, 0]]; const y = std(0xf6d23a, { roughness: 0.5 }); tube(g, pts, 0.17, y); ball(g, 0.17, y, pts[0]); ball(g, 0.17, y, pts[4]); ball(g, 0.07, std(0x4a3418), [-0.68, 0.46, 0]); rod(g, [0.64, 0.36, 0], [0.74, 0.62, 0], 0.06, std(0x8a8a2a)); return g; }
  function tomato() { const g = new T.Group(); ball(g, 0.42, std(0xe83a22, { roughness: 0.25 }), [0, 0, 0], [1.08, 0.9, 1.08]); const m = std(0x3a8a2a); for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; const l = ball(g, 0.15, m, [Math.cos(a) * 0.14, 0.37, Math.sin(a) * 0.14], [1.2, 0.15, 0.35]); l.rotation.y = -a; } rod(g, [0, 0.36, 0], [0.03, 0.52, 0], 0.035, m); return g; }
  function grapes() { const g = new T.Group(); const m = std(0x6a3a9a, { roughness: 0.25 }); [4, 4, 3, 2, 1].forEach((n, k) => { for (let i = 0; i < n; i++) ball(g, 0.14, m, [(i - (n - 1) / 2) * 0.22, 0.35 - k * 0.2, (i % 2) * 0.12]); }); rod(g, [0, 0.4, 0], [0.03, 0.68, 0], 0.03, std(0x6a5a2a)); return g; }

  function berryScene(canvas, v) {
    const st = stage(canvas, { bg: 0x17402e, fog: null, stars: false, hemi: 1.05, moon: 1.15 }); const { scene } = st; let up;
    if (v === 'berries') {
      const a = banana(), b = tomato(), c = grapes(); a.position.set(-0.68, 0.45, 0); b.position.set(0.85, 0.42, 0); c.position.set(0, -0.38, 0.1); const all = [a, b, c]; scene.add(...all);
      up = (lt, d) => all.forEach((o, i) => { grow(o, smooth(prog(lt, d * (0.05 + i * 0.18), 0.5))); o.rotation.y = Math.sin(lt * 0.9 + i) * 0.35; }); st.label({ text: 'estas sí son bayas', screen: [540, 1000], t0: (d) => d * 0.5, color: COL.green, size: 44 });
    } else if (v === 'flower') {
      const s = strawberry(); s.g.rotation.x = 0.35; scene.add(s.g); const petals = new T.Group(); petals.position.set(0, 0.35, 0); scene.add(petals); const pm = std(0xfffaf0); for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; const p = ball(petals, 0.4, pm, [Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0], [1, 0.8, 0.14]); p.rotation.z = a; } const core = ball(petals, 0.27, std(0xf4d040), [0, 0, 0.1], [1, 1, 0.6]);
      up = (lt, d) => { const a = smooth(prog(lt, d * 0.3, d * 0.5)); petals.scale.setScalar(Math.max(0.001, 1 - a)); petals.visible = a < 0.99; core.rotation.z = lt; s.g.scale.setScalar(lerp(0.12, 1.1, a)); s.g.visible = a > 0.14; s.g.rotation.y = lt * 0.5; }; st.label({ text: 'la base de la flor crece', screen: [540, 1000], t0: (d) => d * 0.35, color: COL.gold, size: 42 });
    } else {
      const s = strawberry(); s.g.scale.setScalar(1.1); s.g.position.y = 0.1; scene.add(s.g); if (v === 'seeds') { s.g.scale.setScalar(1.15); }
      up = (lt) => { s.g.rotation.y = lt * 0.45; s.g.rotation.x = 0.12; if (v === 'seeds') s.seeds.forEach((b, i) => { const p = 1 + 0.75 * Math.max(0, Math.sin(lt * 3 + i * 0.7)); b.scale.set(0.8 * p, 1.35 * p, 0.8 * p); }); }; if (v === 'seeds') st.label({ text: 'cada puntito es un fruto', screen: [540, 1000], t0: (d) => d * 0.35, color: COL.gold, size: 42 }); if (v === 'outro') fade(st);
    }
    return shoot(st, up);
  }

  // ================================================================== TARDÍGRADO
  function bear() {
    const g = new T.Group(); const m = std(0xc8a27a, { roughness: 0.6 }), dark = std(0x8a6a4a); const body = []; [[-0.72, 0.3], [-0.42, 0.4], [-0.06, 0.44], [0.3, 0.41], [0.62, 0.33]].forEach(([x, r]) => body.push(ball(g, r, m, [x, 0, 0], [0.85, 1, 0.95])));
    const head = new T.Group(); head.position.set(0.95, 0, 0); g.add(head); ball(head, 0.25, m, [0, 0, 0]); const snout = mesh(head, new T.CylinderGeometry(0.09, 0.13, 0.16, 20), dark, [0.25, -0.03, 0]); snout.rotation.z = -PI / 2; [-1, 1].forEach((s) => ball(head, 0.035, basic(0x140e0a), [0.15, 0.1, s * 0.17]));
    const legs = []; [-0.6, -0.15, 0.28, 0.66].forEach((x, i) => [-1, 1].forEach((s) => { const p = new T.Group(); p.position.set(x, -0.22, s * 0.28); g.add(p); rod(p, [0, 0, 0], [0, -0.28, s * 0.06], 0.1, m); for (let c = -1; c <= 1; c++) { const cl = mesh(p, new T.ConeGeometry(0.022, 0.12, 8), dark, [c * 0.05, -0.38, s * 0.07]); cl.rotation.x = PI; } legs.push({ p, ph: i * 1.5 + (s > 0 ? PI : 0) }); }));
    const walk = (lt, a = 1) => { legs.forEach((l) => { l.p.rotation.z = Math.sin(lt * 4 + l.ph) * 0.42 * a; }); head.rotation.z = Math.sin(lt * 1.6) * 0.12 * a; g.rotation.z = Math.sin(lt * 4) * 0.02 * a; };
    return { g, walk };
  }
  function tun() { const g = new T.Group(); const m = std(0xb88a5a); ball(g, 0.46, m, [0, 0, 0], [1, 0.8, 0.95]); for (let i = -2; i <= 2; i++) { const t = mesh(g, new T.TorusGeometry(Math.sqrt(Math.max(0.02, 0.46 * 0.46 - (i * 0.15) ** 2)) * 0.93, 0.045, 10, 40), std(0x8a5f3a), [i * 0.15, 0, 0], [0.82, 1, 1]); t.rotation.y = PI / 2; } return g; }

  function bearScene(canvas, v) {
    const space = v === 'space'; const st = stage(canvas, { bg: space ? 0x03050d : 0x1e4a3a, fog: space ? null : [0x1e4a3a, 8, 24], stars: space, hemi: space ? 0.6 : 1.05, moon: 1.1 }); const { scene } = st; let up;
    const moss = () => { const r = rng(6); ground(scene, 0x2a6a34, -0.75); for (let i = 0; i < 90; i++) { const x = (r() - 0.5) * 6, z = -r() * 3.5 + 0.9, h = 0.12 + r() * 0.3; const c = mesh(scene, new T.ConeGeometry(0.05, h, 7), std(r() > 0.5 ? 0x5ab04a : 0x3a8a3a), [x, -0.75 + h / 2, z]); c.rotation.z = (r() - 0.5) * 0.4; } };
    if (space) {
      const e = ball(scene, 2.4, earthMat(), [1.4, -1.9, -4]); const t = tun(); t.scale.setScalar(1.3); scene.add(t); const sun = glowSprite(0xffe0a0, 3, 0.8); sun.position.set(-2.6, 2.2, -5); scene.add(sun); up = (lt) => { e.rotation.y = lt * 0.08; t.rotation.set(lt * 0.4, lt * 0.3, 0.3); t.position.y = 0.2 + Math.sin(lt * 0.8) * 0.1; }; st.label({ text: '10 días en el espacio', screen: [540, 1000], t0: (d) => d * 0.35, color: COL.blue, size: 44 });
    } else if (v === 'tun') {
      moss(); const b = bear(), t = tun(); t.position.y = -0.38; scene.add(b.g, t); up = (lt, d) => { const a = smooth(prog(lt, d * 0.25, d * 0.3)); b.walk(lt, 1 - a); b.g.scale.set(Math.max(0.001, 1 - a * 0.72), Math.max(0.001, 1 - a * 0.3), Math.max(0.001, 1 - a * 0.25)); b.g.position.y = lerp(-0.12, -0.38, a); b.g.visible = a < 0.97; grow(t, smooth(prog(lt, d * 0.45, d * 0.12))); }; st.label({ text: 'modo «barril»', screen: [540, 1000], t0: (d) => d * 0.5, color: COL.gold, size: 46 });
    } else if (v === 'limits') {
      const glass = std(0xf0f6fa, { transparent: true, opacity: 0.4, depthWrite: false }); const cols = [[-1.1, 0x4aa8ff, 0.18], [1.1, 0xff4a3a, 1]].map(([x, c, h]) => { const m = basic(c); ball(scene, 0.22, m, [x, -0.62, 0]); rod(scene, [x, -0.55, 0], [x, 0.62, 0], 0.15, glass); ball(scene, 0.15, glass, [x, 0.62, 0]); const g = new T.Group(); g.position.set(x, -0.6, 0); scene.add(g); rod(g, [0, 0, 0], [0, 1.2, 0], 0.085, m); return { g, h }; });
      const t = tun(); t.scale.setScalar(0.95); scene.add(t); up = (lt, d) => { const a = smooth(prog(lt, 0.2, d * 0.4)); cols.forEach((c) => { c.g.scale.y = lerp(0.55, c.h, a); }); t.rotation.y = lt * 0.4; t.position.y = Math.sin(lt * 1.3) * 0.05; }; st.label({ text: '−272 °C', screen: [225, 470], t0: (d) => d * 0.25, color: COL.blue, size: 42 }); st.label({ text: '149 °C', screen: [855, 470], t0: (d) => d * 0.45, color: '#ff8a7a', size: 42 }); st.label({ text: 'por poco tiempo', screen: [540, 1000], t0: (d) => d * 0.6, color: COL.white, size: 40 });
    } else {
      moss(); const b = bear(); b.g.position.y = -0.12; scene.add(b.g); if (v === 'size') { rod(scene, [-0.95, 0.62, 0.2], [1.2, 0.62, 0.2], 0.018, basic(0xffc94a)); [-0.95, 1.2].forEach((x) => rod(scene, [x, 0.54, 0.2], [x, 0.7, 0.2], 0.018, basic(0xffc94a))); st.label({ text: 'unos 0,5 mm', p: [0.12, 0.62, 0.2], t0: 0.4, color: COL.gold, size: 46, dy: 20 }); }
      up = (lt) => { b.walk(lt); b.g.position.x = v === 'size' ? 0 : Math.sin(lt * 0.4) * 0.15; b.g.rotation.y = v === 'size' ? 0 : -0.3; }; if (v === 'outro') fade(st);
    }
    return shoot(st, up, { y: 0.5 });
  }

  // ================================================================== FLAMENCO
  const PINK = new T.Color(0xff6f91), PALE = new T.Color(0xf4e4e0);
  function flamingo(color = 0xff6f91) {
    const g = new T.Group(); const m = std(color), dark = std(0x1c1c22), leg = std(0xe88a9a); ball(g, 0.36, m, [0, 0.25, 0], [1.35, 0.85, 0.8]); const tail = ball(g, 0.2, m, [-0.46, 0.3, 0], [1.2, 0.6, 0.6]); tail.rotation.z = -0.4; [-1, 1].forEach((s) => ball(g, 0.3, m, [-0.08, 0.28, s * 0.22], [1.3, 0.62, 0.3]));
    tube(g, [[0.36, 0.32, 0], [0.62, 0.42, 0], [0.6, 0.72, 0], [0.4, 0.9, 0], [0.42, 1.12, 0], [0.6, 1.16, 0]], 0.07, m); ball(g, 0.13, m, [0.62, 1.14, 0], [1.15, 0.95, 0.9]); [-1, 1].forEach((s) => ball(g, 0.022, basic(0x1a1a10), [0.68, 1.18, s * 0.105])); tube(g, [[0.72, 1.12, 0], [0.84, 1.08, 0], [0.88, 0.98, 0]], 0.045, std(0xf8e8d8)); ball(g, 0.05, dark, [0.885, 0.955, 0], [0.8, 1.5, 0.8]);
    const L = [-1, 1].map((s) => { const p = new T.Group(); p.position.set(0, 0.02, s * 0.1); g.add(p); const a = new T.Group(); p.add(a); rod(a, [0, 0, 0], [0, -0.5, 0], 0.028, leg); ball(a, 0.045, leg, [0, -0.5, 0]); const b = new T.Group(); b.position.y = -0.5; a.add(b); rod(b, [0, 0, 0], [0, -0.55, 0], 0.024, leg); ball(b, 0.07, leg, [0.04, -0.55, 0], [1.4, 0.25, 1]); return { a, b }; });
    return { g, m, tuck: (k) => { L[0].a.rotation.z = k * 0.5; L[0].b.rotation.z = -k * 2.3; } };
  }
  function flamingoScene(canvas, v) {
    const st = stage(canvas, { bg: 0x7ac0d4, fog: [0x8accd8, 8, 26], stars: false, hemi: 1.0, moon: 1.0 }); const { scene } = st; const w = ground(scene, 0x2a8aa4, -0.95); w.material.roughness = 0.2; let up;
    const F = flamingo(); F.g.scale.setScalar(0.86); F.g.position.y = -0.14; let extra = () => {}; scene.add(F.g);
    if (v === 'hook' || v === 'outro') { [[-1.35, -1.8, 0.8], [1.5, -2.4, 0.85], [-0.4, -3.6, 0.9]].forEach(([x, z, s], i) => { const f = flamingo(); f.g.position.set(x, -0.95 + 0.95 * s, z); f.g.scale.setScalar(s); f.g.rotation.y = i * 2.4; f.tuck(i % 2); scene.add(f.g); }); if (v === 'outro') fade(st); }
    if (v === 'chick') {
      F.g.position.x = -0.45; const c = new T.Group(); c.position.set(0.95, -0.95, 0.3); scene.add(c); const gm = std(0x9a9294); ball(c, 0.22, gm, [0, 0.42, 0], [1.2, 0.95, 0.95]); tube(c, [[0.16, 0.48, 0], [0.26, 0.62, 0], [0.22, 0.78, 0]], 0.05, gm); ball(c, 0.1, gm, [0.23, 0.82, 0]); const bk = mesh(c, new T.ConeGeometry(0.035, 0.14, 12), std(0x3a3638), [0.36, 0.8, 0]); bk.rotation.z = -PI / 2; [-1, 1].forEach((s) => { ball(c, 0.016, basic(0x111111), [0.28, 0.85, s * 0.085]); rod(c, [0, 0.28, s * 0.07], [0, 0.02, s * 0.07], 0.018, std(0x6a6062)); });
      extra = (lt) => { c.rotation.z = Math.sin(lt * 5) * 0.05; c.rotation.y = Math.sin(lt * 0.8) * 0.4; }; st.label({ text: 'nace grisáceo', p: [1.1, -0.05, 0.3], t0: 0.5, color: COL.white, size: 40, dy: 130 });
    }
    if (v === 'food') {
      F.g.position.x = -0.5; const sm = std(0xff7a4a), S = []; const r = rng(9); for (let i = 0; i < 9; i++) { const s = new T.Group(); tube(s, [[0, 0.12, 0], [0.1, 0.1, 0], [0.14, 0, 0], [0.08, -0.1, 0]], 0.035, sm); ball(s, 0.045, sm, [0, 0.12, 0]); rod(s, [-0.02, 0.14, 0], [-0.14, 0.2, 0], 0.007, sm); scene.add(s); S.push({ s, x: 0.55 + (i % 3) * 0.3, y: -0.55 + Math.floor(i / 3) * 0.42, w: r() * 6 }); }
      extra = (lt) => S.forEach((o) => { o.s.position.set(o.x + Math.sin(lt + o.w) * 0.05, o.y + Math.sin(lt * 1.7 + o.w) * 0.05, 0.4); o.s.rotation.z = Math.sin(lt * 2 + o.w) * 0.4; }); st.label({ text: 'carotenoides en su comida', screen: [540, 1000], t0: (d) => d * 0.35, color: COL.orange, size: 42 });
    }
    if (v === 'leg') { F.tuck(1); st.label({ text: '¿ahorra calor?', screen: [540, 1000], t0: (d) => d * 0.4, color: COL.gold, size: 46 }); }
    if (v === 'pale') { extra = (lt, d) => F.m.color.copy(PINK).lerp(PALE, smooth(prog(lt, d * 0.2, d * 0.5))); st.label({ text: 'sin carotenoides: pálido', screen: [540, 1000], t0: (d) => d * 0.45, color: COL.white, size: 42 }); }
    up = (lt, d) => { extra(lt, d); F.g.rotation.y = v === 'food' || v === 'chick' ? 0 : Math.sin(lt * 0.6) * 0.3; F.g.rotation.z = Math.sin(lt * 1.2) * 0.02; };
    return shoot(st, up, { y: 0.4 });
  }

  // ================================================================== ESTRELLA DE NEUTRONES
  function pulsar(scene, r) {
    const g = new T.Group(); scene.add(g); onGlow(ball(g, r, basic(0xbfe0ff))); g.add(glowSprite(0x6ab0ff, r * 5, 0.8)); const ax = new T.Group(); ax.rotation.z = 0.55; g.add(ax);
    [-1, 1].forEach((s) => { const c = onGlow(mesh(ax, new T.ConeGeometry(0.2, 1.3, 28, 1, true), basic(0x8fc8ff, { transparent: true, opacity: 0.28, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending }), [0, s * (r + 0.6), 0])); c.rotation.z = s > 0 ? PI : 0; });
    return g;
  }
  function neutronScene(canvas, v) {
    const city = v === 'city'; const st = stage(canvas, { bg: city ? 0x0a1024 : 0x04050e, fog: null, stars: true, hemi: 0.75, moon: 1.0 }); const { scene } = st; let up;
    if (v === 'collapse') {
      const s = onGlow(ball(scene, 1, basic(0xff8a3a))); const h = glowSprite(0xff6a20, 4.6, 0.7); scene.add(h); const n = onGlow(ball(scene, 0.12, basic(0xcfe6ff))); const nh = glowSprite(0x7ab8ff, 1, 0.9); scene.add(nh); const r = rng(2); const bits = Array.from({ length: 70 }, () => { const u = r() * 2 - 1, a = r() * PI * 2, q = Math.sqrt(1 - u * u); const b = glowSprite(r() > 0.5 ? 0xffb060 : 0xff6a4a, 0.22, 0); scene.add(b); return { b, d: [q * Math.cos(a), u, q * Math.sin(a)], v: 0.7 + r() * 0.9 }; });
      up = (lt, d) => { const t0 = d * 0.45, a = smooth(prog(lt, t0, 0.5)); const k = Math.max(0.001, (1 + Math.sin(lt * 2) * 0.02) * (1 - a)); s.scale.setScalar(k); h.scale.setScalar(4.6 * k + 0.001); s.visible = h.visible = a < 0.98; n.visible = nh.visible = a > 0.6; const e = Math.max(0, lt - t0 - 0.35); bits.forEach((o) => { o.b.position.set(...o.d.map((c) => c * (0.2 + e * o.v))); o.b.material.opacity = e > 0 ? clamp(1.1 - e * 0.28) : 0; }); }; st.label({ text: 'estrella gigante', screen: [540, 470], t0: 0.3, t1: (d) => d * 0.42, color: COL.orange, size: 42 });
    } else if (city) {
      const r = rng(12); ground(scene, 0x141c30, -0.95); for (let i = 0; i < 60; i++) { const hh = 0.08 + r() * 0.34, x = (r() - 0.5) * 4.4, z = -r() * 3 + 0.7; mesh(scene, new T.BoxGeometry(0.13, hh, 0.13), std(0x3a4a6a, { emissive: r() > 0.5 ? 0x4a3a10 : 0x101828 }), [x, -0.95 + hh / 2, z]); }
      const n = pulsar(scene, 0.62); n.position.y = 0.3; n.children[2].visible = false; rod(scene, [-0.62, -0.46, 0.4], [0.62, -0.46, 0.4], 0.016, basic(0xffc94a)); [-0.62, 0.62].forEach((x) => rod(scene, [x, -0.54, 0.4], [x, -0.38, 0.4], 0.016, basic(0xffc94a))); up = (lt) => { n.position.y = 0.3 + Math.sin(lt) * 0.03; }; st.label({ text: 'unos 20 km de ancho', screen: [540, 1000], t0: 0.5, color: COL.gold, size: 46 });
    } else if (v === 'box') {
      const bal = new T.Group(); scene.add(bal); const beam = new T.Group(); beam.position.y = 0.15; bal.add(beam); rod(beam, [-0.98, 0, 0], [0.98, 0, 0], 0.035, std(0xc8d0dc, { metalness: 0.4 })); rod(bal, [0, -0.95, 0], [0, 0.15, 0], 0.05, std(0x8a94a4)); mesh(bal, new T.CylinderGeometry(0.4, 0.45, 0.08, 30), std(0x8a94a4), [0, -0.95, 0]);
      const A = new T.Group(), B = new T.Group(); scene.add(A, B); mesh(A, new T.CylinderGeometry(0.4, 0.4, 0.04, 30), std(0xc8d0dc), [0, 0, 0]); mesh(B, new T.CylinderGeometry(0.46, 0.46, 0.04, 30), std(0xc8d0dc), [0, 0, 0]); mesh(A, new T.BoxGeometry(0.3, 0.12, 0.2), std(0xd8382e), [0, 0.09, 0]); mesh(A, new T.BoxGeometry(0.31, 0.05, 0.14), std(0xf4e0b8), [0, 0.09, 0.04]); const gl = glowSprite(0x7ab8ff, 0.9, 0.6); gl.position.y = 0.12; A.add(gl);
      const rk = mesh(B, new T.BoxGeometry(0.5, 0.42, 0.46), std(0x7a6a52, { flatShading: true }), [0, 0.23, 0]); rk.rotation.y = 0.4; const gr = mesh(B, new T.BoxGeometry(0.52, 0.06, 0.48), std(0x4a9a4a), [0, 0.46, 0]); gr.rotation.y = 0.4; const strings = [-1, 1].map(() => rod(scene, [0, 0, 0], [0, 0.55, 0], 0.012, basic(0xdfe8f4)));
      up = (lt) => { const a = Math.sin(lt * 1.5) * 0.07 * Math.exp(-lt * 0.25); beam.rotation.z = a; [[-1, A], [1, B]].forEach(([s, p], i) => { const x = s * 0.95 * Math.cos(a), y = 0.15 + s * 0.95 * Math.sin(a); p.position.set(x, y - 0.66, 0); strings[i].position.set(x, y - 0.3, i ? -0.3 : -0.3); }); }; st.label({ text: 'una caja de fósforos', screen: [300, 470], t0: 0.3, color: COL.blue, size: 36 }); st.label({ text: '≈ 3.000 millones de toneladas', screen: [540, 1005], t0: (d) => d * 0.4, color: COL.gold, size: 40 });
    } else {
      const n = pulsar(scene, v === 'spin' ? 0.34 : 0.4); up = (lt) => { n.rotation.y = lt * (v === 'spin' ? 4 : 1.2); }; if (v === 'spin') { st.label({ text: '716 vueltas por segundo', screen: [540, 470], t0: 0.4, color: COL.gold, size: 44 }); st.label({ text: '(aquí, en cámara lenta)', screen: [540, 1000], t0: (d) => d * 0.3, color: COL.white, size: 36 }); } if (v === 'outro') fade(st);
    }
    return shoot(st, up, { y: city ? 0.6 : 0.25 });
  }

  // ------------------------------------------------------------------ registro
  const reg = (pre, names, fn) => names.forEach((v) => window.VF.three.register(`${pre}_${v}`, (c) => fn(c, v), { full: true }));
  reg('bos', ['hook', 'spread', 'dogs', 'brain', 'outro'], yawnScene);
  reg('hip', ['hook', 'diaphragm', 'tadpole', 'record', 'outro'], hiccupScene);
  reg('fre', ['hook', 'seeds', 'flower', 'berries', 'outro'], berryScene);
  reg('tar', ['hook', 'size', 'tun', 'limits', 'space', 'outro'], bearScene);
  reg('fla', ['hook', 'chick', 'food', 'pale', 'leg', 'outro'], flamingoScene);
  reg('neu', ['hook', 'collapse', 'city', 'box', 'spin', 'outro'], neutronScene);
})();
