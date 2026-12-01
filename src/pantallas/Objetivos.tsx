import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDatos } from '../datos/useDatos';
import { useSesion } from '../sesion/SesionProvider';
import { avance } from '../dominio/ahorro';
import { formatGs } from '../dominio/dinero';
import type { Objetivo } from '../dominio/tipos';
import { Anillo } from '../ui/graficos';
import FormObjetivo from './FormObjetivo';

export default function Objetivos() {
  const { objetivos, movimientos, recargar } = useDatos();
  const { usuario } = useSesion();
  const [nuevo, setNuevo] = useState(false);
  if (!usuario) return null;
  const activos = objetivos.filter((o) => !o.archivado);

  const fila = (o: Objetivo) => {
    const a = avance(o, movimientos);
    return (
      <Link to={`/objetivos/${o.id}`} className="tarjeta fila-obj" key={o.id}>
        <Anillo pct={a.pct} color={o.tipo === 'conjunto' ? 'var(--accent)' : 'var(--c2)'} />
        <div className="texto">
          <strong>{o.nombre}</strong>
          <span className="chico">faltan {formatGs(a.falta)} · meta {formatGs(o.monto_meta)}</span>
        </div>
      </Link>
    );
  };

  return (
    <section>
      <h1>Objetivos</h1>
      <p className="ayuda">Lo que están juntando. Las "conjuntas" las ven y las alimentan los dos; las "mías" son privadas y solo las ves vos.</p>
      {nuevo && <FormObjetivo dueno={usuario.id} onListo={() => { setNuevo(false); void recargar(); }} />}
      <h2>Conjuntos</h2>
      {activos.filter((o) => o.tipo === 'conjunto').map(fila)}
      <h2>Míos</h2>
      {activos.filter((o) => o.tipo === 'personal' && o.dueno === usuario.id).map(fila)}
      <button type="button" onClick={() => setNuevo(true)}>Nuevo objetivo</button>
    </section>
  );
}
