import { Outlet } from 'react-router-dom';
import BarraInferior from './BarraInferior';
import BotonMas from './BotonMas';
import './estilos.css';

export default function Layout() {
  return (
    <div className="app">
      <main className="contenido"><Outlet /></main>
      <BotonMas />
      <BarraInferior />
    </div>
  );
}
