import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Objetivos from './Objetivos';
import Gastos from './Gastos';
import Cuentas from './Cuentas';
import { textos } from '../tema/tema';

const { tema } = vi.hoisted(() => ({ tema: { actual: undefined as string | undefined } }));
vi.mock('../datos/repos', () => ({ guardarObjetivo: vi.fn(), borrarGasto: vi.fn(), crearPago: vi.fn(), crearMovimiento: vi.fn(), guardarCuenta: vi.fn() }));
vi.mock('../datos/useDatos', async () => { const f = await import('./fixture'); return { useDatos: () => f.datos }; });
vi.mock('../sesion/SesionProvider', async () => {
  const f = await import('./fixture');
  return { useSesion: () => ({ usuario: { ...f.yo, tema: tema.actual }, otro: f.elOtro }) };
});
const ver = (ui: React.ReactElement) => render(<MemoryRouter>{ui}</MemoryRouter>);

test.each(['neutro', 'femenino', 'masculino'] as const)('las pantallas usan la voz del tema %s', (nombre) => {
  tema.actual = nombre === 'neutro' ? undefined : nombre;
  const x = textos(nombre).intros;
  const a = ver(<Objetivos />); expect(screen.getByText(x.objetivos)).toBeInTheDocument(); a.unmount();
  const b = ver(<Gastos />); expect(screen.getByText(x.gastos)).toBeInTheDocument(); b.unmount();
  const c = ver(<Cuentas />); expect(screen.getByText(x.cuentas)).toBeInTheDocument(); c.unmount();
});