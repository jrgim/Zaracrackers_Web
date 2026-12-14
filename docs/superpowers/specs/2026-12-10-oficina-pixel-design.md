# Oficina pixel de los agentes y paseantes · Diseño

Fecha: 2026-12-10 · Estado: pendiente de aprobar

## Para qué

Una página local que enseña, **en vivo**, a los agentes de Claude Code del proyecto (`vigia-recolector`, `vigia-analista`, `boletin`) como personajes en pixel art trabajando en una oficina con forma de pentágono. Cada agente es uno del equipo (Alex, Jorge, Diego). Cuando alguien lanza `/vigia` o `/boletin`, su personaje se pone a trabajar y se ve qué hace. Inspirado en [Pixel Agents](https://github.com/pixel-agents-hq/pixel-agents) (MIT).

Aparte, y **sin relación con los agentes**, los mismos avatares **corretean como animación decorativa** por las demás páginas y de vez en cuando dicen algo en una viñeta (ver «Paseantes»).

## Objetivos

- Cada tipo de agente tiene **su personaje fijo** en **su puesto fijo**.
- El personaje se anima según lo que hace el agente en ese momento.
- Hay personajes de reserva para agentes futuros o no previstos (los integrados de Claude Code como `web-fetch` o `Explore` también cuentan).
- Arranca con un comando, sin instalar dependencias.

## No objetivos

- Lanzar agentes, abrir terminales o responder permisos desde la página.
- Editor de oficina o de personajes (los dibujos se editan en el código).
- Publicarla en la web de la comunidad: solo funciona en el ordenador que ejecuta los agentes.
- Mostrar la sesión principal de Claude Code (solo los subagentes).

## Anti-objetivos (fallaría aunque funcionase)

- Que la página o el servidor enseñen **contenido** de las transcripciones (pueden contener rutas, datos o claves). Solo salen: tipo de agente, estado y nombre de la herramienta.
- Que el servidor sea accesible desde otra máquina de la red.
- Que toque la configuración de Claude Code (`~/.claude/settings.json`, hooks…).

## Enfoques considerados

| | Enfoque | Pros | Contras |
|---|---|---|---|
| A | Pixel Agents tal cual (`npx pixel-agents`) con nuestros dibujos | Cero código, muchas funciones | Los subagentes salen como «Subtask» temporales, no como personas fijas; formato de personajes propio; instala hooks en la configuración |
| B | Fork de Pixel Agents | Lo más completo | ~740 archivos TS/React que mantener por un cambio |
| **C** | **Versión propia pequeña** | Hace justo lo pedido; sin dependencias; no toca la configuración | Animaciones y oficina hechas a mano; menos funciones |

**Elegido: C** (lo eligió el equipo).

## Cómo funciona

### Fuente de datos (comprobado en esta máquina)

Cada subagente deja en `~/.claude/projects/<proyecto>/<sesión>/subagents/`:
- `agent-<id>.meta.json` → `{ "agentType": "vigia-analista", "description": …, "finished": true|false, … }`
- `agent-<id>.jsonl` → una línea JSON por evento. Las de `type: "assistant"` llevan en `message.content[]` bloques `{ type: "tool_use", name: "Bash" }`; cada línea tiene `timestamp`.

`<proyecto>` es la ruta del proyecto con todo carácter que no sea letra ni número cambiado por `-` (`C:\Users\Jorge\Downloads\Curso_IA` → `C--Users-Jorge-Downloads-Curso-IA`).

### Estado de cada agente (`estado.mjs`, función pura)

Entrada: `meta`, últimas líneas del `.jsonl`, hora del último cambio del archivo, hora actual. Salida: uno de estos estados.

«Última herramienta» = el **último bloque `tool_use`** del `.jsonl`, tenga ya su `tool_result` o no (tras cada herramienta llega una línea `user` con el resultado; no se mira solo la última línea). Una herramienta está **en curso** si su `tool_use` aún no tiene `tool_result`.

| Estado | Regla (en este orden) | Animación |
|---|---|---|
| `libre` | `finished: true`; o sin cambios en > 60 s **y** ninguna herramienta en curso; o sin cambios en > 10 min (seguro contra agentes colgados) | se levanta y va a la máquina de café / sofá central |
| `descargando` | última herramienta `Bash`, `WebFetch`, `WebSearch` | teclea; barra de progreso en el monitor |
| `leyendo` | `Read`, `Grep`, `Glob` | sujeta un papel, mira abajo |
| `escribiendo` | `Write`, `Edit` | teclea rápido; líneas aparecen en el monitor |
| `trabajando` | cualquier otra herramienta (`Agent`, `TodoWrite`, `mcp__*`…) | teclea normal |
| `pensando` | aún no ha usado ninguna herramienta | bocadillo «…» |

Una herramienta larga (un `curl` lento, la espera por el límite de NVD) **no** pasa a `libre` mientras siga en curso.

Solo se consideran los subagentes cuyo `.jsonl` cambió en las últimas **24 h**. Si el mismo tipo de agente tiene varias ejecuciones, cuenta la más reciente.

**Quién aparece:**
- Los **3 del equipo están siempre** en la oficina: si su agente no ha corrido en 24 h o terminó, están `libre` (en el café o el sofá).
- Los agentes **de reserva** (cualquier otro tipo) solo aparecen mientras no están `libre`; al terminar salen por la puerta y liberan su puesto y su personaje.
- Puestos y personajes de reserva se reparten por orden de llegada entre los activos (Mascota → Becario 1 → Becario 2 → más becarios con otros colores). Los 2 puestos de reserva se llenan primero; el resto, en la mesa central. No se guarda nada entre reinicios del servidor.

### Servidor (`servidor.mjs`, solo Node integrado: `http`, `fs`, `path`, `os`)

- Escucha en **`127.0.0.1:4545`** (solo este ordenador).
- `GET /` → `index.html`; `GET /sprites.js` → los dibujos.
- `GET /eventos` → **SSE** (conexión abierta por la que el servidor empuja datos al navegador). Cada segundo revisa las carpetas `subagents/` del proyecto (sondeo cada 1 s: más fiable en Windows que `fs.watch`) y, si algo cambió, envía la lista: `[{ tipo, estado, herramienta, desde }]`.
- Lee solo el final de cada `.jsonl` (los últimos ~64 KB), no el archivo entero.
- El proyecto vigilado es la carpeta desde la que se arranca (`process.cwd()`).

### Página (`index.html` + `sprites.js`, canvas 2D, sin librerías)

- Lienzo en pixel art (resolución interna pequeña, p. ej. 320×240, ampliada con `image-rendering: pixelated`).
- **Oficina tipo Pentágono** vista desde arriba: suelo con forma de pentágono, paredes oscuras (`#0F0B1E`) con pantallas de «sala de situación» (mapa y gráficas que parpadean en morado/rojo/azul de la marca), mesa central con el logo y una máquina de café.
- **Cinco puestos, uno por lado del pentágono**: los 3 del equipo y 2 de reserva. Si hay más de 5 agentes activos, los demás se sientan alrededor de la mesa central.
- Cada personaje lleva debajo una etiqueta: nombre de la persona, agente y estado («Jorge · vigia-analista · leyendo»).
- Si se pierde la conexión con el servidor, la página lo indica y SSE reintenta solo.

### Personajes

Los 6 dibujos de [oficina-pixel/avatares.html](../../../oficina-pixel/avatares.html) pasan a `sprites.js` (16×24 px), con 2–3 fotogramas extra por animación (manos al teclear, papel, caminar). `avatares.html` se queda como muestrario y carga `sprites.js`.

**Asignación** (una tabla en `sprites.js`, fácil de cambiar):

| Agente | Persona | Avatar |
|---|---|---|
| `vigia-recolector` | Alex | Izquierda |
| `vigia-analista` | Jorge | Centro |
| `boletin` | Diego | Derecha |
| cualquier otro tipo | Mascota, Becario 1, Becario 2… por orden de llegada | reserva |

La asignación agente → persona y persona → avatar son **propuestas** (Alex: plataforma; Jorge: pentesting; Diego: contenido; avatares por defecto, sin confirmar). Se cambian en esa tabla.

## Paseantes (animación decorativa)

No leen nada de los agentes: es pura animación.

- **Un archivo**, `oficina-pixel/paseantes.js`, que usa los dibujos de `sprites.js`. Se activa en una página con dos líneas: `<script src="oficina-pixel/sprites.js"></script>` y `<script src="oficina-pixel/paseantes.js"></script>`. Son scripts normales (no módulos) para que funcionen también abriendo el HTML con doble clic (`file://`), donde los módulos ES fallan.
- **Dónde:** de momento solo en [zaracrackers-landing.html](../../../zaracrackers-landing.html) (la landing es pública: los avatares del equipo serán visibles para cualquiera). Las páginas de prácticas de `servidor-mcp/` no se tocan.
- **Qué hacen:** Alex, Jorge y Diego (y a veces la mascota) caminan por la franja inferior de la ventana, de un lado a otro, a velocidades distintas. Cada pocos segundos uno se para, muestra una **viñeta** con una frase durante ~4 s y sigue andando.
- **Frases:** el lema y consejos cortos de ciberseguridad, en un array al principio de `paseantes.js` que cualquiera del equipo puede editar. Tono cercano, con tuteo, sin nada ofensivo. Ejemplos:
  - «Lo importante es aportar para crecer.»
  - «Activa el doble factor. Hoy, no mañana.»
  - «Actualiza: la mitad de los ataques usan fallos ya parcheados.»
  - «Una contraseña distinta para cada web. Usa un gestor.»
  - «¿Un enlace con prisa y urgencia? Huele a phishing.»
  - «Practica solo en entornos propios o con permiso.»
  - «Haz copias de seguridad… y comprueba que se restauran.»
- **No estorban:** van en una capa por encima del contenido con `pointer-events: none` (los clics pasan a través), ocultos a lectores de pantalla (`aria-hidden`), y **no aparecen** si el usuario tiene activado «reducir movimiento» (`prefers-reduced-motion`). En móvil, uno o dos personajes como mucho.
- **Cómo se dibujan:** cada paseante es un `<canvas>` de 16×24 ampliado (×3) con `image-rendering: pixelated`, movido con CSS `transform`; la viñeta es un `<div>` con borde pixelado. Animación de caminar de 2–4 fotogramas.

## Archivos

```
oficina-pixel/
  servidor.mjs      servidor + sondeo + SSE
  estado.mjs        función pura: meta + líneas → estado
  estado.test.mjs   pruebas con node:test sobre líneas de ejemplo
  sprites.js        dibujos, paletas y asignación
  index.html        oficina y animación
  avatares.html     muestrario (ya existe)
  paseantes.js      animación decorativa para otras páginas
```

Arranque (Git Bash o PowerShell, en la carpeta `Curso_IA`): `node oficina-pixel/servidor.mjs` y abrir `http://localhost:4545`.

## Cómo sabremos que funciona

1. `node --test oficina-pixel/` pasa (reglas de estado).
2. Con el servidor arrancado, lanzar un subagente (p. ej. `/vigia`) y ver que su personaje pasa por `descargando` → … → `libre`.
3. Un agente integrado (`Explore`) aparece en un puesto de reserva y se va al terminar.
4. Las pruebas cubren: herramienta en curso > 60 s sigue trabajando; `tool_result` como última línea sigue dando el estado de su herramienta; herramienta desconocida → `trabajando`.
5. `curl http://<IP-de-la-red>:4545` desde otro equipo no conecta.
6. Abrir la landing (también con doble clic, como archivo): los paseantes caminan y hablan; los botones y enlaces bajo ellos se pueden pulsar; con «reducir movimiento» activado no aparecen.

## Decisiones dejadas al constructor

Colores y detalle de la oficina, número de fotogramas, rutas de paseo hacia el café, tipografía de las etiquetas, puerto si 4545 está ocupado.

## Riesgos

- El formato de las transcripciones de Claude Code no es una API pública: puede cambiar con una actualización. Todo el análisis está en `estado.mjs` para arreglarlo en un sitio.
- Con 16 px el parecido con cada persona es aproximado.
