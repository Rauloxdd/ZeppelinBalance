import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Inicio from './Inicio';

const { tema } = vi.hoisted(() => ({ tema: { actual: undefined as string | undefined } }));
vi.mock('../datos/repos', () => ({ crearPago: vi.fn() }));
vi.mock('../datos/useDatos', async () => { const f = await import('./fixture'); return { useDatos: () => f.datos }; });
vi.mock('../sesion/SesionProvider', async () => {
  const f = await import('./fixture');
  return { useSesion: () => ({ usuario: { ...f.yo, tema: tema.actual }, otro: f.elOtro }) };
});
const abrir = () => render(<MemoryRouter><Inicio /></MemoryRouter>);

test('tema femenino: voz cariñosa y dibujitos', () => {
  tema.actual = 'femenino';
  abrir();
  expect(screen.getByText('Tu tesorito')).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Sueños por cumplir' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Cómo florece el ahorro' })).toBeInTheDocument();
  expect(screen.getAllByRole('img', { name: 'Gatito' }).length).toBeGreaterThan(0);
});

test('tema masculino: voz rústica, calavera y cinta de tatuaje', () => {
  tema.actual = 'masculino';
  abrir();
  expect(screen.getByText('El botín')).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Blancos a liquidar' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Munición ahorrada' })).toBeInTheDocument();
  expect(screen.getByRole('img', { name: 'NACIDO PARA AHORRAR' })).toBeInTheDocument();
  expect(screen.getAllByRole('img', { name: 'Calavera' }).length).toBeGreaterThan(0);
});