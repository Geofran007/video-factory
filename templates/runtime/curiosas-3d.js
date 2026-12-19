// Escenas 3D de la tanda 13: olfato del perro (olf_*), dedos arrugados (ded_*), día de Venus (ven_*), medusa inmortal
// (med_*), tiburones y árboles (tib_*) y años bisiestos (bis_*). Diseño propio con Three.js r149; solo depende de lt.
(() => {
  'use strict';
  const K = window.VF && window.VF.three && window.VF.three.kit;
  if (!K) return;
  const { T, PI, W, H, COL, clamp, smooth, lerp, prog, rng, stage, glowSprite, onGlow, tr } = K;

  K.addEN({
    'olores en el aire': 'smells in the air', 'tú': 'you', 'perro: unas 40 veces más': 'dog: about 40 times more',
    'tu zona de olfato: 10 cm²': 'your smell area: 10 cm²', 'la de algunos perros: 170 cm²': 'some dogs: 170 cm²',
    'mensajes de olor': 'scent messages',
    'solo en la piel mojada': 'only on wet skin', 'los vasos de sangre se encogen': 'blood vessels shrink', 'la piel se hunde': 'the skin sinks in',
    'nervio sano: se arruga': 'healthy nerve: wrinkles', 'nervio dañado: liso': 'damaged nerve: smooth', 'surcos que sacan el agua': 'grooves that drain water',
    'como una llanta': 'like a tire', '20 % menos de fuerza': '20% less force',
    'Venus': 'Venus', 'Tierra': 'Earth', 'una vuelta al Sol: 225 días': 'one trip around the Sun: 225 days', 'un giro completo: 243 días': 'one full spin: 243 days',
    'gira al revés': 'it spins backwards', '464 °C': '464 °C', 'el planeta más caliente': 'the hottest planet',
    'medusa adulta': 'adult jellyfish', 'pólipo': 'polyp', 'unos 4,5 mm': 'about 4.5 mm', 'vuelve a empezar': 'it starts over', 'nueva colonia': 'new colony',
    'un pez sí puede comérsela': 'a fish can still eat it',
    'parientes de los tiburones: 439 millones': 'shark relatives: 439 million', 'primeros árboles: 385 millones': 'first trees: 385 million',
    'tiburones modernos: 200 millones': 'modern sharks: 200 million', 'hoy': 'today', 'Wattieza: 8 metros': 'Wattieza: 8 meters',
    'tiburón de Groenlandia': 'Greenland shark', 'unos 392 años (estimado)': 'about 392 years (estimate)',
    'faltan casi 6 horas': 'almost 6 hours short', '365 días': '365 days', '4 años × casi 6 horas': '4 years × almost 6 hours', '≈ 1 día más': '≈ 1 extra day',
    '1900: no': '1900: no', '2000: sí': '2000: yes', '2100: no': '2100: no', 'del 4 al 15 de octubre': 'from October 4 to 15',
    'FEBRERO': 'FEBRUARY', 'OCTUBRE 1582': 'OCTOBER 1582', 'AÑO': 'YEAR',
  });

  const fade = (st) => { st.overlay = (ctx, lt, dur) => { const a = smooth(prog(lt, dur * 0.5, dur * 0.45)); ctx.fillStyle = `rgba(0,0,0,${a.toFixed(3)})`; ctx.fillRect(0, 0, W, H); }; };
  const std = (color, extra = {}) => new T.MeshStandardMaterial({ color, roughness: 0.75, ...extra });
  const basic = (color, extra = {}) => new T.MeshBasicMaterial({ color, ...extra });
  const mesh = (parent, geo, mat, pos = [0, 0, 0], scale = null) => { const m = new T.Mesh(geo, mat); m.position.set(...pos); if (scale) m.scale.set(...scale); parent.add(m); return m; };
  const ball = (parent, r, mat, pos, scale) => mesh(parent, new T.SphereGeometry(r, 28, 20), mat, pos, scale);
  const ground = (scene, color, y = 0) => { const g = mesh(scene, new T.PlaneGeometry(80, 80), std(color, { roughness: 1 }), [0, y, 0]); g.rotation.x = -PI / 2; return g; };
  // Cilindro entre dos puntos.
  const rod = (parent, a, b, r, mat) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A); const m = mesh(parent, new T.CylinderGeometry(r, r, d.length(), 14), mat, A.add(B).multiplyScalar(0.5).toArray()); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); return m; };
  const tube = (parent, pts, r, mat) => mesh(parent, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))), 40, r, 10, false), mat);

  // ================================================================== OLFATO DEL PERRO
  function dog(color = 0xc98a4a, ear = 0x7a4a24) {
    const g = new T.Group(); const fur = std(color), dark = std(ear), light = std(0xf0d8b4);
    ball(g, 0.5, fur, [-0.15, 0.95, 0], [1.5, 0.85, 0.8]); ball(g, 0.4, fur, [0.5, 1.02, 0], [0.9, 1, 0.9]);
    [[0.6, 0.2], [0.6, -0.2], [-0.65, 0.2], [-0.65, -0.2]].forEach(([x, z]) => { rod(g, [x, 0.08, z], [x, 0.9, z], 0.1, fur); ball(g, 0.12, light, [x + 0.05, 0.07, z], [1.25, 0.6, 1]); });
    const neck = new T.Group(); neck.position.set(0.72, 1.2, 0); g.add(neck);
    rod(neck, [-0.1, -0.15, 0], [0.22, 0.3, 0], 0.2, fur);
    const head = new T.Group(); head.position.set(0.3, 0.42, 0); neck.add(head);
    ball(head, 0.32, fur, [0, 0, 0]); ball(head, 0.2, light, [0.32, -0.08, 0], [1.35, 0.8, 0.85]); ball(head, 0.085, std(0x1a1414, { roughness: 0.25 }), [0.58, -0.02, 0]);
    [-1, 1].forEach((s) => { const e = ball(head, 0.2, dark, [-0.08, 0.0, s * 0.3], [0.6, 1.25, 0.28]); e.rotation.x = -s * 0.2; ball(head, 0.048, basic(0x1a1210), [0.24, 0.11, s * 0.17]); ball(head, 0.015, basic(0xffffff), [0.28, 0.13, s * 0.175]); });
    const tail = new T.Group(); tail.position.set(-0.85, 1.1, 0); g.add(tail); rod(tail, [0, 0, 0], [-0.4, 0.45, 0], 0.07, fur);
    return { g, neck, head, tail };
  }

  function smellScene(canvas, variant) {
    const st = stage(canvas, { bg: 0x10253a, fog: [0x10253a, 14, 40], stars: false, hemi: 1.0, moon: 1.15 });
    const { scene, camera } = st;
    const flat = variant === 'receptors' || variant === 'area';
    let D = null; const puffs = [], dots = [];
    if (!flat) {
      ground(scene, 0x3f7a4a);
      D = dog(); D.g.position.set(-0.3, 0.15, 0); D.g.scale.setScalar(0.8); scene.add(D.g);
      const cols = [0xffc94a, 0xff7ab8, 0x6ee0ff, 0x8aff8a], r = rng(4);
      for (let i = 0; i < 42; i++) puffs.push({ s: glowSprite(cols[i % 4], 0.22, 0.8), ph: r(), y: r() * 1.5, z: (r() - 0.5) * 1.6, w: r() * 6 });
      puffs.forEach((p) => scene.add(p.s));
      if (variant === 'hook') st.label({ text: 'olores en el aire', screen: [790, 1000], t0: (d) => d * 0.35, color: COL.gold, size: 40 });
      if (variant === 'messages') {
        rod(scene, [1.35, 0, -0.4], [1.35, 1.5, -0.4], 0.12, std(0x8a6a4a));
        ball(scene, 0.17, std(0x8a6a4a), [1.35, 1.5, -0.4]);
        cols.slice(0, 3).forEach((c, i) => { const t = onGlow(mesh(scene, new T.TorusGeometry(0.22, 0.035, 10, 40), basic(c), [1.35, 0.4 + i * 0.36, -0.4])); t.rotation.x = PI / 2; });
        st.label({ text: 'mensajes de olor', p: [1.35, 1.6, -0.4], t0: 0.5, color: COL.gold, size: 42, dy: 110 });
      }
      if (variant === 'outro') fade(st);
    } else if (variant === 'receptors') {
      // 1 punto frente a 40 puntos: la proporción de receptores.
      onGlow(ball(scene, 0.075, basic(0x8fd0ff), [-1.15, 1.3, 0]));
      for (let i = 0; i < 40; i++) { const b = onGlow(ball(scene, 0.075, basic(0xffc94a), [0.1 + (i % 5) * 0.3, 2.3 - Math.floor(i / 5) * 0.215, 0])); dots.push(b); }
      st.label({ text: 'tú', p: [-1.15, 1.3, 0], t0: 0.3, color: COL.blue, size: 46, dy: 130 });
      st.label({ text: 'perro: unas 40 veces más', screen: [600, 1000], t0: (d) => d * 0.35, color: COL.gold, size: 42 });
    } else {
      // Superficies a escala: 10 cm² frente a 170 cm² (lado √17 ≈ 4,12 veces mayor).
      const s = 0.5; dots.push(mesh(scene, new T.BoxGeometry(s * 4.12, s * 4.12, 0.12), std(0xe0909a), [0.28, 1.45, -0.1]));
      mesh(scene, new T.BoxGeometry(s, s, 0.16), std(0x8fd0ff, { emissive: 0x20405a }), [-1.3, 0.67, 0]);
      st.label({ text: 'la de algunos perros: 170 cm²', screen: [580, 450], t0: (d) => d * 0.4, color: COL.orange, size: 38 });
      st.label({ text: 'tu zona de olfato: 10 cm²', screen: [330, 1005], t0: 0.3, color: COL.blue, size: 38 });
    }
    return (lt, dur) => {
      const k = smooth(clamp(lt / dur));
      if (D) {
        D.neck.rotation.z = (variant === 'outro' ? 0 : -0.45) + Math.sin(lt * 7) * 0.035; D.tail.rotation.x = Math.sin(lt * 9) * 0.5;
        const n = new T.Vector3(); D.g.updateMatrixWorld(true); D.head.localToWorld(n.set(0.62, -0.02, 0));
        puffs.forEach((p) => {
          const u = (p.ph + lt * 0.28) % 1, e = u * u;
          p.s.position.set(lerp(2.6, n.x, e), lerp(0.2 + p.y, n.y, e) + Math.sin(lt * 2 + p.w) * 0.1 * (1 - u), lerp(p.z, n.z, e));
          p.s.material.opacity = 0.85 * Math.sin(u * PI);
        });
        camera.position.set(lerp(0.9, 0.5, k), 1.9, lerp(7.4, 6.4, k)); camera.lookAt(0.35, 1.05, 0);
      } else {
        dots.forEach((d, i) => d.scale.setScalar(Math.max(0.001, smooth(prog(lt, variant === 'receptors' ? 0.6 + i * 0.05 : 0.8, 0.5)))));
        camera.position.set(lerp(-0.25, 0.25, k), 1.5, 7); camera.lookAt(0, 1.4, 0);
      }
      st.draw(lt, dur);
    };
  }

  // ================================================================== DEDOS ARRUGADOS
  const SKIN = 0xe8b08c;
  // Yema de dedo vertical con arrugas (surcos oscuros ondulados) cuya profundidad va de 0 a 1.
  function finger(len = 1.7, r = 0.42) {
    const g = new T.Group(); const skin = std(SKIN, { roughness: 0.55 });
    mesh(g, new T.CylinderGeometry(r, r * 1.04, len, 36), skin, [0, len / 2, 0]); const tip = ball(g, r, skin, [0, len, 0], [1, 1.05, 0.95]);
    const gm = std(0xa8644c, { transparent: true, opacity: 0 }); const lines = [];
    for (let i = -3; i <= 3; i++) {
      const x = i * r * 0.23, pts = [];
      for (let j = 0; j <= 12; j++) { const y = len * 0.42 + j / 12 * (len * 0.58 + r * 0.55); const xx = x * (1 - 0.35 * Math.max(0, (y - len) / r)) + Math.sin(j * 1.1 + i * 0.55) * 0.024; const rr = y > len ? Math.sqrt(Math.max(0.01, r * r - ((y - len) / 1.05) ** 2)) * 0.98 : r; pts.push([xx, y, Math.sqrt(Math.max(0.004, rr * rr - xx * xx))]); }
      lines.push(tube(g, pts, 0.021, gm));
    }
    const wrinkle = (a) => { gm.opacity = a; lines.forEach((l) => { l.visible = a > 0.01; }); };
    wrinkle(0);
    return { g, wrinkle, tip, skin };
  }

  function waterPlane(scene, y = 0, opacity = 0.55) { const w = mesh(scene, new T.PlaneGeometry(60, 60, 1, 1), std(0x2a8ac8, { transparent: true, opacity, roughness: 0.15, metalness: 0.2 }), [0, y, 0]); w.rotation.x = -PI / 2; return w; }

  function fingerScene(canvas, variant) {
    const st = stage(canvas, { bg: 0x12324a, fog: [0x12324a, 14, 40], stars: false, hemi: 1.05, moon: 1.0 });
    const { scene, camera } = st;
    const F = []; let extra = null;
    if (variant === 'hook' || variant === 'outro') {
      waterPlane(scene, 0.35);
      [[-0.95, 1.15, 0.3], [-0.33, 1.5, 0.33], [0.32, 1.42, 0.32], [0.93, 1.1, 0.28]].forEach(([x, len, r]) => { const f = finger(len, r); f.g.position.set(x, 0.2, 0); f.g.rotation.z = -x * 0.1; scene.add(f.g); F.push({ f, w: (lt, d) => smooth(prog(lt, d * 0.2, d * 0.6)) }); });
      const r = rng(7); const drops = []; for (let i = 0; i < 14; i++) { const b = ball(scene, 0.045, std(0xbfe6ff, { transparent: true, opacity: 0.8, roughness: 0.1 })); drops.push({ b, x: (r() - 0.5) * 2.4, ph: r() }); }
      extra = (lt) => drops.forEach((d) => { const u = (d.ph + lt * 0.35) % 1; d.b.position.set(d.x, lerp(2, 0.35, u), 0.45); d.b.material.opacity = u > 0.92 ? 0 : 0.8; });
      if (variant === 'hook') st.label({ text: 'solo en la piel mojada', screen: [540, 1000], t0: (d) => d * 0.45, color: COL.blue, size: 42 });
      else fade(st);
    } else if (variant === 'vessel') {
      const f = finger(1.5, 0.6); f.g.position.y = 0.15; f.skin.transparent = true; f.skin.opacity = 0.42; f.skin.depthWrite = false; scene.add(f.g);
      const red = std(0xe0303a, { emissive: 0x501014 }); const vs = [-0.25, 0, 0.25].map((x, i) => { const g = new T.Group(); g.position.set(x, 0.2, 0.1); scene.add(g); rod(g, [0, 0, 0], [0, 1.4 + (i === 1 ? 0.2 : 0), 0], 0.09, red); return g; });
      F.push({ f, w: (lt, d) => smooth(prog(lt, d * 0.35, d * 0.45)) });
      extra = (lt, d) => { const a = smooth(prog(lt, d * 0.25, d * 0.45)); vs.forEach((v) => { const s = lerp(1.15, 0.42, a); v.scale.set(s, 1, s); }); f.g.scale.set(lerp(1, 0.94, a), 1, lerp(1, 0.94, a)); };
      st.label({ text: 'los vasos de sangre se encogen', screen: [540, 450], t0: 0.5, color: '#ff8a7a', size: 40 });
      st.label({ text: 'la piel se hunde', screen: [540, 1000], t0: (d) => d * 0.5, color: COL.gold, size: 42 });
    } else if (variant === 'nerve') {
      [-0.85, 0.85].forEach((x, i) => {
        const f = finger(1.6, 0.46); f.g.position.set(x, 0.25, 0); scene.add(f.g); F.push({ f, w: (lt, d) => (i ? 0 : smooth(prog(lt, d * 0.25, d * 0.4))) });
        const pts = [[x, -0.9, 0.6], [x + 0.05, -0.3, 0.62], [x - 0.04, 0.3, 0.56], [x, 0.85, 0.52]];
        tube(scene, i ? [[x, -0.9, 0.6], [x + 0.05, -0.55, 0.62]].concat([[x, -0.4, 0.62]]) : pts, 0.045, std(0xffd24a, { emissive: 0x6a5010 }));
        if (i) tube(scene, [[x + 0.08, -0.05, 0.6], [x - 0.04, 0.35, 0.56], [x, 0.85, 0.52]], 0.045, std(0x7a7a80));
      });
      const pulse = glowSprite(0xffe07a, 0.5, 1); scene.add(pulse);
      extra = (lt) => { const u = (lt * 0.7) % 1; pulse.position.set(-0.85, lerp(-0.9, 0.85, u), 0.66); pulse.material.opacity = Math.sin(u * PI); };
      st.label({ text: 'nervio sano: se arruga', screen: [275, 1000], t0: 0.4, color: COL.gold, size: 34 });
      st.label({ text: 'nervio dañado: liso', screen: [805, 1000], t0: (d) => d * 0.4, color: COL.white, size: 34 });
    } else {
      const f = finger(1.3, 0.44); f.g.position.set(-0.85, 0.35, 0); scene.add(f.g); F.push({ f, w: () => 1 });
      const tire = new T.Group(); tire.position.set(0.75, 1.25, 0); tire.scale.setScalar(0.8); tire.rotation.y = -0.75; scene.add(tire);
      const rub = std(0x22252c, { roughness: 0.9 }); const t = mesh(tire, new T.TorusGeometry(0.58, 0.27, 20, 60), rub); t.scale.z = 1.25; mesh(tire, new T.CylinderGeometry(0.34, 0.34, 0.3, 30), std(0xb8c0cc, { metalness: 0.5, roughness: 0.35 })).rotation.x = PI / 2;
      for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2; const b = mesh(tire, new T.BoxGeometry(0.07, 0.1, 0.46), std(0x3a3f4a), [Math.cos(a) * 0.83, Math.sin(a) * 0.83, 0]); b.rotation.z = a; }
      const r = rng(9), drops = []; for (let i = 0; i < 12; i++) { const b = ball(scene, 0.04, std(0x8fd8ff, { transparent: true, opacity: 0.9, roughness: 0.1 })); drops.push({ b, c: (i % 7 - 3) * 0.1, ph: r() }); }
      extra = (lt) => { tire.rotation.z = -lt * 0.9; drops.forEach((d) => { const u = (d.ph + lt * 0.4) % 1; d.b.position.set(-0.85 + d.c, lerp(1.75, 0.7, u), Math.sqrt(Math.max(0.02, 0.46 * 0.46 - d.c * d.c)) + 0.02); }); };
      st.label({ text: 'surcos que sacan el agua', screen: [640, 450], t0: 0.3, color: COL.blue, size: 36 });
      st.label({ text: variant === 'grip' ? 'como una llanta' : '20 % menos de fuerza', screen: [620, 1000], t0: (d) => d * 0.35, color: COL.gold, size: 44 });
    }
    return (lt, dur) => {
      const k = smooth(clamp(lt / dur));
      F.forEach(({ f, w }) => f.wrinkle(w(lt, dur))); if (extra) extra(lt, dur);
      camera.position.set(lerp(-0.5, 0.5, k), 1.7, lerp(6.6, 6.0, k)); camera.lookAt(0, 1.2, 0);
      st.draw(lt, dur);
    };
  }

  // ================================================================== VENUS
  const tex = {};
  function bandTex(key, base, bands, seed) {
    if (tex[key]) return tex[key];
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 512, 256);
    const r = rng(seed);
    for (let i = 0; i < 70; i++) { g.strokeStyle = bands[i % bands.length]; g.lineWidth = 3 + r() * 11; g.beginPath(); const y = r() * 256, a = 4 + r() * 10, n = 1 + Math.floor(r() * 3), p = r() * 6; for (let x = 0; x <= 512; x += 8) g.lineTo(x, y + Math.sin(x / 512 * PI * 2 * n + p) * a); g.stroke(); }
    return (tex[key] = new T.CanvasTexture(c));
  }
  function earthTex() {
    if (tex.earth) return tex.earth;
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#1f6fc0'; g.fillRect(0, 0, 512, 256); const r = rng(21);
    for (let i = 0; i < 11; i++) { g.fillStyle = i % 3 ? '#4a9a50' : '#b8a060'; const x = 40 + r() * 430, y = 50 + r() * 150; for (let j = 0; j < 9; j++) { g.beginPath(); g.ellipse(x + (r() - 0.5) * 60, y + (r() - 0.5) * 46, 10 + r() * 20, 8 + r() * 14, r() * 3, 0, 7); g.fill(); } }
    g.fillStyle = '#eef4fa'; g.fillRect(0, 0, 512, 14); g.fillRect(0, 242, 512, 14);
    return (tex.earth = new T.CanvasTexture(c));
  }
  const venusMat = () => new T.MeshStandardMaterial({ map: bandTex('venus', '#d8a85a', ['rgba(250,225,160,.5)', 'rgba(180,120,50,.45)', 'rgba(240,200,120,.5)', 'rgba(150,95,40,.35)'], 5), roughness: 0.9 });
  const earthMat = () => new T.MeshStandardMaterial({ map: earthTex(), roughness: 0.8 });
  function sunAt(scene, r, pos) { const s = onGlow(ball(scene, r, basic(0xffc040), pos)); const h = glowSprite(0xff9a30, r * 6, 0.75); h.position.set(...pos); scene.add(h); return s; }
  // Flecha curva de giro alrededor del eje Y; dir = ±1.
  function spinArrow(parent, r, color, dir) {
    const g = new T.Group(); parent.add(g); const m = basic(color); const t = mesh(g, new T.TorusGeometry(r, 0.03, 10, 50, PI * 0.7), m); t.rotation.x = PI / 2; t.rotation.z = 0.15 * PI;
    const a = dir > 0 ? 0.15 * PI : 0.85 * PI; const c = mesh(g, new T.ConeGeometry(0.12, 0.3, 14), m, [Math.cos(a) * r, 0, Math.sin(a) * r]);
    c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(Math.sin(a) * dir, 0, -Math.cos(a) * dir)); onGlow(g); return g;
  }
  const ringLine = (scene, r, color = 0x5a78a8) => { const l = new T.Line(new T.BufferGeometry().setFromPoints(Array.from({ length: 129 }, (_, i) => new T.Vector3(Math.cos(i / 64 * PI) * r, 0, Math.sin(i / 64 * PI) * r))), new T.LineBasicMaterial({ color })); scene.add(l); return l; };

  function venusScene(canvas, variant) {
    const hot = variant === 'hot';
    const st = stage(canvas, { bg: hot ? 0xb8662a : 0x05070f, fog: hot ? [0xc8783a, 6, 26] : null, stars: !hot, hemi: hot ? 1.1 : 0.45, moon: hot ? 0.9 : 1.3 });
    const { scene, camera } = st; let up = () => {};
    if (variant === 'orbit') {
      sunAt(scene, 0.34, [0, 0, 0]); ringLine(scene, 1.55);
      const v = new T.Group(); scene.add(v); const s = ball(v, 0.25, venusMat()); const pin = onGlow(rod(s, [0, 0, 0], [0.4, 0, 0], 0.03, basic(0x8fd0ff)));
      const trail = []; for (let i = 0; i < 60; i++) { const d = onGlow(ball(scene, 0.03, basic(0xffc94a), [Math.cos(-i / 60 * PI * 2) * 1.55, 0, Math.sin(-i / 60 * PI * 2) * 1.55])); trail.push(d); }
      // Una órbita (224,7 d) equivale a 0,925 de giro propio, en sentido contrario.
      up = (lt, dur) => { const u = clamp(prog(lt, 0.2, dur * 0.8)); const a = -u * PI * 2; v.position.set(Math.cos(a) * 1.55, 0, Math.sin(a) * 1.55); s.rotation.y = -u * PI * 2 * (224.7 / 243); trail.forEach((d, i) => { d.visible = i / 60 < u; }); pin.visible = true; };
      st.label({ text: 'una vuelta al Sol: 225 días', screen: [540, 460], t0: 0.4, color: COL.gold, size: 40 });
      st.label({ text: 'un giro completo: 243 días', screen: [540, 1000], t0: (d) => d * 0.4, color: COL.blue, size: 40 });
    } else if (variant === 'reverse') {
      const e = ball(scene, 0.56, earthMat(), [-0.85, 0, 0]), v = ball(scene, 0.53, venusMat(), [0.85, 0, 0]);
      const ga = new T.Group(), gv = new T.Group(); ga.position.set(-0.85, 0, 0); gv.position.set(0.85, 0, 0); ga.rotation.x = gv.rotation.x = 0.35; scene.add(ga, gv); spinArrow(ga, 0.72, 0x8fd0ff, 1); spinArrow(gv, 0.72, 0xff9a3c, -1);
      up = (lt) => { e.rotation.y = lt * 0.9; v.rotation.y = -lt * 0.35; };
      st.label({ text: 'Tierra', p: [-0.85, 0.56, 0], t0: 0.3, color: COL.blue, size: 42, dy: 120 }); st.label({ text: 'Venus', p: [0.85, 0.54, 0], t0: 0.5, color: COL.gold, size: 42, dy: 120 });
      st.label({ text: 'gira al revés', screen: [740, 1000], t0: (d) => d * 0.4, color: COL.gold, size: 44 });
    } else if (hot) {
      ground(scene, 0x7a3e1c, -1.1); const r = rng(6);
      for (let i = 0; i < 34; i++) { const s = 0.15 + r() * 0.5; const m = mesh(scene, new T.DodecahedronGeometry(s), std(0x5a2c16, { flatShading: true }), [(r() - 0.5) * 9, -1.1 + s * 0.2, -r() * 8 + 1]); m.rotation.set(r() * 3, r() * 3, r()); }
      const vol = mesh(scene, new T.ConeGeometry(2.4, 2, 9), std(0x6a3418, { flatShading: true }), [2.2, -0.2, -7]); vol.rotation.y = 0.4;
      const glass = std(0xf4f0ea, { transparent: true, opacity: 0.5, roughness: 0.1, depthWrite: false }); const merc = basic(0xff3a2a);
      ball(scene, 0.27, merc, [0, -0.22, 0.6]); rod(scene, [0, -0.15, 0.6], [0, 1.1, 0.6], 0.18, glass); ball(scene, 0.18, glass, [0, 1.1, 0.6]); const col = new T.Group(); col.position.set(0, -0.2, 0.6); scene.add(col); rod(col, [0, 0, 0], [0, 1, 0], 0.1, merc);
      for (let i = 0; i < 6; i++) rod(scene, [0.18, 0.1 + i * 0.19, 0.65], [0.32, 0.1 + i * 0.19, 0.65], 0.015, basic(0x2a1408));
      const haze = Array.from({ length: 8 }, (_, i) => { const s = glowSprite(0xffb060, 3.5, 0.18); s.position.set((i - 4) * 1.2, 0.8 + (i % 3) * 0.5, -3); scene.add(s); return s; });
      up = (lt, dur) => { col.scale.y = lerp(0.25, 1.25, smooth(prog(lt, 0.2, dur * 0.5))); haze.forEach((h, i) => { h.position.x = (i - 4) * 1.2 + Math.sin(lt * 0.3 + i) * 0.6; }); };
      st.label({ text: '464 °C', screen: [780, 560], t0: (d) => d * 0.35, color: '#ff8a5a', size: 60 }); st.label({ text: 'el planeta más caliente', screen: [540, 1000], t0: (d) => d * 0.55, color: COL.gold, size: 42 });
    } else {
      const v = ball(scene, 1.15, venusMat()); const halo = glowSprite(0xffd890, 4.2, 0.28); halo.position.z = -1; scene.add(halo); sunAt(scene, 0.3, [-2.1, 1.6, -5]);
      up = (lt) => { v.rotation.y = -lt * 0.1; };
      if (variant === 'hook') st.label({ text: 'Venus', p: [0, 1.1, 0], t0: 0.3, color: COL.gold, size: 50, dy: 100 }); else fade(st);
    }
    return (lt, dur) => {
      const k = smooth(clamp(lt / dur)); up(lt, dur);
      if (variant === 'orbit') camera.position.set(0, 4.6, 6.4); else camera.position.set(lerp(-0.3, 0.3, k), hot ? 0.8 : 0.5, lerp(7, 6.2, k));
      camera.lookAt(0, hot ? 0.3 : 0, 0); st.draw(lt, dur);
    };
  }

  // ================================================================== MEDUSA INMORTAL
  function jelly(n = 16) {
    const g = new T.Group(); const bell = new T.Group(); g.add(bell);
    const glass = new T.MeshStandardMaterial({ color: 0xbfe4ff, transparent: true, opacity: 0.42, roughness: 0.1, side: T.DoubleSide, depthWrite: false });
    mesh(bell, new T.SphereGeometry(0.6, 36, 20, 0, PI * 2, 0, PI * 0.56), glass, [0, 0, 0], [1, 1.25, 1]);
    const core = ball(bell, 0.2, std(0xe0443a, { emissive: 0x6a1410 }), [0, 0.28, 0], [1, 1.35, 1]); const halo = glowSprite(0xff6a5a, 1.1, 0.5); halo.position.y = 0.28; bell.add(halo);
    const rim = mesh(bell, new T.TorusGeometry(0.59, 0.025, 8, 50), std(0xf4fbff, { emissive: 0x4a7a9a }), [0, -0.12, 0]); rim.rotation.x = PI / 2;
    const tm = std(0xe8f6ff, { transparent: true, opacity: 0.75 }); const ten = [];
    for (let i = 0; i < n; i++) { const a = i / n * PI * 2; const p = new T.Group(); p.position.set(Math.cos(a) * 0.58, -0.12, Math.sin(a) * 0.58); p.rotation.y = -a; g.add(p); tube(p, [[0, 0, 0], [0.12, -0.35, 0], [0.05, -0.7, 0.03], [0.14, -1.05, 0]], 0.016, tm); ten.push({ p, a }); }
    const update = (lt) => { const s = Math.sin(lt * 3.2); bell.scale.set(1 - s * 0.07, 1 + s * 0.06, 1 - s * 0.07); ten.forEach((t) => { t.p.rotation.z = 0.12 + s * 0.12 + Math.sin(lt * 1.6 + t.a * 2) * 0.06; }); };
    return { g, core, update };
  }
  function polyp(h = 0.9) {
    const g = new T.Group(); const m = std(0xf0a878); tube(g, [[0, 0, 0], [0.05, h * 0.4, 0], [-0.03, h * 0.75, 0], [0, h, 0]], 0.05, m); ball(g, 0.13, std(0xe87a5a), [0, h, 0], [1, 1.35, 1]);
    for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; rod(g, [Math.cos(a) * 0.09, h + 0.05, Math.sin(a) * 0.09], [Math.cos(a) * 0.32, h + 0.24, Math.sin(a) * 0.32], 0.014, std(0xffe0c8)); }
    return g;
  }
  function bubbles(scene, n = 30, seed = 2) { const r = rng(seed), m = basic(0xbfe8ff, { transparent: true, opacity: 0.35 }), a = []; for (let i = 0; i < n; i++) a.push({ b: ball(scene, 0.02 + r() * 0.04, m), x: (r() - 0.5) * 6, y: r() * 6, z: -r() * 4, v: 0.2 + r() * 0.4 }); return (lt) => a.forEach((o) => o.b.position.set(o.x + Math.sin(lt + o.y) * 0.1, -2 + ((o.y + lt * o.v) % 6), o.z)); }

  function jellyScene(canvas, variant) {
    const st = stage(canvas, { bg: 0x052a44, fog: [0x052a44, 8, 26], stars: false, hemi: 1.0, moon: 1.1 });
    const { scene, camera } = st; const bub = bubbles(scene); let up;
    const J = jelly();
    if (variant === 'size') {
      const f = finger(1.5, 0.6); f.g.position.set(-0.75, -1.0, 0); scene.add(f.g); f.wrinkle(0); ball(scene, 0.36, std(0xf8d8cc, { roughness: 0.2 }), [-0.75, 0.5, 0.42], [1, 1.35, 0.6]); J.g.scale.setScalar(0.42); J.g.position.set(0.75, 0.5, 0); scene.add(J.g);
      rod(scene, [0.48, -0.15, 0.2], [1.02, -0.15, 0.2], 0.018, basic(0xffc94a)); [0.48, 1.02].forEach((x) => rod(scene, [x, -0.23, 0.2], [x, -0.07, 0.2], 0.018, basic(0xffc94a)));
      st.label({ text: 'unos 4,5 mm', p: [0.75, -0.15, 0.2], t0: 0.5, color: COL.gold, size: 46, dy: -150 }); up = () => {};
    } else if (variant === 'cycle') {
      J.g.scale.setScalar(0.6); J.g.position.set(0, 0.62, 0); scene.add(J.g); const P = new T.Group(); P.position.set(0, -0.95, 0); P.scale.setScalar(0.75); scene.add(P); [-0.35, 0, 0.35].forEach((x, i) => { const p = polyp(0.6 + (i === 1 ? 0.2 : 0)); p.position.x = x; P.add(p); });
      // Dos flechas: crecer (derecha) y volver atrás (izquierda), que se encienden por turnos.
      const arc = (s, c) => { const g = new T.Group(); scene.add(g); const m = basic(c, { transparent: true }); tube(g, [[s * 0.75, -0.6, 0], [s * 1.2, -0.1, 0], [s * 1.15, 0.45, 0], [s * 0.8, 0.82, 0]], 0.04, m); const up1 = s > 0; const tip = up1 ? [0.74, 0.9, 0] : [-0.68, -0.68, 0]; const d = up1 ? new T.Vector3(-0.6, 0.8, 0) : new T.Vector3(0.65, -0.76, 0); const cn = mesh(g, new T.ConeGeometry(0.12, 0.28, 14), m, tip); cn.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); onGlow(g); return m; };
      const a = arc(1, 0x8fd0ff), b = arc(-1, 0xffc94a); up = (lt) => { const s = Math.sin(lt * 1.8); a.opacity = 0.45 + 0.55 * clamp(s); b.opacity = 0.45 + 0.55 * clamp(-s); };
      st.label({ text: 'medusa adulta', screen: [600, 750], t0: 0.3, color: COL.blue, size: 34 }); st.label({ text: 'pólipo', screen: [840, 960], t0: 0.6, color: COL.orange, size: 38 }); st.label({ text: 'vuelve a empezar', screen: [235, 630], t0: (d) => d * 0.45, color: COL.gold, size: 34 });
    } else if (variant === 'polyp') {
      ground(scene, 0x4a5a5e, -0.95); J.g.position.set(0, 1, 0); scene.add(J.g); const ps = [-0.8, -0.4, 0, 0.42, 0.85].map((x, i) => { const p = polyp(0.7 + (i % 2) * 0.3); p.position.set(x, -0.95, (i % 2) * 0.3); scene.add(p); return p; });
      up = (lt, dur) => { const d = smooth(prog(lt, dur * 0.1, dur * 0.4)); J.g.position.y = lerp(0.7, -0.5, d); J.g.scale.setScalar(Math.max(0.001, lerp(0.8, 0.05, d))); J.g.visible = d < 0.99; ps.forEach((p, i) => p.scale.setScalar(Math.max(0.001, smooth(prog(lt, dur * (0.42 + i * 0.07), dur * 0.22))))); };
      st.label({ text: 'nueva colonia', screen: [540, 480], t0: (d) => d * 0.6, color: COL.orange, size: 44 });
    } else if (variant === 'danger') {
      J.g.scale.setScalar(0.5); scene.add(J.g); const fish = new T.Group(); fish.scale.setScalar(0.85); scene.add(fish); const fm = std(0xf09a3a); ball(fish, 0.6, fm, [0, 0, 0], [1.3, 0.85, 0.5]); const tail = new T.Group(); tail.position.x = -0.7; fish.add(tail); const tc = mesh(tail, new T.ConeGeometry(0.42, 0.6, 4), fm, [-0.2, 0, 0], [1, 1, 0.2]); tc.rotation.z = -PI / 2; mesh(fish, new T.ConeGeometry(0.28, 0.45, 4), fm, [-0.05, 0.55, 0], [1, 1, 0.2]);
      [-1, 1].forEach((s) => { ball(fish, 0.12, basic(0xffffff), [0.5, 0.14, s * 0.2]); ball(fish, 0.065, basic(0x10141a), [0.58, 0.14, s * 0.26]); }); mesh(fish, new T.TorusGeometry(0.1, 0.03, 8, 20), std(0xa85a1a), [0.77, -0.06, 0]).rotation.y = PI / 2;
      up = (lt, dur) => { const u = smooth(clamp(lt / dur)); fish.position.set(lerp(-2.6, -0.65, u), Math.sin(lt * 2) * 0.08, 0.1); tail.rotation.y = Math.sin(lt * 9) * 0.45; J.g.position.set(lerp(0.55, 0.95, u), 0.25 + Math.sin(lt * 1.5) * 0.1, 0); };
      st.label({ text: 'un pez sí puede comérsela', screen: [540, 1000], t0: (d) => d * 0.35, color: COL.orange, size: 40 });
    } else {
      scene.add(J.g); up = (lt) => { J.g.position.y = 0.25 + Math.sin(lt * 1.1) * 0.18; J.g.rotation.set(0.12, lt * 0.2, Math.sin(lt * 0.7) * 0.1); }; if (variant === 'outro') fade(st);
    }
    return (lt, dur) => { const k = smooth(clamp(lt / dur)); bub(lt); J.update(lt); up(lt, dur); camera.position.set(lerp(-0.35, 0.35, k), 0.35, lerp(6.4, 5.8, k)); camera.lookAt(0, 0, 0); st.draw(lt, dur); };
  }

  // ================================================================== TIBURONES Y ÁRBOLES
  function shark(color = 0x6f8494) {
    const g = new T.Group(); const top = std(color), belly = std(0xe4ecf0); const prof = [[0.01, -1.35], [0.09, -1.2], [0.2, -0.75], [0.33, -0.15], [0.36, 0.3], [0.29, 0.8], [0.15, 1.2], [0.01, 1.38]].map(([x, y]) => new T.Vector2(x, y));
    const curve = new T.SplineCurve(prof).getPoints(40).map((p) => new T.Vector2(Math.max(0.001, p.x), p.y));
    const body = mesh(g, new T.LatheGeometry(curve, 30), top); body.rotation.z = -PI / 2; const b2 = mesh(g, new T.LatheGeometry(curve, 30), belly, [0.02, -0.055, 0], [0.96, 0.97, 0.9]); b2.rotation.z = -PI / 2;
    // Aleta plana con forma de vela.
    const fin = (parent, w, h, pos, rot) => { const s = new T.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(-w * 0.35, h * 0.75, -w * 0.95, h); s.quadraticCurveTo(-w * 0.75, h * 0.4, -w, 0); const m = mesh(parent, new T.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false }), top, pos); m.rotation.set(...rot); return m; };
    fin(g, 0.5, 0.5, [0.35, 0.28, -0.02], [0, 0, 0]); fin(g, 0.42, 0.6, [0.55, -0.12, 0.22], [PI * 0.62, 0, 0]); fin(g, 0.42, 0.6, [0.55, -0.12, -0.22], [-PI * 0.62, 0, 0]);
    const tail = new T.Group(); tail.position.x = -1.22; g.add(tail); fin(tail, 0.42, 0.7, [0.12, 0, -0.02], [0, 0, 0]); fin(tail, 0.34, 0.42, [0.12, 0, 0.02], [PI, 0, 0]);
    [-1, 1].forEach((s) => { ball(g, 0.04, basic(0x0c1014), [1.02, 0.07, s * 0.2]); for (let i = 0; i < 4; i++) rod(g, [0.66 - i * 0.07, 0.1, s * 0.325], [0.64 - i * 0.07, -0.12, s * 0.325], 0.009, basic(0x2c3a44)); });
    return { g, update: (lt, v = 3.4) => { tail.rotation.y = Math.sin(lt * v) * 0.45; g.rotation.y = g.userData.ry + Math.sin(lt * v - 0.8) * 0.07; } };
  }
  function oldTree(h = 2.6) {
    const g = new T.Group(); const bark = std(0x6a4a30, { flatShading: true }); mesh(g, new T.CylinderGeometry(0.09, 0.24, h, 12), bark, [0, h / 2, 0]);
    for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2, l = 0.85 + (i % 3) * 0.12; const p = new T.Group(); p.position.y = h; p.rotation.y = a; g.add(p); tube(p, [[0, 0, 0], [l * 0.4, 0.42, 0], [l * 0.85, 0.35, 0], [l * 1.15, -0.05, 0]], 0.03, std(0x4a7a3a)); for (let j = 1; j < 7; j++) { const u = j / 7; [-1, 1].forEach((s) => { const x = l * 1.1 * u, y = 0.46 * Math.sin(u * PI * 0.95); rod(p, [x, y, 0], [x + 0.08, y - 0.08, s * 0.2 * (1.1 - u * 0.6)], 0.016, std(0x6aa84a)); }); } }
    return g;
  }

  function sharkScene(canvas, variant) {
    const land = variant === 'tree', deep = variant === 'greenland', line = variant === 'timeline';
    const st = stage(canvas, { bg: land ? 0x8ab8d0 : deep ? 0x04141f : 0x0a4a70, fog: [land ? 0x9ac4d4 : deep ? 0x04141f : 0x0a4a70, 9, 30], stars: false, hemi: deep ? 0.75 : 1.05, moon: deep ? 0.7 : 1.1 });
    const { scene, camera } = st; let up;
    if (land) {
      ground(scene, 0x7a8a4a); const r = rng(8); [[0, 0, 1], [-1.5, -1.8, 0.8], [1.6, -2.2, 0.85], [-2.6, -4, 0.9], [2.9, -5, 1], [0.6, -5.5, 0.9]].forEach(([x, z, s]) => { const t = oldTree(2.5); t.position.set(x, 0, z); t.scale.setScalar(s); t.rotation.y = r() * 3; scene.add(t); });
      for (let i = 0; i < 24; i++) ball(scene, 0.1 + r() * 0.14, std(0x5a8a3a, { flatShading: true }), [(r() - 0.5) * 7, 0.03, -r() * 5 + 1], [1.3, 0.6, 1.3]);
      st.label({ text: 'Wattieza: 8 metros', screen: [540, 450], t0: 0.4, color: COL.green, size: 42 }); st.label({ text: 'primeros árboles: 385 millones', screen: [540, 1000], t0: (d) => d * 0.4, color: COL.gold, size: 40 }); up = () => {};
    } else if (line) {
      // Línea del tiempo a escala: y = años atrás (arriba = más antiguo). 439 → hoy.
      const Y = (m) => lerp(-0.85, 0.95, m / 439); rod(scene, [-1.35, Y(0), 0], [-1.35, Y(439), 0], 0.035, basic(0xdfe8ff));
      const marks = [[439, 0x8fd0ff], [385, 0x6ee08a], [200, 0xffc94a], [0, 0xffffff]].map(([m, c]) => onGlow(ball(scene, 0.1, basic(c), [-1.35, Y(m), 0])));
      const s = shark(); s.g.userData.ry = 0; s.g.scale.setScalar(0.4); s.g.position.set(0.95, -0.42, 0); scene.add(s.g); const t = oldTree(1.3); t.scale.setScalar(0.36); t.position.set(-0.1, -0.85, 0); scene.add(t);
      [['parientes de los tiburones: 439 millones', 439, COL.blue, 0.3, 32], ['primeros árboles: 385 millones', 385, COL.green, 0.3, 32], ['tiburones modernos: 200 millones', 200, COL.gold, 0.55, 32], ['hoy', 0, COL.white, 0.1, 32]].forEach(([text, m, color, f, size], i) => st.label({ text, p: [-1.35, Y(m), 0], t0: (d) => d * (0.04 + i * 0.17), color, size, dx: i === 3 ? 130 : 430, dy: i === 1 ? -95 : i === 2 ? -10 : 0 }));
      up = (lt, dur) => { s.update(lt); marks.forEach((m, i) => m.scale.setScalar(Math.max(0.001, smooth(prog(lt, dur * (0.04 + i * 0.17), 0.3))))); };
    } else {
      const s = shark(deep ? 0x5a5f62 : 0x6f8494); scene.add(s.g); s.g.userData.ry = -0.45; s.g.scale.setScalar(deep ? 0.95 : 1); const bub = bubbles(scene, deep ? 14 : 34, 5);
      if (deep) { const r = rng(3); for (let i = 0; i < 9; i++) { const m = mesh(scene, new T.DodecahedronGeometry(0.7 + r() * 0.8), std(0xd8ecf6, { flatShading: true, emissive: 0x16303e }), [(r() - 0.5) * 9, 2.9 + r() * 0.5, -1 - r() * 4]); m.scale.y = 0.45; } st.label({ text: 'tiburón de Groenlandia', screen: [540, 460], t0: 0.3, color: COL.blue, size: 42 }); st.label({ text: 'unos 392 años (estimado)', screen: [540, 1000], t0: (d) => d * 0.45, color: COL.gold, size: 42 }); }
      if (variant === 'outro') fade(st);
      up = (lt, dur) => { bub(lt); s.update(lt, deep ? 1.5 : 3.4); s.g.position.set(lerp(-0.2, 0.05, clamp(lt / dur)), Math.sin(lt * 0.9) * 0.1, 0); };
    }
    return (lt, dur) => { const k = smooth(clamp(lt / dur)); up(lt, dur); if (land) { camera.position.set(lerp(-0.7, 0.7, k), 1.5, 7.6); camera.lookAt(0, 1.75, 0); } else { camera.position.set(line ? 0 : lerp(-0.4, 0.4, k), 0.25, line ? 6.8 : lerp(6.6, 6, k)); camera.lookAt(0, 0, 0); } st.draw(lt, dur); };
  }

  // ================================================================== AÑOS BISIESTOS
  // Hoja de calendario dibujada en canvas.
  function page(head, num, accent = '#d8383a', crossed = false) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 560; const g = c.getContext('2d'); const F = getComputedStyle(document.body).fontFamily || 'sans-serif';
    g.fillStyle = '#fbf8f0'; g.fillRect(0, 0, 512, 560); g.fillStyle = accent; g.fillRect(0, 0, 512, 130); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; let s = 70; g.font = `800 ${s}px ${F}`; while (g.measureText(tr(head)).width > 460) { s -= 4; g.font = `800 ${s}px ${F}`; } g.fillText(tr(head), 256, 68);
    g.fillStyle = '#23262e'; s = 300; g.font = `800 ${s}px ${F}`; while (g.measureText(num).width > 440) { s -= 10; g.font = `800 ${s}px ${F}`; } g.fillText(num, 256, 350);
    if (crossed) { g.strokeStyle = 'rgba(216,56,58,.9)'; g.lineWidth = 22; g.beginPath(); g.moveTo(70, 190); g.lineTo(442, 510); g.stroke(); }
    const t = new T.CanvasTexture(c); const side = std(0xe8e2d4); const m = new T.Mesh(new T.BoxGeometry(1.6, 1.75, 0.1), [side, side, side, side, new T.MeshBasicMaterial({ map: t }), side]); return m;
  }

  function leapScene(canvas, variant) {
    const st = stage(canvas, { bg: 0x0a1030, fog: null, stars: true, hemi: 0.9, moon: 1.1 });
    const { scene, camera } = st; let up; let cam = null;
    if (variant === 'orbit') {
      sunAt(scene, 0.34, [0, 0, 0]); ringLine(scene, 1.5); const e = ball(scene, 0.25, earthMat()); const END = PI * 2 * 0.93; const trail = []; for (let i = 0; i < 70; i++) trail.push(onGlow(ball(scene, 0.03, basic(0x8fd0ff), [Math.cos(-i / 70 * END) * 1.5, 0, Math.sin(-i / 70 * END) * 1.5])));
      const gap = new T.Group(); scene.add(gap); for (let i = 0; i < 5; i++) { const a = -(END + (i + 0.5) / 5 * (PI * 2 - END)); ball(gap, 0.05, basic(0xff7a4a), [Math.cos(a) * 1.5, 0, Math.sin(a) * 1.5]); } onGlow(gap);
      const flag = new T.Group(); flag.position.set(1.5, 0, 0); scene.add(flag); rod(flag, [0, 0, 0], [0, 0.62, 0], 0.02, basic(0xffffff)); mesh(flag, new T.BoxGeometry(0.3, 0.18, 0.02), basic(0xffc94a), [0.16, 0.52, 0]);
      // El hueco está exagerado para que se vea; en la realidad son 6 horas de 365 días.
      up = (lt, dur) => { const u = smooth(prog(lt, 0.1, dur * 0.6)); const a = -u * END; e.position.set(Math.cos(a) * 1.5, 0, Math.sin(a) * 1.5); e.rotation.y = lt * 4; trail.forEach((d, i) => { d.visible = i / 70 < u; }); gap.visible = u > 0.99 && Math.sin(lt * 7) > -0.4; };
      st.label({ text: '365 días', screen: [540, 460], t0: 0.4, color: COL.blue, size: 46 }); st.label({ text: 'faltan casi 6 horas', screen: [660, 1000], t0: (d) => d * 0.6, color: COL.orange, size: 44 }); cam = [0, 4.6, 6.4];
    } else if (variant === 'sum') {
      const cols = [0x8fd0ff, 0x6ee08a, 0xffc94a, 0xff9a3c]; const q = cols.map((c, i) => { const g = new T.Group(); scene.add(g); const m = mesh(g, new T.CylinderGeometry(0.92, 0.92, 0.2, 24, 1, false, 0, PI / 2), std(c, { emissive: c, emissiveIntensity: 0.25, side: T.DoubleSide })); m.rotation.x = PI / 2; g.rotation.z = -i * PI / 2; return g; });
      const tick = new T.Group(); scene.add(tick); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; rod(tick, [Math.cos(a) * 0.99, Math.sin(a) * 0.99, 0], [Math.cos(a) * 1.1, Math.sin(a) * 1.1, 0], 0.02, basic(0xffffff)); }
      up = (lt, dur) => q.forEach((g, i) => { const a = smooth(prog(lt, dur * (0.08 + i * 0.15), 0.45)); g.visible = a > 0.01; g.scale.setScalar(Math.max(0.001, a)); });
      st.label({ text: '4 años × casi 6 horas', screen: [540, 440], t0: 0.3, color: COL.white, size: 42 }); st.label({ text: '≈ 1 día más', screen: [540, 1005], t0: (d) => d * 0.65, color: COL.gold, size: 48 });
    } else if (variant === 'rule') {
      const ps = [page('AÑO', '1900', '#6a7280', true), page('AÑO', '2000', '#2a9a5a'), page('AÑO', '2100', '#6a7280', true)]; ps.forEach((p, i) => { p.scale.setScalar(0.56); p.position.set((i - 1) * 1.0, i === 1 ? 0.12 : 0, i === 1 ? 0.2 : 0); scene.add(p); });
      up = (lt, dur) => ps.forEach((p, i) => { const a = smooth(prog(lt, dur * (0.05 + i * 0.2), 0.4)); p.scale.setScalar(Math.max(0.001, 0.56 * a)); p.rotation.y = Math.sin(lt * 0.9 + i) * 0.15; });
      [['1900: no', 225, COL.white], ['2000: sí', 540, COL.green], ['2100: no', 855, COL.white]].forEach(([text, x, color], i) => st.label({ text, screen: [x, 960], t0: (d) => d * (0.12 + i * 0.2), color, size: 36 }));
    } else if (variant === 'skip') {
      const a = page('OCTUBRE 1582', '4'), b = page('OCTUBRE 1582', '15'); scene.add(a, b); b.position.z = -0.14; up = (lt, dur) => { const u = smooth(prog(lt, dur * 0.4, 0.8)); a.position.set(u * 2.4, u * 0.5, 0.1); a.scale.setScalar(1 - u * 0.55); a.rotation.set(0, -u * 1.2, -u * 1.1); a.visible = u < 0.99; b.rotation.y = Math.sin(lt) * 0.08; };
      st.label({ text: 'del 4 al 15 de octubre', screen: [540, 1005], t0: (d) => d * 0.5, color: COL.gold, size: 42 });
    } else {
      const p = page('FEBRERO', '29'); scene.add(p); const h = glowSprite(0xffc94a, 5, 0.3); h.position.z = -1; scene.add(h); up = (lt) => { p.rotation.y = Math.sin(lt * 0.9) * 0.4; p.position.y = Math.sin(lt * 1.3) * 0.06; }; if (variant === 'outro') fade(st);
    }
    return (lt, dur) => { const k = smooth(clamp(lt / dur)); up(lt, dur); if (cam) camera.position.set(...cam); else camera.position.set(0, 0.2, lerp(6.6, 6, k)); camera.lookAt(0, 0, 0); st.draw(lt, dur); };
  }

  // Piezas comunes para otras tandas (cotidianas-3d.js).
  K.piezas = { fade, std, basic, mesh, ball, ground, rod, tube, dog, earthMat, page };

  // ------------------------------------------------------------------ registro
  const reg = (pre, names, fn) => names.forEach((v) => window.VF.three.register(`${pre}_${v}`, (c) => fn(c, v), { full: true }));
  reg('olf', ['hook', 'receptors', 'area', 'messages', 'outro'], smellScene);
  reg('ded', ['hook', 'vessel', 'nerve', 'grip', 'force', 'outro'], fingerScene);
  reg('ven', ['hook', 'orbit', 'reverse', 'hot', 'outro'], venusScene);
  reg('med', ['hook', 'size', 'cycle', 'polyp', 'danger', 'outro'], jellyScene);
  reg('tib', ['hook', 'timeline', 'tree', 'greenland', 'outro'], sharkScene);
  reg('bis', ['hook', 'orbit', 'sum', 'rule', 'skip', 'outro'], leapScene);
})();
