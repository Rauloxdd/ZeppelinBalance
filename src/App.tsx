import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { SesionProvider, useSesion } from './sesion/SesionProvider';
import Ingreso from './pantallas/Ingreso';
import Inicio from './pantallas/Inicio';
import Objetivos from './pantallas/Objetivos';
import DetalleObjetivo from './pantallas/DetalleObjetivo';
import Gastos from './pantallas/Gastos';
import Cuentas from './pantallas/Cuentas';
import Casa from './pantallas/Casa';
import Perfil from './pantallas/Perfil';
import Ayuda from './pantallas/Ayuda';
import MiPlata from './pantallas/MiPlata';
import FormAporte from './pantallas/FormAporte';
import FormGasto from './pantallas/FormGasto';
import Layout from './ui/Layout';

function Contenido() {
  const { usuario, cargando, haySesion, error, salir } = useSesion();
  if (cargando) return <p>Cargando…</p>;
  if (!usuario && haySesion) {
    return (
      <main className="ingreso">
        <h1>ZeppelinBalance</h1>
        <p className="error" role="alert">No pudimos cargar tu perfil{error ? `: ${error}` : ' (tu usuario no está habilitado)'}.</p>
        <button type="button" onClick={() => void salir()}>Salir</button>
      </main>
    );
  }
  if (!usuario) return <Ingreso />;
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Inicio />} />
          <Route path="/objetivos" element={<Objetivos />} />
          <Route path="/objetivos/:id" element={<DetalleObjetivo />} />
          <Route path="/gastos" element={<Gastos />} />
          <Route path="/cuentas" element={<Cuentas />} />
          <Route path="/casa" element={<Casa />} />
          <Route path="/perfil" element={<Perfil />} />
          <Route path="/ayuda" element={<Ayuda />} />
          <Route path="/mi-plata" element={<MiPlata />} />
          <Route path="/nuevo/aporte" element={<FormAporte />} />
          <Route path="/nuevo/gasto" element={<FormGasto />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <SesionProvider>
      <Contenido />
    </SesionProvider>
  );
}
