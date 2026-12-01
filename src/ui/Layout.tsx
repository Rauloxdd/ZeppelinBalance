import { Link, Outlet } from 'react-router-dom';
import { useSesion } from '../sesion/SesionProvider';
import Avatar from './Avatar';
import BarraInferior from './BarraInferior';
import BotonMas from './BotonMas';
import './estilos.css';

export default function Layout() {
  const { usuario } = useSesion();
  return (
    <div className="app">
      <header className="cabecera">
        <Link to="/" className="marca"><img src="/icons/icon-192.png" alt="" />ZeppelinBalance</Link>
        <Link to="/perfil" aria-label="Mi perfil"><Avatar perfil={usuario} tamano={38} /></Link>
      </header>
      <main className="contenido"><Outlet /></main>
      <BotonMas />
      <BarraInferior />
    </div>
  );
}