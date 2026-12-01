import { render, screen } from '@testing-library/react';
import App from './App';

vi.mock('./datos/supabase', () => ({
  supabase: {
    auth: {
      getSession: () => Promise.resolve({ data: { session: null } }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
    },
  },
}));

test('muestra el título', async () => {
  render(<App />);
  expect(await screen.findByText('Ahorro y gastos')).toBeInTheDocument();
});
