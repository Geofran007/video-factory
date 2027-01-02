// Videos de mapas de Latinoamérica (map_*). Diseño propio con Three.js r149; cada escena solo depende de lt.
// Contornos reales de Natural Earth (dominio público) en mapas-datos.js, simplificados con scripts propios.
// Proyección simple: 1 unidad = 1 grado; x = lon − LON0, z = −(lat − LAT0). En sentido norte-sur las distancias
// se conservan en todo el mapa (1° de latitud ≈ 111 km), por eso Chile puede trasladarse sobre Europa sin deformarse
// en su largo.
// Kit: países en relieve que se levantan y colorean, marcadores que laten, volcanes, rutas que se dibujan, cámara
// por coordenadas. Todos los ganchos siguen el mismo patrón: "Mira este… Ahora voy a marcar…" con el dato ya
// visible en el primer cuadro (look v3).
(() => {
  'use strict';
  const K = window.VF && window.VF.three && window.VF.three.kit;
  const DATA = window.VF_MAPAS;
  if (!K || !K.piezas || !DATA) return;
  const { T, PI, W, H, COL, clamp, smooth, lerp, prog, stage, onGlow } = K;
  const { fade, std, basic, mesh } = K.piezas;
  const EN = () => window.VF.lang === 'en';
  const say = (es, en) => (EN() ? en : es);

  // ================================================================== PROYECCIÓN Y GEOMETRÍA
  const LON0 = -65, LAT0 = -15, DEPTH = 0.12;
  const P = (lon, lat, h = 0) => [lon - LON0, h, -(lat - LAT0)];
  const GEO = {}; // geometrías de cada país, compartidas entre escenas
  function geos(iso) {
    if (GEO[iso]) return GEO[iso];
    const c = DATA.countries[iso]; if (!c) throw new Error(`mapa sin país ${iso}`);
    return (GEO[iso] = c.p.map((ring) => {
      const shape = new T.Shape(ring.map(([lon, lat]) => new T.Vector2(lon - LON0, lat - LAT0)));
      const g = new T.ExtrudeGeometry(shape, { depth: DEPTH, bevelEnabled: false }); g.rotateX(-PI / 2);
      const pts = ring.map(([lon, lat]) => new T.Vector3(lon - LON0, DEPTH + 0.002, -(lat - LAT0)));
      return { g, line: new T.BufferGeometry().setFromPoints(pts) };
    }));
  }
  // Centro aproximado (promedio de los puntos de su contorno más grande): sirve para las etiquetas.
  function center(iso) {
    const big = DATA.countries[iso].p.reduce((a, b) => (b.length > a.length ? b : a));
    const n = big.length; return [big.reduce((s, p) => s + p[0], 0) / n, big.reduce((s, p) => s + p[1], 0) / n];
  }
  const nameOf = (iso) => (EN() ? DATA.countries[iso].en : DATA.countries[iso].es);
  const LAND = [0x3f8a3a, 0x4c9443, 0x45863f, 0x56954a, 0x3b7f3a, 0x4f8c47];
  const hash = (s) => [...s].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);

  // Mundo del mapa: mar y todos los países de la región (am = América, eu = Europa).
  function mapWorld(scene, { regions = ['am'] } = {}) {
    const sea = mesh(scene, new T.PlaneGeometry(500, 500), std(0x184f8c, { roughness: 0.55 }), [20, -0.02, -20]);
    sea.rotation.x = -PI / 2; sea.userData.fx = true;
    const C = {}, tmp = new T.Color();
    Object.entries(DATA.countries).forEach(([iso, c]) => {
      if (!regions.includes(c.r)) return;
      const g = new T.Group(); scene.add(g);
      const base = new T.Color(LAND[hash(iso) % LAND.length]);
      const mat = std(base.getHex(), { roughness: 0.8 });
      const lineMat = new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 });
      geos(iso).forEach(({ g: geo, line }) => { const m = mesh(g, geo, mat); m.userData.fx = true; g.add(new T.LineLoop(line, lineMat)); });
      // look(levantar 0…1, color, mezcla 0…1, apagar 0…1)
      const look = (raise = 0, tint = null, k = 0, dim = 0) => {
        g.scale.y = 1 + 7 * raise;
        tmp.copy(base); if (tint !== null) tmp.lerp(new T.Color(tint), clamp(k));
        tmp.multiplyScalar(1 - 0.55 * dim); mat.color.copy(tmp);
        lineMat.opacity = 0.55 * (1 - 0.6 * dim) + 0.4 * clamp(k);
      };
      C[iso] = { g, mat, look, center: center(iso) };
    });
    return { C, sea, dimAll: (dim, except = []) => Object.entries(C).forEach(([iso, c]) => { if (!except.includes(iso)) c.look(0, null, 0, dim); }) };
  }

  // Marcador: punto con brillo y un aro que late. set(a, lt).
  function marker(scene, lon, lat, { color = 0xffd86a, r = 0.15, h = DEPTH + 0.01 } = {}) {
    const g = new T.Group(); g.position.set(...P(lon, lat, h)); scene.add(g);
    const dot = onGlow(mesh(g, new T.CircleGeometry(r, 32), basic(color, { transparent: true })));
    const ring = onGlow(mesh(g, new T.TorusGeometry(r * 1.8, r * 0.16, 6, 48), basic(color, { transparent: true })));
    dot.rotation.x = -PI / 2; ring.rotation.x = PI / 2;
    return {
      g, set(a, lt) {
        g.visible = a > 0.001; g.scale.setScalar(Math.max(1e-4, a));
        const f = (lt * 0.9) % 1; ring.scale.setScalar(1 + f * 1.4); ring.material.opacity = 0.9 * (1 - f);
      },
    };
  }

  // Volcán: cono con nieve arriba que crece desde el suelo. set(a).
  function volcano(scene, lon, lat, { h = 0.35, r = 0.13, snow = 0.32 } = {}) {
    const g = new T.Group(); g.position.set(...P(lon, lat, DEPTH)); scene.add(g);
    mesh(g, new T.ConeGeometry(r, h, 28), std(0x6e5d52, { roughness: 0.9 }), [0, h / 2, 0]);
    mesh(g, new T.ConeGeometry(r * snow * 1.04, h * snow, 28), std(0xf4f7fb, { roughness: 0.5 }), [0, h - (h * snow) / 2 + 0.002, 0]);
    return { g, top: [g.position.x, DEPTH + h, g.position.z], set(a) { g.visible = a > 0.001; g.scale.set(Math.max(1e-4, a), Math.max(1e-4, a), Math.max(1e-4, a)); } };
  }

  // Ruta que se dibuja de a poco (tubo con drawRange). pts en [lon, lat]; set(u) con u de 0 a 1.
  function route(scene, pts, { color = 0xffd86a, r = 0.08, h = DEPTH + 0.03, seg = 8, glow = true } = {}) {
    const curve = new T.CatmullRomCurve3(pts.map(([lon, lat]) => new T.Vector3(...P(lon, lat, h))));
    const N = Math.max(40, pts.length * seg), RAD = 8;
    const geo = new T.TubeGeometry(curve, N, r, RAD, false);
    const m = mesh(scene, geo, basic(color)); if (glow) onGlow(m); geo.setDrawRange(0, 0); m.visible = false;
    const total = geo.index.count, ring = (geo.parameters.radialSegments || RAD) * 6; // en alta calidad (det=2) el motor multiplica los segmentos
    return { m, curve, set(u) { const k = clamp(u); m.visible = k > 0.002; geo.setDrawRange(0, Math.floor(total * k / ring) * ring); }, at: (u) => curve.getPointAt(clamp(u)).toArray() };
  }

  // Cámara: { c: [lon, lat], h: altura, back: cuánto se aleja hacia el sur (inclinación) }.
  function cam(camera, a, b, u) {
    const k = smooth(clamp(u)), L = (x, y) => lerp(x, y, k);
    const lon = L(a.c[0], b.c[0]), lat = L(a.c[1], b.c[1]), h = L(a.h, b.h), back = L(a.back ?? a.h * 0.45, b.back ?? b.h * 0.45);
    const t = P(lon, lat); camera.position.set(t[0], h, t[2] + back); camera.lookAt(t[0], 0, t[2]);
  }

  const mapStage = (canvas, opts = {}) => {
    const st = stage(canvas, { bg: 0x2c64a3, fog: null, stars: false, hemi: 1.05, moon: 1.15, fov: 50 });
    return { st, M: mapWorld(st.scene, opts) };
  };
  const reveal = (lt, t0, dur) => smooth(prog(lt, t0, dur));

  // ================================================================== BRASIL: toca a 10 de sus vecinos
  const BRA_N = ['URY', 'ARG', 'PRY', 'BOL', 'PER', 'COL', 'VEN', 'GUY', 'SUR', 'GUF'];
  const SA = { c: [-60, -12], h: 98, back: 30 };
  const BRA = { c: [-55, -11], h: 64, back: 24 };
  const GOLD = 0xffb000, RED = 0xff3b2e, CYAN = 0x1fa8ff;

  function braHook(canvas) {
    const { st, M } = mapStage(canvas);
    st.label({ text: nameOf('BRA'), p: P(...M.C.BRA.center, 1), t0: -0.4, color: COL.gold, size: 56, dy: 40 });
    return (lt, d) => {
      M.C.BRA.look(1, GOLD, 0.7);
      BRA_N.forEach((iso, i) => { const a = reveal(lt, d * 0.55 + i * 0.12, 0.3); M.C[iso].look(0.5 * a, CYAN, 0.8 * a); });
      cam(st.camera, BRA, { c: [-57, -14], h: 80, back: 28 }, lt / d);
      st.draw(lt, d);
    };
  }
  function braCount(canvas) {
    const { st, M } = mapStage(canvas);
    BRA_N.forEach((iso, i) => {
      const at = (d) => d * (0.02 + 0.075 * i);
      st.label({ text: `${i + 1}. ${nameOf(iso)}`, p: P(...M.C[iso].center, 1), t0: at, t1: (d) => at(d) + d * 0.075, color: COL.white, size: 46, dy: 30 }); // de a una: juntas se enciman
    });
    st.label({ text: say('10 vecinos', '10 neighbors'), screen: [540, 1000], t0: (d) => d * 0.86, color: COL.gold, size: 60 });
    return (lt, d) => {
      M.C.BRA.look(1, GOLD, 0.7);
      BRA_N.forEach((iso, i) => { const a = reveal(lt, d * (0.02 + 0.075 * i) - 0.1, 0.35); M.C[iso].look(0.5 + 0.5 * a, CYAN, 0.8); });
      cam(st.camera, { c: [-57, -14], h: 80, back: 28 }, SA, lt / d);
      st.draw(lt, d);
    };
  }
  function braTwo(canvas) {
    const { st, M } = mapStage(canvas);
    st.label({ text: 'Chile', p: P(-71, -30, 1), t0: (d) => d * 0.35, color: COL.orange, size: 46, dy: 30 });
    st.label({ text: 'Ecuador', p: P(-78.5, -1.5, 1), t0: (d) => d * 0.55, color: COL.orange, size: 46, dy: 40 });
    return (lt, d) => {
      M.C.BRA.look(1, GOLD, 0.7);
      BRA_N.forEach((iso) => M.C[iso].look(0.25, CYAN, 0.5, 0.35));
      const a = reveal(lt, d * 0.3, 0.5), b = reveal(lt, d * 0.5, 0.5), pulse = 0.5 + 0.5 * Math.sin(lt * 6);
      M.C.CHL.look(a * (0.6 + 0.4 * pulse), RED, a); M.C.ECU.look(b * (0.6 + 0.4 * pulse), RED, b);
      cam(st.camera, SA, { c: [-63, -15], h: 96, back: 34 }, lt / d);
      st.draw(lt, d);
    };
  }
  function braSize(canvas) {
    const { st, M } = mapStage(canvas);
    st.label({ text: say('16.885 km de frontera', '16,885 km of border'), screen: [540, 560], t0: 0.2, color: COL.gold, size: 50 });
    st.label({ text: say('casi la mitad de Sudamérica', 'almost half of South America'), screen: [540, 1000], t0: (d) => d * 0.5, color: COL.white, size: 46 });
    const sa = Object.keys(M.C).filter((iso) => ['ARG', 'BOL', 'CHL', 'COL', 'ECU', 'GUY', 'PRY', 'PER', 'SUR', 'URY', 'VEN', 'GUF', 'FLK'].includes(iso));
    return (lt, d) => {
      const g = reveal(lt, d * 0.45, 0.6);
      M.C.BRA.look(1 + 0.6 * g, GOLD, 0.75 + 0.25 * Math.sin(lt * 5) * g);
      sa.forEach((iso) => M.C[iso].look(0.15, CYAN, 0.4 * (1 - g), 0.3 * g));
      cam(st.camera, { c: [-63, -15], h: 96, back: 34 }, { c: [-60, -17], h: 92, back: 36 }, lt / d);
      st.draw(lt, d);
    };
  }
  function braOutro(canvas) {
    const { st, M } = mapStage(canvas); fade(st);
    return (lt, d) => { M.C.BRA.look(0.8, GOLD, 0.6); cam(st.camera, { c: [-60, -17], h: 92, back: 36 }, { c: [-55, -14], h: 60, back: 26 }, lt / d); st.draw(lt, d); };
  }

  // ================================================================== ECUADOR: la Avenida de los Volcanes
  // Ubicaciones aproximadas de las cumbres (grados decimales). Las alturas en la escena están exageradas.
  const VOLC = [
    ['Cotopaxi', -78.44, -0.68, 0.5], ['Chimborazo', -78.82, -1.47, 0.56], ['Cayambe', -77.99, 0.03, 0.46],
    ['Antisana', -78.14, -0.48, 0.46], ['Tungurahua', -78.44, -1.47, 0.42], ['Sangay', -78.34, -2.0, 0.44],
    ['Pichincha', -78.6, -0.17, 0.4], ['Illiniza', -78.71, -0.66, 0.44], ['Cotacachi', -78.35, 0.36, 0.4],
    ['El Altar', -78.42, -1.68, 0.42], ['Carihuairazo', -78.75, -1.41, 0.4], ['Imbabura', -78.18, 0.26, 0.38],
    ['Corazón', -78.66, -0.53, 0.38], ['Rumiñahui', -78.5, -0.59, 0.38], ['Sincholagua', -78.37, -0.53, 0.38],
    ['Quilotoa', -78.9, -0.85, 0.3], ['Reventador', -77.66, -0.08, 0.36], ['Chiles', -77.94, 0.82, 0.36],
  ];
  const COTO = VOLC[0];
  const ECU_V = { c: [-78.4, -0.6], h: 6.2, back: 4.2 };
  const vdist = (v) => Math.hypot(v[1] - COTO[1], v[2] - COTO[2]);
  function ecuWorld(canvas) {
    const { st, M } = mapStage(canvas);
    const V = VOLC.map((v) => ({ v, o: volcano(st.scene, v[1], v[2], { h: v[3], r: v[3] * 0.32 }) }));
    return { st, M, V };
  }
  function ecuHook(canvas) {
    const { st, M, V } = ecuWorld(canvas);
    st.label({ text: 'Cotopaxi', p: () => V[0].o.top, t0: -0.4, color: COL.gold, size: 50, dy: 70 });
    return (lt, d) => {
      M.C.ECU.look(0.1);
      const R = 2.6 * smooth(prog(lt, d * 0.5, d * 0.45));
      V.forEach(({ v, o }, i) => o.set(i === 0 ? 1 : clamp((R - vdist(v)) / 0.25)));
      cam(st.camera, { c: [COTO[1], COTO[2] + 0.55], h: 1.3, back: 1.9 }, ECU_V, prog(lt, d * 0.35, d * 0.65));
      st.draw(lt, d);
    };
  }
  function ecuAvenue(canvas) {
    const { st, M, V } = ecuWorld(canvas);
    ['Cotopaxi', 'Chimborazo', 'Cayambe', 'Tungurahua', 'Sangay', 'Antisana'].forEach((n, i) => {
      const o = V.find((x) => x.v[0] === n).o; st.label({ text: n, p: o.top, t0: (d) => d * (0.08 + 0.1 * i), t1: (d) => d * (0.18 + 0.1 * i), color: COL.white, size: 44, dy: 40 });
    });
    st.label({ text: say('Avenida de los Volcanes', 'Avenue of the Volcanoes'), screen: [540, 1000], t0: (d) => d * 0.7, color: COL.gold, size: 50 });
    const west = route(st.scene, [[-78.35, 0.9], [-78.6, -0.15], [-78.75, -0.7], [-78.85, -1.45], [-78.7, -2.1]], { color: 0xffd86a, r: 0.025, h: 0.06 });
    const east = route(st.scene, [[-77.9, 0.9], [-78.1, -0.1], [-78.3, -0.7], [-78.4, -1.5], [-78.3, -2.1]], { color: 0xffd86a, r: 0.025, h: 0.06 });
    return (lt, d) => {
      M.C.ECU.look(0.1); V.forEach(({ o }) => o.set(1));
      const u = reveal(lt, d * 0.15, d * 0.55); west.set(u); east.set(u);
      cam(st.camera, ECU_V, { c: [-78.4, -0.7], h: 6.4, back: 3.6 }, lt / d);
      st.draw(lt, d);
    };
  }
  // El Chimborazo y el centro de la Tierra: dibujo aparte (la Tierra achatada, exagerada) sobre el mapa apagado.
  function ecuChimbo(canvas) {
    const { st, M, V } = ecuWorld(canvas);
    const chim = V[1].o;
    st.label({ text: 'Chimborazo · 6.263 m', p: chim.top, t0: 0.2, t1: (d) => d * 0.4, color: COL.gold, size: 40, dy: 60 });
    st.overlay = (ctx, lt, d) => {
      const a = smooth(prog(lt, d * 0.35, 0.6)); if (a <= 0) return;
      ctx.fillStyle = `rgba(6,16,34,${(0.72 * a).toFixed(3)})`; ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = a; const cx = W / 2, cy = 700, rx = 300, ry = 250;
      ctx.fillStyle = '#2f7fd0'; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 3; ctx.setLineDash([10, 10]);
      ctx.beginPath(); ctx.moveTo(cx - rx, cy); ctx.lineTo(cx + rx, cy); ctx.stroke(); ctx.setLineDash([]);
      const pt = (deg, extra) => { const t = -deg * PI / 180; return [cx + (rx + extra) * Math.cos(t), cy + (ry + extra) * Math.sin(t)]; };
      const line = (deg, extra, col, k) => { const [x, y] = pt(deg, extra); ctx.strokeStyle = col; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(lerp(cx, x, k), lerp(cy, y, k)); ctx.stroke(); return [x, y]; };
      const k1 = smooth(prog(lt, d * 0.45, 0.6)), k2 = smooth(prog(lt, d * 0.62, 0.6));
      const [ex, ey] = line(28, 16, '#ffffff', k2), [chx, chy] = line(-1.5, 16, '#ffc93a', k1);
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, 10, 0, PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
      if (k1 > 0.9) st.pill('Chimborazo', chx - 40, chy + 70, { color: COL.gold, size: 38, alpha: a });
      if (k2 > 0.9) st.pill('Everest', ex - 40, ey - 50, { color: COL.white, size: 38, alpha: a });
      st.pill(say('centro de la Tierra', "Earth's center"), cx - 130, cy + 70, { color: COL.white, size: 32, alpha: a });
    };
    return (lt, d) => {
      M.C.ECU.look(0.1); V.forEach(({ o }) => o.set(1));
      cam(st.camera, { c: [-78.82, -1.6], h: 2.2, back: 1.5 }, { c: [-78.82, -1.6], h: 1.6, back: 1.2 }, lt / d);
      st.draw(lt, d);
    };
  }
  function ecuActive(canvas) {
    const { st, M, V } = ecuWorld(canvas);
    const coto = V[0].o;
    st.label({ text: 'Cotopaxi · 5.897 m', p: coto.top, t0: 0.3, color: COL.gold, size: 44, dy: 80 });
    st.label({ text: say('volcán activo', 'active volcano'), screen: [540, 1000], t0: (d) => d * 0.45, color: COL.orange, size: 50 });
    const plume = [];
    for (let i = 0; i < 18; i++) { const s = K.glowSprite(0xe8e8e8, 0.12 + (i % 4) * 0.03, 0.55); st.scene.add(s); plume.push({ s, ph: i / 18 }); }
    return (lt, d) => {
      M.C.ECU.look(0.1); V.forEach(({ v, o }) => o.set(v[2] >= COTO[2] ? 1 : 0)); // los del sur taparían la vista
      plume.forEach(({ s, ph }) => { const f = (lt * 0.25 + ph) % 1; s.position.set(coto.top[0] + f * 0.5 + Math.sin(ph * 9) * 0.04, coto.top[1] + f * 0.7, coto.top[2] - f * 0.15); s.material.opacity = 0.55 * (1 - f) * smooth(prog(lt, 0.2, 0.6)); });
      cam(st.camera, { c: [COTO[1], COTO[2] + 0.6], h: 1.2, back: 1.9 }, { c: [COTO[1] + 0.05, COTO[2] + 0.55], h: 1.05, back: 1.75 }, lt / d);
      st.draw(lt, d);
    };
  }
  function ecuOutro(canvas) {
    const { st, M, V } = ecuWorld(canvas); fade(st);
    return (lt, d) => { M.C.ECU.look(0.1); V.forEach(({ o }) => o.set(1)); cam(st.camera, { c: [-78.4, -0.7], h: 6.4, back: 3.6 }, { c: [-78.4, -0.8], h: 4.8, back: 3.2 }, lt / d); st.draw(lt, d); };
  }

  // ================================================================== CHILE: más largo que Europa de norte a sur
  // Chile se traslada sin girarlo: +91° de longitud y +88,5° de latitud (Arica, 17,5° S → 71° N).
  const CHL_D = [91, 88.5];
  const CHL = { c: [-71, -36], h: 56, back: 18 };
  const EUR = { c: [14, 51], h: 62, back: 18 };
  function chileFlyer(st) {
    const g = new T.Group(); st.scene.add(g);
    const mat = std(0xff6a4d, { roughness: 0.7, emissive: 0x401008 });
    geos('CHL').forEach(({ g: geo }) => { const m = mesh(g, geo, mat); m.userData.fx = true; });
    g.scale.y = 6;
    return { g, at(u, lift = 0) { const k = smooth(clamp(u)); g.position.set(CHL_D[0] * k, Math.sin(PI * k) * lift, -CHL_D[1] * k); } };
  }
  function chlHook(canvas) {
    const { st, M } = mapStage(canvas);
    st.label({ text: 'Chile', p: P(-71, -24, 1), t0: -0.4, color: COL.orange, size: 56, dy: 40 });
    st.label({ text: say('Europa →', 'Europe →'), screen: [800, 560], t0: (d) => d * 0.6, color: COL.white, size: 42 });
    return (lt, d) => {
      M.C.CHL.look(1, 0xff6a4d, 0.9);
      cam(st.camera, CHL, { c: [-68, -33], h: 62, back: 20 }, prog(lt, d * 0.5, d * 0.5));
      st.draw(lt, d);
    };
  }
  function chlFly(canvas) {
    const { st, M } = mapStage(canvas, { regions: ['am', 'eu'] });
    const F = chileFlyer(st);
    st.label({ text: say('4.270 km de norte a sur', '4,270 km north to south'), screen: [540, 1000], t0: (d) => d * 0.15, color: COL.gold, size: 50 });
    return (lt, d) => {
      M.C.CHL.look(0, 0xff6a4d, 0.4, 0.3);
      const u = prog(lt, d * 0.1, d * 0.8); F.at(u, 8);
      const k = smooth(clamp(u)); const c = [lerp(-70, 16, k), lerp(-35, 50, k)];
      cam(st.camera, { c, h: 70 + Math.sin(PI * k) * 30, back: 22 }, { c, h: 70 + Math.sin(PI * k) * 30, back: 22 }, 0);
      st.draw(lt, d);
    };
  }
  function chlEurope(canvas) {
    const { st, M } = mapStage(canvas, { regions: ['am', 'eu'] });
    const F = chileFlyer(st); F.at(1);
    st.label({ text: say('norte de Noruega', 'northern Norway'), p: P(21, 70.5, 1), t0: (d) => d * 0.2, color: COL.white, size: 40, dy: 40 });
    st.label({ text: say('costa de Libia', 'coast of Libya'), p: P(20, 32, 1), t0: (d) => d * 0.45, color: COL.white, size: 40, dy: -60 });
    return (lt, d) => {
      cam(st.camera, EUR, { c: [15, 51], h: 58, back: 16 }, lt / d);
      st.draw(lt, d);
    };
  }
  function chlWidth(canvas) {
    const { st, M } = mapStage(canvas);
    st.label({ text: say('≈ 177 km de ancho', '≈ 177 km wide'), screen: [540, 1000], t0: (d) => d * 0.35, color: COL.gold, size: 52 });
    // Barra de ancho promedio (177 km ≈ 1,95° de longitud a 35° S) sobre el centro de Chile.
    const bar = route(st.scene, [[-72.3, -35], [-70.35, -35]], { color: 0xffffff, r: 0.08, h: 1.2, seg: 4, glow: false });
    return (lt, d) => {
      M.C.CHL.look(1, 0xff6a4d, 0.9); bar.set(reveal(lt, d * 0.3, 0.6));
      cam(st.camera, { c: [-71.5, -34], h: 12, back: 6 }, { c: [-71.8, -35], h: 7, back: 4 }, lt / d);
      st.draw(lt, d);
    };
  }
  function chlOutro(canvas) {
    const { st, M } = mapStage(canvas); fade(st);
    return (lt, d) => { M.C.CHL.look(1, 0xff6a4d, 0.9); cam(st.camera, { c: [-71.8, -35], h: 7, back: 4 }, CHL, lt / d); st.draw(lt, d); };
  }

  // ================================================================== PERÚ: el agua del nevado Mismi
  const MISMI = [-71.69, -15.52];
  // En Natural Earth el Ucayali ya empieza junto al Mismi (sus nacientes, por el Apurímac); luego sigue el Amazonas.
  function amazon() {
    const longest = (n) => DATA.rivers[n].reduce((a, b) => (b.length > a.length ? b : a));
    const uca = longest('Ucayali').slice(); if (uca[0][1] > uca[uca.length - 1][1]) uca.reverse();
    const ama = longest('Amazonas').slice(); if (ama[0][0] > ama[ama.length - 1][0]) ama.reverse();
    return [MISMI, ...uca, ...ama.slice(1), [-51.6, -1.1], [-50.4, -0.2], [-49.4, 0.8]]; // hasta la desembocadura
  }
  const PER_CLOSE = { c: [MISMI[0], MISMI[1] + 0.15], h: 1.6, back: 2.4 };
  const BASIN = { c: [-62, -7], h: 64, back: 20 };
  function perWorld(canvas, r = 0.3) {
    const { st, M } = mapStage(canvas);
    const peak = volcano(st.scene, ...MISMI, { h: 0.6, r: 0.22, snow: 0.5 }); peak.set(1);
    const R = route(st.scene, amazon(), { color: 0x1fd8ff, r, seg: 3, glow: false });
    return { st, M, peak, R };
  }
  function perHook(canvas) {
    const { st, M, peak, R } = perWorld(canvas, 0.09);
    st.label({ text: say('nevado Mismi · Perú', 'Mismi peak · Peru'), p: peak.top, t0: -0.4, color: COL.white, size: 44, dy: 70 });
    return (lt, d) => {
      M.C.PER.look(0, 0xffd86a, 0.35);
      R.set(0.06 * smooth(prog(lt, d * 0.45, d * 0.55)));
      cam(st.camera, PER_CLOSE, { c: [-73, -13], h: 9, back: 5 }, prog(lt, d * 0.4, d * 0.6));
      st.draw(lt, d);
    };
  }
  function perRiver(canvas) {
    const { st, M, R } = perWorld(canvas);
        st.label({ text: 'Ucayali', p: P(-74.3, -8, 0.5), t0: (d) => d * 0.25, t1: (d) => d * 0.6, color: COL.white, size: 38 });
    st.label({ text: say('río Amazonas', 'Amazon River'), p: P(-58, -3, 0.5), t0: (d) => d * 0.6, t1: (d) => d * 0.82, color: COL.blue, size: 46 });
    st.label({ text: say('océano Atlántico', 'Atlantic Ocean'), p: P(-46, 1.5, 0.5), t0: (d) => d * 0.85, color: COL.white, size: 38, dy: -90 });
    return (lt, d) => {
      M.C.PER.look(0, 0xffd86a, 0.35);
      const u = 0.06 + 0.94 * smooth(prog(lt, 0.1, d * 0.85)); R.set(u);
      cam(st.camera, { c: [-73, -13], h: 9, back: 5 }, BASIN, prog(lt, 0, d * 0.7));
      st.draw(lt, d);
    };
  }
  function perFlow(canvas) {
    const { st, M, R } = perWorld(canvas);
    st.label({ text: say('el río más caudaloso', 'the largest river by flow'), screen: [540, 560], t0: 0.2, color: COL.gold, size: 48 });
    st.label({ text: say('≈ 220.000 m³ por segundo', '≈ 220,000 m³ per second'), screen: [540, 1000], t0: (d) => d * 0.4, color: COL.white, size: 46 });
    return (lt, d) => {
      R.set(1); R.m.scale.set(1, 1 + 0.6 * smooth(prog(lt, d * 0.3, 0.8)), 1);
      cam(st.camera, BASIN, { c: [-56, -3], h: 40, back: 14 }, lt / d);
      st.draw(lt, d);
    };
  }
  // 1 de cada 5 litros: cinco gotas en pantalla y se pinta una.
  function perShare(canvas) {
    const { st, M, R } = perWorld(canvas);
    st.label({ text: say('1 de cada 5 litros', '1 in every 5 liters'), screen: [540, 1000], t0: (d) => d * 0.55, color: COL.gold, size: 52 });
    st.overlay = (ctx, lt, d) => {
      const a = smooth(prog(lt, 0.2, 0.5));
      for (let i = 0; i < 5; i++) {
        const x = W / 2 + (i - 2) * 150, y = 560, s = 52 * lerp(0.6, 1, smooth(prog(lt, 0.2 + i * 0.12, 0.4)));
        const on = i === 2 && lt > d * 0.45;
        ctx.globalAlpha = a; ctx.fillStyle = on ? '#ffc93a' : 'rgba(255,255,255,.85)';
        ctx.beginPath(); ctx.moveTo(x, y - s * 1.4); ctx.bezierCurveTo(x + s, y - s * 0.2, x + s, y + s, x, y + s); ctx.bezierCurveTo(x - s, y + s, x - s, y - s * 0.2, x, y - s * 1.4); ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    return (lt, d) => {
      R.set(1);
      cam(st.camera, { c: [-56, -3], h: 40, back: 14 }, { c: [-50, -1], h: 30, back: 12 }, lt / d);
      st.draw(lt, d);
    };
  }
  function perOutro(canvas) {
    const { st, M, R } = perWorld(canvas); fade(st);
    return (lt, d) => { R.set(1); cam(st.camera, { c: [-50, -1], h: 30, back: 12 }, BASIN, lt / d); st.draw(lt, d); };
  }

  // ================================================================== PANAMÁ: el atajo entre dos océanos
  const CANAL = [[-79.92, 9.38], [-79.92, 9.27], [-79.86, 9.2], [-79.8, 9.14], [-79.7, 9.12], [-79.66, 9.06], [-79.6, 9.0], [-79.57, 8.95], [-79.53, 8.88]];
  const HORN = [[-79.9, 9.6], [-77, 11.5], [-72, 12.8], [-66, 11.6], [-60, 10.8], [-56, 7.5], [-50, 4], [-45, -0.5], [-38, -3],
    [-34.5, -7.5], [-36, -13], [-38.5, -19], [-41, -23.5], [-47, -27], [-52, -33.5], [-56, -37], [-60, -41], [-64, -45],
    [-65.5, -50], [-65, -55.6], [-67.3, -56.6], [-70, -56.4], [-75.5, -53.5], [-76, -48], [-75.2, -42], [-74.5, -37], [-72.8, -31],
    [-71.8, -23], [-71.8, -17.5], [-76.5, -13.5], [-82, -6], [-82, -1.5], [-80.5, 2.5], [-79.5, 6.5], [-79.5, 8.7]];
  const PAN_CLOSE = { c: [-79.72, 9.25], h: 2.6, back: 2.0 };
  function panWorld(canvas) {
    const { st, M } = mapStage(canvas);
    const canal = route(st.scene, CANAL, { color: 0x0a6cff, r: 0.035, seg: 6, glow: false });
    const horn = route(st.scene, HORN, { color: 0xff3b2e, r: 0.7, seg: 6, glow: false });
    return { st, M, canal, horn };
  }
  function panHook(canvas) {
    const { st, M, canal, horn } = panWorld(canvas);
    st.label({ text: say('Canal de Panamá', 'Panama Canal'), p: P(-79.75, 9.12, 0.15), t0: -0.4, t1: (d) => d * 0.5, color: COL.gold, size: 48, dy: 150 });
    return (lt, d) => {
      M.C.PAN.look(0, 0xffd86a, 0.3); canal.set(1);
      horn.set(0.08 * smooth(prog(lt, d * 0.6, d * 0.4)));
      cam(st.camera, PAN_CLOSE, { c: [-75, 3], h: 30, back: 12 }, prog(lt, d * 0.4, d * 0.6));
      st.draw(lt, d);
    };
  }
  function panHorn(canvas) {
    const { st, M, canal, horn } = panWorld(canvas);
    st.label({ text: say('Cabo de Hornos', 'Cape Horn'), p: P(-67.3, -56.6, 0.4), t0: (d) => d * 0.45, color: COL.orange, size: 44, dy: -70 });
    st.label({ text: say('océano Atlántico', 'Atlantic Ocean'), p: P(-35, 5, 0.3), t0: 0.3, color: COL.white, size: 38 });
    st.label({ text: say('océano Pacífico', 'Pacific Ocean'), p: P(-92, -15, 0.3), t0: (d) => d * 0.65, color: COL.white, size: 38 });
    return (lt, d) => {
      M.C.PAN.look(0, 0xffd86a, 0.3); canal.set(1);
      horn.set(0.08 + 0.92 * smooth(prog(lt, 0, d * 0.9)));
      cam(st.camera, { c: [-75, 3], h: 30, back: 12 }, { c: [-66, -24], h: 92, back: 30 }, prog(lt, 0, d * 0.6));
      st.draw(lt, d);
    };
  }
  function panCanal(canvas) {
    const { st, M, canal } = panWorld(canvas);
    st.label({ text: '82 km', p: P(-79.75, 9.1, 0.12), t0: 0.3, color: COL.gold, size: 52, dy: 80 });
    st.label({ text: say('lago Gatún · 26 m', 'Gatún Lake · 26 m'), p: P(-79.85, 9.17, 0.05), t0: (d) => d * 0.5, color: COL.blue, size: 38, dy: -70 });
    const ship = mesh(st.scene, new T.BoxGeometry(0.09, 0.04, 0.03), std(0xffffff), [0, 0, 0]);
    return (lt, d) => {
      M.C.PAN.look(0, 0xffd86a, 0.3); canal.set(1);
      const u = clamp(lt / d), p = canal.curve.getPointAt(u), q = canal.curve.getPointAt(Math.min(1, u + 0.01));
      ship.position.set(p.x, p.y + 0.02 + 0.05 * Math.sin(PI * clamp((u - 0.15) / 0.65)), p.z); ship.lookAt(q.x, ship.position.y, q.z);
      cam(st.camera, { c: [-79.85, 9.3], h: 2.0, back: 1.6 }, { c: [-79.65, 9.2], h: 1.9, back: 1.5 }, lt / d);
      st.draw(lt, d);
    };
  }
  function panEast(canvas) {
    const { st, M, canal } = panWorld(canvas);
    const meridian = route(st.scene, [[-79.92, 9.6], [-79.92, 8.55]], { color: 0xffffff, r: 0.015, seg: 2 });
    st.label({ text: say('entras: Atlántico', 'in: Atlantic'), p: P(-79.92, 9.38, 0.05), t0: 0.2, color: COL.white, size: 38, dy: 70 });
    st.label({ text: say('sales: Pacífico', 'out: Pacific'), p: P(-79.53, 8.88, 0.05), t0: (d) => d * 0.35, color: COL.gold, size: 40, dy: -70 });
    st.label({ text: say('¡más al este!', 'further east!'), screen: [540, 700], t0: (d) => d * 0.55, color: COL.orange, size: 54 });
    return (lt, d) => {
      M.C.PAN.look(0, 0xffd86a, 0.3); canal.set(1); meridian.set(reveal(lt, d * 0.4, 0.6));
      cam(st.camera, { c: [-79.72, 9.35], h: 2.4, back: 1.5 }, { c: [-79.72, 9.32], h: 2.2, back: 1.4 }, lt / d);
      st.draw(lt, d);
    };
  }
  function panOutro(canvas) {
    const { st, M, canal } = panWorld(canvas); fade(st);
    return (lt, d) => { M.C.PAN.look(0, 0xffd86a, 0.3); canal.set(1); cam(st.camera, { c: [-79.72, 9.32], h: 2.2, back: 1.4 }, { c: [-79.7, 9.3], h: 4.5, back: 2.4 }, lt / d); st.draw(lt, d); };
  }

  K.mapas = { DATA, DEPTH, LON0, LAT0, P, geos, center, nameOf, marker, volcano, route, cam, mapStage, reveal, say, HORN }; // para mapas2-3d.js

  const reg = (name, fn) => window.VF.three.register(name, fn, { full: true });
  reg('map_bra_hook', braHook); reg('map_bra_count', braCount); reg('map_bra_two', braTwo); reg('map_bra_size', braSize); reg('map_bra_outro', braOutro);
  reg('map_ecu_hook', ecuHook); reg('map_ecu_avenue', ecuAvenue); reg('map_ecu_chimbo', ecuChimbo); reg('map_ecu_active', ecuActive); reg('map_ecu_outro', ecuOutro);
  reg('map_chl_hook', chlHook); reg('map_chl_fly', chlFly); reg('map_chl_europe', chlEurope); reg('map_chl_width', chlWidth); reg('map_chl_outro', chlOutro);
  reg('map_per_hook', perHook); reg('map_per_river', perRiver); reg('map_per_flow', perFlow); reg('map_per_share', perShare); reg('map_per_outro', perOutro);
  reg('map_pan_hook', panHook); reg('map_pan_horn', panHorn); reg('map_pan_canal', panCanal); reg('map_pan_east', panEast); reg('map_pan_outro', panOutro);
})();
