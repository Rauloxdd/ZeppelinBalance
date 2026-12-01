import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import Perfil from './Perfil';

const { actualizarPerfil, updateUser, salir, recargarSesion } = vi.hoisted(() => ({
  actualizarPerfil: vi.fn(), updateUser: vi.fn(), salir: vi.fn(), recargarSesion: vi.fn(),
}));
vi.mock('../datos/repos', () => ({ actualizarPerfil }));
vi.mock('../datos/supabase', () => ({ supabase: { auth: { updateUser } } }));
vi.mock('../sesion/SesionProvider', async () => { const f = await import('./fixture'); return { useSesion: () => ({ usuario: f.yo, otro: f.elOtro, salir, recargar: recargarSesion }) }; });

beforeEach(() => {
  actualizarPerfil.mockReset().mockResolvedValue(undefined);
  updateUser.mockReset().mockResolvedValue({ error: null });
  recargarSesion.mockReset().mockResolvedValue(undefined);
  salir.mockReset();
});
const abrir = () => render(<MemoryRouter><Perfil /></MemoryRouter>);

test('guarda nombre, avatar y color', async () => {
  abrir();
  const nombre = screen.getByLabelText('Mi nombre');
  await userEvent.clear(nombre);
  await userEvent.type(nombre, 'Raúl');
  await userEvent.click(screen.getByRole('button', { name: 'Avatar 🚀' }));
  await userEvent.click(screen.getByRole('button', { name: 'Color #F97316' }));
  await userEvent.click(screen.getByRole('button', { name: 'Guardar perfil' }));
  expect(actualizarPerfil).toHaveBeenCalledWith('u1', { nombre: 'Raúl', avatar: '🚀', color: '#F97316', tema: 'masculino' });
  expect(recargarSesion).toHaveBeenCalled();
});

test('nombre vacío no guarda', async () => {
  abrir();
  await userEvent.clear(screen.getByLabelText('Mi nombre'));
  await userEvent.click(screen.getByRole('button', { name: 'Guardar perfil' }));
  expect(actualizarPerfil).not.toHaveBeenCalled();
  expect(screen.getByText('Escribí un nombre')).toBeInTheDocument();
});

test('cambiar contraseña valida largo y que coincidan', async () => {
  abrir();
  await userEvent.type(screen.getByLabelText('Nueva contraseña'), 'corta');
  await userEvent.type(screen.getByLabelText('Repetir contraseña'), 'corta');
  await userEvent.click(screen.getByRole('button', { name: 'Cambiar contraseña' }));
  expect(screen.getByText('Mínimo 8 caracteres')).toBeInTheDocument();
  await userEvent.clear(screen.getByLabelText('Nueva contraseña'));
  await userEvent.clear(screen.getByLabelText('Repetir contraseña'));
  await userEvent.type(screen.getByLabelText('Nueva contraseña'), 'larguisima-1');
  await userEvent.type(screen.getByLabelText('Repetir contraseña'), 'larguisima-2');
  await userEvent.click(screen.getByRole('button', { name: 'Cambiar contraseña' }));
  expect(screen.getByText('Las contraseñas no coinciden')).toBeInTheDocument();
  expect(updateUser).not.toHaveBeenCalled();
  await userEvent.clear(screen.getByLabelText('Repetir contraseña'));
  await userEvent.type(screen.getByLabelText('Repetir contraseña'), 'larguisima-1');
  await userEvent.click(screen.getByRole('button', { name: 'Cambiar contraseña' }));
  expect(updateUser).toHaveBeenCalledWith({ password: 'larguisima-1' });
  expect(await screen.findByText('Contraseña cambiada')).toBeInTheDocument();
});

test('salir', async () => {
  abrir();
  await userEvent.click(screen.getByRole('button', { name: 'Salir' }));
  expect(salir).toHaveBeenCalled();
});

test('elegir estilo: rosa con gatitos o rudo, y se guarda', async () => {
  abrir();
  await userEvent.click(screen.getByRole('button', { name: /Rosa con gatitos/ }));
  expect(document.documentElement.dataset.tema).toBe('femenino');
  await userEvent.click(screen.getByRole('button', { name: 'Guardar perfil' }));
  expect(actualizarPerfil).toHaveBeenCalledWith('u1', expect.objectContaining({ tema: 'femenino' }));
});