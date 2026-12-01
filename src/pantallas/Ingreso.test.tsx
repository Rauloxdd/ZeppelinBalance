import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Ingreso from './Ingreso';

const { signInWithPassword } = vi.hoisted(() => ({ signInWithPassword: vi.fn() }));
vi.mock('../datos/supabase', () => ({ supabase: { auth: { signInWithPassword } } }));

beforeEach(() => signInWithPassword.mockReset());

test('entra con mail y contraseña', async () => {
  signInWithPassword.mockResolvedValue({ error: null });
  const u = userEvent.setup();
  render(<Ingreso />);
  await u.type(screen.getByLabelText('Mail'), 'a@b.com');
  await u.type(screen.getByLabelText('Contraseña'), 'secreta-123');
  await u.click(screen.getByRole('button', { name: 'Entrar' }));
  expect(signInWithPassword).toHaveBeenCalledWith({ email: 'a@b.com', password: 'secreta-123' });
});

test('datos incorrectos muestran un aviso', async () => {
  signInWithPassword.mockResolvedValue({ error: { message: 'Invalid login credentials' } });
  const u = userEvent.setup();
  render(<Ingreso />);
  await u.type(screen.getByLabelText('Mail'), 'z@z.com');
  await u.type(screen.getByLabelText('Contraseña'), 'mala');
  await u.click(screen.getByRole('button', { name: 'Entrar' }));
  await waitFor(() => expect(screen.getByText('Mail o contraseña incorrectos')).toBeInTheDocument());
});

test('no deja restos de texto raro en la pantalla', () => {
  const { container } = render(<Ingreso />);
  expect(container.textContent).not.toContain('`n');
  expect(screen.getByText('ZeppelinBalance')).toBeInTheDocument();
});