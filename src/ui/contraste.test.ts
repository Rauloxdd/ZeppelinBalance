import { readFileSync } from 'node:fs';

const css = readFileSync('src/ui/estilos.css', 'utf8');

function luz(hex: string): number {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
const contraste = (a: string, b: string) => { const [x, y] = [luz(a), luz(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

function tokens(inicio: string): Record<string, string> {
  const i = css.indexOf(inicio);
  const bloque = css.slice(css.indexOf('{', i) + 1, css.indexOf('}', i));
  return Object.fromEntries([...bloque.matchAll(/--([\w-]+):\s*(#[0-9A-Fa-f]{6})/g)].map((m) => [m[1], m[2]]));
}

const casos: [string, string][] = [
  ['femenino claro', ':root[data-tema="femenino"] {'],
  ['masculino claro', ':root[data-tema="masculino"] {'],
];
const oscuros: [string, string][] = [
  ['femenino oscuro', ':root[data-tema="femenino"]:not([data-theme="light"]) {'],
  ['masculino oscuro', ':root[data-tema="masculino"]:not([data-theme="light"]) {'],
];

test.each([...casos, ...oscuros])('colores legibles (contraste mínimo 4.5) en %s', (_n, inicio) => {
  const t = tokens(inicio);
  const pares: [string, string][] = [['ink', 'bg'], ['ink', 'surface'], ['accent-ink', 'accent'], ['hero-ink', 'hero-bg'], ['hero-muted', 'hero-bg'], ['muted', 'surface'], ['accent-texto', 'surface']];
  for (const [a, b] of pares) {
    expect(t[a], `falta --${a}`).toBeTruthy();
    expect(t[b], `falta --${b}`).toBeTruthy();
    expect(contraste(t[a], t[b]), `--${a} sobre --${b}`).toBeGreaterThanOrEqual(4.5);
  }
});

test('el tema femenino usa colores pastel (claros y suaves) para sus superficies', () => {
  const t = tokens(':root[data-tema="femenino"] {');
  expect(luz(t['accent'])).toBeGreaterThan(0.35);
  expect(luz(t['hero-bg'])).toBeGreaterThan(0.6);
  expect(luz(t['bg'])).toBeGreaterThan(0.85);
});