import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import FormGasto from './FormGasto';
import FormAporte from './FormAporte';
import FormPago from './FormPago';

const { useDatos, crearGasto, crearMovimiento } = vi.hoisted(() => ({ useDatos: vi.fn(), crearGasto: vi.fn(), crearMovimiento: vi.fn() }));
vi.mock('../datos/useDatos', () => ({ useDatos }));
vi.mock('../datos/repos', () => ({ crearGasto, crearMovimiento, crearPago: vi.fn() }));
vi.mock('../sesion/SesionProvider', async () => { const f = await import('./fixture'); return { useSesion: () => ({ usuario: f.yo, otro: f.elOtro }) }; });

const vacio = { cuentas: [], objetivos: [], movimientos: [], categorias: [], gastos: [], pagos: [], cargando: true, error: null, recargar: vi.fn(), sinAsignarPorCuenta: {} };
beforeEach(() => { crearGasto.mockReset().mockResolvedValue(undefined); crearMovimiento.mockReset().mockResolvedValue(undefined); useDatos.mockReturnValue(vacio); localStorage.clear(); });
const cargados = async () => (await import('./fixture')).datos;

test('FormGasto: los datos llegan después del primer render y igual guarda con la categoría visible', async () => {
  const ui = () => <MemoryRouter><FormGasto /></MemoryRouter>;
  const { rerender } = render(ui());
  useDatos.mockReturnValue(await cargados());
  rerender(ui());
  expect(screen.getByText('Vos 60% · Ana 40%')).toBeInTheDocument();
  await userEvent.type(screen.getByLabelText('Monto'), '100000');
  await userEvent.click(screen.getByRole('button', { name: 'Guardar' }));
  expect(crearGasto).toHaveBeenCalledWith(expect.objectContaining({ categoria_id: 'k1', pct_persona1: 60, monto: 100000 }));
});

test('FormAporte desde el + (sin ?objetivo) y datos tardíos igual guarda', async () => {
  const ui = () => <MemoryRouter initialEntries={['/nuevo/aporte']}><FormAporte /></MemoryRouter>;
  const { rerender } = render(ui());
  useDatos.mockReturnValue(await cargados());
  rerender(ui());
  await userEvent.type(screen.getByLabelText('Monto'), '1000');
  await userEvent.click(screen.getByRole('button', { name: 'Guardar' }));
  expect(crearMovimiento).toHaveBeenCalledWith(expect.objectContaining({ objetivo_id: 'o1', cuenta_id: 'c1', monto: 1000 }));
});

test('FormPago con datos tardíos precarga quién debe y el monto', async () => {
  const { rerender } = render(<FormPago onListo={() => {}} />);
  useDatos.mockReturnValue(await cargados());
  rerender(<FormPago onListo={() => {}} />);
  expect(screen.getByLabelText('Monto')).toHaveValue('650000');
  expect(screen.getByLabelText('Paga')).toHaveValue('u2');
});