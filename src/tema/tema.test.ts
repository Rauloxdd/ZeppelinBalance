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

test('los pasos iniciales son cuatro en cada tema y llevan a una acción', () => {
  for (const tema of ['neutro', 'femenino', 'masculino'] as const) {
    const x = textos(tema);
    expect(x.pasos).toHaveLength(4);
    x.pasos.forEach((p) => { expect(p.titulo).toBeTruthy(); expect(p.detalle).toBeTruthy(); expect(p.boton).toBeTruthy(); });
    expect(x.ayuda.metas).toBeTruthy();
  }
});

test('el tema masculino es más crudo, el neutro sigue claro', () => {
  expect(textos('masculino').teDebe('Ana', '₲ 5')).toContain('Ana');
  expect(textos('masculino').leDebes('Ana', '₲ 5')).toContain('Ana');
  expect(textos('neutro').teDebe('Ana', '₲ 5')).toBe('Ana te debe ₲ 5');
  expect(textos('neutro').leDebes('Ana', '₲ 5')).toBe('Le debés ₲ 5 a Ana');
  expect(textos('masculino').saludo('Raulo')).not.toBe(textos('neutro').saludo('Raulo'));
});