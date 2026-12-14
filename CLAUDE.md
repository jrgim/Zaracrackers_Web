# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Estado del repositorio

Repositorio git sin sistema de build. Referencia del proyecto: [brief-zaracrackers.md](brief-zaracrackers.md). Hay una web estática ([index.html](index.html), con `acceso.html`, `comunidad.html`, `eventos.html`, `js/` e `img/`; ver [LEEME.txt](LEEME.txt)), un servidor MCP de prácticas ([servidor-mcp/](servidor-mcp/)), la oficina pixel ([oficina-pixel/](oficina-pixel/)) y los agentes descritos abajo. Cuando se añada código, actualiza este archivo con los comandos y la arquitectura.

## Contexto del proyecto (resumen del brief)

**Zaracrackers** es una comunidad hispanohablante de divulgación en ciberseguridad (red team, blue team, pentesting, defensa y auditoría web). Lema: *"Lo importante es aportar para crecer."* No ofrece servicios comerciales: se financia con subvenciones, ayuntamientos y colaboraciones. Todas las ponencias y servicios son **gratuitos**.

- **Público:** comunidad (estudiantes de FP e ingeniería, perfiles técnicos) e instituciones (universidades, centros educativos, ayuntamientos).
- **Proyectos (nombres provisionales):** *AuditLab Campus* (talleres de auditoría web sobre una web de prueba con una universidad de Madrid, para 1.º de Ingeniería) y *HackMeet* (quedadas de pentesting: hardware hacking presencial y auditoría web en Discord).
- **Equipo:** Alex (desarrollo, plataforma e IA), Jorge (talleres técnicos, criptografía y pentesting), Diego (comunidad, contenido, redes y universidades).

## Reglas al producir contenido o código

- **Ética:** toda práctica, laboratorio o ejemplo ofensivo debe plantearse sobre entornos propios o con autorización expresa. No generes material que apunte a objetivos reales sin autorización.
- **Idioma y tono:** español. Cercano y con tuteo hacia la comunidad; profesional y riguroso hacia las instituciones. Valores: ética, colaboración, crecimiento.
- **Identidad visual (hex pendientes de ajustar al logo, que ya existe):** morado principal `#6D28D9`, rojo red team `#E63946`, azul blue team `#1D4ED8`, fondo oscuro `#0F0B1E`.
- Los nombres *AuditLab Campus* y *HackMeet* son provisionales: no los trates como definitivos en materiales finales.

## Agentes

Hay subagentes de Claude Code en [.claude/agents/](.claude/agents/) y atajos en [.claude/commands/](.claude/commands/). Todo lo que generan es Markdown dentro del proyecto. Se lanzan a mano, desde una sesión de Claude Code abierta en esta carpeta (`Curso_IA`).

| Agente | Qué hace | Lee | Escribe |
|---|---|---|---|
| `vigia-recolector` | Descarga los CVE de NVD (últimas 24 h) y las altas de CISA KEV, y los compacta | APIs de NVD y CISA | `cves/datos/AAAA-MM-DD-nvd.json` y `-kev.json` (ignorados por git) |
| `vigia-analista` | Elige y analiza los CVE más relevantes y escribe el informe con todos en una tabla | `cves/datos/` | `cves/AAAA-MM-DD.md` y el índice `cves/README.md` |
| `boletin` | Borrador de la newsletter semanal: CVE de la semana y actividades. **No envía nada** | `cves/*.md` y [actividades.md](actividades.md) | `boletines/AAAA-semana-NN.md` |

**Cómo llamarlos:**
- `/vigia`: informe de hoy (recolector → analista). `/vigia 2026-12-09` lo hace para un día concreto.
- `/boletin`: borrador de la semana. Puedes añadir notas: `/boletin menciona el CTF del sábado`.
- También puedes pedirlo en lenguaje normal («usa el agente vigia-analista con los datos de ayer») o verlos con `/agents`.

**Antes del boletín:** apuntad las actividades en [actividades.md](actividades.md) con el formato que viene en el archivo.

**Requisitos:** `curl` y `jq` en Git Bash (si no hay `jq`, el recolector usa Python). Hace falta conexión a internet. NVD sin clave permite 5 peticiones cada 30 s.

**Para cambiar cómo trabajan:** edita el `.md` del agente. Lo que va entre `---` arriba (nombre, descripción, herramientas) es la configuración; el resto son sus instrucciones.

## Oficina pixel

Página local que enseña en vivo a los subagentes (`vigia-recolector`, `vigia-analista`, `boletin`) como personajes en pixel art en una oficina pentagonal. Diseño: [docs/superpowers/specs/2026-12-10-oficina-pixel-design.md](docs/superpowers/specs/2026-12-10-oficina-pixel-design.md). Solo Node ≥ 20, sin dependencias.

- **Arrancar:** desde `Curso_IA`, `node oficina-pixel/servidor.mjs` y abrir `http://localhost:4545`. Solo escucha en `127.0.0.1` y solo lee `~/.claude/projects/` (nunca escribe ni envía el contenido de las transcripciones: solo tipo, estado, herramienta y hora).
- **Sin servidor:** abrir `oficina-pixel/index.html` con doble clic y pulsar «Simular» (guion de ejemplo de 60 s). Al pasar el ratón por un personaje se ve qué hace.
- **Pruebas:** `node --test oficina-pixel/`.
- **Asignación agente → persona:** `oficina-pixel/sprites.js` → `ZC.ASIGNACION`. Los dibujos también están ahí.
- **Paseantes de la landing:** `oficina-pixel/paseantes.js`, cargado al final de `index.html` (junto con `sprites.js`, que se suma a `window.ZC` sin pisar el `ZC.mount` de `js/runtime.js`). Las frases de las viñetas están en el array `FRASES`, al principio del archivo.
- **Aviso:** el formato de las transcripciones de Claude Code no es una API pública y puede cambiar. Todo el análisis está en `oficina-pixel/estado.mjs`.
