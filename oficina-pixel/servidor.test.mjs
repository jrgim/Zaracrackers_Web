import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { carpetaProyecto, escanear } from './servidor.mjs';

const eq = assert.deepStrictEqual;
const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'oficina-'));
after(() => fs.rmSync(raiz, { recursive: true, force: true }));

const ahora = Date.now();
let n = 0;
// Crea un proyecto temporal; cada agente: { sesion, id, tipo (null = sin meta), edadMs }
function proyecto(agentes) {
  const dir = path.join(raiz, `p${n++}`);
  for (const { sesion = 's1', id, tipo, edadMs = 0 } of agentes) {
    const sub = path.join(dir, sesion, 'subagents');
    fs.mkdirSync(sub, { recursive: true });
    const f = path.join(sub, `agent-${id}.jsonl`);
    fs.writeFileSync(f, '{"type":"user","message":{"content":"secreto"}}\n');
    if (tipo) fs.writeFileSync(f.replace('.jsonl', '.meta.json'), JSON.stringify({ agentType: tipo }));
    const t = (ahora - edadMs) / 1000;
    fs.utimesSync(f, t, t);
  }
  return dir;
}

test('carpetaProyecto', () => eq(carpetaProyecto('C:\\Users\\Jorge\\Downloads\\Curso_IA'), 'C--Users-Jorge-Downloads-Curso-IA'));
test('sin carpeta → []', () => eq(escanear(path.join(raiz, 'no-existe'), ahora), []));
test('sin meta → desconocido', () => eq(escanear(proyecto([{ id: '1' }]), ahora)[0].tipo, 'desconocido'));
test('meta inválido → desconocido', () => {
  const dir = proyecto([{ id: '1' }]);
  fs.writeFileSync(path.join(dir, 's1', 'subagents', 'agent-1.meta.json'), '{"agentTy');
  eq(escanear(dir, ahora)[0].tipo, 'desconocido');
});
test('mismo tipo: gana el más reciente', () => {
  const dir = proyecto([{ id: '1', tipo: 'boletin', edadMs: 5000 }, { id: '2', tipo: 'boletin', edadMs: 1000 }]);
  const r = escanear(dir, ahora);
  eq(r.length, 1);
  assert.ok(Math.abs(r[0].desde - (ahora - 1000)) < 500); // el sistema de archivos redondea la hora
});
test('más de 24 h no aparece', () => eq(escanear(proyecto([{ id: '1', tipo: 'boletin', edadMs: 25 * 3600_000 }]), ahora).length, 0));
test('herramienta tapada por líneas grandes sigue viéndose', () => {
  const dir = proyecto([{ id: '1', tipo: 'boletin' }]);
  const f = path.join(dir, 's1', 'subagents', 'agent-1.jsonl');
  const usa = '{"type":"assistant","message":{"content":[{"type":"tool_use","id":"t1","name":"Bash"}]}}\n';
  const resultado = '{"type":"user","message":{"content":[{"type":"tool_result","tool_use_id":"t1"}]}}\n';
  fs.writeFileSync(f, usa + resultado + `{"type":"attachment","x":"${'a'.repeat(100_000)}"}\n`); // como los adjuntos de Claude Code
  eq(escanear(dir, Date.now())[0].estado, 'descargando');
});
test('no filtra contenido', () =>
  eq(Object.keys(escanear(proyecto([{ id: '1', tipo: 'boletin' }]), ahora)[0]).sort(), ['desde', 'estado', 'herramienta', 'tipo']));
