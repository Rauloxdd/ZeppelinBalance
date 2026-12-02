import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import BotonMas from './BotonMas';
import { textos } from '../tema/tema';

const { tema } = vi.hoisted(() => ({ tema: { actual: undefined as string | undefined } }));
vi.mock('../sesion/SesionProvider', () => ({ useSesion: () => ({ usuario: { id: 'u1', nombre: 'Raulo', orden: 1, tema: tema.actual } }) }));

test.each(['neutro', 'femenino', 'masculino'] as const)('el + usa la voz del tema %s', async (nombre) => {
  tema.actual = nombre === 'neutro' ? undefined : nombre;
  render(<MemoryRouter><BotonMas /></MemoryRouter>);
  await userEvent.click(screen.getByRole('button', { name: '+' }));
  const x = textos(nombre);
  expect(screen.getByRole('link', { name: x.nuevoAporte })).toHaveAttribute('href', '/nuevo/aporte');
  expect(screen.getByRole('link', { name: x.nuevoGasto })).toHaveAttribute('href', '/nuevo/gasto');
});

test('el estilo neutro conserva los nombres de siempre', () => {
  expect(textos('neutro').nuevoAporte).toBe('Nuevo aporte');
  expect(textos('neutro').nuevoGasto).toBe('Nuevo gasto');
});