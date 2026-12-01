import { temaDe, textos } from './tema';

test('sin tema elegido se usa el estilo neutro', () => {
  expect(temaDe({ nombre: 'x' })).toBe('neutro');
  expect(temaDe(null)).toBe('neutro');
  expect(temaDe({ nombre: 'x', tema: 'femenino' })).toBe('femenino');
});

test('cada tema tiene su propia voz', () => {
  expect(textos('neutro').total).toBe('Total ahorrado');
  expect(textos('femenino').total).toBe('Tu tesorito');
  expect(textos('masculino').total).toBe('El botín');
  expect(textos('masculino').saludo('Raulo')).toContain('Raulo');
  expect(textos('femenino').racha(1)).toContain('1 mes');
  expect(textos('neutro').racha(3)).toBe('3 meses seguidos sumando');
  expect(textos('neutro').racha(1)).toBe('1 mes seguido sumando');
});