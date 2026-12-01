import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Ingreso from './Ingreso';

const { signInWithOtp, verifyOtp } = vi.hoisted(() => ({ signInWithOtp: vi.fn(), verifyOtp: vi.fn() }));
vi.mock('../datos/supabase', () => ({ supabase: { auth: { signInWithOtp, verifyOtp } } }));

beforeEach(() => { signInWithOtp.mockReset(); verifyOtp.mockReset(); });

test('pide código y entra', async () => {
  signInWithOtp.mockResolvedValue({ error: null });
  verifyOtp.mockResolvedValue({ error: null });
  const u = userEvent.setup();
  render(<Ingreso />);
  await u.type(screen.getByLabelText('Mail'), 'a@b.com');
  await u.click(screen.getByRole('button', { name: 'Enviar código' }));
  expect(signInWithOtp).toHaveBeenCalledWith({ email: 'a@b.com', options: { shouldCreateUser: false } });
  await u.type(await screen.findByLabelText('Código'), '123456');
  await u.click(screen.getByRole('button', { name: 'Entrar' }));
  expect(verifyOtp).toHaveBeenCalledWith({ email: 'a@b.com', token: '123456', type: 'email' });
});

test('mail sin acceso', async () => {
  signInWithOtp.mockResolvedValue({ error: { message: 'x' } });
  const u = userEvent.setup();
  render(<Ingreso />);
  await u.type(screen.getByLabelText('Mail'), 'z@z.com');
  await u.click(screen.getByRole('button', { name: 'Enviar código' }));
  await waitFor(() => expect(screen.getByText('Ese mail no tiene acceso')).toBeInTheDocument());
});
