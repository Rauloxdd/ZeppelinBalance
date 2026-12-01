import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Inicio from './Inicio';

const { datos } = vi.hoisted(() => ({
  datos: { cuentas: [] as unknown[], objetivos: [] as unknown[], movimientos: [] as unknown[], categorias: [], gastos: [] as unknown[], pagos: [], cargando: false, error: null, recargar: vi.fn(), sinAsignarPorCuenta: {} },
}));
vi.mock('../datos/repos', () => ({ crearPago: vi.fn() }));
vi.mock('../datos/useDatos', () => ({ useDatos: () => datos }));
vi.mock('../sesion/SesionProvider', async () => { const f = await import('./fixture'); return { useSesion: () => ({ usuario: f.yo, otro: f.elOtro }) }; });
const abrir = () => render(<MemoryRouter><Inicio /></MemoryRouter>);

test('sin datos muestra los primeros pasos con un botón para cada uno', () => {
  abrir();
  expect(screen.getByRole('heading', { name: 'Primeros pasos' })).toBeInTheDocument();
  expect(screen.getByText('Cargá una cuenta')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Ir a cuentas' })).toHaveAttribute('href', '/cuentas');
  expect(screen.getByRole('link', { name: 'Cargar gasto' })).toHaveAttribute('href', '/nuevo/gasto');
  expect(screen.getByText(/Paso 1 de 4/)).toBeInTheDocument();
});

test('con todo cargado los primeros pasos desaparecen y queda el link de ayuda', async () => {
  const f = await import('./fixture');
  Object.assign(datos, { cuentas: f.cuentas, objetivos: f.objetivos, movimientos: f.movimientos, gastos: f.gastos });
  abrir();
  expect(screen.queryByRole('heading', { name: 'Primeros pasos' })).toBeNull();
  expect(screen.getByRole('link', { name: '¿Cómo se usa?' })).toHaveAttribute('href', '/ayuda');
});

test('cada sección explica para qué sirve', async () => {
  const f = await import('./fixture');
  Object.assign(datos, { cuentas: f.cuentas, objetivos: f.objetivos, movimientos: f.movimientos, gastos: f.gastos, categorias: f.categorias });
  abrir();
  expect(screen.getByText(/Lo que están juntando/)).toBeInTheDocument();
  expect(screen.getByText(/Quién le debe a quién/)).toBeInTheDocument();
});