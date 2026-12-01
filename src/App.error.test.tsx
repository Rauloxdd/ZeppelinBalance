import { render, screen } from '@testing-library/react';
import App from './App';

vi.mock('./datos/supabase', () => ({
  supabase: {
    auth: {
      getSession: () => Promise.resolve({ data: { session: { user: { id: 'u1' } } } }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
      signOut: () => Promise.resolve({}),
    },
    from: () => ({ select: () => ({ order: () => Promise.resolve({ data: null, error: { message: 'permission denied for table perfil' } }) }) }),
  },
}));

test('con sesión pero sin poder leer el perfil muestra el error y permite salir', async () => {
  render(<App />);
  expect(await screen.findByText(/No pudimos cargar tu perfil/)).toBeInTheDocument();
  expect(screen.getByText(/permission denied for table perfil/)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Salir' })).toBeInTheDocument();
});