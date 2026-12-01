import { readFileSync } from 'node:fs';

test('los campos usan 16px para que iOS no haga zoom', () => {
  const css = readFileSync('src/ui/estilos.css', 'utf8');
  expect(css).toMatch(/input, select, button, textarea \{[^}]*font-size: 16px/);
});