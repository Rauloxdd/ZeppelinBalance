import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import Inicio from './Inicio';

const { guardarCategoria, actualizarNombre, salir, crearPago } = vi.hoisted(() => ({
  guardarCategoria: vi.fn(), actualizarNombre: vi.fn(), salir: vi.fn(), crearPago: vi.fn(),
}));
vi.mock('../datos/repos', () => ({ guardarCategoria, actualizarNombre, crearPago }));
vi.mock('../datos/useDatos', async () => { const f = await import('./fixture'); return { useDatos: () => f.datos }; });
vi.mock('../sesion/SesionProvider', async () => { const f = await import('./fixture'); return { useSesion: () => ({ usuario: f.yo, otro: f.elOtro, salir }) }; });

beforeEach(() => { guardarCategoria.mockReset().mockResolvedValue(undefined); actualizarNombre.mockReset().mockResolvedValue(undefined); salir.mockReset(); });

describe('Inicio', () => {
  test('al saldar se recargan los datos de la pantalla', async () => {
    crearPago.mockResolvedValue(undefined);
    const { datos } = await import('./fixture');
    datos.recargar.mockClear();
    render(<MemoryRouter><Inicio /></MemoryRouter>);
    await userEvent.click(screen.getByRole('button', { name: 'Saldar' }));
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(datos.recargar).toHaveBeenCalledTimes(1);
  });

  test('objetivos con avance, saldo y botón Saldar', async () => {
    render(<MemoryRouter><Inicio /></MemoryRouter>);
    expect(screen.getByText('Mudanza')).toBeInTheDocument();
    expect(screen.getByText('faltan ₲ 540.000')).toBeInTheDocument();
    expect(screen.getByText('Notebook')).toBeInTheDocument();
    expect(screen.getByText('Ana te debe ₲ 650.000')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ajustes' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Saldar' }));
    expect(screen.getByLabelText('Monto')).toHaveValue('650000');
  });
});


