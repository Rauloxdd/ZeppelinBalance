import { NavLink } from 'react-router-dom';

const items = [['/', 'Inicio'], ['/objetivos', 'Objetivos'], ['/gastos', 'Gastos'], ['/cuentas', 'Cuentas']] as const;

export default function BarraInferior() {
  return (
    <nav className="barra">
      {items.map(([to, nombre]) => (
        <NavLink key={to} to={to} end={to === '/'}>{nombre}</NavLink>
      ))}
    </nav>
  );
}
