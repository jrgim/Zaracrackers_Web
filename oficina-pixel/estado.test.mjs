import test from 'node:test';
import assert from 'node:assert/strict';
import { parsearLineas, calcularEstado } from './estado.mjs';

const eq = assert.deepStrictEqual;
const usa = (name, id) => ({ type: 'assistant', message: { content: [{ type: 'tool_use', name, id }] } });
const resultado = (id) => ({ type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: id }] } });
const calc = ({ meta = null, lineas, edad }) => calcularEstado({ meta, lineas, mtimeMs: 0, ahoraMs: edad });

test('finished manda', () => eq(calc({ meta: { finished: true }, lineas: [usa('Bash', 'a')], edad: 0 }).estado, 'libre'));
test('tool_result como última línea mantiene la herramienta', () =>
  eq(calc({ lineas: [usa('Read', 'a'), resultado('a')], edad: 1000 }), { estado: 'leyendo', herramienta: 'Read' }));
test('herramienta en curso >60 s sigue trabajando', () => eq(calc({ lineas: [usa('Bash', 'a')], edad: 90_000 }).estado, 'descargando'));
test('herramienta terminada y >60 s quieto → libre', () => eq(calc({ lineas: [usa('Bash', 'a'), resultado('a')], edad: 90_000 }).estado, 'libre'));
test('>10 min siempre libre', () => eq(calc({ lineas: [usa('Bash', 'a')], edad: 700_000 }).estado, 'libre'));
test('Write → escribiendo', () => eq(calc({ lineas: [usa('Write', 'a')], edad: 0 }).estado, 'escribiendo'));
test('desconocida → trabajando', () => eq(calc({ lineas: [usa('mcp__x__y', 'a')], edad: 0 }).estado, 'trabajando'));
test('sin herramientas → pensando', () => eq(calc({ lineas: [{ type: 'user', message: { content: 'hola' } }], edad: 0 }).estado, 'pensando'));
test('primera línea cortada se ignora', () => eq(parsearLineas('ol":1}\n{"type":"user"}\n').length, 1));
test('meta null no rompe', () => eq(calc({ meta: null, lineas: [], edad: 0 }).estado, 'pensando'));
test('línea "null" no rompe', () => eq(calc({ lineas: parsearLineas('null\n'), edad: 0 }).estado, 'pensando'));
