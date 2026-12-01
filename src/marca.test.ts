import { existsSync, readFileSync } from 'node:fs';

const png = (ruta: string) => {
  const b = readFileSync(ruta);
  return { ancho: b.readUInt32BE(16), alto: b.readUInt32BE(20) };
};

test('la app se llama ZeppelinBalance', () => {
  expect(readFileSync('index.html', 'utf8')).toContain('<title>ZeppelinBalance</title>');
  expect(readFileSync('vite.config.ts', 'utf8')).toContain("name: 'ZeppelinBalance'");
});

test('íconos cuadrados con el logo y logo para la pantalla de ingreso', () => {
  expect(png('public/icons/icon-192.png')).toEqual({ ancho: 192, alto: 192 });
  expect(png('public/icons/icon-512.png')).toEqual({ ancho: 512, alto: 512 });
  expect(png('public/icons/apple-touch-icon.png')).toEqual({ ancho: 180, alto: 180 });
  expect(existsSync('public/logo.png')).toBe(true);
});