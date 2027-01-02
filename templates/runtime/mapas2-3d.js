// Segunda tanda de mapas de Latinoamérica (map_col, map_bol, map_arg, map_ven, map_mex). Usa el kit de mapas-3d.js
// (proyección, países, rutas, cámara). Las alturas están exageradas para que se vean.
(() => {
  'use strict';
  const K = window.VF && window.VF.three && window.VF.three.kit, MK = K && K.mapas;
  if (!MK) return;
  const { T, PI, W, H, COL, clamp, smooth, lerp, prog, onGlow } = K;
  const { fade, std, basic, mesh } = K.piezas;
  const { DATA, DEPTH, LON0, LAT0, P, geos, marker, volcano, route, cam, mapStage, reveal, say, HORN } = MK;
  const GOLD = 0xffb000, CYAN = 0x1fa8ff, WHITE = 0xffffff;

  // Pieza suelta de mapa a partir de un contorno [[lon, lat], …].
  function slab(scene, ring, mat, depth = DEPTH) {
    const shape = new T.Shape(ring.map(([lon, lat]) => new T.Vector2(lon - LON0, lat - LAT0)));
    const g = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false }); g.rotateX(-PI / 2);
    const m = mesh(scene, g, mat); m.userData.fx = true; return m;
  }
  const veil = (ctx, a, k = 0.72) => { ctx.fillStyle = `rgba(6,16,34,${(k * a).toFixed(3)})`; ctx.fillRect(0, 0, W, H); };

  // ================================================================== COLOMBIA: dos mares
  const COL_V = { c: [-74.5, 7], h: 30, back: 11 };
  const CARIBE = [[-71.4, 12.9], [-73, 11.9], [-74.7, 11.6], [-76, 10.8], [-76.5, 9.5], [-77.1, 8.9]];
  const PACIFICO = [[-78.5, 7], [-78.1, 6.2], [-78.1, 5.2], [-77.9, 4], [-78.6, 2.9], [-79.4, 1.7]];
  const BARCO = [[-75.7, 10.5], [-77, 10.6], [-78.8, 10], [-79.9, 9.5], [-79.92, 9.27], [-79.7, 9.1], [-79.53, 8.85], [-79.5, 8], [-79.1, 6.4], [-78.2, 4.8], [-77.3, 3.85]];
  function colWorld(canvas) {
    const { st, M } = mapStage(canvas);
    return { st, M, car: route(st.scene, CARIBE, { color: 0xffffff, r: 0.2 }), pac: route(st.scene, PACIFICO, { color: 0xff3b2e, r: 0.2, glow: false }) };
  }
  function colHook(canvas) {
    const { st, M, car, pac } = colWorld(canvas);
    st.label({ text: 'Colombia', p: P(-73, 3.5, 0.3), t0: -0.4, color: COL.gold, size: 58 });
    return (lt, d) => {
      M.C.COL.look(0, GOLD, 0.45); car.set(reveal(lt, d * 0.55, d * 0.22)); pac.set(reveal(lt, d * 0.75, d * 0.22));
      cam(st.camera, { c: [-74, 6.5], h: 26, back: 9 }, COL_V, lt / d); st.draw(lt, d);
    };
  }
  function colSeas(canvas) {
    const { st, M, car, pac } = colWorld(canvas);
    st.label({ text: say('mar Caribe', 'Caribbean Sea'), p: P(-75.5, 13, 0.2), t0: 0.1, color: COL.blue, size: 50 });
    st.label({ text: say('océano Pacífico', 'Pacific Ocean'), p: P(-79.2, 4.2, 0.2), t0: (d) => d * 0.55, color: COL.orange, size: 46, dy: 30 });
    return (lt, d) => {
      const p = 0.5 + 0.5 * Math.sin(lt * 6);
      M.C.COL.look(0, GOLD, 0.45); car.set(1); pac.set(1);
      car.m.scale.y = 1 + (lt < d * 0.5 ? p * 3 : 0); pac.m.scale.y = 1 + (lt > d * 0.5 ? p * 3 : 0);
      cam(st.camera, COL_V, { c: [-75, 7], h: 30, back: 11 }, lt / d); st.draw(lt, d);
    };
  }
  function colOnly(canvas) {
    const { st, M, car, pac } = colWorld(canvas);
    const others = ['VEN', 'GUY', 'SUR', 'GUF', 'BRA', 'URY', 'ARG', 'CHL', 'PER', 'ECU', 'BOL', 'PRY'];
    st.label({ text: say('el único de Sudamérica', 'the only one in South America'), screen: [540, 560], t0: (d) => d * 0.25, color: COL.gold, size: 48 });
    return (lt, d) => {
      const a = reveal(lt, d * 0.1, 0.6);
      M.C.COL.look(0, GOLD, 0.5 + 0.15 * Math.sin(lt * 5)); others.forEach((i) => M.C[i].look(0, null, 0, 0.75 * a));
      car.set(1); pac.set(1);
      cam(st.camera, { c: [-75, 7], h: 30, back: 11 }, { c: [-66, -14], h: 84, back: 26 }, lt / d); st.draw(lt, d);
    };
  }
  function colShip(canvas) {
    const { st, M } = colWorld(canvas);
    const short = route(st.scene, BARCO, { color: 0xffffff, r: 0.11 });
    const longWay = route(st.scene, [[-75.7, 10.5], ...HORN.slice(1, -3), [-80.5, 1.5], [-77.3, 3.85]], { color: 0xff3b2e, r: 0.6, seg: 6, glow: false });
    st.label({ text: say('Canal de Panamá', 'Panama Canal'), p: P(-79.8, 9.1, 0.2), t0: 0.3, t1: (d) => d * 0.45, color: COL.white, size: 44, dy: 60 });
    st.label({ text: say('o rodear Sudamérica', 'or around South America'), screen: [540, 560], t0: (d) => d * 0.6, color: COL.orange, size: 48 });
    return (lt, d) => {
      M.C.COL.look(0, GOLD, 0.45); short.set(reveal(lt, 0.1, d * 0.38)); longWay.set(smooth(prog(lt, d * 0.48, d * 0.48)));
      cam(st.camera, { c: [-77.5, 7.5], h: 15, back: 6 }, { c: [-63, -23], h: 94, back: 28 }, prog(lt, d * 0.42, d * 0.3)); st.draw(lt, d);
    };
  }
  function colOutro(canvas) {
    const { st, M, car, pac } = colWorld(canvas); fade(st);
    return (lt, d) => { M.C.COL.look(0, GOLD, 0.45); car.set(1); pac.set(1); cam(st.camera, { c: [-74, 7], h: 36, back: 13 }, COL_V, lt / d); st.draw(lt, d); };
  }

  // ================================================================== BOLIVIA: el Salar de Uyuni
  // Contorno aproximado del salar, escalado para que su área sea la real (≈ 10.580 km²) al compararlo con Puerto Rico.
  const UYUNI = [[-68.14, -20.35], [-68.12, -20.02], [-67.95, -19.9], [-67.78, -19.98], [-67.62, -19.78], [-67.4, -19.72], [-67.2, -19.86], [-67.02, -20.1], [-66.97, -20.3], [-67.12, -20.52], [-67.4, -20.6], [-67.62, -20.62], [-67.85, -20.5]].map(([x, y]) => [-67.55 + (x + 67.55) * 1.12, -20.2 + (y + 20.2) * 1.12]);
  const UY = [-67.55, -20.2], UYV = { c: [-67.55, -20.25], h: 2.3, back: 1.5 };
  function bolWorld(canvas) {
    const { st, M } = mapStage(canvas);
    const mat = std(0xffffff, { roughness: 0.35, emissive: 0x555c66 });
    const salt = slab(st.scene, UYUNI, mat, DEPTH + 0.012);
    return { st, M, salt, mat };
  }
  function bolHook(canvas) {
    const { st, M } = bolWorld(canvas);
    st.label({ text: 'Bolivia', p: P(-64.6, -17, 0.3), t0: -0.4, color: COL.gold, size: 52 });
    st.label({ text: say('¿qué es esto?', "what's this?"), p: P(...UY, 0.2), t0: -0.4, t1: (d) => d * 0.55, color: COL.white, size: 42, dy: 130 });
    return (lt, d) => { M.C.BOL.look(0, 0xc8641a, 0.45); cam(st.camera, { c: [-66.2, -18.2], h: 13, back: 5 }, UYV, prog(lt, d * 0.4, d * 0.6)); st.draw(lt, d); };
  }
  function bolSize(canvas) {
    const { st, M } = bolWorld(canvas);
    // Puerto Rico a la misma escala (a 18° y 20° de latitud un grado mide casi lo mismo).
    const pr = new T.Group(); st.scene.add(pr);
    const pm = std(0x35c759, { roughness: 0.7 }); geos('PRI').forEach(({ g }) => { mesh(pr, g, pm).userData.fx = true; });
    const off = [UY[0] + 66.44, 0, -(UY[1] + 0.85 - 18.22)];
    st.label({ text: say('Salar de Uyuni', 'Salar de Uyuni'), p: P(UY[0], UY[1] - 0.1, 0.15), t0: 0.1, t1: (d) => d * 0.5, color: COL.blue, size: 46 });
    st.label({ text: '10.582 km²'.replace('.', say('.', ',')), screen: [540, 1000], t0: (d) => d * 0.4, color: COL.gold, size: 56 });
    st.label({ text: 'Puerto Rico', p: P(UY[0], UY[1] + 0.85, 0.2), t0: (d) => d * 0.78, color: COL.white, size: 42, dy: 10 });
    return (lt, d) => {
      M.C.BOL.look(0, 0xc8641a, 0.45);
      const a = reveal(lt, d * 0.62, 0.7); pr.visible = a > 0.01; pr.position.set(off[0] + (1 - a) * 5, 0.075 + (1 - a) * 1.2, off[2]);
      cam(st.camera, UYV, { c: [-67.55, -19.85], h: 4.4, back: 2.2 }, lt / d); st.draw(lt, d);
    };
  }
  function bolFlat(canvas) {
    const { st, M } = bolWorld(canvas);
    const sat = new T.Group(); st.scene.add(sat);
    mesh(sat, new T.BoxGeometry(0.1, 0.07, 0.07), std(0xd9dde4, { metalness: 0.6, roughness: 0.3 }));
    [-1, 1].forEach((s) => mesh(sat, new T.BoxGeometry(0.17, 0.006, 0.08), std(0x2250c8, { metalness: 0.4, roughness: 0.3 }), [s * 0.15, 0, 0]));
    const beam = mesh(st.scene, new T.ConeGeometry(0.22, 1, 24, 1, true), new T.MeshBasicMaterial({ color: 0x7fe0ff, transparent: true, opacity: 0.35, side: T.DoubleSide, depthWrite: false }));
    onGlow(beam);
    st.label({ text: say('menos de 1 metro de desnivel', 'less than 1 meter of height change'), screen: [540, 1000], t0: (d) => d * 0.2, t1: (d) => d * 0.62, color: COL.gold, size: 44 });
    st.label({ text: say('satélite', 'satellite'), p: () => sat.position.toArray(), t0: (d) => d * 0.68, color: COL.white, size: 42, dy: 70 });
    return (lt, d) => {
      M.C.BOL.look(0, 0xc8641a, 0.45);
      const a = reveal(lt, d * 0.55, 0.7), x = lerp(-1.1, 0.35, smooth(prog(lt, d * 0.5, d * 0.5)));
      const p = P(UY[0] + x * 0.8, UY[1] + 0.05, 0.62); sat.visible = beam.visible = a > 0.01; sat.position.set(...p); sat.rotation.y = 0.3;
      beam.scale.set(a, 0.48, a); beam.position.set(p[0], 0.36, p[2]);
      cam(st.camera, { c: [-67.55, -19.95], h: 2.1, back: 2.4 }, { c: [-67.55, -19.8], h: 1.9, back: 2.8 }, lt / d); st.draw(lt, d);
    };
  }
  function bolMirror(canvas) {
    const { st, M, mat } = bolWorld(canvas);
    const A = new T.Color(0xffffff), B = new T.Color(0x66c4ff), puffs = [];
    for (let i = 0; i < 16; i++) {
      const x = UY[0] - 0.42 + (i % 8) * 0.12, z = UY[1] - 0.15 + (i < 8 ? 0.24 : -0.08) + 0.05 * Math.sin(i * 7), r = 0.05 + 0.025 * ((i * 5) % 4) / 3;
      const c = mesh(st.scene, new T.SphereGeometry(r, 14, 10), std(0xffffff, { roughness: 1, emissive: 0x556070 }), P(x, z, 0.62)); c.scale.y = 0.6;
      const f = mesh(st.scene, new T.CircleGeometry(r * 1.05, 20), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }), P(x, z, DEPTH + 0.02)); f.rotation.x = -PI / 2;
      puffs.push({ c, f, x: c.position.x });
    }
    const rain = []; for (let i = 0; i < 60; i++) rain.push(mesh(st.scene, new T.BoxGeometry(0.004, 0.06, 0.004), basic(0x9fdcff, { transparent: true, opacity: 0.8 })));
    st.label({ text: say('un espejo gigante', 'a giant mirror'), screen: [540, 1000], t0: (d) => d * 0.5, color: COL.blue, size: 54 });
    return (lt, d) => {
      M.C.BOL.look(0, 0xc8641a, 0.45);
      const w = reveal(lt, d * 0.25, d * 0.35); mat.color.copy(A).lerp(B, w); mat.roughness = lerp(0.35, 0.08, w); mat.emissive.setHex(0x555c66).lerp(new T.Color(0x1b4f80), w);
      puffs.forEach(({ c, f, x }) => { c.position.x = x + lt * 0.02; f.position.x = c.position.x; f.material.opacity = 0.75 * w; });
      const on = 1 - reveal(lt, d * 0.5, 0.5);
      rain.forEach((m, i) => { m.visible = on > 0.05; const fall = (lt * 1.6 + i * 0.137) % 1; m.position.set(...P(UY[0] - 0.45 + ((i * 37) % 60) / 60 * 0.95, UY[1] - 0.25 + ((i * 23) % 60) / 60 * 0.45, 0.6 - 0.45 * fall)); });
      cam(st.camera, { c: [-67.55, -19.85], h: 1.7, back: 2.7 }, { c: [-67.5, -19.85], h: 1.5, back: 2.4 }, lt / d); st.draw(lt, d);
    };
  }
  function bolOutro(canvas) {
    const { st, M } = bolWorld(canvas); fade(st);
    return (lt, d) => { M.C.BOL.look(0, 0xc8641a, 0.45); cam(st.camera, { c: [-67.5, -20.05], h: 2.4, back: 1.6 }, { c: [-65.6, -18], h: 13, back: 5 }, lt / d); st.draw(lt, d); };
  }

  // ================================================================== ARGENTINA: el punto más alto y el más bajo
  const ACON = [-70.01, -32.65], CARB = [-68.35, -49.58];
  const AC_V = { c: [ACON[0], ACON[1] + 0.9], h: 2.0, back: 3.2 };
  function argWorld(canvas) {
    const { st, M } = mapStage(canvas);
    const peak = volcano(st.scene, ...ACON, { h: 0.75, r: 0.3, snow: 0.45 }); peak.set(1);
    [[-0.35, 0.3, 0.4], [0.2, 0.55, 0.34], [-0.2, -0.45, 0.36], [-0.3, 0.9, 0.3], [0.05, -0.9, 0.3], [-0.45, -0.05, 0.32]].forEach(([x, y, h]) => volcano(st.scene, ACON[0] + x, ACON[1] + y, { h, r: h * 0.45, snow: 0.3 }).set(1));
    const low = marker(st.scene, ...CARB, { color: 0x24e0ff, r: 0.6 });
    return { st, M, peak, low };
  }
  const argLook = (M) => M.C.ARG.look(0, 0xff8a2a, 0.35);
  function argHook(canvas) {
    const { st, M, peak, low } = argWorld(canvas);
    st.label({ text: 'Aconcagua · Argentina', p: peak.top, t0: -0.4, t1: (d) => d * 0.6, color: COL.gold, size: 46, dy: 70 });
    st.label({ text: say('¿el más bajo?', 'the lowest?'), p: P(...CARB, 0.3), t0: (d) => d * 0.78, color: COL.blue, size: 46, dy: 80 });
    return (lt, d) => { argLook(M); low.set(reveal(lt, d * 0.72, 0.4), lt); cam(st.camera, AC_V, { c: [-66, -45], h: 56, back: 19 }, prog(lt, d * 0.42, d * 0.55)); st.draw(lt, d); };
  }
  function argHigh(canvas) {
    const { st, M, peak, low } = argWorld(canvas); low.set(0, 0);
    st.label({ text: say('≈ 6.960 m', '≈ 6,960 m'), p: peak.top, t0: 0.2, color: COL.gold, size: 54, dy: 70 });
    st.label({ text: say('la más alta fuera de Asia', 'the highest outside Asia'), screen: [540, 1000], t0: (d) => d * 0.5, color: COL.white, size: 46 });
    return (lt, d) => { argLook(M); cam(st.camera, { c: [ACON[0] - 0.1, ACON[1] + 0.9], h: 2.6, back: 3.6 }, { c: [ACON[0] + 0.05, ACON[1] + 0.9], h: 1.9, back: 3.0 }, lt / d); st.draw(lt, d); };
  }
  // Corte del terreno junto a la laguna: dibujo aparte, con el nivel del mar como referencia.
  function argLow(canvas) {
    const { st, M, low } = argWorld(canvas);
    st.label({ text: say('Laguna del Carbón', 'Laguna del Carbón'), p: P(...CARB, 0.3), t0: (d) => d * 0.12, t1: (d) => d * 0.5, color: COL.blue, size: 44, dy: 80 });
    st.overlay = (ctx, lt, d) => {
      const a = smooth(prog(lt, d * 0.5, 0.5)); if (a <= 0) return;
      veil(ctx, a, 0.8); ctx.globalAlpha = a; const sea = 560, k = smooth(prog(lt, d * 0.58, 0.9)), bot = lerp(sea, 850, k);
      ctx.fillStyle = '#b98a52'; ctx.beginPath(); ctx.moveTo(0, 500); ctx.lineTo(330, 500); ctx.quadraticCurveTo(430, 505, 470, bot); ctx.lineTo(690, bot); ctx.quadraticCurveTo(735, 505, 830, 500); ctx.lineTo(W, 500); ctx.lineTo(W, 1000); ctx.lineTo(0, 1000); ctx.fill();
      ctx.fillStyle = '#35c6ff'; ctx.fillRect(468, bot - 26, 224, 28);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.setLineDash([22, 16]); ctx.beginPath(); ctx.moveTo(0, sea); ctx.lineTo(W, sea); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = '#ffc93a'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(580, sea); ctx.lineTo(580, bot - 30); ctx.stroke(); ctx.globalAlpha = 1;
      st.pill(say('nivel del mar', 'sea level'), 190, sea - 110, { color: COL.white, size: 38, alpha: a });
      if (k > 0.5) st.pill('−105 m', 580, 700, { color: COL.gold, size: 60, alpha: a });
    };
    return (lt, d) => { argLook(M); low.set(1, lt); cam(st.camera, { c: [-66, -45], h: 56, back: 19 }, { c: [CARB[0], CARB[1] - 0.5], h: 16, back: 6 }, prog(lt, 0, d * 0.5)); st.draw(lt, d); };
  }
  function argBoth(canvas) {
    const { st, M, low } = argWorld(canvas);
    const high = marker(st.scene, ...ACON, { color: 0xffc93a, r: 0.8, h: 1 });
    const link = route(st.scene, [[ACON[0], ACON[1]], [-67.3, -41], CARB], { color: 0xffffff, r: 0.14 });
    st.label({ text: say('más alto', 'highest'), p: P(...ACON, 1), t0: (d) => d * 0.4, color: COL.gold, size: 48, dy: 70 });
    st.label({ text: say('más bajo', 'lowest'), p: P(...CARB, 0.3), t0: 0.2, color: COL.blue, size: 48, dy: 80 });
    return (lt, d) => { M.C.ARG.look(0, 0xff8a2a, 0.35 + 0.12 * Math.sin(lt * 5)); low.set(1, lt); high.set(reveal(lt, d * 0.35, 0.4), lt); link.set(reveal(lt, d * 0.45, d * 0.35)); cam(st.camera, { c: [-66, -43], h: 62, back: 20 }, { c: [-66, -42.5], h: 60, back: 20 }, lt / d); st.draw(lt, d); };
  }
  function argOutro(canvas) {
    const { st, M, low } = argWorld(canvas); fade(st); low.set(0, 0);
    return (lt, d) => { argLook(M); cam(st.camera, { c: [-66, -45], h: 54, back: 18 }, AC_V, lt / d); st.draw(lt, d); };
  }

  // ================================================================== VENEZUELA: el Salto Ángel
  const ANG = [-62.535, 5.97];
  function venWorld(canvas) {
    const { st, M } = mapStage(canvas);
    const g = new T.Group(); g.position.set(...P(...ANG, DEPTH)); st.scene.add(g);
    const rock = std(0x8a5f45, { roughness: 0.95, flatShading: true }), moss = std(0x3f8f3c, { roughness: 0.9 });
    const tepui = (x, z, r, h) => { mesh(g, new T.CylinderGeometry(r, r * 1.12, h, 11), rock, [x, h / 2, z]); mesh(g, new T.CylinderGeometry(r * 0.98, r, 0.03, 11), moss, [x, h + 0.015, z]); };
    tepui(0, -0.5, 0.52, 0.8); tepui(-1.0, -0.9, 0.3, 0.5); tepui(0.95, -1.05, 0.34, 0.58); tepui(1.5, -0.3, 0.2, 0.36); tepui(-1.5, -0.2, 0.18, 0.3);
    const fall = onGlow(mesh(g, new T.BoxGeometry(0.045, 1, 0.02), basic(0xeaf7ff)));
    const foam = []; for (let i = 0; i < 22; i++) { const s = K.glowSprite(0xe8f6ff, 0.07 + (i % 4) * 0.02, 0.3); g.add(s); foam.push({ s, ph: i / 22 }); }
    return { st, M, g, water(u, lt, mist = 1) {
      M.C.VEN.look(0, 0x2fae4a, 0.5);
      const h = Math.max(0.001, 0.8 * clamp(u)); fall.visible = u > 0.01; fall.scale.y = h; fall.position.set(0.02, 0.8 - h / 2, 0.085);
      foam.forEach(({ s, ph }) => { const f = (lt * 0.3 + ph) % 1; s.visible = u > 0.95; s.position.set(0.02 + Math.sin(ph * 40) * 0.16 * f * mist, 0.03 + 0.28 * f * mist, 0.12 + 0.08 * f); s.material.opacity = 0.28 * (1 - f); });
    } };
  }
  const AN = (h, back, y = 0.1, x = 0) => ({ c: [ANG[0] + x, ANG[1] + y], h, back });
  function venHook(canvas) {
    const { st, water } = venWorld(canvas);
    st.label({ text: 'Venezuela', screen: [540, 1000], t0: -0.4, color: COL.gold, size: 52 });
    return (lt, d) => { water(smooth(prog(lt, d * 0.5, d * 0.4)), lt); cam(st.camera, AN(3.8, 4.6, 0.85), AN(3.2, 4.0, 0.8), lt / d); st.draw(lt, d); };
  }
  function venFall(canvas) {
    const { st, water } = venWorld(canvas);
    st.label({ text: say('Salto Ángel', 'Angel Falls'), screen: [540, 1000], t0: 0.1, t1: (d) => d * 0.56, color: COL.blue, size: 50 });
    st.label({ text: '979 m', screen: [540, 1000], t0: (d) => d * 0.6, color: COL.gold, size: 64 });
    return (lt, d) => { water(1, lt); cam(st.camera, AN(3.2, 4.0, 0.8), AN(2.5, 3.5, 0.75), lt / d); st.draw(lt, d); };
  }
  // Comparación a escala: pared de 979 m y torres de 330 m apiladas.
  function venTowers(canvas) {
    const { st, water } = venWorld(canvas);
    const tower = (ctx, x, y, h) => { // y = base
      ctx.strokeStyle = '#ffc93a'; ctx.fillStyle = '#ffc93a'; ctx.lineWidth = 7; const w = h * 0.2;
      ctx.beginPath(); ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x - w * 0.25, y - h * 0.45, x - 3, y - h); ctx.lineTo(x + 3, y - h); ctx.quadraticCurveTo(x + w * 0.25, y - h * 0.45, x + w, y); ctx.stroke();
      [[0.24, 0.62], [0.45, 0.38]].forEach(([k, q]) => ctx.fillRect(x - w * q, y - h * k, 2 * w * q, 8));
      for (let i = 0; i < 9; i++) { const a = i / 9, b = (i + 1) / 9, wa = w * Math.pow(1 - a, 1.9), wb = w * Math.pow(1 - b, 1.9); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - wa, y - h * a); ctx.lineTo(x + wb, y - h * b); ctx.moveTo(x + wa, y - h * a); ctx.lineTo(x - wb, y - h * b); ctx.stroke(); }
    };
    st.overlay = (ctx, lt, d) => {
      const a = smooth(prog(lt, 0.05, 0.4)); veil(ctx, a, 0.78); ctx.globalAlpha = a;
      const base = 965, top = 400, full = base - top, one = full * 330 / 979;
      ctx.fillStyle = '#8a5f45'; ctx.fillRect(120, top, 330, full); ctx.fillStyle = '#3f9f3c'; ctx.fillRect(120, top - 12, 330, 18);
      ctx.fillStyle = '#eaf7ff'; ctx.fillRect(372, top, 24, full);
      ctx.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 9; i++) ctx.fillRect(374 + (i % 3) * 7, top + ((lt * 420 + i * 67) % full), 4, 26);
      for (let i = 0; i < 3; i++) { const k = smooth(prog(lt, d * (0.25 + 0.2 * i), 0.45)); if (k > 0) { ctx.globalAlpha = a * k; tower(ctx, 740, base - one * i - (1 - k) * 160, one); } }
      ctx.globalAlpha = 1; st.pill('979 m', 250, 700, { color: COL.blue, size: 50, alpha: a });
      const q = smooth(prog(lt, d * 0.75, 0.4)); if (q > 0) st.pill('3 × 330 m', 930, 700, { color: COL.gold, size: 40, alpha: q });
    };
    return (lt, d) => { water(1, lt); cam(st.camera, AN(1.0, 1.7, 0.3), AN(1.0, 1.7, 0.3), 0); st.draw(lt, d); };
  }
  function venMist(canvas) {
    const { st, water } = venWorld(canvas);
    st.label({ text: say('niebla', 'mist'), screen: [540, 1000], t0: (d) => d * 0.5, color: COL.white, size: 50 });
    return (lt, d) => { water(1, lt, 1 + 1.4 * reveal(lt, d * 0.3, d * 0.5)); cam(st.camera, AN(2.3, 3.0, 0.65), AN(1.7, 2.5, 0.55), lt / d); st.draw(lt, d); };
  }
  function venOutro(canvas) {
    const { st, water } = venWorld(canvas); fade(st);
    return (lt, d) => { water(1, lt); cam(st.camera, AN(3.0, 3.8, 0.8), AN(6, 6, 0.9), lt / d); st.draw(lt, d); };
  }

  // ================================================================== MÉXICO: la península que se separa
  const MEX_RING = () => DATA.countries.MEX.p.reduce((a, b) => (b.length > a.length ? b : a));
  const cut = () => MEX_RING().findIndex((p) => p[0] === -114.93 && p[1] === 31.9);
  const NW = [-0.84, 0.54], JOIN = [2.8, -1.2]; // rumbo noroeste y desplazamiento (esquemático) que cierra el golfo
  const MX = { c: [-112, 27], h: 22, back: 9 };
  function mexWorld(canvas) {
    const { st, M } = mapStage(canvas); M.C.MEX.g.visible = false;
    const ring = MEX_RING(), i = cut(), land = std(0x4f9a46, { roughness: 0.8 }), pen = std(0xff9d2e, { roughness: 0.7, emissive: 0x301500 });
    const a = ring.findIndex((p) => p[0] === -114.72 && p[1] === 32.72);
    const main = a < i ? ring.slice(a, i + 1) : [...ring.slice(a), ...ring.slice(0, i + 1)];
    const rest = []; for (let k = i; k !== a; k = (k + 1) % ring.length) rest.push(ring[k]); rest.push(ring[a]);
    const parts = []; slab(st.scene, main, land); DATA.countries.MEX.p.filter((r) => r !== ring).forEach((r) => { const own = r[0][0] < -112.1 && r[0][1] < 28.5; const m = slab(st.scene, r, own ? pen : land); if (own) parts.push(m); });
    parts.push(slab(st.scene, rest, pen, DEPTH + 0.02));
    return { st, M, at(k) { const [x, y] = k >= 0 ? [JOIN[0] * k, JOIN[1] * k] : [NW[0] * -k, NW[1] * -k]; parts.forEach((m) => m.position.set(x, 0, -y)); } }; // k = 1: pegada; k < 0: grados hacia el noroeste
  }
  function arrow(st) {
    const a = [-113.4, 25.0], b = [a[0] + NW[0] * 3.4, a[1] + NW[1] * 3.4], red = basic(0xff3b2e);
    const r = route(st.scene, [a, b], { color: 0xff3b2e, r: 0.17, h: 0.3, seg: 10, glow: false });
    const tip = mesh(st.scene, new T.ConeGeometry(0.5, 1.0, 20), red); tip.userData.fx = true; tip.rotation.order = 'YXZ'; tip.rotation.set(-PI / 2, Math.atan2(-NW[0], NW[1]), 0);
    return { set(u) { r.set(u); tip.visible = u > 0.02; tip.position.set(...r.at(Math.max(0.01, u))); } };
  }
  function mexHook(canvas) {
    const { st, at } = mexWorld(canvas); const ar = arrow(st);
    st.label({ text: 'Baja California', p: P(-113, 27.6, 0.3), t0: -0.4, t1: (d) => d * 0.55, color: COL.gold, size: 50, dy: 90 });
    return (lt, d) => { at(0); ar.set(reveal(lt, d * 0.58, d * 0.35)); cam(st.camera, { c: [-112, 27.3], h: 20, back: 8 }, MX, lt / d); st.draw(lt, d); };
  }
  function mexJoin(canvas) {
    const { st, at } = mexWorld(canvas);
    st.label({ text: say('antes', 'before'), screen: [540, 1000], t0: (d) => d * 0.75, color: COL.gold, size: 54 });
    return (lt, d) => { at(smooth(prog(lt, d * 0.35, d * 0.4))); cam(st.camera, MX, { c: [-110, 26.6], h: 20, back: 8 }, lt / d); st.draw(lt, d); };
  }
  function mexOpen(canvas) {
    const { st, at } = mexWorld(canvas);
    st.label({ text: say('golfo de California', 'Gulf of California'), p: P(-111, 27, 0.2), t0: (d) => d * 0.55, color: COL.blue, size: 46, dy: 60 });
    st.label({ text: say('hace ≈ 5 millones de años', '≈ 5 million years ago'), screen: [540, 1000], t0: (d) => d * 0.6, color: COL.gold, size: 46 });
    return (lt, d) => { at(1 - smooth(prog(lt, 0.1, d * 0.6))); cam(st.camera, { c: [-110, 26.6], h: 20, back: 8 }, { c: [-111, 27.2], h: 19, back: 8 }, lt / d); st.draw(lt, d); };
  }
  function mexMove(canvas) {
    const { st, at } = mexWorld(canvas); const ar = arrow(st);
    st.label({ text: say('unos centímetros al año', 'a few centimeters a year'), screen: [540, 1000], t0: (d) => d * 0.45, color: COL.gold, size: 48 });
    return (lt, d) => { at(-0.5 * smooth(prog(lt, 0.2, d * 0.8))); ar.set(0.35 + 0.65 * ((lt * 0.5) % 1)); cam(st.camera, { c: [-112, 27.2], h: 21, back: 8 }, { c: [-112.6, 27.6], h: 20, back: 8 }, lt / d); st.draw(lt, d); };
  }
  function mexOutro(canvas) {
    const { st, at } = mexWorld(canvas); fade(st);
    return (lt, d) => { at(0); cam(st.camera, MX, { c: [-103, 23], h: 34, back: 12 }, lt / d); st.draw(lt, d); };
  }

  const reg = (c, o) => Object.entries(o).forEach(([n, fn]) => window.VF.three.register(`map_${c}_${n}`, fn, { full: true }));
  reg('col', { hook: colHook, seas: colSeas, only: colOnly, ship: colShip, outro: colOutro });
  reg('bol', { hook: bolHook, size: bolSize, flat: bolFlat, mirror: bolMirror, outro: bolOutro });
  reg('arg', { hook: argHook, high: argHigh, low: argLow, both: argBoth, outro: argOutro });
  reg('ven', { hook: venHook, fall: venFall, towers: venTowers, mist: venMist, outro: venOutro });
  reg('mex', { hook: mexHook, join: mexJoin, open: mexOpen, move: mexMove, outro: mexOutro });
})();
