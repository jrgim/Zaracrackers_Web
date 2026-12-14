// Paseantes: Alex, Jorge, Diego (y a veces la mascota) caminan por la parte de abajo de la página y de vez en
// cuando dicen algo o se paran a comer. Pura decoración: no lee nada de los agentes. Necesita sprites.js antes.

// Frases de las viñetas: cámbialas o añade más aquí.
const FRASES = [
  'Lo importante es aportar para crecer.',
  'Activa el doble factor. Hoy, no mañana.',
  'Actualiza: la mitad de los ataques usan fallos ya parcheados.',
  'Una contraseña distinta para cada web. Usa un gestor.',
  '¿Un enlace con prisa y urgencia? Huele a phishing.',
  'Practica solo en entornos propios o con permiso.',
  'Haz copias de seguridad… y comprueba que se restauran.',
];

(() => {
  if (!globalThis.ZC || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const azar = (a, b) => a + Math.random() * (b - a);
  const ANCHO = 48; // 16 px del sprite ×3

  const capa = document.createElement('div');
  capa.setAttribute('aria-hidden', 'true');
  capa.style.cssText = 'position:fixed;inset:auto 0 0 0;height:110px;pointer-events:none;z-index:50';
  const vineta = document.createElement('div');
  vineta.style.cssText = 'position:absolute;bottom:84px;transform:translateX(-50%);max-width:220px;width:max-content;padding:4px 8px;' +
    'background:#fff;border:2px solid #000;color:#0F0B1E;font:12px/1.35 ui-monospace,Consolas,monospace;display:none';
  capa.append(vineta);

  // El director no pasea por la web pública. La mascota sale 1 de cada 3 recargas.
  const reparto = [...Object.values(ZC.PERSONAJES), ...(Math.random() < 1 / 3 ? [ZC.RESERVA[0]] : [])];
  const paseantes = reparto.map(p => {
    const lienzo = document.createElement('canvas');
    lienzo.width = 16; lienzo.height = 24;
    lienzo.style.cssText = `position:absolute;left:0;bottom:4px;width:${ANCHO}px;height:72px;image-rendering:pixelated`;
    capa.append(lienzo);
    return { p, lienzo, ctx: lienzo.getContext('2d'), x: azar(0, innerWidth - ANCHO), v: azar(30, 60) * (Math.random() < 0.5 ? -1 : 1), parado: 0 };
  });

  document.body.append(capa);
  let maxX = 0;
  const ajustar = () => {
    maxX = Math.max(0, capa.clientWidth - ANCHO); // clientWidth: sin la barra de desplazamiento
    paseantes.forEach((a, i) => { a.oculto = innerWidth < 640 && i >= 2; a.lienzo.hidden = a.oculto; a.x = Math.min(a.x, maxX); });
  };
  addEventListener('resize', ajustar);
  ajustar();

  // Cada 5-9 s uno al azar se para: 1 de cada 3 veces a comer (3 s), si no, a decir una frase (4 s).
  let proxima = azar(5, 9);
  const parar = () => {
    const libres = paseantes.filter(a => !a.oculto && !a.parado);
    if (!libres.length) return;
    const a = libres[Math.floor(Math.random() * libres.length)];
    a.comiendo = Math.random() < 1 / 3;
    a.parado = a.comiendo ? 3 : 4;
    if (a.comiendo) return;
    vineta.textContent = FRASES[Math.floor(Math.random() * FRASES.length)];
    vineta.style.left = `${Math.min(Math.max(a.x + ANCHO / 2, 114), capa.clientWidth - 114)}px`; // que no se salga de la ventana
    vineta.style.display = '';
    a.hablando = true;
  };

  let antes = performance.now();
  const bucle = t => {
    const dt = Math.min(0.1, (t - antes) / 1000); antes = t; // tras una pestaña dormida, sin saltos
    if ((proxima -= dt) <= 0) { parar(); proxima = azar(5, 9); }
    for (const a of paseantes) {
      if (a.oculto) continue;
      if (a.parado > 0 && (a.parado -= dt) <= 0) {
        a.parado = 0;
        if (a.hablando) { a.hablando = false; vineta.style.display = 'none'; }
      }
      if (!a.parado) {
        a.x += a.v * dt;
        if (a.x <= 0 || a.x >= maxX) { a.x = Math.min(Math.max(a.x, 0), maxX); a.v = a.x ? -Math.abs(a.v) : Math.abs(a.v); }
      }
      const anim = a.parado ? (a.comiendo ? 'comer' : 'quieto') : 'andar';
      const n = Math.floor(t / (anim === 'comer' ? 350 : 150));
      const clave = `${anim}${n % 12}${a.v < 0}`;
      if (clave !== a.clave) { // solo se repinta si cambia el dibujo
        a.clave = clave;
        a.ctx.clearRect(0, 0, 16, 24);
        ZC.pintar(a.ctx, ZC.fotograma(a.p, anim, n), a.p.paleta, 0, 0, a.v < 0);
      }
      a.lienzo.style.transform = `translateX(${Math.round(a.x)}px)`;
    }
    requestAnimationFrame(bucle);
  };
  requestAnimationFrame(bucle);
})();
