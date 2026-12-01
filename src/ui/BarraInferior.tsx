import { Link, useLocation } from 'react-router-dom';
import Icono from './Icono';

export default function BarraInferior() {
  const { pathname } = useLocation();
  const items = [
    { to: '/', nombre: 'Inicio', ico: 'inicio', activo: pathname === '/' },
    { to: '/objetivos', nombre: 'Nosotros', ico: 'nosotros', activo: /^\/(objetivos|gastos|nuevo)/.test(pathname) },
    { to: '/mi-plata', nombre: 'Mi plata', ico: 'miplata', activo: pathname.startsWith('/mi-plata') },
    { to: '/cuentas', nombre: 'Cuentas', ico: 'cuentas', activo: pathname.startsWith('/cuentas') },
  ];
  return (
    <nav className="barra" aria-label="Secciones">
      {items.map((i) => (
        <Link key={i.to} to={i.to} className={i.activo ? 'active' : undefined} aria-current={i.activo ? 'page' : undefined}>
          <Icono nombre={i.ico} />
          {i.nombre}
        </Link>
      ))}
    </nav>
  );
}
