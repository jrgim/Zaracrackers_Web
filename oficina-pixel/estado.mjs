export const INACTIVO_MS = 60_000;
export const COLGADO_MS = 600_000;

const POR_HERRAMIENTA = {
  Bash: 'descargando', WebFetch: 'descargando', WebSearch: 'descargando',
  Read: 'leyendo', Grep: 'leyendo', Glob: 'leyendo',
  Write: 'escribiendo', Edit: 'escribiendo',
};

// La primera línea del trozo leído puede venir cortada: el JSON inválido se ignora.
export function parsearLineas(texto) {
  const lineas = [];
  for (const l of texto.split('\n')) {
    try { lineas.push(JSON.parse(l)); } catch { /* vacía o cortada */ }
  }
  return lineas;
}

export function calcularEstado({ meta, lineas, mtimeMs, ahoraMs }) {
  const bloques = (l) => (Array.isArray(l?.message?.content) ? l.message.content : []);
  let ultima = null; // último tool_use
  let resueltos = new Set(); // ids con tool_result posterior a ese tool_use
  for (const l of lineas) {
    for (const b of bloques(l)) {
      if (l.type === 'assistant' && b.type === 'tool_use') { ultima = b; resueltos = new Set(); }
      else if (b.type === 'tool_result') resueltos.add(b.tool_use_id);
    }
  }
  const edad = ahoraMs - mtimeMs;
  const enCurso = ultima !== null && !resueltos.has(ultima.id);
  if (meta?.finished === true || edad > COLGADO_MS || (edad > INACTIVO_MS && !enCurso)) {
    return { estado: 'libre', herramienta: null };
  }
  if (!ultima) return { estado: 'pensando', herramienta: null };
  return { estado: POR_HERRAMIENTA[ultima.name] ?? 'trabajando', herramienta: ultima.name };
}
