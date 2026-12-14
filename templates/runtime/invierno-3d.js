// Escenas 3D de la tanda de invierno: copos de nieve (copo_*), pingüinos (ping_*), fuegos artificiales (fue_*),
// bioluminiscencia (bio_*) y renos (reno_*). Diseño propio con Three.js r149; todo depende solo del tiempo local (lt).
(() => {
  'use strict';
  const K = window.VF && window.VF.three && window.VF.three.kit;
  if (!K) return;
  const { T, PI, W, H, COL, clamp, smooth, lerp, prog, rng, stage, glowSprite, onGlow } = K;

  K.addEN({
    'seis puntas': 'six points', 'hielo: red hexagonal': 'ice: a hexagonal lattice', 'molécula de agua': 'water molecule',
    'crece desde el centro': 'it grows from the center', 'la forma depende del frío y la humedad': 'its shape depends on cold and humidity',
    'casi imposible encontrar dos iguales': 'almost impossible to find two alike',
    '−40 °C': '−40 °C', 'plumas apretadas + grasa': 'packed feathers + fat', 'plumas': 'feathers', 'grasa': 'fat', 'dentro: más de 20 °C': 'inside: over 20 °C',
    'se turnan el centro': 'they take turns in the middle', 'sangre caliente': 'warm blood', 'sangre fría': 'cool blood',
    'el calor pasa de un tubo al otro': 'heat passes from one tube to the other',
    'estrellas: bolitas con metales': 'stars: pellets with metals', 'pólvora': 'gunpowder',
    'rojo: estroncio': 'red: strontium', 'verde: bario': 'green: barium', 'azul: cobre': 'blue: copper', 'amarillo: sodio': 'yellow: sodium',
    'el calor sube el electrón': 'heat lifts the electron', 'al bajar, suelta luz': 'when it drops, it gives off light',
    '¡Feliz Año Nuevo!': 'Happy New Year!',
    'olas que brillan': 'glowing waves', 'luciérnagas': 'fireflies', 'luciferina + oxígeno': 'luciferin + oxygen', 'luciferasa': 'luciferase',
    'luz fría': 'cold light', 'rape abisal': 'anglerfish', '3 de cada 4 animales observados': '3 in 4 animals observed',
    'renos de verdad': 'real reindeer', 'verano: dorado': 'summer: gold', 'invierno: azul': 'winter: blue',
    'ven luz ultravioleta': 'they see ultraviolet light', 'liquen': 'lichen', 'vista del reno': "reindeer's view",
    'verano: almohadillas blandas': 'summer: soft pads', 'invierno: bordes duros': 'winter: hard rims',
  });

  const fade = (st) => { st.overlay = (ctx, lt, dur) => { const a = smooth(prog(lt, dur * 0.5, dur * 0.45)); ctx.fillStyle = `rgba(0,0,0,${a.toFixed(3)})`; ctx.fillRect(0, 0, W, H); }; };
  const ground = (scene, color, y = 0, size = 60) => { const g = new T.Mesh(new T.PlaneGeometry(size, size), new T.MeshStandardMaterial({ color, roughness: 1 })); g.rotation.x = -PI / 2; g.position.y = y; scene.add(g); return g; };

  // Nieve que cae: posiciones deterministas en función del tiempo.
  function snowfall(scene, n = 160, box = [14, 10, 8], seed = 3) {
    const r = rng(seed); const flakes = [];
    const m = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 });
    for (let i = 0; i < n; i++) {
      const s = new T.Mesh(new T.SphereGeometry(0.035 + r() * 0.035, 6, 4), m); scene.add(s);
      flakes.push({ s, x: (r() - 0.5) * box[0], y: r() * box[1], z: (r() - 0.5) * box[2] - 1, v: 0.5 + r() * 0.6, w: r() * 6 });
    }
    return (lt) => flakes.forEach((f) => { f.s.position.set(f.x + Math.sin(lt * 0.8 + f.w) * 0.3, box[1] - ((f.y + lt * f.v) % box[1]), f.z); });
  }

  // ================================================================== COPOS DE NIEVE
  // Copo de seis brazos con ramas laterales; g (0..1) lo hace crecer desde el centro.
  function flake(seed = 1, size = 1.6) {
    const r = rng(seed); const root = new T.Group();
    const mat = new T.MeshStandardMaterial({ color: 0xe8f4ff, emissive: 0x3a6a9a, emissiveIntensity: 0.35, roughness: 0.2, metalness: 0.1 });
    const branches = Array.from({ length: 3 + Math.floor(r() * 3) }, () => ({ at: 0.25 + r() * 0.65, len: 0.15 + r() * 0.3, ang: 0.6 + r() * 0.5 }));
    const parts = [];
    for (let a = 0; a < 6; a++) {
      const arm = new T.Group(); arm.rotation.z = a * PI / 3; root.add(arm);
      const main = new T.Mesh(new T.BoxGeometry(1, 0.07, 0.05), mat); main.position.x = 0.5; const mainG = new T.Group(); mainG.add(main); arm.add(mainG);
      parts.push({ obj: mainG, from: 0, to: 0.5, kind: 'len' });
      branches.forEach((b) => [-1, 1].forEach((s) => {
        const g = new T.Group(); g.position.x = b.at; g.rotation.z = s * b.ang; arm.add(g);
        const m = new T.Mesh(new T.BoxGeometry(1, 0.05, 0.04), mat); m.position.x = 0.5; g.add(m); g.scale.set(b.len, 1, 1);
        parts.push({ obj: g, from: b.at * 0.6, to: Math.min(1, b.at * 0.6 + 0.35), kind: 'len', len: b.len });
      }));
    }
    const hex = new T.Mesh(new T.CircleGeometry(0.14, 6), mat); root.add(hex);
    root.scale.setScalar(size);
    const grow = (g) => parts.forEach((p) => { const k = smooth(clamp((g - p.from) / Math.max(0.05, p.to - p.from))); p.obj.scale.x = Math.max(0.001, k * (p.len || 1)); p.obj.visible = k > 0.002; });
    grow(1);
    return { root, grow };
  }

  function water(scene) {
    const g = new T.Group(); scene.add(g);
    const O = new T.MeshStandardMaterial({ color: 0xe04a3a, roughness: 0.4 }), Hm = new T.MeshStandardMaterial({ color: 0xf4f4f4, roughness: 0.4 });
    for (let i = 0; i < 6; i++) {
      const a = i * PI / 3 + PI / 6, m = new T.Group(); m.position.set(Math.cos(a) * 1.6, Math.sin(a) * 1.6, 0); m.rotation.z = a; g.add(m);
      m.add(new T.Mesh(new T.SphereGeometry(0.32, 18, 12), O));
      [-1, 1].forEach((s) => { const h = new T.Mesh(new T.SphereGeometry(0.19, 14, 10), Hm); h.position.set(0.28, s * 0.24, 0.05); m.add(h); });
    }
    const ring = onGlow(new T.Line(new T.BufferGeometry().setFromPoints(Array.from({ length: 7 }, (_, i) => { const a = i * PI / 3 + PI / 6; return new T.Vector3(Math.cos(a) * 1.6, Math.sin(a) * 1.6, 0); })), new T.LineBasicMaterial({ color: 0x8fd0ff })));
    g.add(ring);
    return g;
  }

  function snowScene(canvas, variant) {
    const st = stage(canvas, { bg: 0x0c1a36, fog: [0x0c1a36, 14, 40], stars: variant !== 'water', focus: 0.36 });
    const { scene, camera } = st;
    const fall = variant === 'water' ? null : snowfall(scene);
    if (variant !== 'water') ground(scene, 0xdfe8f4, -2.2);
    let F = null, mol = null; const many = [];
    if (variant === 'water') {
      mol = water(scene);
      st.label({ text: 'molécula de agua', p: () => { const v = new T.Vector3(); mol.children[0].getWorldPosition(v); return v.toArray(); }, t0: 0.4, color: COL.white, size: 38 });
      st.label({ text: 'hielo: red hexagonal', screen: [540, 1000], t0: (d) => d * 0.35, color: COL.blue, size: 46 });
    } else if (variant === 'unique') {
      [-3.2, -1.6, 0, 1.6, 3.2].forEach((x, i) => { const f = flake(11 + i * 7, 0.6); f.root.position.set(x, 1.6 + (i % 2) * 0.5, 0); scene.add(f.root); many.push(f); });
      st.label({ text: 'casi imposible encontrar dos iguales', screen: [540, 1000], t0: (d) => d * 0.3, color: COL.gold, size: 42 });
    } else {
      F = flake(variant === 'grow' ? 5 : 2, 1.5); F.root.position.set(0, 1.6, 0); scene.add(F.root);
      if (variant === 'hook') st.label({ text: 'seis puntas', screen: [540, 1000], t0: (d) => d * 0.4, color: COL.white, size: 50 });
      if (variant === 'grow') {
        st.label({ text: 'crece desde el centro', screen: [540, 470], t0: 0.3, color: COL.white, size: 40 });
        st.label({ text: 'la forma depende del frío y la humedad', screen: [540, 1000], t0: (d) => d * 0.5, color: COL.blue, size: 38 });
      }
      if (variant === 'outro') fade(st);
    }
    return (lt, dur) => {
      const k = smooth(clamp(lt / dur));
      if (fall) fall(lt);
      if (F) { if (variant === 'grow') F.grow(lerp(0.05, 1, smooth(clamp(lt / (dur * 0.8))))); F.root.rotation.z = lt * 0.15; F.root.rotation.y = Math.sin(lt * 0.6) * 0.35; }
      many.forEach((f, i) => { f.root.rotation.z = lt * 0.2 * (i % 2 ? 1 : -1); f.root.rotation.y = Math.sin(lt * 0.7 + i) * 0.4; });
      if (mol) { mol.rotation.z = lt * 0.12; mol.rotation.x = Math.sin(lt * 0.4) * 0.25; camera.position.set(0, 1.6, lerp(6.5, 8.5, k)); camera.lookAt(0, 0.2, 0); }
      else { camera.position.set(lerp(-0.5, 0.5, k), 2.2, variant === 'unique' ? 9 : 7); camera.lookAt(0, 1.4, 0); }
      st.draw(lt, dur);
    };
  }

  // ================================================================== PINGÜINOS
  function penguin(scale = 1) {
    const g = new T.Group();
    const black = new T.MeshStandardMaterial({ color: 0x1c2230, roughness: 0.6 }), white = new T.MeshStandardMaterial({ color: 0xf4f4f0, roughness: 0.6 });
    const orange = new T.MeshStandardMaterial({ color: 0xf0a030, roughness: 0.5 }), yellow = new T.MeshStandardMaterial({ color: 0xf6c84a, roughness: 0.5 });
    const body = new T.Mesh(new T.SphereGeometry(0.5, 24, 18), black); body.scale.set(0.9, 1.45, 0.85); body.position.y = 0.75; g.add(body);
    const belly = new T.Mesh(new T.SphereGeometry(0.46, 24, 18), white); belly.scale.set(0.78, 1.32, 0.7); belly.position.set(0, 0.7, 0.14); g.add(belly);
    const head = new T.Mesh(new T.SphereGeometry(0.3, 20, 14), black); head.position.y = 1.55; g.add(head);
    [-1, 1].forEach((s) => {
      const patch = new T.Mesh(new T.SphereGeometry(0.1, 12, 8), yellow); patch.scale.set(0.5, 1, 0.6); patch.position.set(s * 0.22, 1.45, 0.12); g.add(patch);
      const eye = new T.Mesh(new T.SphereGeometry(0.035, 10, 8), new T.MeshBasicMaterial({ color: 0xffffff })); eye.position.set(s * 0.11, 1.6, 0.26); g.add(eye);
      const pupil = new T.Mesh(new T.SphereGeometry(0.02, 8, 6), new T.MeshBasicMaterial({ color: 0x111111 })); pupil.position.set(s * 0.11, 1.6, 0.29); g.add(pupil);
      const wing = new T.Mesh(new T.SphereGeometry(0.3, 16, 10), black); wing.scale.set(0.15, 1, 0.45); wing.position.set(s * 0.47, 0.85, 0); wing.rotation.z = s * 0.25; g.add(wing);
      const foot = new T.Mesh(new T.SphereGeometry(0.12, 12, 8), orange); foot.scale.set(1, 0.3, 1.4); foot.position.set(s * 0.15, 0.04, 0.12); g.add(foot);
    });
    const beak = new T.Mesh(new T.ConeGeometry(0.06, 0.24, 10), orange); beak.rotation.x = PI / 2; beak.position.set(0, 1.5, 0.33); g.add(beak);
    g.scale.setScalar(scale);
    return g;
  }

  function penguinScene(canvas, variant) {
    const st = stage(canvas, { bg: 0x9ab8d8, fog: [0xb8cce0, 12, 45], stars: false, hemi: 1.1, moon: 1.1, focus: 0.36 });
    const { scene, camera } = st;
    ground(scene, 0xf0f4fa);
    const fall = snowfall(scene, 220, [16, 9, 10], 8);
    const birds = []; let tubes = null;
    if (variant === 'huddle') {
      const r = rng(4); let i = 0;
      for (let q = -3; q <= 3; q++) for (let s = -3; s <= 3; s++) {
        if (Math.abs(q + s) > 3) continue;
        const p = penguin(0.75); const x = (q + s / 2) * 0.72, z = s * 0.62; p.position.set(x, 0, z); p.rotation.y = r() * 0.6 - 0.3; scene.add(p);
        birds.push({ p, x, z, ph: i++ });
      }
      const warm = glowSprite(0xff9a3c, 5, 0.45); warm.position.set(0, 1.2, 0); scene.add(warm);
      st.label({ text: 'dentro: más de 20 °C', p: [0, 1.6, 0], t0: 0.4, color: COL.orange, size: 42, dy: 260 });
      st.label({ text: 'se turnan el centro', screen: [540, 1000], t0: (d) => d * 0.45, color: COL.white, size: 42 });
    } else if (variant === 'feet') {
      tubes = new T.Group(); scene.add(tubes);
      const red = new T.Mesh(new T.CylinderGeometry(0.16, 0.16, 3.2, 20), new T.MeshStandardMaterial({ color: 0xd8303a, emissive: 0x401010 })); red.position.set(-0.22, 1.7, 0);
      const blue = new T.Mesh(new T.CylinderGeometry(0.16, 0.16, 3.2, 20), new T.MeshStandardMaterial({ color: 0x3a6ad8, emissive: 0x101a40 })); blue.position.set(0.22, 1.7, 0);
      tubes.add(red, blue);
      for (let k = 0; k < 5; k++) { const a = onGlow(new T.ArrowHelper(new T.Vector3(1, 0, 0), new T.Vector3(-0.1, 0.6 + k * 0.55, 0.2), 0.35, 0xffc94a, 0.12, 0.1)); tubes.add(a); }
      const p = penguin(0.9); p.position.set(-2.6, 0, -1); scene.add(p); birds.push({ p, x: -2.6, z: -1, ph: 0 });
      st.label({ text: 'sangre caliente', p: [-0.22, 3.1, 0], t0: 0.3, color: '#ff8a7a', size: 36, dx: -140, dy: 40 });
      st.label({ text: 'sangre fría', p: [0.22, 0.4, 0], t0: 0.6, color: COL.blue, size: 36, dx: 160, dy: 40 });
      st.label({ text: 'el calor pasa de un tubo al otro', screen: [540, 1000], t0: (d) => d * 0.4, color: COL.gold, size: 40 });
    } else {
      const p = penguin(1.1); if (variant === 'feathers') p.position.x = -0.75; scene.add(p); birds.push({ p, x: 0, z: 0, ph: 0 });
      if (variant === 'hook') st.label({ text: '−40 °C', screen: [540, 1000], t0: (d) => d * 0.35, color: COL.blue, size: 56 });
      if (variant === 'feathers') {
        // Corte de la piel en capas, junto al pingüino: plumas (afuera), grasa y cuerpo.
        const cut = new T.Group(); cut.position.set(0.85, 1.35, 0.4); cut.rotation.set(0.15, -0.35, PI / 2); cut.scale.setScalar(0.6); scene.add(cut);
        [[0.75, 0x2a3450], [0.58, 0xf2c84a], [0.42, 0xd88a7a]].forEach(([rad, color], i) => {
          const s = new T.Mesh(new T.CylinderGeometry(rad, rad, 0.4 + i * 0.05, 40, 1, false, 0, PI), new T.MeshStandardMaterial({ color, roughness: 0.7 }));
          s.rotation.x = PI / 2; cut.add(s);
        });
        st.label({ text: 'plumas', p: [0.85, 1.8, 0.4], t0: 0.4, color: COL.blue, size: 34 });
        st.label({ text: 'grasa', p: [1.05, 1.62, 0.45], t0: 0.9, color: COL.gold, size: 34, dx: 140, dy: -90 });
        st.label({ text: 'plumas apretadas + grasa', screen: [540, 1000], t0: (d) => d * 0.3, color: COL.gold, size: 44 });
      }
      if (variant === 'outro') fade(st);
    }
    return (lt, dur) => {
      const k = smooth(clamp(lt / dur));
      fall(lt);
      birds.forEach((b) => { b.p.rotation.z = Math.sin(lt * 2.2 + b.ph) * 0.04; if (variant === 'huddle') { const a = lt * 0.08; const x = b.x * Math.cos(a) - b.z * Math.sin(a), z = b.x * Math.sin(a) + b.z * Math.cos(a); b.p.position.set(x, 0, z); } });
      if (tubes) { camera.position.set(lerp(-0.4, 0.4, k), 2.2, 6.5); camera.lookAt(0, 1.6, 0); }
      else if (variant === 'huddle') { camera.position.set(0, 4.2, 8); camera.lookAt(0, 0.6, 0); }
      else if (variant === 'feathers') { camera.position.set(0, 1.8, lerp(6.4, 5.6, k)); camera.lookAt(0, 1.3, 0); }
      else { camera.position.set(lerp(-0.6, 0.6, k), 1.8, 6); camera.lookAt(0, 1.1, 0); }
      st.draw(lt, dur);
    };
  }

  // ================================================================== FUEGOS ARTIFICIALES
  // Estallido: chispas que salen en esfera, caen por gravedad y se apagan. t0 = cuándo estalla.
  function burst(scene, pos, color, t0, n = 46, seed = 1, speed = 2.4, every = 0) {
    const r = rng(seed); const sp = [];
    for (let i = 0; i < n; i++) {
      const u = r() * 2 - 1, a = r() * PI * 2, s = Math.sqrt(1 - u * u);
      const g = glowSprite(color, 0.45, 0); scene.add(g);
      sp.push({ g, d: new T.Vector3(s * Math.cos(a), u, s * Math.sin(a)).multiplyScalar(speed * (0.85 + r() * 0.3)) });
    }
    const core = glowSprite(color, 3.2, 0); core.position.copy(pos); scene.add(core);
    return (lt) => {
      let t = lt - t0;
      if (every && t > 0) t %= every;  // estallido que se repite
      core.material.opacity = t > 0 ? Math.max(0, 0.9 - t * 2) : 0;
      sp.forEach((p) => {
        if (t <= 0) { p.g.material.opacity = 0; return; }
        p.g.position.set(pos.x + p.d.x * t, pos.y + p.d.y * t - 0.6 * t * t, pos.z + p.d.z * t);
        p.g.material.opacity = clamp(1.2 - t * 0.55);
      });
    };
  }

  function city(scene) {
    const r = rng(12); const m = new T.MeshStandardMaterial({ color: 0x141a2a, roughness: 1 });
    for (let i = 0; i < 18; i++) {
      const h = 0.8 + r() * 2.6; const b = new T.Mesh(new T.BoxGeometry(0.7 + r() * 0.5, h, 0.8), m); b.position.set(-7 + i * 0.82, h / 2 - 1.6, -2 - r() * 1.5); scene.add(b);
      for (let w = 0; w < 3; w++) { if (r() > 0.55) continue; const win = new T.Mesh(new T.PlaneGeometry(0.12, 0.16), new T.MeshBasicMaterial({ color: 0xffd27a })); win.position.set(b.position.x - 0.2 + r() * 0.4, -1.6 + 0.3 + r() * (h - 0.5), b.position.z + 0.41); scene.add(win); }
    }
  }

  const FCOL = { red: 0xff3a3a, green: 0x4aff6a, blue: 0x3a7aff, yellow: 0xffd23a, white: 0xffffff, purple: 0xc85aff };

  function fireworkScene(canvas, variant) {
    const st = stage(canvas, { bg: 0x060816, fog: null, stars: true, hemi: 0.4, moon: 0.4, focus: 0.36 });
    const { scene, camera } = st;
    const ups = [];
    if (variant !== 'atoms' && variant !== 'shell') city(scene);
    if (variant === 'hook' || variant === 'outro') {
      const r = rng(variant === 'hook' ? 2 : 5); const cols = Object.values(FCOL);
      for (let i = 0; i < (variant === 'outro' ? 9 : 6); i++) ups.push(burst(scene, new T.Vector3(-3 + r() * 6, 2.2 + r() * 2.4, -1 - r() * 2), cols[i % cols.length], 0.3 + i * 0.55, 46, 20 + i));
      if (variant === 'outro') st.label({ text: '¡Feliz Año Nuevo!', screen: [540, 1000], t0: 0.5, color: COL.gold, size: 54 });
    }
    if (variant === 'colors') {
      [['rojo: estroncio', 'red', -1.7, 3.6], ['verde: bario', 'green', 1.7, 3.6], ['azul: cobre', 'blue', -1.7, 1.2], ['amarillo: sodio', 'yellow', 1.7, 1.2]].forEach(([txt, c, x, y], i) => {
        const p = new T.Vector3(x, y, 0); ups.push(burst(scene, p, FCOL[c], 0.2 + i * 0.6, 40, 40 + i, 1.4, 2.4));
        st.label({ text: txt, p: [x, y, 0], t0: 0.4 + i * 0.6, color: '#' + FCOL[c].toString(16).padStart(6, '0'), size: 36, dy: 0 });
      });
    }
    let shell = null, trail = null;
    if (variant === 'shell') {
      shell = new T.Group(); scene.add(shell);
      const half = new T.Mesh(new T.SphereGeometry(0.9, 32, 20, 0, PI), new T.MeshStandardMaterial({ color: 0xb8865a, side: T.DoubleSide, roughness: 0.8 })); half.rotation.y = PI / 2; shell.add(half);
      const r = rng(7); const cs = Object.values(FCOL);
      for (let i = 0; i < 26; i++) { const a = r() * PI * 2, rr = 0.55 + r() * 0.25, h = (r() - 0.5) * 1.3; const s = new T.Mesh(new T.SphereGeometry(0.09, 10, 8), new T.MeshStandardMaterial({ color: cs[i % cs.length], emissive: cs[i % cs.length], emissiveIntensity: 0.4 })); s.position.set(Math.cos(a) * rr * 0.4, h * 0.9, Math.sin(a) * rr); shell.add(s); }
      const powder = new T.Mesh(new T.SphereGeometry(0.35, 16, 12), new T.MeshStandardMaterial({ color: 0x3a3a3a })); shell.add(powder);
      trail = glowSprite(0xffb050, 1.4, 0.8); scene.add(trail);
      st.label({ text: 'estrellas: bolitas con metales', p: () => [shell.position.x, shell.position.y + 0.6, 0.6], t0: 0.4, color: COL.gold, size: 38 });
      st.label({ text: 'pólvora', p: () => [shell.position.x, shell.position.y, 0], t0: (d) => d * 0.3, color: COL.white, size: 34, dx: 220, dy: -60 });
      ups.push(burst(scene, new T.Vector3(0, 4.2, 0), FCOL.purple, 1e9));
    }
    let atom = null;
    if (variant === 'atoms') {
      atom = new T.Group(); atom.position.set(0, 2.2, 0); scene.add(atom);
      atom.add(new T.Mesh(new T.SphereGeometry(0.4, 24, 16), new T.MeshStandardMaterial({ color: 0xd8a53a, roughness: 0.4 })));
      [1.1, 1.9].forEach((rad) => atom.add(onGlow(new T.Mesh(new T.TorusGeometry(rad, 0.015, 6, 80), new T.MeshBasicMaterial({ color: 0x8fd0ff, transparent: true, opacity: 0.6 })))));
      const e = onGlow(new T.Mesh(new T.SphereGeometry(0.12, 14, 10), new T.MeshBasicMaterial({ color: 0x8fd0ff }))); atom.add(e); atom.userData.e = e;
      const photon = glowSprite(FCOL.green, 1.1, 0); scene.add(photon); atom.userData.ph = photon;
      st.label({ text: 'el calor sube el electrón', screen: [540, 470], t0: (d) => d * 0.15, color: COL.orange, size: 38 });
      st.label({ text: 'al bajar, suelta luz', screen: [540, 1000], t0: (d) => d * 0.55, color: COL.green, size: 42 });
    }
    return (lt, dur) => {
      const k = smooth(clamp(lt / dur));
      ups.forEach((u) => u(lt));
      if (shell) {
        const rise = smooth(clamp(lt / (dur * 0.7)));
        shell.position.set(0, lerp(0.6, 3.4, rise), 0); shell.rotation.y = lt * 0.4;
        trail.position.set(0, shell.position.y - 1.1, 0); trail.material.opacity = 0.4 + 0.4 * Math.sin(lt * 20);
      }
      if (atom) {
        const c = (lt % 3) / 3; const up = c < 0.4 ? smooth(c / 0.4) : c < 0.6 ? 1 : 1 - smooth((c - 0.6) / 0.15);
        const rad = lerp(1.1, 1.9, clamp(up)); const a = lt * 2.2; atom.userData.e.position.set(Math.cos(a) * rad, Math.sin(a) * rad, 0);
        const emit = c > 0.6 && c < 0.95 ? (c - 0.6) / 0.35 : -1;
        atom.userData.ph.material.opacity = emit < 0 ? 0 : 1 - emit;
        atom.userData.ph.position.set(2.2 + emit * 3, 2.2 + emit * 0.6, 0);
      }
      camera.position.set(lerp(-0.4, 0.4, k), 2.0, variant === 'atoms' ? 7 : 10); camera.lookAt(0, variant === 'atoms' ? 2.0 : 2.4, 0);
      st.draw(lt, dur);
    };
  }

  // ================================================================== BIOLUMINISCENCIA
  function bioScene(canvas, variant) {
    const deep = variant === 'deep' || variant === 'reaction';
    const st = stage(canvas, { bg: deep ? 0x020812 : 0x050a1c, fog: deep ? [0x020812, 6, 22] : [0x050a1c, 14, 40], stars: !deep, hemi: 0.35, moon: 0.45, focus: 0.36 });
    const { scene, camera } = st;
    const glows = []; const r = rng(variant.length * 7);
    if (variant === 'hook' || variant === 'outro') {
      const sand = ground(scene, 0x3a3440, -0.6);
      sand.position.z = 6;
      const sea = new T.Mesh(new T.PlaneGeometry(40, 20, 80, 40), new T.MeshStandardMaterial({ color: 0x0a1a3a, roughness: 0.3, metalness: 0.2 })); sea.rotation.x = -PI / 2; sea.position.set(0, -0.5, -6); scene.add(sea);
      for (let i = 0; i < 140; i++) { const g = glowSprite(0x3ad8ff, 0.35 + r() * 0.3, 0); scene.add(g); glows.push({ g, x: (r() - 0.5) * 16, row: Math.floor(r() * 3), ph: r() * 6 }); }
      if (variant === 'hook') st.label({ text: 'olas que brillan', screen: [540, 1000], t0: (d) => d * 0.35, color: COL.blue, size: 50 });
      else fade(st);
    }
    if (variant === 'firefly') {
      ground(scene, 0x0e1e14, 0);
      for (let i = 0; i < 26; i++) { const t = new T.Mesh(new T.ConeGeometry(0.6 + r() * 0.4, 2.5 + r() * 2, 7), new T.MeshStandardMaterial({ color: 0x163a22, flatShading: true })); t.position.set((r() - 0.5) * 16, 1.4, -2 - r() * 8); scene.add(t); }
      for (let i = 0; i < 40; i++) { const g = glowSprite(0xd8ff5a, 0.5, 0); scene.add(g); glows.push({ g, x: (r() - 0.5) * 8, y: 0.6 + r() * 3, z: (r() - 0.5) * 4, ph: r() * 6, sp: 0.6 + r() }); }
      st.label({ text: 'luciérnagas', screen: [540, 1000], t0: (d) => d * 0.3, color: '#d8ff5a', size: 50 });
    }
    let parts = null;
    if (variant === 'reaction') {
      parts = new T.Group(); parts.position.set(0, 2, 0); scene.add(parts);
      const luc = new T.Group(); const lm = new T.MeshStandardMaterial({ color: 0x8ad84a, roughness: 0.4 });
      [[0, 0], [0.32, 0.18], [0.32, -0.18], [-0.32, 0.18], [-0.32, -0.18]].forEach(([x, y]) => { const s = new T.Mesh(new T.SphereGeometry(0.18, 14, 10), lm); s.position.set(x, y, 0); luc.add(s); });
      luc.position.set(-2.2, 0.6, 0); parts.add(luc); parts.userData.luc = luc;
      const ox = new T.Group(); const om = new T.MeshStandardMaterial({ color: 0xe04a3a });
      [-0.17, 0.17].forEach((x) => { const s = new T.Mesh(new T.SphereGeometry(0.17, 14, 10), om); s.position.x = x; ox.add(s); });
      ox.position.set(2.2, 0.6, 0); parts.add(ox); parts.userData.ox = ox;
      const enz = new T.Mesh(new T.SphereGeometry(0.75, 24, 16), new T.MeshStandardMaterial({ color: 0x5a7ad8, roughness: 0.5 })); enz.scale.set(1.2, 0.9, 1); enz.position.set(0, -0.8, 0); parts.add(enz);
      const flash = glowSprite(0x6affc8, 4, 0); flash.position.set(0, 2.2, 0); scene.add(flash); parts.userData.flash = flash;
      st.label({ text: 'luciferina + oxígeno', screen: [540, 470], t0: 0.3, color: COL.green, size: 38 });
      st.label({ text: 'luciferasa', p: [0, 1.2, 0], t0: (d) => d * 0.3, color: COL.blue, size: 36, dx: 220, dy: 0 });
      st.label({ text: 'luz fría', screen: [540, 1000], t0: (d) => d * 0.6, color: '#6affc8', size: 48 });
    }
    let fish = null;
    if (variant === 'deep') {
      fish = new T.Group(); scene.add(fish);
      const fm = new T.MeshStandardMaterial({ color: 0x4a4a68, roughness: 0.6 });
      const body = new T.Mesh(new T.SphereGeometry(0.9, 24, 16), fm); body.scale.set(1.2, 0.9, 0.8); fish.add(body);
      const jaw = new T.Mesh(new T.SphereGeometry(0.7, 20, 12, 0, PI * 2, PI / 2, PI / 2), fm); jaw.position.set(0.6, -0.15, 0); jaw.rotation.z = 0.3; fish.add(jaw);
      for (let i = 0; i < 8; i++) { const tooth = new T.Mesh(new T.ConeGeometry(0.04, 0.2, 6), new T.MeshStandardMaterial({ color: 0xf0f0e0 })); tooth.position.set(0.95 + (i % 2) * 0.05, -0.1, -0.4 + i * 0.11); tooth.rotation.z = PI; fish.add(tooth); }
      const eye = new T.Mesh(new T.SphereGeometry(0.12, 12, 8), new T.MeshBasicMaterial({ color: 0xd8e0e8 })); eye.position.set(0.55, 0.35, 0.5); fish.add(eye);
      const stalk = new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(0.2, 0.75, 0), new T.Vector3(0.9, 1.9, 0), new T.Vector3(1.7, 1.3, 0)), 20, 0.025, 6), fm); fish.add(stalk);
      const lure = glowSprite(0x6ad8ff, 1.2, 0.95); lure.position.set(1.7, 1.25, 0); fish.add(lure); fish.userData.lure = lure;
      const tail = new T.Mesh(new T.ConeGeometry(0.5, 0.8, 4), fm); tail.rotation.z = PI / 2; tail.position.set(-1.3, 0, 0); fish.add(tail);
      fish.position.set(-0.5, 2, 0); fish.scale.setScalar(0.8);
      for (let i = 0; i < 30; i++) { const g = glowSprite(r() > 0.5 ? 0x3ad8ff : 0x9a6aff, 0.25 + r() * 0.3, 0); scene.add(g); glows.push({ g, x: (r() - 0.5) * 9, y: r() * 5, z: -2 - r() * 4, ph: r() * 6, sp: 0.3 }); }
      st.label({ text: 'rape abisal', p: () => { const v = new T.Vector3(); fish.userData.lure.getWorldPosition(v); return v.toArray(); }, t0: 0.4, color: COL.blue, size: 38 });
      st.label({ text: '3 de cada 4 animales observados', screen: [540, 1000], t0: (d) => d * 0.45, color: COL.white, size: 40 });
    }
    return (lt, dur) => {
      const k = smooth(clamp(lt / dur));
      if (variant === 'hook' || variant === 'outro') glows.forEach((o) => { const z = 1 - o.row * 1.6 - ((lt * 0.6) % 1.6); o.g.position.set(o.x + Math.sin(lt + o.ph) * 0.2, -0.35 + Math.sin(o.x * 0.8 + lt * 1.5) * 0.08, z); o.g.material.opacity = 0.35 + 0.55 * Math.max(0, Math.sin(o.x * 0.7 + lt * 2.2 + o.row)); });
      if (variant === 'firefly' || variant === 'deep') glows.forEach((o) => { o.g.position.set(o.x + Math.sin(lt * 0.5 * o.sp + o.ph) * 0.4, o.y + Math.sin(lt * 0.7 * o.sp + o.ph) * 0.3, o.z); const b = Math.sin(lt * 1.8 * o.sp + o.ph); o.g.material.opacity = b > 0.1 ? 0.25 + 0.75 * (b - 0.1) / 0.9 : 0.12; });
      if (parts) {
        const m = smooth(clamp(lt / (dur * 0.55)));
        parts.userData.luc.position.set(lerp(-2.2, -0.3, m), lerp(0.6, -0.4, m), 0); parts.userData.ox.position.set(lerp(2.2, 0.3, m), lerp(0.6, -0.4, m), 0);
        parts.userData.flash.material.opacity = m > 0.95 ? 0.6 + 0.4 * Math.sin(lt * 6) : 0;
        parts.rotation.y = Math.sin(lt * 0.5) * 0.3;
      }
      if (fish) { fish.position.x = lerp(-1.4, 0.2, k); fish.rotation.y = Math.sin(lt * 0.6) * 0.15; fish.userData.lure.material.opacity = 0.7 + 0.3 * Math.sin(lt * 3); }
      if (variant === 'hook' || variant === 'outro') { camera.position.set(lerp(-0.5, 0.5, k), 1.6, 7); camera.lookAt(0, 0.4, -2); }
      else { camera.position.set(lerp(-0.5, 0.5, k), 2.1, variant === 'firefly' ? 7 : 6.5); camera.lookAt(0, 1.8, 0); }
      st.draw(lt, dur);
    };
  }

  // ================================================================== RENOS
  function reindeer(scale = 1) {
    const g = new T.Group();
    const fur = new T.MeshStandardMaterial({ color: 0x7a5a3e, roughness: 0.9 }), light = new T.MeshStandardMaterial({ color: 0xe8dcc8, roughness: 0.9 });
    const horn = new T.MeshStandardMaterial({ color: 0xc8b08a, roughness: 0.8 }), dark = new T.MeshStandardMaterial({ color: 0x2a2018 });
    const body = new T.Mesh(new T.CapsuleGeometry(0.42, 1.2, 8, 16), fur); body.rotation.z = PI / 2; body.position.y = 1.35; g.add(body);
    const mane = new T.Mesh(new T.SphereGeometry(0.38, 16, 12), light); mane.scale.set(0.8, 1, 0.9); mane.position.set(0.75, 1.45, 0); g.add(mane);
    const neck = new T.Mesh(new T.CylinderGeometry(0.2, 0.27, 0.7, 14), fur); neck.position.set(0.95, 1.85, 0); neck.rotation.z = -0.5; g.add(neck);
    const head = new T.Group(); head.position.set(1.2, 2.2, 0); g.add(head);
    const skull = new T.Mesh(new T.SphereGeometry(0.24, 16, 12), fur); skull.scale.set(1.5, 0.9, 0.9); skull.position.x = 0.12; head.add(skull);
    const nose = new T.Mesh(new T.SphereGeometry(0.08, 12, 8), dark); nose.position.set(0.47, -0.04, 0); head.add(nose);
    [-1, 1].forEach((s) => {
      const eye = new T.Mesh(new T.SphereGeometry(0.045, 10, 8), dark); eye.position.set(0.22, 0.08, s * 0.19); head.add(eye);
      const ear = new T.Mesh(new T.ConeGeometry(0.07, 0.22, 8), fur); ear.position.set(-0.08, 0.15, s * 0.2); ear.rotation.x = s * 1.1; head.add(ear);
      const main = new T.Mesh(new T.CylinderGeometry(0.03, 0.045, 0.9, 8), horn); main.position.set(-0.1, 0.55, s * 0.22); main.rotation.set(s * 0.35, 0, 0.35); head.add(main);
      [[0.25, 0.4], [0.45, -0.5], [0.7, 0.45]].forEach(([h, tilt]) => { const tine = new T.Mesh(new T.CylinderGeometry(0.02, 0.03, 0.35, 6), horn); tine.position.set(-0.1 - Math.sin(0.35) * h, 0.15 + h * 0.85, s * (0.22 + h * 0.3)); tine.rotation.set(s * 0.3, 0, tilt); head.add(tine); });
    });
    [[0.55, 0.22], [0.55, -0.22], [-0.55, 0.22], [-0.55, -0.22]].forEach(([x, z]) => { const leg = new T.Mesh(new T.CylinderGeometry(0.08, 0.06, 1.1, 10), fur); leg.position.set(x, 0.55, z); g.add(leg); const hoof = new T.Mesh(new T.CylinderGeometry(0.09, 0.1, 0.1, 10), dark); hoof.position.set(x, 0.05, z); g.add(hoof); });
    const tail = new T.Mesh(new T.SphereGeometry(0.12, 10, 8), light); tail.position.set(-1.05, 1.45, 0); g.add(tail);
    g.scale.setScalar(scale);
    return g;
  }

  function reindeerScene(canvas, variant) {
    const st = stage(canvas, { bg: 0x0c1a36, fog: [0x0c1a36, 16, 45], stars: true, hemi: 0.9, moon: 1.1, focus: 0.36 });
    const { scene, camera } = st;
    const snow = ground(scene, 0xdfe8f4);
    const fall = snowfall(scene, 140, [16, 9, 10], 21);
    let eye = null, iris = null, R = null; const lichen = [];
    if (variant === 'eyes') {
      eye = new T.Group(); eye.position.set(0, 2, 0); scene.add(eye);
      eye.add(new T.Mesh(new T.SphereGeometry(1.1, 40, 28), new T.MeshStandardMaterial({ color: 0x1a1410, roughness: 0.15 })));
      iris = new T.Mesh(new T.SphereGeometry(0.9, 40, 28, 0, PI * 2, 0, 0.9), new T.MeshStandardMaterial({ color: 0xd8a530, emissive: 0xd8a530, emissiveIntensity: 0.35, roughness: 0.3 }));
      iris.rotation.x = PI / 2; iris.position.z = 0.35; eye.add(iris);
      const pupil = new T.Mesh(new T.SphereGeometry(0.4, 24, 16), new T.MeshBasicMaterial({ color: 0x050505 })); pupil.scale.set(1.6, 0.6, 0.4); pupil.position.z = 1.02; eye.add(pupil);
      const shine = new T.Mesh(new T.SphereGeometry(0.1, 10, 8), new T.MeshBasicMaterial({ color: 0xffffff })); shine.position.set(0.35, 0.35, 1.05); eye.add(shine);
      st.label({ text: 'verano: dorado', screen: [540, 470], t0: 0.2, color: COL.gold, size: 42 });
      st.label({ text: 'invierno: azul', screen: [540, 1000], t0: (d) => d * 0.5, color: COL.blue, size: 46 });
    } else if (variant === 'uv') {
      const r = rng(33);
      for (let i = 0; i < 26; i++) { const l = new T.Mesh(new T.CircleGeometry(0.25 + r() * 0.35, 12), new T.MeshStandardMaterial({ color: 0xd8dcc8, roughness: 1 })); l.rotation.x = -PI / 2; l.position.set((r() - 0.5) * 8, 0.02, (r() - 0.5) * 6); scene.add(l); lichen.push(l); }
      R = reindeer(0.8); R.position.set(-2.6, 0, -2.5); R.rotation.y = 0.5; scene.add(R);
      st.label({ text: 'liquen', p: () => lichen[3].position.toArray(), t0: 0.3, color: COL.white, size: 36 });
      st.label({ text: 'ven luz ultravioleta', screen: [540, 470], t0: (d) => d * 0.35, color: '#c85aff', size: 42 });
      st.label({ text: 'vista del reno', screen: [540, 1000], t0: (d) => d * 0.5, color: '#c85aff', size: 40 });
    } else if (variant === 'hooves') {
      [[-1.05, 'summer'], [1.05, 'winter']].forEach(([x, kind]) => {
        const h = new T.Group(); h.position.set(x, 1.2, 0); scene.add(h);
        const pad = new T.Mesh(new T.SphereGeometry(0.55, 24, 16), new T.MeshStandardMaterial({ color: kind === 'summer' ? 0xc89a7a : 0x4a3a2a, roughness: kind === 'summer' ? 1 : 0.4 }));
        pad.scale.set(1, kind === 'summer' ? 0.45 : 0.3, 1.2); h.add(pad);
        const rim = new T.Mesh(new T.TorusGeometry(0.55, kind === 'summer' ? 0.05 : 0.11, 10, 40), new T.MeshStandardMaterial({ color: 0x2a2018, roughness: 0.3 })); rim.rotation.x = PI / 2; rim.scale.set(1, 1.2, 1); h.add(rim);
        h.rotation.x = 0.9; h.scale.setScalar(0.8); lichen.push(h);
      });
      st.label({ text: 'verano: almohadillas blandas', p: [-1.05, 1.8, 0], t0: 0.3, color: COL.gold, size: 34 });
      st.label({ text: 'invierno: bordes duros', p: [1.05, 0.5, 0], t0: (d) => d * 0.35, color: COL.blue, size: 34, dy: -200 });
    } else {
      R = reindeer(1); R.rotation.y = -0.35; scene.add(R);
      if (variant === 'hook') st.label({ text: 'renos de verdad', screen: [540, 1000], t0: (d) => d * 0.35, color: COL.white, size: 48 });
      if (variant === 'outro') fade(st);
    }
    return (lt, dur) => {
      const k = smooth(clamp(lt / dur));
      fall(lt);
      if (iris) { const w = smooth(prog(lt, dur * 0.35, dur * 0.4)); const c = new T.Color(0xd8a530).lerp(new T.Color(0x2a6ad8), w); iris.material.color.copy(c); iris.material.emissive.copy(c); eye.rotation.y = Math.sin(lt * 0.5) * 0.2; camera.position.set(0, 2, 5); camera.lookAt(0, 2, 0); }
      else if (variant === 'uv') {
        const uv = smooth(prog(lt, dur * 0.35, dur * 0.3));
        snow.material.color.copy(new T.Color(0xdfe8f4).lerp(new T.Color(0xb89aff), uv));
        lichen.forEach((l) => l.material.color.copy(new T.Color(0xd8dcc8).lerp(new T.Color(0x14101e), uv)));
        camera.position.set(lerp(-0.5, 0.5, k), 4.2, 7); camera.lookAt(0, 0.4, 0);
      } else if (variant === 'hooves') { lichen.forEach((h, i) => { h.rotation.y = lt * 0.4 * (i ? -1 : 1); }); camera.position.set(0, 2.0, 7.5); camera.lookAt(0, 1.2, 0); }
      else { if (R) { R.position.x = Math.sin(lt * 0.3) * 0.3; } camera.position.set(lerp(-0.8, 0.8, k), 2.2, 7.5); camera.lookAt(0, 1.6, 0); }
      st.draw(lt, dur);
    };
  }

  const reg = (name, fn) => window.VF.three.register(name, fn, { full: true });
  ['hook', 'water', 'grow', 'unique', 'outro'].forEach((v) => reg(`copo_${v}`, (c) => snowScene(c, v)));
  ['hook', 'feathers', 'huddle', 'feet', 'outro'].forEach((v) => reg(`ping_${v}`, (c) => penguinScene(c, v)));
  ['hook', 'shell', 'colors', 'atoms', 'outro'].forEach((v) => reg(`fue_${v}`, (c) => fireworkScene(c, v)));
  ['hook', 'firefly', 'reaction', 'deep', 'outro'].forEach((v) => reg(`bio_${v}`, (c) => bioScene(c, v)));
  ['hook', 'eyes', 'uv', 'hooves', 'outro'].forEach((v) => reg(`reno_${v}`, (c) => reindeerScene(c, v)));
})();
