import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import Layout from './Layout';

function app() {
  render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<p>pantalla inicio</p>} />
          <Route path="/gastos" element={<p>pantalla gastos</p>} />
          <Route path="/nuevo/aporte" element={<p>pantalla aporte</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

test('barra con las cuatro secciones y navegación', async () => {
  app();
  for (const t of ['Inicio', 'Objetivos', 'Gastos', 'Cuentas']) expect(screen.getByRole('link', { name: t })).toBeInTheDocument();
  await userEvent.click(screen.getByRole('link', { name: 'Gastos' }));
  expect(screen.getByText('pantalla gastos')).toBeInTheDocument();
});

test('el + ofrece nuevo aporte y nuevo gasto', async () => {
  app();
  await userEvent.click(screen.getByRole('button', { name: '+' }));
  expect(screen.getByRole('link', { name: 'Nuevo aporte' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Nuevo gasto' })).toBeInTheDocument();
});
