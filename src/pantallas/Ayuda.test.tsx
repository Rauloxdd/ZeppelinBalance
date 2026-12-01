import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Ayuda from './Ayuda';

vi.mock('../sesion/SesionProvider', async () => { const f = await import('./fixture'); return { useSesion: () => ({ usuario: f.yo, otro: f.elOtro }) }; });

test('explica cada parte de la app en lenguaje simple', () => {
  render(<MemoryRouter><Ayuda /></MemoryRouter>);
  expect(screen.getByRole('heading', { name: 'Cómo se usa la app' })).toBeInTheDocument();
  for (const pregunta of ['¿Qué es una cuenta?', '¿Qué es una meta?', '¿Qué es "sin asignar"?', '¿Cómo se reparten los gastos?', '¿Qué es saldar?', '¿Qué ve la otra persona?', '¿Qué es lo nuestro y qué es lo mío?', '¿Qué es Mi plata?', '¿Cómo se calcula lo que me queda este mes?', '¿Qué es el plan de cuotas?']) {
    expect(screen.getByText(pregunta)).toBeInTheDocument();
  }
});