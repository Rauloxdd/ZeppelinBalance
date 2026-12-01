import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Inicio from './Inicio';

const { estado } = vi.hoisted(() => ({ estado: { conSueldo: false } }));
vi.mock('../datos/repos', () => ({ crearPago: vi.fn() }));
vi.mock('../datos/useDatos', async () => {
  const f = await import('./fixture');
  return {
    useDatos: () => ({
      ...f.datos,
      sueldo: estado.conSueldo ? { persona: 'u1', monto: 5000000, cuenta_id: 'c1', dia_cobro: 28 } : null,
      descuentos: estado.conSueldo ? [{ id: 'd1', persona: 'u1', nombre: 'IPS', tipo: 'porcentaje', valor: 9 }] : [],
    }),
  };
});
vi.mock('../sesion/SesionProvider', async () => { const f = await import('./fixture'); return { useSesion: () => ({ usuario: f.yo, otro: f.elOtro }) }; });
beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date(2026, 11, 15)); });
afterEach(() => vi.useRealTimers());
const abrir = () => render(<MemoryRouter><Inicio /></MemoryRouter>);

test('Inicio separa lo de los dos de lo personal', () => {
  estado.conSueldo = false;
  abrir();
  expect(screen.getByRole('heading', { name: 'Lo nuestro' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Lo mío' })).toBeInTheDocument();
  const nuestro = screen.getByRole('region', { name: 'Lo nuestro' });
  const mio = screen.getByRole('region', { name: 'Lo mío' });
  expect(within(nuestro).getByText('Mudanza')).toBeInTheDocument();
  expect(within(nuestro).queryByText('Notebook')).toBeNull();
  expect(within(mio).getByText('Notebook')).toBeInTheDocument();
  expect(within(mio).queryByText('Mudanza')).toBeNull();
});

test('lo personal avisa que es privado y, sin sueldo, invita a cargarlo', () => {
  estado.conSueldo = false;
  abrir();
  const mio = screen.getByRole('region', { name: 'Lo mío' });
  expect(within(mio).getByText(/solo lo ves vos/i)).toBeInTheDocument();
  expect(within(mio).getByRole('link', { name: 'Cargar mi sueldo' })).toHaveAttribute('href', '/mi-plata');
});

test('con sueldo muestra cuánto te queda este mes y el saldo de tus cuentas', () => {
  estado.conSueldo = true;
  abrir();
  const mio = screen.getByRole('region', { name: 'Lo mío' });
  expect(within(mio).getByText('Te queda este mes')).toBeInTheDocument();
  expect(within(mio).getByText('₲ 2.550.000')).toBeInTheDocument(); // 5.000.000 - IPS 450.000 - gasto que pagó 2.000.000
  expect(within(mio).getByText('Saldo en mis cuentas')).toBeInTheDocument();
  expect(within(mio).getByText('₲ 270.000')).toBeInTheDocument();
});

test('ya no hay tarjeta de primeros pasos', () => {
  estado.conSueldo = false;
  abrir();
  expect(screen.queryByText(/Primeros pasos/)).toBeNull();
});