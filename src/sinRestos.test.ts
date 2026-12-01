import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

// Un salto de línea mal escapado al generar archivos deja la secuencia ` + n + espacios en el código.
const resto = new RegExp(String.fromCharCode(96) + 'n {2,}');

function archivos(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const ruta = join(dir, f);
    return statSync(ruta).isDirectory() ? archivos(ruta) : [ruta];
  });
}

test('ningún archivo de código tiene saltos de línea mal escapados', () => {
  const lista = [...archivos('src').filter((f) => /\.(tsx?|css)$/.test(f)), 'index.html', 'vite.config.ts'];
  const malos = lista.filter((f) => resto.test(readFileSync(f, 'utf8')));
  expect(malos).toEqual([]);
});