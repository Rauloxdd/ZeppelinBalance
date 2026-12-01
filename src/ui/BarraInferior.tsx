import { NavLink } from 'react-router-dom';

const items = [['/', 'Inicio', '🏠'], ['/objetivos', 'Objetivos', '🎯'], ['/gastos', 'Gastos', '🧾'], ['/cuentas', 'Cuentas', '🏦']] as const;

export default function BarraInferior() {
  return (
    <nav className="barra" aria-label="Secciones">
      {items.map(([to, nombre, ico]) => (
        <NavLink key={to} to={to} end={to === '/'}>
          <span className="ico" aria-hidden="true">{ico}</span>
          {nombre}
        </NavLink>
      ))}
    </nav>
  );
}