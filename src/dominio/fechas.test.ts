import { hoyLocal } from './fechas';

test('hoyLocal usa la fecha local, no la UTC', () => {
  expect(hoyLocal(new Date(2026, 11, 31, 22, 30))).toBe('2026-12-31');
  expect(hoyLocal(new Date(2026, 0, 5, 0, 10))).toBe('2026-01-05');
});
