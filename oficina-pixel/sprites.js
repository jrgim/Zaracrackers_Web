// Dibujos y animación de los avatares (script clásico: crea el global ZC, funciona con file://).
// Cada sprite es una cuadrícula de 16×24 letras; cada letra es un color de la paleta ('.' = transparente).
(() => {
const BASE = {
  S: '#e8b48f', s: '#c98e6b', E: '#2b2b2b', W: '#f4f4f4', M: '#9a4a3a', G: '#1b1b1b',
  B: '#23202a', P: '#2c2f3a', O: '#111111', R: '#f26b3a', L: '#8bdc3a', N: '#2a2a30', C: '#b8b8c0',
  T: '#d9a25b', F: '#5aa04a', Q: '#c1121f',
};

const CUERPO = [
  '......SSSS......',
  '...JJBBBBBBJJ...',
  '..JJJBBBBBBJJJ..',
  '..JJJBBBBBBJJJ..',
  '..JjJBBBBBBJjJ..',
  '..JJJBBBBBBJJJ..',
  '..SJJBBBBBBJJS..',
  '...JJBBBBBBJJ...',
  '....PPPPPPPP....',
  '....PPP..PPP....',
  '....PPP..PPP....',
  '....PPP..PPP....',
  '...OOOO..OOOO...',
];

// retoques: [[fila, columna, letra]] para logos, detalles de la ropa y movimientos
const retocar = (filas, retoques) => {
  filas = [...filas];
  for (const [f, c, l] of retoques) filas[f] = filas[f].slice(0, c) + l + filas[f].slice(c + 1);
  return filas;
};
const conCuerpo = (cabeza, retoques = []) => retocar([...cabeza, ...CUERPO], retoques);

const IZQUIERDA = conCuerpo([
  '.....HhHHhH.....',
  '...HHHHHHHHHH...',
  '..HhHHHHHHHHhH..',
  '..HHHHHHHHHHHH..',
  '..HHSSSSSSSSHH..',
  '..HSSSSSSSSSSH..',
  '..sGGGGGGGGGGs..',
  '..sGWEGSSGWEGs..',
  '...SSSSssSSSS...',
  '...SSSMMMMSSS...',
  '....SSSSSSSS....',
], [[14, 6, 'R']]); // logo naranja en la sudadera

const CENTRO = conCuerpo([
  '....HHHhHH......',
  '...HHhHHHHHH....',
  '..HHHHHhHHHHH...',
  '..HHHHHHHHHHHH..',
  '..HHSSSHHSSSHH..',
  '..HSSSSSSSSSSH..',
  '..SSWESSSSWESS..',
  '..SSSSSSSSSSSS..',
  '...SSSSssSSSS...',
  '...SMWWWWWWMS...',
  '....SSSSSSSS....',
]);

const DERECHA = conCuerpo([
  '..H..H.HH.H.....',
  '..HHHHHHHHHH.H..',
  '.HHHHHHHHHHHHH..',
  '..HHHHHHHHHHHHH.',
  '..HHHHSSHHHSHH..',
  '..HSSSSSSSSSSH..',
  '..GGGGGGGGGGGG..',
  '..GWEWGSSGWEWG..',
  '...SSSSssSSSS...',
  '....SSMMMMSS....',
  '....SSSSSSSS....',
], [[15, 12, 'L'], [16, 11, 'L']]); // pintada verde en la manga

// Director: caricatura simpática (tupé rubio-anaranjado, traje azul marino, corbata roja larga).
const DIRECTOR = {
  id: 'director', nombre: 'Director',
  sprite: conCuerpo([
    '....hHHHHHHHh...',
    '...hHHHHHHHHHHh.',
    '..HHHHhHHHHHHHH.',
    '..HHHHHHHHHHHH..',
    '..HHSSSSSSSSHH..',
    '..HSSSSSSSSSSH..',
    '..SShhSSSShhSS..',
    '..SSWESSSSWESS..',
    '...SSSSssSSSS...',
    '...SSSSMMSSSS...',
    '....SSSSSSSS....',
  ], [[12, 5, 'W'], [12, 6, 'W'], [12, 7, 'Q'], [12, 8, 'Q'], [12, 9, 'W'], [12, 10, 'W'],
    [13, 6, 'W'], [13, 7, 'Q'], [13, 8, 'Q'], [13, 9, 'W'],
    ...[14, 15, 16, 17, 18, 19].flatMap(f => [[f, 7, 'Q'], [f, 8, 'Q']])]),
  paleta: { H: '#e8a03c', h: '#f7cf6e', S: '#f0a070', s: '#d4845a', J: '#1b2a4e', j: '#2c3f6e', B: '#1b2a4e', P: '#1b2a4e' },
};

const MASCOTA = [
  '................', '................', '................',
  '................', '................', '................',
  '....NNNNNNN.....',
  '...NNNNRNNNN....',
  '...NNNNNNNNN....',
  '...RRRRRRRRR....',
  '...RRRRRRRRR....',
  '...RWRRRRRWR....',
  '...RWRRRRRWR....',
  '..RRRRRRRRRRR...',
  '..RRRCCCCCRRR...',
  '..RR.RRCRR.RR...',
  '...RRRRRRRRR....',
  '...RRR...RRR....',
  '...RRR...RRR....',
  '................', '................', '................',
  '................', '................',
];

const PERSONAJES = {
  alex: { id: 'alex', nombre: 'Alex', sprite: IZQUIERDA, paleta: { H: '#5a3a22', h: '#7a5232', J: '#3a3d48', j: '#4b4f5c' } },
  jorge: { id: 'jorge', nombre: 'Jorge', sprite: CENTRO, paleta: { H: '#6b4426', h: '#8a5c34', J: '#1e1e22', j: '#3a3a42' } },
  diego: { id: 'diego', nombre: 'Diego', sprite: DERECHA, paleta: { H: '#151318', h: '#2a2630', J: '#2e2c34', j: '#3d3a44', S: '#d9a07a', s: '#b97f5c' } },
};

const RESERVA = [
  { id: 'mascota', nombre: 'Mascota', sprite: MASCOTA, paleta: {} },
  // shortcut: los becarios reutilizan la cabeza de los avatares con otros colores; cuando haya más agentes, dibujar caras propias.
  { id: 'becario1', nombre: 'Becario 1', sprite: CENTRO, paleta: { H: '#c9a14a', h: '#e0bc66', J: '#6D28D9', j: '#8b5cf6', B: '#3b1f7a', S: '#f1c9a5', s: '#d8a985' } },
  { id: 'becario2', nombre: 'Becario 2', sprite: IZQUIERDA, paleta: { H: '#8a2a1e', h: '#a8402e', J: '#1D4ED8', j: '#3b6cf0', B: '#12306e', S: '#8d5a3b', s: '#6f4329' } },
];

const ASIGNACION = { 'vigia-recolector': 'alex', 'vigia-analista': 'jorge', 'boletin': 'diego' };

// Del 3.º en adelante: colores de pelo y ropa rotados según n (siempre los mismos para el mismo n).
const becario = n => {
  if (n < RESERVA.length) return RESERVA[n];
  const hsl = (giro, s, l) => `hsl(${(n * giro) % 360} ${s}% ${l}%)`;
  return {
    id: `becario${n}`, nombre: `Becario ${n}`, sprite: n % 2 ? CENTRO : IZQUIERDA,
    paleta: { H: hsl(47, 45, 30), h: hsl(47, 45, 42), J: hsl(83, 55, 40), j: hsl(83, 55, 52), B: hsl(83, 55, 22) },
  };
};

const NUM_FOTOGRAMAS = { quieto: 1, andar: 4, teclear: 2, leer: 2, comer: 3 };

const PIERNAS_CERRADAS = ['.....PPPPPP.....', '.....PPPPPP.....', '.....PPPPPP.....', '....OOOOOOOO....'];

const fotograma = (personaje, anim, n) => {
  const s = personaje.sprite;
  if (s === MASCOTA) return s;
  const i = n % NUM_FOTOGRAMAS[anim];
  if (anim === 'andar' && i % 2) return [...s.slice(0, 20), ...PIERNAS_CERRADAS];
  if (anim === 'teclear' && i) return retocar(s, [[16, 2, 'S'], [16, 13, 'S'], [17, 2, '.'], [17, 13, '.']]);
  if (anim === 'leer' && i) return retocar(s, [15, 16].flatMap(f => [6, 7, 8].map(c => [f, c, 'W'])));
  if (anim === 'comer' && i === 1) return retocar(s, [[17, 2, 'J'], [17, 13, 'J'], [11, 4, 'S'], [11, 11, 'S'],
    ...[5, 6, 7, 8, 9, 10].flatMap(c => [[9, c, 'T'], [10, c, 'F']])]);
  if (anim === 'comer' && i === 0) return retocar(s, [[17, 2, 'J'], [17, 13, 'J'], [16, 5, 'S'], [16, 10, 'S'],
    ...[6, 7, 8, 9].flatMap(c => [[15, c, 'T'], [16, c, 'F'], [17, c, 'T']])]);
  // masticando: boca abierta (filas 9-10, cols 7-8), distinta de la base en todos los sprites
  if (anim === 'comer') return retocar(s, [[9, 5, 'S'], [9, 6, 'S'], [9, 7, 'M'], [9, 8, 'M'], [9, 9, 'S'], [9, 10, 'S'], [10, 7, 'M'], [10, 8, 'M']]);
  return s;
};

const pintar = (ctx, cuadricula, paleta, x, y, espejo = false) => {
  const colores = { ...BASE, ...paleta };
  cuadricula.forEach((fila, fy) => [...fila].forEach((letra, fx) => {
    if (letra === '.' || !colores[letra]) return; // letra sin color: la reporta validar()
    ctx.fillStyle = colores[letra];
    ctx.fillRect(x + (espejo ? 15 - fx : fx), y + fy, 1, 1);
  }));
};

const validar = () => {
  const errores = [];
  for (const p of [...Object.values(PERSONAJES), ...RESERVA, DIRECTOR]) {
    const colores = { ...BASE, ...p.paleta };
    for (const [anim, total] of Object.entries(NUM_FOTOGRAMAS)) {
      for (let n = 0; n < total; n++) {
        const g = fotograma(p, anim, n), donde = `${p.id}/${anim}/${n}`;
        if (g.length !== 24) errores.push(`${donde}: ${g.length} filas`);
        g.forEach((fila, y) => {
          if (fila.length !== 16) errores.push(`${donde}: fila ${y} con ${fila.length} columnas`);
          for (const l of fila) if (l !== '.' && !colores[l]) errores.push(`${donde}: letra "${l}" sin color`);
        });
      }
    }
  }
  return errores;
};

globalThis.ZC = Object.assign(globalThis.ZC || {}, { PERSONAJES, DIRECTOR, RESERVA, ASIGNACION, becario, fotograma, pintar, validar });
})();
