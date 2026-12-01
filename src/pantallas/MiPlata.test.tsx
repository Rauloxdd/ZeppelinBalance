import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import MiPlata from './MiPlata';

const { guardarSueldo, crearDescuento, borrarDescuento, estado } = vi.hoisted(() => ({
  guardarSueldo: vi.fn(), crearDescuento: vi.fn(), borrarDescuento: vi.fn(),
  estado: { conSueldo: false },
}));
vi.mock('../datos/repos', () => ({ guardarSueldo, crearDescuento, borrarDescuento, guardarObjetivo: vi.fn() }));
vi.mock('../datos/useDatos', async () => {
  const f = await import('./fixture');
  return {
    useDatos: () => ({
      ...f.datos,
      sueldo: estado.conSueldo ? { persona: 'u1', monto: 5000000, cuenta_id: 'c1', dia_cobro: 28 } : null,
      descuentos: estado.conSueldo ? [{ id: 'd1', persona: 'u1', nombre: 'IPS', tipo: 'porcentaje', valor: 9 }, { id: 'd2', persona: 'u1', nombre: 'Seguro', tipo: 'monto', valor: 150000 }] : [],
    }),
  };
});
vi.mock('../sesion/SesionProvider', async () => { const f = await import('./fixture'); return { useSesion: () => ({ usuario: f.yo, otro: f.elOtro }) }; });

beforeEach(() => {
  [guardarSueldo, crearDescuento, borrarDescuento].forEach((m) => m.mockReset().mockResolvedValue(undefined));
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 15));
});
afterEach(() => vi.useRealTimers());
const abrir = () => render(<MemoryRouter><MiPlata /></MemoryRouter>);
const usuario = () => userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

test('avisa que todo lo de esta pantalla es privado', () => {
  estado.conSueldo = false;
  abrir();
  expect(screen.getByRole('heading', { name: 'Mi plata' })).toBeInTheDocument();
  expect(screen.getByText(/Esto lo ves solo vos/)).toBeInTheDocument();
});

test('sin sueldo: se carga con la cuenta donde se acredita y el día de cobro', async () => {
  estado.conSueldo = false;
  abrir();
  const u = usuario();
  await u.type(screen.getByLabelText('Sueldo mensual'), '5.000.000');
  await u.selectOptions(screen.getByLabelText('Cuenta donde te lo acreditan'), 'c1');
  await u.type(screen.getByLabelText('Día de cobro (opcional)'), '28');
  await u.click(screen.getByRole('button', { name: 'Guardar sueldo' }));
  expect(guardarSueldo).toHaveBeenCalledWith('u1', { monto: 5000000, cuenta_id: 'c1', dia_cobro: 28 });
});

test('sueldo vacío o inválido no se guarda', async () => {
  estado.conSueldo = false;
  abrir();
  await usuario().click(screen.getByRole('button', { name: 'Guardar sueldo' }));
  expect(guardarSueldo).not.toHaveBeenCalled();
  expect(screen.getByRole('alert')).toHaveTextContent('Escribí tu sueldo');
});

test('con sueldo: descuentos, neto y cuánto te queda este mes', () => {
  estado.conSueldo = true;
  abrir();
  expect(screen.getByText('Sueldo neto ₲ 4.400.000')).toBeInTheDocument();
  expect(screen.getByText('IPS −₲ 450.000')).toBeInTheDocument();
  expect(screen.getByText('Seguro −₲ 150.000')).toBeInTheDocument();
  expect(screen.getByText('Gastos de la casa que pagaste −₲ 2.000.000')).toBeInTheDocument();
  expect(screen.getByText('Te queda este mes')).toBeInTheDocument();
  expect(screen.getByText('₲ 2.400.000')).toBeInTheDocument();
  expect(screen.getByText(/Se acredita en Itaú/)).toBeInTheDocument();
});

test('agregar y quitar descuentos fijos, con atajo para el IPS', async () => {
  estado.conSueldo = true;
  abrir();
  const u = usuario();
  await u.click(screen.getByRole('button', { name: 'Agregar IPS (9%)' }));
  expect(crearDescuento).toHaveBeenCalledWith({ nombre: 'IPS', tipo: 'porcentaje', valor: 9 });
  await u.type(screen.getByLabelText('Nombre del descuento'), 'Cooperativa');
  await u.selectOptions(screen.getByLabelText('Tipo de descuento'), 'monto');
  await u.type(screen.getByLabelText('Valor del descuento'), '200.000');
  await u.click(screen.getByRole('button', { name: 'Agregar descuento' }));
  expect(crearDescuento).toHaveBeenCalledWith({ nombre: 'Cooperativa', tipo: 'monto', valor: 200000 });
  await u.click(screen.getByRole('button', { name: 'Quitar IPS' }));
  expect(borrarDescuento).toHaveBeenCalledWith('d1');
});

test('un porcentaje mayor a 100 no se agrega', async () => {
  estado.conSueldo = true;
  abrir();
  const u = usuario();
  await u.type(screen.getByLabelText('Nombre del descuento'), 'Mal');
  await u.type(screen.getByLabelText('Valor del descuento'), '150');
  await u.click(screen.getByRole('button', { name: 'Agregar descuento' }));
  expect(crearDescuento).not.toHaveBeenCalled();
  expect(screen.getByText('Un porcentaje va de 1 a 100')).toBeInTheDocument();
});

test('incluye mis metas personales y mis cuentas con su saldo', () => {
  estado.conSueldo = true;
  abrir();
  const metas = screen.getByRole('region', { name: 'Mis metas' });
  expect(within(metas).getByText('Notebook')).toBeInTheDocument();
  expect(within(metas).queryByText('Mudanza')).toBeNull();
  const cuentas = screen.getByRole('region', { name: 'Mis cuentas' });
  expect(within(cuentas).getByText(/Itaú/)).toBeInTheDocument();
  expect(within(cuentas).queryByText(/Ueno/)).toBeNull();
});