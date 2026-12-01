import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

// Reglas duras de las skills de VectorLab (anti-slop, typography), como chequeo automático.
const css = readFileSync('src/ui/estilos.css', 'utf8');
const html = readFileSync('index.html', 'utf8');

function archivos(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const ruta = join(dir, f);
    return statSync(ruta).isDirectory() ? archivos(ruta) : [ruta];
  });
}
const fuentes = archivos('src').filter((f) => /\.(tsx?|css)$/.test(f) && !f.endsWith('.test.ts') && !f.endsWith('.test.tsx'));
const todo = fuentes.map((f) => readFileSync(f, 'utf8')).join('\n');

test('sin vidrio esmerilado ni degradados (solo colores planos)', () => {
  expect(todo).not.toMatch(/backdrop-filter/);
  expect(todo).not.toMatch(/conic-gradient|linear-gradient|radial-gradient/);
});

test('como máximo 3 pesos de letra y ninguno mayor a 700', () => {
  const pesos = new Set<number>();
  for (const m of todo.matchAll(/font-weight:\s*(\d+)|fontWeight=\{(\d+)\}/g)) pesos.add(Number(m[1] ?? m[2]));
  expect([...pesos].every((p) => p <= 700)).toBe(true);
  expect(pesos.size).toBeLessThanOrEqual(3);
  const enFuente = [...html.matchAll(/wght@([\d;]+)/g)].flatMap((m) => m[1].split(';').map(Number));
  expect(enFuente.every((p) => p <= 700)).toBe(true);
});

test('ningún texto por debajo de 12px', () => {
  const chicos = [...todo.matchAll(/font-size:\s*(\d+(?:\.\d+)?)px|fontSize=\{(\d+(?:\.\d+)?)\}/g)]
    .map((m) => Number(m[1] ?? m[2]))
    .filter((n) => n < 12);
  expect(chicos).toEqual([]);
});

test('las sombras son suaves (alpha menor a 0.08 en claro)', () => {
  const claro = css.split('@media')[0];
  const alfas = [...claro.matchAll(/box-shadow:[^;]*rgba\([^)]*,\s*(0?\.\d+)\)/g)].map((m) => Number(m[1]));
  expect(alfas.filter((a) => a >= 0.08)).toEqual([]);
});