import { formatGs, parseGs } from './dinero';

test('formatGs', () => {
  expect(formatGs(1250000)).toBe('₲ 1.250.000');
  expect(formatGs(0)).toBe('₲ 0');
  expect(formatGs(-5000)).toBe('-₲ 5.000');
});

test('parseGs', () => {
  expect(parseGs('1.250.000')).toBe(1250000);
  expect(parseGs(' 1250000 ')).toBe(1250000);
  expect(parseGs('-5.000')).toBe(-5000);
  expect(parseGs('')).toBeNull();
  expect(parseGs('abc')).toBeNull();
  expect(parseGs('12,5')).toBeNull();
  expect(parseGs('-')).toBeNull();
});
