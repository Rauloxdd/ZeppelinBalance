import { SesionProvider, useSesion } from './sesion/SesionProvider';
import Ingreso from './pantallas/Ingreso';

function Contenido() {
  const { usuario, cargando } = useSesion();
  if (cargando) return <p>Cargando…</p>;
  if (!usuario) return <Ingreso />;
  return <h1>Ahorro y gastos</h1>;
}

export default function App() {
  return (
    <SesionProvider>
      <Contenido />
    </SesionProvider>
  );
}
