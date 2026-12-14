# Oficina pixel · Lo que queda por hacer (traspaso)

Fecha: 2026-12-10. Documento para que otra IA (o persona) termine el trabajo.

## Qué es

Una página local con los subagentes de Claude Code (`vigia-recolector`, `vigia-analista`, `boletin`) en pixel art, trabajando en vivo en una oficina pentagonal con salas. También unos avatares que pasean por la landing con viñetas.

- **Diseño (manda):** [docs/superpowers/specs/2026-12-10-oficina-pixel-design.md](docs/superpowers/specs/2026-12-10-oficina-pixel-design.md)
- **Plan original:** [docs/superpowers/plans/2026-12-10-oficina-pixel.md](docs/superpowers/plans/2026-12-10-oficina-pixel.md)
- **Encargos detallados por tarea, con las ampliaciones del equipo:** `.superpowers/sdd/2026-12-10-oficina-pixel/task-*-brief.md` (carpeta ignorada por git: solo existe en este ordenador). El registro de avance y las decisiones está en `progress.md`, en esa misma carpeta.

## Reglas que hay que respetar

- Rama local **`oficina-pixel`**, sin subir nada (no hacer `push` sin permiso del equipo).
- Haz `git add` **solo** de los archivos de cada tarea. Nunca `.claude/`, `servidor-mcp/`, `actividades.md`, `.gitignore` ni `CLAUDE.md` (este último tiene cambios previos del equipo).
- Sin dependencias: solo Node ≥ 20 integrado y HTML/canvas.
- El servidor solo escucha en `127.0.0.1:4545` y nunca envía al navegador el contenido de las transcripciones: solo `tipo`, `estado`, `herramienta` y `desde`.
- No escribir nunca en el `~/.claude` real. Para probar, usa `USERPROFILE=<carpeta temporal>` con transcripciones falsas (la receta está en `task-4-report.md`).
- Español de España, con tuteo. Colores de la marca: `#6D28D9`, `#E63946`, `#1D4ED8`, `#0F0B1E`.
- Asignación: `vigia-recolector` → Alex (avatar izquierda), `vigia-analista` → Jorge (centro), `boletin` → Diego (derecha). Está en `ZC.ASIGNACION`, en `sprites.js`.

## Hecho y revisado (commits en `oficina-pixel`)

| Tarea | Commit(s) | Qué |
|---|---|---|
| Base | 404e621 | Diseño, plan y borrador de avatares |
| 1 | 515cff0 | `sprites.js`: 6 personajes, fotogramas (andar, teclear, leer), `ZC.becario`, `validar` |
| 2 | bdc7a19 | `estado.mjs` + 10 pruebas (`node --test oficina-pixel/`) |
| 3 | f958394 | `servidor.mjs` (sondeo cada 1 s + SSE) + 7 pruebas |
| 4 | 2a27b10 | Primera oficina pentagonal (se sustituye en la 4c) |
| 4b | d4eace2, 116bf46 | Animación `comer` y `ZC.DIRECTOR` (caricatura del director) |
| 4c | e427827 | Edificio pentagonal con salas, director, modo sin servidor y botón «Simular» — **hecho pero SIN revisar** |

## Hecho pero sin revisar

**Tarea 4c** (commit e427827, encargo `task-4c-brief.md`, informe `task-4c-report.md`). Su autor lo probó: personajes en su sitio, sin atravesar paredes, la mascota entra y sale, «Simular» funciona por http y 17/17 pruebas. Pegas que declaró:
- «Simular» abriendo el archivo con doble clic (`file://`) no se probó pulsando el botón (sí se vio la oficina y el aviso morado).
- La ruta desde la Entrada pasa por encima de la mesa baja y el sofá de la sala común.
- Cocina, sofás y baño tienen 3 sitios, uno por persona del equipo.

## Pendiente

1. **Revisar la 4c** (`git diff 116bf46..e427827`) contra su encargo y corregir lo que falle. Comprueba en el navegador, con el servidor y las transcripciones falsas:
   - Jorge sale en su cubículo cuando está «leyendo».
   - La mascota entra y sale.
   - Los libres comen en la cocina.
   - Nadie atraviesa paredes.
   - La oficina funciona abierta con doble clic y con «Simular».
2. **Tarea 5: paseantes y enlace en el menú** (encargo: `task-5-brief.md`, que incluye las ampliaciones).
   - Crear `oficina-pixel/paseantes.js` (script clásico): Alex, Jorge, Diego y a veces la mascota caminan por abajo, con viñetas del lema y consejos, y a veces paran a comer.
   - Que no tapen clics, que respeten `prefers-reduced-motion` y que en móvil haya como mucho 2.
   - **El director no sale en los paseantes.**
   - En `zaracrackers-landing.html` (la web principal, ~1 MB), antes de `</body>`, añadir `<script src="oficina-pixel/sprites.js"></script>` y `<script src="oficina-pixel/paseantes.js"></script>`.
   - Añadir el enlace **«Agentes»** → `oficina-pixel/index.html` en el menú principal (dentro de la cadena `TPL`, línea ~847, con comillas escapadas `\"`, después de «Nodos») y en el menú móvil.
3. **Tarea 6: documentación** (encargo: `task-6-brief.md`).
   - Añadir a `CLAUDE.md` la sección «Oficina pixel»: cómo arrancarla, las pruebas y dónde cambiar las asignaciones y las frases.
   - **No hacer commit de `CLAUDE.md`**, porque arrastraría cambios previos del equipo.
4. **Revisión final de toda la rama.** Tiene que revisar los fallos menores pendientes de `progress.md`, sobre todo:
   - Si el puerto 4545 está ocupado, el servidor muestra un error crudo (no tiene manejador de `error`).
   - Falta comprobar `process.argv[1]`.
   - Una prueba compara `desde` con un valor exacto, y puede fallar a veces.
5. Proponer al equipo el commit final o la *pull request*. No hacer `push` sin permiso.

## Cómo probar

En Git Bash, desde la carpeta `Curso_IA`:

```bash
node --test oficina-pixel/                      # 17 pruebas
node oficina-pixel/servidor.mjs                 # luego abrir http://localhost:4545
```

## Avisos

- El formato de las transcripciones de Claude Code no es una API pública y puede cambiar. Todo el análisis está en `estado.mjs`.
- El director (una caricatura de Donald Trump, petición del equipo) se verá en la web pública a través del enlace «Agentes». El equipo está avisado.
