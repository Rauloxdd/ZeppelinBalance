import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import Layout from './Layout';

function app(inicial = '/') {
  render(
    <MemoryRouter initialEntries={[inicial]}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<p>pantalla inicio</p>} />
          <Route path="/objetivos" element={<p>pantalla metas</p>} />
          <Route path="/gastos" element={<p>pantalla gastos</p>} />
          <Route path="/mi-plata" element={<p>pantalla mi plata</p>} />
          <Route path="/nuevo/aporte" element={<p>pantalla aporte</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

test('barra con Inicio, Nosotros, Mi plata y Cuentas', async () => {
  app();
  for (const t of ['Inicio', 'Nosotros', 'Mi plata', 'Cuentas']) expect(screen.getByRole('link', { name: t })).toBeInTheDocument();
  await userEvent.click(screen.getByRole('link', { name: 'Mi plata' }));
  expect(screen.getByText('pantalla mi plata')).toBeInTheDocument();
  await userEvent.click(screen.getByRole('link', { name: 'Nosotros' }));
  expect(screen.getByText('pantalla metas')).toBeInTheDocument();
});

test('Nosotros queda marcado tanto en las metas como en los gastos de la casa', () => {
  app('/gastos');
  expect(screen.getByRole('link', { name: 'Nosotros' })).toHaveAttribute('aria-current', 'page');
  expect(screen.getByRole('link', { name: 'Mi plata' })).not.toHaveAttribute('aria-current');
});

test('el + ofrece nuevo aporte y nuevo gasto', async () => {
  app();
  await userEvent.click(screen.getByRole('button', { name: '+' }));
  expect(screen.getByRole('link', { name: 'Nuevo aporte' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Nuevo gasto' })).toBeInTheDocument();
});