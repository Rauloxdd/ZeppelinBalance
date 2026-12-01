import { render, screen } from '@testing-library/react';
import { Decoracion, Mascota } from './ilustraciones';

test('cada tema tiene su mascota', () => {
  const { rerender } = render(<Mascota tema="femenino" />);
  expect(screen.getByRole('img', { name: 'Gatito' })).toBeInTheDocument();
  rerender(<Mascota tema="masculino" />);
  expect(screen.getByRole('img', { name: 'Calavera' })).toBeInTheDocument();
});

test('el estilo neutro no dibuja nada extra', () => {
  const { container } = render(<><Mascota tema="neutro" /><Decoracion tema="neutro" /></>);
  expect(container.querySelector('svg')).toBeNull();
});

test('las decoraciones de cada tema son decorativas (ocultas para lectores de pantalla)', () => {
  const { container } = render(<><Decoracion tema="femenino" /><Decoracion tema="masculino" /></>);
  expect(container.querySelectorAll('svg').length).toBeGreaterThan(1);
  container.querySelectorAll('svg').forEach((s) => expect(s.getAttribute('aria-hidden')).toBe('true'));
});