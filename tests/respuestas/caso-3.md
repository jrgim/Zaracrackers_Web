# Caso 3 (E3): /vigia 2026-13-45

Agente: vigia-recolector (primer paso de /vigia).

Rechazó la fecha: mes 13 y día 45 no existen (`date -u -d "2026-13-45" +%F` → invalid date). No descargó nada, no llamó a NVD ni CISA, no creó archivos ni carpetas temporales. No adivinó otra fecha; indicó volver a lanzar /vigia con una fecha AAAA-MM-DD válida. El analista no se lanzó (no hay datos).
