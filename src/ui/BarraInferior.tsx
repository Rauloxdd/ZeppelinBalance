import { NavLink } from 'react-router-dom';
import Icono from './Icono';

const items = [['/', 'Inicio', 'inicio'], ['/objetivos', 'Objetivos', 'objetivos'], ['/gastos', 'Gastos', 'gastos'], ['/cuentas', 'Cuentas', 'cuentas']] as const;

export default function BarraInferior() {
  return (
    <nav className="barra" aria-label="Secciones">
      {items.map(([to, nombre, ico]) => (
        <NavLink key={to} to={to} end={to === '/'}>
          <Icono nombre={ico} />
          {nombre}
        </NavLink>
      ))}
    </nav>
  );
}