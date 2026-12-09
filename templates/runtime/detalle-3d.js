// Más caras en las figuras 3D: index.html?det=2 multiplica los segmentos de las formas redondas
// (esferas, cilindros, conos, círculos, anillos, toros, cápsulas y tubos) sin tocar cada escena.
// y suma un nivel de subdivisión a los poliedros. Las cajas y los planos quedan igual.
(function () {
  const det = parseFloat(new URLSearchParams(location.search).get('det')) || 1;
  if (!window.THREE || det <= 1) return;
  const T = window.THREE;
  const m = (n, d) => Math.max(1, Math.round((n ?? d) * det));

  // [nombre, posiciones de los argumentos de segmentos alrededor (con su valor por defecto en three r149)]
  const SPEC = {
    SphereGeometry: [[1, 32], [2, 16]],
    CylinderGeometry: [[3, 8]],
    ConeGeometry: [[2, 8]],
    CircleGeometry: [[1, 8]],
    RingGeometry: [[2, 32]],
    TorusGeometry: [[2, 12], [3, 48]],
    CapsuleGeometry: [[2, 4], [3, 8]],
    TubeGeometry: [[1, 64], [3, 8]],
    LatheGeometry: [[1, 12]],
  };
  for (const [name, slots] of Object.entries(SPEC)) {
    const Orig = T[name];
    if (!Orig) continue;
    const Patched = class extends Orig {
      constructor(...args) {
        for (const [i, d] of slots) args[i] = m(args[i], d);
        super(...args);
      }
    };
    Object.defineProperty(Patched, 'name', { value: name });
    T[name] = Patched;
  }

  // Poliedros (arbustos, nubes, rocas, planetas): un nivel más de subdivisión, hasta 5.
  for (const name of ['IcosahedronGeometry', 'DodecahedronGeometry', 'OctahedronGeometry']) {
    const Orig = T[name];
    if (!Orig) continue;
    const Patched = class extends Orig {
      constructor(radius, detail = 0) { super(radius, detail < 5 ? detail + 1 : detail); }
    };
    Object.defineProperty(Patched, 'name', { value: name });
    T[name] = Patched;
  }
})();
