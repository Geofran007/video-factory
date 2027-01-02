// La luz de las estrellas (luz_*): el dato de la estrella Polar y un final emotivo con los abuelos.
// Personajes originales hechos con formas simples. Usa las piezas comunes de curiosas-3d.js.
(() => {
  'use strict';
  const K = window.VF && window.VF.three && window.VF.three.kit;
  if (!K || !K.piezas) return;
  const { T, PI, COL, clamp, smooth, lerp, prog, rng, stage, glowSprite, onGlow } = K;
  const { std, basic, mesh, ball, tube, earthMat } = K.piezas;
  const say = (es, en) => (window.VF.lang === 'en' ? en : es);
  const rise = (lt, t0, dur) => smooth(prog(lt, t0, dur));

  // Estrella: núcleo, halo y destello en cruz. set(brillo 0..1, tiempo)
  function star(parent, pos, r) {
    const g = new T.Group(); g.position.set(...pos); parent.add(g);
    const core = onGlow(mesh(g, new T.SphereGeometry(r, 32, 24), basic(0xfff6d8)));
    const halo = glowSprite(0xffe9a8, r * 9, 0.9), wide = glowSprite(0xffc860, r * 18, 0.4); g.add(halo); g.add(wide);
    const rays = [0, PI / 2].map((a) => { const s = glowSprite(0xfff3cf, 1, 0.9); s.material.rotation = a; s.scale.set(r * 17, r * 0.7, 1); g.add(s); return s; });
    const dead = new T.Color(0x2a2430), live = new T.Color(0xfff6d8);
    return { g, set(k, lt = 0) {
      const tw = 1 + 0.08 * Math.sin(lt * 5) + 0.05 * Math.sin(lt * 8.3);
      core.material.color.copy(dead).lerp(live, k); halo.material.opacity = 0.9 * k; wide.material.opacity = 0.4 * k;
      halo.scale.setScalar(r * 9 * tw); rays.forEach((s) => { s.material.opacity = 0.9 * k; s.scale.x = r * 17 * tw; });
    } };
  }

  function look(camera, a, b, u) { // [posición, objetivo]
    const k = smooth(clamp(u)), m = (p, q) => p.map((v, i) => lerp(v, q[i], k));
    camera.position.set(...m(a[0], b[0])); camera.lookAt(...m(a[1], b[1]));
  }

  // ------------------------------------------------------------------ la estrella y el viaje de su luz
  function hook(canvas) {
    const st = stage(canvas, { bg: 0x050916, fog: null }); const s = star(st.scene, [0, 0, 0], 0.17);
    st.label({ text: say('luz de hace ≈ 400 años', 'light from ≈ 400 years ago'), screen: [540, 1000], t0: -0.4, color: COL.gold, size: 50 });
    return (lt, d) => { s.set(1, lt); look(st.camera, [[0.4, 0.2, 4.6], [0, 0, 0]], [[-0.6, 0.5, 7.5], [0, 0, 0]], lt / d); st.draw(lt, d); };
  }

  const A = [-1.75, 1.35, -2], B = [1.35, -0.6, 0]; // estrella y Tierra
  function trip(canvas, off) {
    const st = stage(canvas, { bg: 0x050916, fog: null }); const s = star(st.scene, A, 0.17);
    const earth = mesh(st.scene, new T.SphereGeometry(0.62, 48, 32), earthMat(), B);
    const N = 22, ph = []; for (let i = 0; i < N; i++) { const p = glowSprite(0xffe28a, 0.34, 0.95); st.scene.add(p); ph.push(p); }
    const E = [B[0] - 0.5, B[1] + 0.36, B[2]];
    if (off) st.label({ text: say('apagada', 'gone dark'), p: A, t0: (d) => d * 0.45, color: COL.white, size: 46, dy: -150 });
    if (off) st.label({ text: say('su luz sigue en camino', 'its light is still on the way'), screen: [540, 1000], t0: (d) => d * 0.6, color: COL.gold, size: 48 });
    else {
      st.label({ text: say('estrella Polar', 'North Star'), p: A, t0: 0.15, color: COL.gold, size: 46, dy: -150 });
      st.overlay = (ctx, lt, d) => st.pill(say('años de viaje: ', 'years of travel: ') + Math.round(430 * rise(lt, d * 0.25, d * 0.65)), 540, 1000, { color: COL.gold, size: 50, alpha: prog(lt, d * 0.2, 0.3) });
    }
    return (lt, d) => {
      const gone = off ? rise(lt, d * 0.3, 0.5) : 0; s.set(1 - gone, lt); earth.rotation.y = 3.9 + lt * 0.1;
      const head = off ? 1 : rise(lt, d * 0.2, d * 0.7), tail = off ? 0.5 * rise(lt, d * 0.32, d * 0.68) : 0;
      ph.forEach((p, i) => { const u = (i / N + lt * 0.06) % 1; p.visible = u <= head && u >= tail; p.position.set(...A.map((v, k) => lerp(v, E[k], u))); });
      look(st.camera, [[0, 0.3, 8.6], [0, 0.2, 0]], [[0.2, 0.4, 7.9], [0, 0.2, 0]], lt / d); st.draw(lt, d);
    };
  }

  // ------------------------------------------------------------------ la colina: niña o niño y abuela, de espaldas
  function person(parent, { x, h, cloth, hair, skin = 0xd9a074, bun = false }) {
    const g = new T.Group(); g.position.set(x, 0, 0); parent.add(g);
    const mats = []; const M = (c) => { const m = std(c, { roughness: 0.85, emissive: new T.Color(c).multiplyScalar(0.05) }); mats.push(m); return m; };
    const C = M(cloth), S = M(skin), Hm = M(hair);
    const body = mesh(g, new T.SphereGeometry(0.5, 32, 24), C, [0, 0.42 * h, 0], [0.82 * h, 1.05 * h, 0.7 * h]);
    const head = new T.Group(); head.position.set(0, 1.18 * h, 0); g.add(head);
    ball(head, 0.3 * h, S, [0, 0, -0.03]); ball(head, 0.325 * h, Hm, [0, 0.05 * h, 0.05 * h]);
    [-1, 1].forEach((s) => ball(head, 0.07 * h, S, [s * 0.31 * h, -0.04 * h, 0]));
    if (bun) { ball(head, 0.15 * h, Hm, [0, 0.36 * h, 0.08 * h]); mesh(g, new T.TorusGeometry(0.34 * h, 0.09 * h, 12, 28), M(0xd9a9c6), [0, 0.84 * h, 0]).rotation.x = PI / 2; }
    else [[-0.12, 0.33], [0.06, 0.38], [0.2, 0.3]].forEach(([a, b]) => { ball(head, 0.1 * h, Hm, [a * h, b * h, 0.04]); });
    return { g, head, body, mats, M, alpha(a) { mats.forEach((m) => { m.transparent = a < 0.999; m.opacity = a; m.depthWrite = a > 0.4; }); g.visible = a > 0.01; } };
  }
  const SKY = [1.65, 2.35, -5];
  function hill(canvas) {
    const st = stage(canvas, { bg: 0x0b1230, fog: null, hemi: 0.7, moon: 0.6 });
    mesh(st.scene, new T.SphereGeometry(12, 64, 40), std(0x2f6b45, { roughness: 1 }), [0, -12, 0]);
    const r = rng(7); for (let i = 0; i < 70; i++) { const x = (r() - 0.5) * 7, z = (r() - 0.5) * 3; mesh(st.scene, new T.ConeGeometry(0.025, 0.16 + r() * 0.12, 5), std(0x4c9a5c), [x, Math.sqrt(144 - x * x - z * z) - 12 + 0.05, z]); }
    const kid = person(st.scene, { x: 0.62, h: 0.78, cloth: 0xffb52e, hair: 0x4a2c1a });
    return { st, kid, s: star(st.scene, SKY, 0.1) };
  }
  const granny = (w) => { const p = person(w.st.scene, { x: -0.3, h: 1.05, cloth: 0x8d5bb5, hair: 0xb9bcc8, bun: true }); p.arm = tube(p.g, [[0.34, 0.75, 0.16], [0.62, 0.66, 0.42], [0.98, 0.5, 0.36]], 0.11, p.mats[0]); ball(p.g, 0.12, p.mats[1], [1.02, 0.49, 0.35]); return p; };
  const NEAR = [[0.75, 0.95, 5.4], [0.75, 0.72, 0]], WIDE = [[0.2, 1.0, 6.8], [0.2, 0.75, 0]];

  function shine(canvas) {
    const w = hill(canvas); const { st, kid, s } = w;
    st.label({ text: say('¡todavía la ves!', 'you still see it!'), p: SKY, t0: (d) => d * 0.3, color: COL.gold, size: 48, dy: -150 });
    return (lt, d) => { s.set(1, lt); kid.head.rotation.x = 0.25; look(st.camera, [[0.85, 1.0, 6.4], [0.85, 0.75, 0]], NEAR, lt / d); st.draw(lt, d); };
  }
  function grand(canvas) {
    const w = hill(canvas); const { st, kid, s } = w, gr = granny(w);
    const r = rng(11), bits = []; for (let i = 0; i < 60; i++) { const p = glowSprite(0xffe08a, 0.12 + r() * 0.12, 0.95); st.scene.add(p); bits.push({ p, a: [-0.3 + (r() - 0.5) * 0.8, 0.1 + r() * 1.5, (r() - 0.5) * 0.4], ph: r() * 0.5, w: r() * 6 }); }
    const warm = glowSprite(0xffd070, 3.2, 0); warm.position.set(0.62, 0.7, 0.3); st.scene.add(warm);
    const beam = []; for (let i = 0; i < 16; i++) { const p = glowSprite(0xffe9a8, 0.24, 0.9); st.scene.add(p); beam.push(p); }
    return (lt, d) => {
      const go = rise(lt, d * 0.42, d * 0.22), up = prog(lt, d * 0.4, d * 0.34), back = rise(lt, d * 0.7, d * 0.15);
      gr.alpha(1 - go); gr.head.rotation.set(0.2, 0, -0.14); kid.head.rotation.set(0.25, 0, lerp(0.16, 0, go));
      bits.forEach(({ p, a, ph, w: k }) => { const u = clamp((up - ph * 0.6) / 0.7); p.visible = u > 0 && u < 1; const e = u * u; p.position.set(lerp(a[0], SKY[0], e) + Math.sin(u * 5 + k) * 0.18 * (1 - u), lerp(a[1], SKY[1], e), lerp(a[2], SKY[2], e)); });
      s.set(1, lt); s.g.scale.setScalar(1 + 0.6 * back);
      beam.forEach((p, i) => { const u = (i / 16 + lt * 0.25) % 1; p.visible = back > 0.05; p.material.opacity = 0.8 * back * Math.sin(u * PI); p.position.set(lerp(SKY[0], 0.62, u), lerp(SKY[1], 1.1, u), lerp(SKY[2], 0.1, u)); });
      warm.material.opacity = 0.16 * back;
      look(st.camera, NEAR, WIDE, prog(lt, 0, d * 0.28)); st.draw(lt, d);
    };
  }
  function hug(canvas) {
    const w = hill(canvas); const { st, kid, s } = w, gr = granny(w);
    const H = new T.Shape(); H.moveTo(0, -0.5); H.bezierCurveTo(-0.9, 0.1, -0.5, 0.75, 0, 0.32); H.bezierCurveTo(0.5, 0.75, 0.9, 0.1, 0, -0.5);
    const hearts = [0, 1, 2].map((i) => { const m = onGlow(mesh(st.scene, new T.ShapeGeometry(H, 20), basic(0xff5d7a, { transparent: true, side: T.DoubleSide }))); m.userData.i = i; return m; });
    const warm = glowSprite(0xffc070, 4, 0.1); warm.position.set(0.15, 0.8, -0.8); st.scene.add(warm);
    st.overlay = (ctx, lt, d) => { const a = smooth(prog(lt, d * 0.82, d * 0.16)); ctx.fillStyle = `rgba(0,0,0,${a.toFixed(3)})`; ctx.fillRect(0, 0, 1920, 1920); };
    return (lt, d) => {
      const k = rise(lt, 0.1, d * 0.3); s.set(1, lt);
      kid.g.position.x = lerp(0.62, 0.42, k); kid.g.rotation.z = 0.16 * k; gr.g.rotation.z = -0.07 * k; kid.head.rotation.z = 0.3 * k; gr.head.rotation.z = -0.22 * k;
      hearts.forEach((m, i) => { const u = (lt * 0.4 + i / 3) % 1; m.position.set(1.0 + Math.sin(u * 5 + i * 2) * 0.2, 0.95 + u * 0.75, 0.2); m.scale.setScalar(0.34 * Math.sin(u * PI) + 0.001); m.material.opacity = Math.sin(u * PI); });
      look(st.camera, WIDE, [[0.1, 1.0, 5.5], [0.1, 0.72, 0]], lt / d); st.draw(lt, d);
    };
  }

  // Cierre sin final emotivo: los dos miran la estrella y la cámara se aleja.
  function outro(canvas) {
    const w = hill(canvas); const { st, kid, s } = w, gr = granny(w); K.piezas.fade(st);
    return (lt, d) => { s.set(1, lt); gr.head.rotation.set(0.25, 0, -0.1); kid.head.rotation.set(0.25, 0, 0.12); look(st.camera, [[0.15, 1.0, 5.8], [0.15, 0.72, 0]], WIDE, lt / d); st.draw(lt, d); };
  }

  const reg = (n, fn) => window.VF.three.register(`luz_${n}`, fn, { full: true });
  reg('hook', hook); reg('travel', (c) => trip(c, false)); reg('off', (c) => trip(c, true));
  reg('shine', shine); reg('grand', grand); reg('hug', hug); reg('outro', outro);
})();
