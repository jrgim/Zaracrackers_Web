# Oficina pixel y paseantes · Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Una página local que muestra en vivo a los subagentes de Claude Code como personajes pixel art en una oficina pentagonal, y una animación decorativa de los mismos avatares paseando por la landing con viñetas.

**Architecture:** `servidor.mjs` (Node sin dependencias) sondea cada 1 s `~/.claude/projects/<proyecto>/*/subagents/`, calcula el estado de cada agente con la función pura de `estado.mjs` y lo empuja por SSE a `index.html`, que dibuja la oficina en un canvas. `sprites.js` (script clásico) guarda dibujos, paletas, fotogramas y asignaciones; lo usan `index.html`, `avatares.html` y `paseantes.js`.

**Tech Stack:** Node ≥ 20 (`http`, `fs`, `path`, `os`, `node:test`), HTML + canvas 2D + CSS, sin librerías.

**Spec:** [docs/superpowers/specs/2026-12-10-oficina-pixel-design.md](../specs/2026-12-10-oficina-pixel-design.md)

## Global Constraints

- Cero dependencias: nada de `npm install`.
- Servidor solo en `127.0.0.1:4545`.
- Nunca enviar al navegador contenido de transcripciones: solo `tipo`, `estado`, `herramienta`, `desde`.
- No tocar `~/.claude/settings.json` ni hooks; solo **leer** `~/.claude/projects/`.
- Sprites de 16×24 px; render con `image-rendering: pixelated`.
- Colores de marca: `#6D28D9`, `#E63946`, `#1D4ED8`, `#0F0B1E`.
- Textos en español de España, con tuteo.
- `sprites.js` y `paseantes.js` son scripts clásicos (no módulos): deben funcionar abriendo la landing con `file://`.
- Asignación: `vigia-recolector`→Alex (Izquierda), `vigia-analista`→Jorge (Centro), `boletin`→Diego (Derecha).
- Commits: solo cuando el equipo lo pida (regla del CLAUDE.md global).

## Review Focus

1. La primera línea del trozo final leído del `.jsonl` llega cortada → se ignora sin romper (test en Task 2).
2. El agente acaba de arrancar y aún no hay `.meta.json` o está a medio escribir → tipo `desconocido`, va a reserva, sin excepción (test en Task 3).
3. Nunca se ha ejecutado un subagente (la carpeta del proyecto o `subagents/` no existen) → lista vacía y el equipo `libre` (test en Task 3).
4. El navegador cierra la pestaña → el servidor quita ese cliente SSE y no escribe en una respuesta cerrada (comprobación manual en Task 3).
5. Pantalla estrecha (móvil) en la landing → como mucho 2 paseantes y nunca fuera de la ventana al redimensionar (comprobación en Task 5).

---

### Task 1: `sprites.js` con dibujos, fotogramas y asignación

**Files:**
- Create: `oficina-pixel/sprites.js`
- Modify: `oficina-pixel/avatares.html` (quitar los datos y cargar `sprites.js`)

**Interfaces:**
- Produces (global `ZC`, script clásico):
  - `ZC.PERSONAJES: { alex, jorge, diego }` y `ZC.RESERVA: [mascota, becario1, becario2]`; cada uno `{ id: string, nombre: string, sprite: string[24], paleta: object }`.
  - `ZC.ASIGNACION: { 'vigia-recolector': 'alex', 'vigia-analista': 'jorge', 'boletin': 'diego' }`.
  - `ZC.becario(n: number) → personaje`: reserva n-ésima; a partir de la 3.ª genera becarios con colores rotados (determinista por `n`).
  - `ZC.fotograma(personaje, anim: 'quieto'|'andar'|'teclear'|'leer', n: number) → string[24]`: devuelve la cuadrícula con piernas/manos cambiadas según `n % numFotogramas` (andar 4, teclear 2, leer 2; la mascota usa su sprite en todas).
  - `ZC.pintar(ctx, cuadricula: string[], paleta, x: number, y: number, espejo = false)`: pinta píxel a píxel (1 unidad = 1 píxel del canvas).
  - `ZC.validar() → string[]`: lista de errores (filas ≠ 24, columnas ≠ 16, letra sin color). Vacía = bien.

- [ ] **Step 1:** Mover `BASE`, `CUERPO`, `conCuerpo` y los 6 dibujos de `avatares.html` a `sprites.js` bajo `ZC`, sin cambiar los píxeles. Izquierda = `alex`, Centro = `jorge`, Derecha = `diego`.
- [ ] **Step 2:** Añadir `fotograma`: andar alterna las filas 20–23 (piernas abiertas/cerradas); teclear sube las manos (fila 17) a la fila 16 en fotogramas impares; leer pinta un papel `W` de 3×2 delante del pecho.
- [ ] **Step 3:** `avatares.html` carga `<script src="sprites.js">`, enseña cada personaje en `quieto` y además una fila animada (andar) con `requestAnimationFrame`, y escribe en consola `ZC.validar()`.
- [ ] **Step 4: Verificar.** Abrir `oficina-pixel/avatares.html`: los 6 personajes iguales que antes, la fila animada camina, y la consola muestra `[]` sin errores.

### Task 2: `estado.mjs` (función pura) con pruebas

**Files:**
- Create: `oficina-pixel/estado.mjs`
- Test: `oficina-pixel/estado.test.mjs`

**Interfaces:**
- Produces:
  - `parsearLineas(texto: string) → object[]`: divide por `\n` e ignora líneas vacías o JSON inválido.
  - `calcularEstado({ meta: object|null, lineas: object[], mtimeMs: number, ahoraMs: number }) → { estado: 'libre'|'descargando'|'leyendo'|'escribiendo'|'trabajando'|'pensando', herramienta: string|null }`.
  - Constantes exportadas: `INACTIVO_MS = 60_000`, `COLGADO_MS = 600_000`.

Reglas (orden de la spec): `libre` si `meta?.finished === true`, o `ahora - mtime > 60 s` sin herramienta en curso, o `> 10 min`. Si no: el último bloque `tool_use` de líneas `type:'assistant'` decide: `Bash|WebFetch|WebSearch`→`descargando`; `Read|Grep|Glob`→`leyendo`; `Write|Edit`→`escribiendo`; otro→`trabajando`; ninguno→`pensando`. «En curso» = su `id` no aparece como `tool_use_id` de un bloque `tool_result` posterior.

- [ ] **Step 1: Escribir las pruebas que fallan** (helpers `usa(nombre, id)` y `resultado(id)` que construyen líneas con la forma real `{type:'assistant', message:{content:[{type:'tool_use', name, id}]}}` y `{type:'user', message:{content:[{type:'tool_result', tool_use_id:id}]}}`):

```js
test('finished manda', () => eq(calc({ meta:{finished:true}, lineas:[usa('Bash','a')], edad:0 }).estado, 'libre'));
test('tool_result como última línea mantiene la herramienta', () =>
  eq(calc({ lineas:[usa('Read','a'), resultado('a')], edad:1000 }), { estado:'leyendo', herramienta:'Read' }));
test('herramienta en curso >60 s sigue trabajando', () => eq(calc({ lineas:[usa('Bash','a')], edad:90_000 }).estado, 'descargando'));
test('herramienta terminada y >60 s quieto → libre', () => eq(calc({ lineas:[usa('Bash','a'), resultado('a')], edad:90_000 }).estado, 'libre'));
test('>10 min siempre libre', () => eq(calc({ lineas:[usa('Bash','a')], edad:700_000 }).estado, 'libre'));
test('Write → escribiendo', () => eq(calc({ lineas:[usa('Write','a')], edad:0 }).estado, 'escribiendo'));
test('desconocida → trabajando', () => eq(calc({ lineas:[usa('mcp__x__y','a')], edad:0 }).estado, 'trabajando'));
test('sin herramientas → pensando', () => eq(calc({ lineas:[{type:'user', message:{content:'hola'}}], edad:0 }).estado, 'pensando'));
test('primera línea cortada se ignora', () => eq(parsearLineas('ol":1}\n{"type":"user"}\n').length, 1));
test('meta null no rompe', () => eq(calc({ meta:null, lineas:[], edad:0 }).estado, 'pensando'));
```
(`calc` = `calcularEstado({ meta, lineas, mtimeMs: 0, ahoraMs: edad })`; `eq` = `assert.deepStrictEqual`.)

- [ ] **Step 2:** `node --test oficina-pixel/` → FALLA (no existe `estado.mjs`).
- [ ] **Step 3:** Implementar `parsearLineas` y `calcularEstado` en `estado.mjs`.
- [ ] **Step 4:** `node --test oficina-pixel/` → 10 pruebas PASAN.

### Task 3: `servidor.mjs` (sondeo + SSE)

**Files:**
- Create: `oficina-pixel/servidor.mjs`
- Test: `oficina-pixel/servidor.test.mjs`

**Interfaces:**
- Consumes: `parsearLineas`, `calcularEstado` (Task 2).
- Produces:
  - `carpetaProyecto(ruta: string) → string`: `ruta.replace(/[^a-zA-Z0-9]/g, '-')`.
  - `escanear(dirProyecto: string, ahoraMs: number) → Array<{ tipo: string, estado: string, herramienta: string|null, desde: number }>`: recorre `dirProyecto/*/subagents/agent-*.jsonl` con `mtime` < 24 h; lee el `.meta.json` hermano (si falta o es inválido → `{ agentType: 'desconocido' }`); lee solo los últimos 64 KB del `.jsonl`; por cada `tipo` se queda con el más reciente; `desde` = `mtimeMs`. Si `dirProyecto` no existe → `[]`.
  - Al ejecutarse como programa (`import.meta.url` = `process.argv[1]`): HTTP en `127.0.0.1:4545`. `GET /`→`index.html`, `GET /sprites.js`→`sprites.js` (con `Content-Type` correcto), `GET /eventos`→SSE (`text/event-stream`), resto → 404. Cada 1 s `escanear(path.join(os.homedir(), '.claude', 'projects', carpetaProyecto(process.cwd())), Date.now())`; si el JSON difiere del último enviado, `data: <json>\n\n` a cada cliente; a un cliente nuevo se le manda el último al conectar. Al `close` de la petición se quita el cliente. Imprime `Oficina en http://localhost:4545`.

- [ ] **Step 1: Pruebas que fallan** (crean una carpeta temporal con `fs.mkdtempSync`):

```js
test('carpetaProyecto', () => eq(carpetaProyecto('C:\\Users\\Jorge\\Downloads\\Curso_IA'), 'C--Users-Jorge-Downloads-Curso-IA'));
test('sin carpeta → []', () => eq(escanear(path.join(tmp, 'no-existe'), Date.now()), []));
test('sin meta → desconocido', () => { /* crea s1/subagents/agent-1.jsonl sin meta */ eq(escanear(tmp, ahora)[0].tipo, 'desconocido'); });
test('mismo tipo: gana el más reciente', () => { /* dos agent-*.jsonl de 'boletin' con utimes distintos */ eq(escanear(tmp, ahora).filter(a => a.tipo === 'boletin').length, 1); });
test('más de 24 h no aparece', () => { /* utimes a hace 25 h */ eq(escanear(tmp, ahora).length, 0); });
test('no filtra contenido', () => eq(Object.keys(escanear(tmp, ahora)[0]).sort(), ['desde','estado','herramienta','tipo']));
```

- [ ] **Step 2:** `node --test oficina-pixel/` → las nuevas FALLAN.
- [ ] **Step 3:** Implementar `servidor.mjs`.
- [ ] **Step 4:** `node --test oficina-pixel/` → todas PASAN.
- [ ] **Step 5: Verificar a mano** desde `Curso_IA`: `node oficina-pixel/servidor.mjs` y, en otra terminal, `curl -N http://127.0.0.1:4545/eventos` muestra un `data: [...]`. Cortar el `curl` con Ctrl+C: el servidor sigue vivo sin errores. `netstat -an | grep 4545` muestra solo `127.0.0.1:4545`.

### Task 4: `index.html` (oficina pentagonal + animación)

**Files:**
- Create: `oficina-pixel/index.html`

**Interfaces:**
- Consumes: `ZC` (Task 1), `/eventos` (Task 3).

Decisiones fijas: canvas interno **320×240**, escalado entero máximo que quepa en la ventana. Pentágono regular centrado (radio ~105 px, un vértice arriba), suelo morado oscuro con baldosas, paredes `#0F0B1E` con pantallas que parpadean (rojo/azul/morado). **Puestos** = punto medio de cada lado, desplazado hacia dentro; orden: lado superior-izquierdo Alex, superior-derecho Jorge, inferior-derecho Diego, inferior y izquierdo reserva 1 y 2. Mesa central con logo «ZC» y máquina de café junto al centro; sofá libre alrededor de la mesa. Puerta en el lado inferior.

- [ ] **Step 1:** Dibujar oficina estática con los 3 del equipo sentados (`quieto`) y etiquetas «Nombre · agente · estado» en 6 px (fuente monoespaciada).
- [ ] **Step 2:** Conectar `new EventSource('/eventos')`. Equipo: siempre presente; estado por `ZC.ASIGNACION`. Reserva: tipos no asignados con estado ≠ `libre`, repartidos por orden de primera aparición con `ZC.becario(n)`; los 2 primeros en puestos de reserva, el resto alrededor de la mesa; al pasar a `libre` caminan a la puerta y desaparecen (el puesto se libera). Si `onerror`, banda roja «Sin conexión con el servidor».
- [ ] **Step 3:** Animaciones: `descargando` teclear + barra de progreso en el monitor; `escribiendo` teclear rápido + líneas en monitor; `leyendo` anim `leer`; `trabajando` teclear; `pensando` bocadillo «…»; `libre` del equipo: caminar (anim `andar`, línea recta) del puesto al café/sofá y quedarse `quieto`; al dejar de estar libre, vuelven al puesto.
- [ ] **Step 4: Verificar.** Con el servidor arrancado, abrir `http://localhost:4545`: oficina visible, 3 personajes libres. Lanzar `/vigia` en otra sesión de Claude Code en `Curso_IA`: Alex vuelve a su puesto y pasa a `descargando`; luego Jorge trabaja; al acabar ambos vuelven al café. Lanzar un agente `Explore`: aparece la mascota en un puesto de reserva y se va al terminar. Parar el servidor: aparece la banda de sin conexión; al arrancarlo de nuevo se reconecta sola.

### Task 5: `paseantes.js` + landing

**Files:**
- Create: `oficina-pixel/paseantes.js`
- Modify: `zaracrackers-landing.html:849` (antes de `</body>`, añadir las dos líneas `<script src="oficina-pixel/sprites.js"></script>` y `<script src="oficina-pixel/paseantes.js"></script>`)

**Interfaces:**
- Consumes: `ZC` (Task 1). Produces: nada (autoarranca).

Decisiones fijas: si `matchMedia('(prefers-reduced-motion: reduce)').matches` → no hace nada. Capa `position:fixed; inset:auto 0 0 0; height:110px; pointer-events:none; z-index:50` con `aria-hidden="true"`. Paseantes: Alex, Jorge, Diego y la mascota (aparece 1 de cada 3 recargas); como mucho 2 si `innerWidth < 640`. Cada uno es un `<canvas>` 16×24 con CSS ×3, movido con `transform: translateX()`, velocidad 30–60 px/s distinta por personaje, da la vuelta (espejo) en los bordes, que se recalculan en `resize`. Cada 5–9 s uno al azar se para 4 s y muestra la viñeta (`<div>` sobre su cabeza, fondo blanco, borde negro 2 px, texto 12 px oscuro, máx 220 px de ancho). Frases (array `FRASES` al inicio del archivo, editable):

```
Lo importante es aportar para crecer.
Activa el doble factor. Hoy, no mañana.
Actualiza: la mitad de los ataques usan fallos ya parcheados.
Una contraseña distinta para cada web. Usa un gestor.
¿Un enlace con prisa y urgencia? Huele a phishing.
Practica solo en entornos propios o con permiso.
Haz copias de seguridad… y comprueba que se restauran.
```

- [ ] **Step 1:** Implementar `paseantes.js`.
- [ ] **Step 2:** Añadir las dos líneas a la landing.
- [ ] **Step 3: Verificar** abriendo `zaracrackers-landing.html` con doble clic (`file://`) y luego por servidor: caminan, hablan y los enlaces de debajo se pueden pulsar; consola sin errores. Emular `prefers-reduced-motion: reduce`: no aparecen. Ventana de 375 px: máximo 2 y sin salirse al redimensionar.

### Task 6: Documentación

**Files:**
- Modify: `CLAUDE.md` (sección nueva «Oficina pixel»)

- [ ] **Step 1:** Añadir: qué es, cómo arrancarla (`node oficina-pixel/servidor.mjs` desde `Curso_IA`, abrir `http://localhost:4545`), cómo ejecutar las pruebas (`node --test oficina-pixel/`), dónde cambiar asignaciones (`sprites.js` → `ZC.ASIGNACION`) y frases (`paseantes.js` → `FRASES`), y el aviso de que el formato de las transcripciones puede cambiar (todo el análisis está en `estado.mjs`).
- [ ] **Step 2:** Revisar que `git status` solo muestra los archivos de este plan, y proponer al equipo hacer commit.
