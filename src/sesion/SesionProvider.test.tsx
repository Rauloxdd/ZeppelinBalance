import { render, screen } from '@testing-library/react';
import { SesionProvider, useSesion } from './SesionProvider';

vi.mock('../datos/supabase', () => ({
  supabase: {
    auth: {
      getSession: () => Promise.resolve({ data: { session: { user: { id: 'u1' } } } }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
    },
    from: () => ({
      select: () => ({
        order: () => Promise.resolve({
          data: [{ id: 'u1', nombre: 'Ana', orden: 1, tema: 'femenino' }, { id: 'u2', nombre: 'Raulo', orden: 2, tema: 'masculino' }],
          error: null,
        }),
      }),
    }),
  },
}));

function Mostrar() {
  const { usuario } = useSesion();
  return <p>{usuario ? `hola ${usuario.nombre}` : 'cargando'}</p>;
}

test('el tema del usuario se aplica a toda la app y se recuerda', async () => {
  localStorage.clear();
  document.documentElement.removeAttribute('data-tema');
  render(<SesionProvider><Mostrar /></SesionProvider>);
  expect(await screen.findByText('hola Ana')).toBeInTheDocument();
  expect(document.documentElement.dataset.tema).toBe('femenino');
  expect(localStorage.getItem('tema')).toBe('femenino');
});