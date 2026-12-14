import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parsearLineas, calcularEstado } from './estado.mjs';

const DIA_MS = 24 * 3600_000;
const COLA = 65536;

export const carpetaProyecto = (ruta) => ruta.replace(/[^a-zA-Z0-9]/g, '-');

function leerCola(fichero, tamano, cola) {
  const fd = fs.openSync(fichero, 'r');
  try {
    const inicio = Math.max(0, tamano - cola);
    const buf = Buffer.alloc(tamano - inicio);
    return buf.toString('utf8', 0, fs.readSync(fd, buf, 0, buf.length, inicio)); // pudo encoger entre stat y lectura
  } finally {
    fs.closeSync(fd);
  }
}

function leerMeta(fichero) {
  try {
    return JSON.parse(fs.readFileSync(fichero.replace(/\.jsonl$/, '.meta.json'), 'utf8'));
  } catch {
    return { agentType: 'desconocido' }; // falta o está a medio escribir
  }
}

export function escanear(dirProyecto, ahoraMs) {
  const porTipo = new Map();
  let sesiones;
  try {
    sesiones = fs.readdirSync(dirProyecto);
  } catch {
    return [];
  }
  for (const sesion of sesiones) {
    const dirSub = path.join(dirProyecto, sesion, 'subagents');
    let nombres;
    try {
      nombres = fs.readdirSync(dirSub);
    } catch {
      continue;
    }
    for (const nombre of nombres) {
      if (!/^agent-.*\.jsonl$/.test(nombre)) continue;
      const fichero = path.join(dirSub, nombre);
      try {
        const { mtimeMs, size } = fs.statSync(fichero);
        if (ahoraMs - mtimeMs >= DIA_MS) continue;
        const meta = leerMeta(fichero);
        const tipo = meta.agentType || 'desconocido';
        if (porTipo.get(tipo)?.desde >= mtimeMs) continue;
        // Claude Code mete líneas de decenas de KB (adjuntos, peticiones) tras cada herramienta: si en el trozo
        // leído no hay ninguna («pensando»), se lee uno 4 veces mayor hasta encontrarla o llegar al principio.
        let cola = COLA, r;
        do r = calcularEstado({ meta, lineas: parsearLineas(leerCola(fichero, size, cola)), mtimeMs, ahoraMs });
        while (r.estado === 'pensando' && cola < size && (cola *= 4));
        const { estado, herramienta } = r;
        porTipo.set(tipo, { tipo, estado, herramienta, desde: mtimeMs });
      } catch {
        // el fichero pudo desaparecer a mitad de lectura: se salta
      }
    }
  }
  return [...porTipo.values()];
}

function servir() {
  const aqui = path.dirname(fileURLToPath(import.meta.url));
  const estaticos = { '/': ['index.html', 'text/html; charset=utf-8'], '/sprites.js': ['sprites.js', 'text/javascript; charset=utf-8'] };
  const dirProyecto = path.join(os.homedir(), '.claude', 'projects', carpetaProyecto(process.cwd()));
  const clientes = new Set();
  let ultimo = '[]';

  const servidor = http.createServer((req, res) => {
    const url = req.url.split('?')[0];
    if (req.method === 'GET' && url === '/eventos') {
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
      res.write(`data: ${ultimo}\n\n`);
      clientes.add(res);
      req.on('close', () => clientes.delete(res));
      return;
    }
    const est = req.method === 'GET' && estaticos[url];
    if (!est) return res.writeHead(404).end();
    fs.readFile(path.join(aqui, est[0]), (err, datos) => {
      if (err) return res.writeHead(404).end();
      res.writeHead(200, { 'Content-Type': est[1] }).end(datos);
    });
  });

  setInterval(() => {
    const json = JSON.stringify(escanear(dirProyecto, Date.now()));
    if (json === ultimo) return;
    ultimo = json;
    for (const c of clientes) c.write(`data: ${json}\n\n`);
  }, 1000);

  servidor.on('error', (err) => {
    console.error(err.code === 'EADDRINUSE' ? 'El puerto 4545 está ocupado: ¿ya tienes la oficina abierta en otra terminal?' : err.message);
    process.exit(1);
  });
  servidor.listen(4545, '127.0.0.1', () => console.log('Oficina en http://localhost:4545'));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) servir();
