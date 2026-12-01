import { existsSync, readFileSync } from 'node:fs';

test('Cloudflare: sin _redirects (provoca bucle) y con fallback de SPA en wrangler.jsonc', () => {
  expect(existsSync('public/_redirects')).toBe(false);
  const cfg = JSON.parse(readFileSync('wrangler.jsonc', 'utf8'));
  expect(cfg.name).toBe('zeppelinbalance');
  expect(cfg.assets).toEqual({ directory: './dist', not_found_handling: 'single-page-application' });
});