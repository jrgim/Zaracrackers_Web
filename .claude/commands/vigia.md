---
description: Informe diario de CVE (recolector → analista). Opcional, una fecha AAAA-MM-DD.
---

Genera el informe Vigía. Fecha: `$ARGUMENTS` (si está vacío, hoy en UTC).

1. Lanza el subagente **vigia-recolector** con esa fecha y espera su resumen. Si falla alguna descarga, para y cuéntamelo.
2. Lanza el subagente **vigia-analista** con la misma fecha y el resumen del recolector.
3. Dime en pocas líneas dónde está el informe y qué CVE destaca.
