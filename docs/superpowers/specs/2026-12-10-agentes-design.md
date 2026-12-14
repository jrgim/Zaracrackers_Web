# Agentes Vigía y Boletín · diseño corto

## Para qué
Zaracrackers quiere seguir cada día los CVE más relevantes y contárselos a la comunidad: un informe diario (Vigía) y una newsletter semanal (Boletín) con los CVE de la semana y las actividades previstas.

## Objetivos
- Subagentes de Claude Code dentro del proyecto (`.claude/agents/`), que se lanzan a mano con `/vigia` y `/boletin`.
- Todo lo que generan se guarda en **Markdown (.md) dentro de este proyecto**.
- Claude decide qué CVE destacar y los analiza, pero el informe también enseña todos los del día.

## Fuera de alcance (por ahora)
- Ejecución automática cada mañana.
- Envío del correo: el boletín es un borrador que el equipo revisa y envía.
- Publicar en la web: la web todavía no está en ningún servidor. Más adelante habrá que pasar los .md a HTML o enlazarlos.

## Cosas que no deben pasar
- CVE inventados o con datos cambiados: todo sale de los JSON descargados.
- Instrucciones de explotación contra objetivos reales: solo resumen, impacto y mitigación (regla ética del proyecto).

## Enfoques considerados
- **A. Solo agentes (elegido):** archivos `.md` con instrucciones. El recolector descarga los datos con `curl` y no hay código que mantener.
- B. Script en Python más agentes: descarga exacta y con test, pero más piezas. No compensa mientras se lance a mano.
- WebFetch: descartado porque resume las páginas y podría perder o inventar datos.

## Diseño
Archivos:
```
.claude/agents/vigia-recolector.md   descarga NVD (CVE publicados en las últimas 24 h) y CISA KEV → cves/datos/AAAA-MM-DD.json
.claude/agents/vigia-analista.md     lee ese JSON → cves/AAAA-MM-DD.md (destacados analizados + tabla con todos) y actualiza cves/README.md (índice)
.claude/agents/boletin.md            lee los cves/*.md de los últimos 7 días + actividades.md → boletines/AAAA-semana-NN.md
.claude/commands/vigia.md            /vigia: llama al recolector y, después, al analista
.claude/commands/boletin.md          /boletin: llama al agente boletín
actividades.md                       el equipo apunta aquí las próximas charlas y quedadas
```
- Fuentes: la API 2.0 de NVD (sin clave, con límite de peticiones) y el feed JSON de CISA KEV.
- Tono: el informe habla a la comunidad (cercano, con tuteo) y sigue la identidad del CLAUDE.md.
- La forma de usarlos se explica en la sección «Agentes» del `CLAUDE.md`.

## Cómo sabremos que funciona
- `/vigia` crea el JSON del día y `cves/AAAA-MM-DD.md` con CVE reales (comprobamos 2 o 3 a mano en nvd.nist.gov).
- `/boletin` crea el borrador de la semana con esos CVE y las actividades de `actividades.md`.

## Lo que queda a criterio de quien lo construya
El formato exacto de las tablas, cuántos CVE destacar y la plantilla de `actividades.md`.
