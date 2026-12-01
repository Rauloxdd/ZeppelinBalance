import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import Casa from './Casa';

const { guardarCategoria, actualizarNombre, salir, crearPago } = vi.hoisted(() => ({
  guardarCategoria: vi.fn(), actualizarNombre: vi.fn(), salir: vi.fn(), crearPago: vi.fn(),
}));
vi.mock('../datos/repos', () => ({ guardarCategoria, actualizarNombre, crearPago }));
vi.mock('../datos/useDatos', async () => { const f = await import('./fixture'); return { useDatos: () => f.datos }; });
vi.mock('../sesion/SesionProvider', async () => { const f = await import('./fixture'); return { useSesion: () => ({ usuario: f.yo, otro: f.elOtro, salir }) }; });

beforeEach(() => { guardarCategoria.mockReset().mockResolvedValue(undefined); actualizarNombre.mockReset().mockResolvedValue(undefined); salir.mockReset(); });

describe('Casa', () => {
  test('editar % de una categoría', async () => {
    render(<MemoryRouter><Casa /></MemoryRouter>);
    const campo = screen.getByLabelText('Alquiler %');
    await userEvent.clear(campo);
    await userEvent.type(campo, '70');
    await userEvent.click(screen.getByRole('button', { name: 'Guardar Alquiler' }));
    expect(guardarCategoria).toHaveBeenCalledWith({ id: 'k1', nombre: 'Alquiler', pct_persona1: 70, archivada: false });
  });
  test.each(['150', 'abc', '', '12.5'])('% inválido "%s" no guarda', async (txt) => {
    render(<MemoryRouter><Casa /></MemoryRouter>);
    const campo = screen.getByLabelText('Alquiler %');
    await userEvent.clear(campo);
    if (txt) await userEvent.type(campo, txt);
    await userEvent.click(screen.getByRole('button', { name: 'Guardar Alquiler' }));
    expect(guardarCategoria).not.toHaveBeenCalled();
  });
  test('archivar y agregar categorías', async () => {
    render(<MemoryRouter><Casa /></MemoryRouter>);
    await userEvent.click(screen.getByRole('button', { name: 'Archivar Súper' }));
    expect(guardarCategoria).toHaveBeenCalledWith({ id: 'k2', nombre: 'Súper', pct_persona1: 50, archivada: true });
    await userEvent.type(screen.getByLabelText('Nueva categoría'), 'Mascotas');
    await userEvent.click(screen.getByRole('button', { name: 'Agregar' }));
    expect(guardarCategoria).toHaveBeenCalledWith({ nombre: 'Mascotas', pct_persona1: 50, archivada: false });
  });
  test('muestra a las dos personas de la casa', () => {
    render(<MemoryRouter><Casa /></MemoryRouter>);
    expect(screen.getByText('Raulo')).toBeInTheDocument();
    expect(screen.getByText('Ana')).toBeInTheDocument();
    expect(screen.getByText('Persona 1')).toBeInTheDocument();
    expect(screen.getByText('Persona 2')).toBeInTheDocument();
  });
});