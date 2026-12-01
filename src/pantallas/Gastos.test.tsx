import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import Gastos from './Gastos';
import FormGasto from './FormGasto';
import FormPago from './FormPago';

const { crearGasto, crearPago } = vi.hoisted(() => ({ crearGasto: vi.fn(), crearPago: vi.fn() }));
vi.mock('../datos/repos', () => ({ crearGasto, crearPago, borrarGasto: vi.fn() }));
vi.mock('../datos/useDatos', async () => { const f = await import('./fixture'); return { useDatos: () => f.datos }; });
vi.mock('../sesion/SesionProvider', async () => { const f = await import('./fixture'); return { useSesion: () => ({ usuario: f.yo, otro: f.elOtro }) }; });

beforeEach(() => { crearGasto.mockReset().mockResolvedValue(undefined); crearPago.mockReset().mockResolvedValue(undefined); });

describe('Gastos', () => {
  beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date(2026, 11, 15)); });
  afterEach(() => vi.useRealTimers());

  test('mes actual con totales y cambio de mes', async () => {
    render(<MemoryRouter><Gastos /></MemoryRouter>);
    expect(screen.getByText('diciembre de 2026')).toBeInTheDocument();
    expect(screen.getByText('Alquiler ₲ 2.000.000')).toBeInTheDocument();
    expect(screen.getByText('Súper ₲ 300.000')).toBeInTheDocument();
    expect(screen.getByText('Pagaste ₲ 2.000.000 / te corresponde ₲ 1.350.000')).toBeInTheDocument();
    await userEvent.setup({ advanceTimers: vi.advanceTimersByTime }).click(screen.getByRole('button', { name: 'Mes anterior' }));
    expect(screen.getByText('noviembre de 2026')).toBeInTheDocument();
    expect(screen.queryByText('Alquiler ₲ 2.000.000')).toBeNull();
  });
});

describe('FormGasto', () => {
  test('precarga el % de la categoría y permite cambiarlo', async () => {
    render(<MemoryRouter><FormGasto /></MemoryRouter>);
    expect(screen.getByText('Vos 60% · Ana 40%')).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('Monto'), '100.000');
    await userEvent.clear(screen.getByLabelText('Tu %'));
    await userEvent.type(screen.getByLabelText('Tu %'), '70');
    expect(screen.getByText('Vos 70% · Ana 30%')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(crearGasto).toHaveBeenCalledWith(expect.objectContaining({ monto: 100000, pct_persona1: 70, pago: 'u1', categoria_id: 'k1' }));
  });
  test('monto inválido no envía', async () => {
    render(<MemoryRouter><FormGasto /></MemoryRouter>);
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(crearGasto).not.toHaveBeenCalled();
  });
});

describe('FormPago', () => {
  test('precarga desde el saldo y guarda', async () => {
    const onListo = vi.fn();
    render(<FormPago onListo={onListo} />);
    expect(screen.getByLabelText('Monto')).toHaveValue('650000');
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(crearPago).toHaveBeenCalledWith(expect.objectContaining({ de: 'u2', a: 'u1', monto: 650000 }));
  });
});
