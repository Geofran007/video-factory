// Aspecto «v2» de las escenas 3D: luz de cine (ACES), reflejos de estudio, grano en los suelos, cámara con golpes en
// cada corte y transiciones. Se activa por guion con "look": "v2" (suave) o "v3" (marcada: además color de cine,
// foco, rayos de luz, viñeta y cámara más viva). Sin "look", nada de este archivo se ejecuta.
//
// Mundos, entorno, cámara y cortes adaptados a Three.js r149 desde explainer-video (physical-world.js, cinema-fx.js y
// cinema.js), Copyright (c) 2026 Crazy Mei, licencia MIT: ver templates/vendor/explainer-video.LICENSE.
(() => {
  'use strict';
  const T = window.THREE;
  const VF = (window.VF = window.VF || { styles: {} });
  if (!T) return;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

  // sky: [arriba, horizonte]; hemi, sun y rim: colores, intensidad y posición; floor: color del rebote en los reflejos.
  const WORLDS = {
    galeria: { sky: ['#f4efe6', '#d9d0c0'], exposure: 0.78, hemi: [0xffffff, 0xd6cfc2, 0.5], sun: [0xfff6e8, 2.1, [9, 15, 10]], rim: [0xdbeafe, 0.5, [-10, 6, -8]], floor: 0xe2dacb },
    altura: { sky: ['#1e4e8c', '#b9d6ef'], exposure: 0.78, hemi: [0xdbeafe, 0x94a3b8, 0.5], sun: [0xfffbeb, 2.3, [12, 20, 11]], rim: [0x93c5fd, 0.65, [-12, 8, -10]], floor: 0xcfdae6 },
    desierto: { sky: ['#c99f66', '#f1dfc2'], exposure: 0.78, hemi: [0xfff3db, 0xb89972, 0.45], sun: [0xffdf9e, 2.5, [15, 11, 8]], rim: [0xfde68a, 0.45, [-10, 5, -9]], floor: 0xd3b98f },
    atardecer: { sky: ['#1a162b', '#d97736'], exposure: 0.95, hemi: [0xfdba74, 0x091326, 0.45], sun: [0xffb066, 2.6, [-8, 6, 9]], rim: [0x38bdf8, 0.9, [9, 7, -10]], floor: 0x2a2338 },
    noir: { sky: ['#0b0d13', '#222838'], exposure: 0.95, hemi: [0x94a3b8, 0x090b10, 0.3], sun: [0xfff1d6, 2.8, [7, 15, 8]], rim: [0x67e8f9, 1.1, [-10, 6, -9]], floor: 0x1a1e2a },
  };
  const AUTO = { exposure: 0.82, hemi: [0xdfe8ff, 0x2a2622, 0.35], sun: [0xfff1dc, 2.3, [-6, 12, 9]], rim: [0x9fd4ff, 1.1, [8, 5, -8]] };

  const on = () => VF.look === 'v2' || VF.look === 'v3';
  const marked = () => VF.look === 'v3';

  function canvasTex(w, h, paint) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h);
    return new T.CanvasTexture(c);
  }
  const skyTex = (top, bottom) => { const t = canvasTex(8, 512, (g, w, h) => {
    const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, top); k.addColorStop(0.28, bottom); k.addColorStop(1, bottom); g.fillStyle = k; g.fillRect(0, 0, w, h);
  }); t.encoding = T.sRGBEncoding; return t; };

  // Cielo automático: el mismo color de la escena, más oscuro arriba y más claro hacia el horizonte.
  function skyFrom(color) {
    const css = (f, add) => { const c = new T.Color(color); const s = c.clone().convertLinearToSRGB(); return `rgb(${[s.r, s.g, s.b].map((x) => Math.round(255 * clamp(x * f + add))).join(',')})`; };
    return [css(0.6, 0), css(1.35, 0.05)];
  }

  let grain = null; // relieve de piedra fina, determinista
  function grainTex() {
    if (grain) return grain;
    grain = canvasTex(256, 256, (g, w, h) => {
      const img = g.createImageData(w, h); let s = 204;
      const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
      for (let i = 0; i < img.data.length; i += 4) { const v = 176 + (r() - 0.5) * 40 + (r() > 0.96 ? -40 : 0); img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
      g.putImageData(img, 0, 0);
    });
    grain.wrapS = grain.wrapT = T.RepeatWrapping; grain.repeat.set(40, 40);
    return grain;
  }

  // Reflejos de estudio sin archivos HDRI: un panel cálido arriba, uno frío al costado y el rebote del suelo.
  const envs = new Map();
  function environment(renderer, key, sky, sun, rim, floor) {
    if (envs.has(key)) return envs.get(key);
    const s = new T.Scene(); s.background = new T.Color(sky[0]);
    const panel = (w, h, color, pos) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color, side: T.DoubleSide })); m.position.set(...pos); m.lookAt(0, 0, 0); s.add(m); };
    panel(30, 30, sun, [4, 14, 6]); panel(24, 16, rim, [-14, 5, -8]); panel(40, 40, floor, [0, -8, 0.01]);
    const p = new T.PMREMGenerator(renderer); const tex = p.fromScene(s, 0.04).texture; p.dispose();
    envs.set(key, tex); return tex;
  }

  // Ajusta renderizador, cielo, niebla y luces de una escena recién creada por kit.stage().
  function light(st, { bg, stars, hemi, key, warm, moon, hemiLevel, moonLevel, name }) {
    const { scene, renderer } = st; const w = WORLDS[name]; const L = w || AUTO;
    const dark = !w && stars; // el espacio queda negro: solo cambian las luces
    const sky = w ? w.sky : skyFrom(bg);
    if (!dark) { scene.background = skyTex(...sky); if (scene.fog) scene.fog.color.set(sky[1]); }
    if (w) { scene.fog = new T.Fog(0xffffff, 9, 42); scene.fog.color.set(sky[1]); scene.traverse((o) => { if (o.isPoints) o.visible = false; }); }
    // Las escenas que ya bajaban sus luces (noche, cuevas) conservan esa proporción.
    const [hk, mk] = w ? [1, 1] : [clamp(hemiLevel / 1.0, 0.2, 1.2), clamp(moonLevel / 1.05, 0.2, 1.2)];
    hemi.color.set(L.hemi[0]); hemi.groundColor.set(L.hemi[1]); hemi.intensity = L.hemi[2] * hk;
    key.color.set(L.sun[0]); key.intensity = L.sun[1] * mk; key.position.set(...L.sun[2]);
    warm.color.set(L.rim[0]); warm.intensity = L.rim[1] * mk; warm.position.set(...L.rim[2]);
    key.shadow.normalBias = 0.02; key.shadow.radius = 4;
    const floor = w ? w.floor : bg;
    st.cine = { dark, env: environment(renderer, name || `auto:${bg}`, sky, L.sun[0], L.rim[0], floor), envLevel: (dark ? 0.3 : 0.45) * hk, exposure: L.exposure };
  }

  // Una sola vez por objeto: reflejos, colores de las texturas y grano en los suelos.
  function material(m, o, cine) {
    if (m.userData.cine) return; m.userData.cine = true;
    if (m.map && m.map.encoding !== T.sRGBEncoding) { m.map.encoding = T.sRGBEncoding; m.map.needsUpdate = true; }
    if (m.isMeshBasicMaterial || m.isSpriteMaterial) { m.toneMapped = false; m.needsUpdate = true; return; }
    if (!m.isMeshStandardMaterial) return;
    m.envMapIntensity = cine.envLevel;
    const g = o.geometry; const p = g.parameters || {};
    const floor = g.type === 'PlaneGeometry' && p.width >= 40 && p.height >= 40;
    if (floor) { if (!m.bumpMap && !m.map && !m.transparent) { m.bumpMap = grainTex(); m.bumpScale = 0.01; } } else if (!m.transparent) m.roughness = Math.min(m.roughness, 0.58);
    m.needsUpdate = true;
  }

  // Cámara con vida: golpe corto al empezar, acercamiento suave y deriva. Solo cambia el encuadre (zoom y
  // desplazamiento), nunca la posición que fija la escena, así que no se acumula entre fotogramas.
  function frame(camera, lt, dur) {
    const p = clamp(lt / Math.max(0.5, dur)); const punch = Math.pow(1 - clamp(lt / 0.28), 2);
    const M = marked(); // v3: acercamiento y deriva más amplios
    camera.zoom = M ? 0.93 + 0.16 * Math.sin(p * Math.PI / 2) + 0.08 * punch : 0.965 + 0.05 * Math.sin(p * Math.PI / 2) + 0.05 * punch;
    const v = camera.view; if (!v) return;
    if (camera.userData.y0 === undefined) camera.userData.y0 = v.offsetY;
    const shake = lt < 0.2 ? (1 - lt / 0.2) * (M ? 0.008 : 0.004) : 0;
    v.offsetX = v.fullWidth * ((M ? 0.02 : 0.006) * Math.sin(lt * 0.5 + 1.7) + shake * Math.sin(lt * 95));
    v.offsetY = camera.userData.y0 + v.fullHeight * ((M ? 0.008 : 0.004) * Math.sin(lt * 0.43) + shake * Math.cos(lt * 80));
    camera.updateProjectionMatrix();
  }

  // Se llama alrededor de cada render: el renderizador es común a todas las escenas.
  function before(st, lt, dur) {
    const { renderer, scene, camera, cine } = st;
    renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = cine.exposure;
    scene.environment = cine.env;
    scene.traverse((o) => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => material(m, o, cine)); });
    frame(camera, lt, dur);
  }

  // Acabado de cine sobre el fotograma ya dibujado (antes de las etiquetas): color, foco, rayos de luz y viñeta.
  const bufs = {};
  const buf = (k, w, h) => { const c = bufs[k] || (bufs[k] = document.createElement('canvas')); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return c; };
  function post(st, ctx, lt) {
    if (!marked()) return;
    const { cine } = st; const W = ctx.canvas.width, H = ctx.canvas.height;
    // 1) Color: más contraste y saturación.
    const full = buf('full', W, H), fg = full.getContext('2d');
    fg.filter = 'contrast(1.16) saturate(1.38) brightness(1.03)'; fg.clearRect(0, 0, W, H); fg.drawImage(ctx.canvas, 0, 0); fg.filter = 'none';
    ctx.save(); ctx.globalCompositeOperation = 'copy'; ctx.drawImage(full, 0, 0); ctx.restore();
    // 2) Foco: nítido alrededor del protagonista, desenfocado arriba y abajo (efecto maqueta).
    const c = st.project([0, 0, 0]); const fy = clamp(c.ok ? c.y : H * 0.36, H * 0.2, H * 0.55);
    const sw = Math.round(W / 4), sh = Math.round(H / 4), sm = buf('blur', sw, sh), g = sm.getContext('2d');
    g.globalCompositeOperation = 'copy'; g.filter = 'blur(5px)'; g.drawImage(ctx.canvas, 0, 0, sw, sh); g.filter = 'none';
    const band = H * 0.15, m = g.createLinearGradient(0, 0, 0, sh), at = (y) => clamp(y / H);
    m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(at(fy - band * 2.2), 'rgba(0,0,0,.9)'); m.addColorStop(at(fy - band), 'rgba(0,0,0,0)');
    m.addColorStop(at(fy + band * 0.8), 'rgba(0,0,0,0)'); m.addColorStop(at(fy + band * 2.2), 'rgba(0,0,0,1)'); m.addColorStop(1, 'rgba(0,0,0,1)');
    g.globalCompositeOperation = 'destination-in'; g.fillStyle = m; g.fillRect(0, 0, sw, sh);
    ctx.save(); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(sm, 0, 0, W, H);
    // 3) Tono de cine: cielo frío, suelo cálido.
    ctx.globalCompositeOperation = 'soft-light'; const tone = ctx.createLinearGradient(0, 0, 0, H);
    tone.addColorStop(0, 'rgba(40,110,170,.55)'); tone.addColorStop(0.45, 'rgba(128,128,128,0)'); tone.addColorStop(1, 'rgba(255,150,60,.5)');
    ctx.fillStyle = tone; ctx.fillRect(0, 0, W, H);
    // 4) Rayos de luz que bajan desde arriba a la izquierda, con un vaivén lento (no en el espacio).
    if (!cine.dark) {
      ctx.globalCompositeOperation = 'screen'; const ox = -W * 0.1, oy = -H * 0.06;
      for (let i = 0; i < 7; i++) {
        const a = 0.55 + i * 0.13 + 0.03 * Math.sin(lt * 0.6 + i * 1.9), w = 0.035 + 0.02 * ((i * 7) % 3);
        const r = Math.hypot(W, H); const k = ctx.createRadialGradient(ox, oy, 0, ox, oy, r * 0.75);
        k.addColorStop(0, `rgba(255,236,190,${(0.2 + 0.08 * Math.sin(lt * 0.9 + i)).toFixed(3)})`); k.addColorStop(1, 'rgba(255,236,190,0)');
        ctx.fillStyle = k; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + Math.cos(a - w) * r, oy + Math.sin(a - w) * r); ctx.lineTo(ox + Math.cos(a + w) * r, oy + Math.sin(a + w) * r); ctx.closePath(); ctx.fill();
      }
    }
    // 5) Viñeta.
    ctx.globalCompositeOperation = 'multiply'; const vg = ctx.createRadialGradient(W / 2, H * 0.42, Math.min(W, H) * 0.35, W / 2, H * 0.42, Math.hypot(W, H) * 0.62);
    vg.addColorStop(0, 'rgba(255,255,255,1)'); vg.addColorStop(1, 'rgba(70,70,90,1)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  // Cortes: se dibujan encima de las escenas y debajo de Leo y los subtítulos. Rotan para que no se repitan seguidos.
  const CUTS = ['destello', 'papel', 'iris', 'barrido'], HALF = 0.2;
  function cut(ctx, W, H, t, times) {
    // Sin corte activo el lienzo se oculta: solo con clearRect, Chromium puede capturar un fotograma anterior.
    const active = times.some((ct) => Math.abs(t - ct) < HALF);
    ctx.canvas.style.display = active ? 'block' : 'none';
    if (!active) return;
    ctx.clearRect(0, 0, W, H);
    times.forEach((ct, i) => {
      const dt = t - ct; if (Math.abs(dt) >= HALF) return;
      const k = 1 - Math.abs(dt) / HALF;
      const mode = CUTS[i % CUTS.length];
      if (mode === 'destello') { ctx.fillStyle = `rgba(255,248,231,${(Math.pow(k, 1.9) * 0.72).toFixed(3)})`; ctx.fillRect(0, 0, W, H); }
      if (mode === 'papel') { const h = H * Math.pow(k, 1.25); ctx.fillStyle = '#f4efe6'; ctx.fillRect(0, dt < 0 ? H - h : 0, W, h); }
      if (mode === 'iris') { const r = Math.hypot(W, H) * 0.55 * (1 - Math.pow(k, 1.35)); ctx.fillStyle = '#090b10'; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(W / 2, H * 0.4, Math.max(2, r), 0, Math.PI * 2, true); ctx.fill(); }
      if (mode === 'barrido') { const u = (dt + HALF) / (2 * HALF); const e = u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2; const bw = W * 1.6; const x = -bw - H * 0.2 + (W + bw + H * 0.4) * e; ctx.save(); ctx.transform(1, 0, -0.2, 1, x + H * 0.1, 0); ctx.fillStyle = '#ffc94a'; ctx.fillRect(0, 0, bw, H); ctx.fillStyle = '#12182a'; ctx.fillRect(bw * 0.06, 0, bw * 0.88, H); ctx.restore(); }
    });
  }

  VF.cine = { on, WORLDS, light, before, post, cut };
})();
