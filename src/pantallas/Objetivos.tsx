import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDatos } from '../datos/useDatos';
import { useSesion } from '../sesion/SesionProvider';
import { avance } from '../dominio/ahorro';
import { formatGs } from '../dominio/dinero';
import type { Objetivo } from '../dominio/tipos';
import { Anillo } from '../ui/graficos';
import { usarTema } from '../tema/tema';
import NosotrosTabs from '../ui/NosotrosTabs';
import FormObjetivo from './FormObjetivo';

export default function Objetivos() {
  const { objetivos, movimientos, recargar } = useDatos();
  const { usuario } = useSesion();
  const { t } = usarTema();
  const [nuevo, setNuevo] = useState(false);
  if (!usuario) return null;
  const conjuntas = objetivos.filter((o) => !o.archivado && o.tipo === 'conjunto');

  const fila = (o: Objetivo) => {
    const a = avance(o, movimientos);
    return (
      <Link to={`/objetivos/${o.id}`} className="tarjeta fila-obj" key={o.id}>
        <Anillo pct={a.pct} color="var(--accent)" />
        <div className="texto">
          <strong>{o.nombre}</strong>
          <span className="chico">faltan {formatGs(a.falta)} · meta {formatGs(o.monto_meta)}</span>
        </div>
      </Link>
    );
  };

  return (
    <section>
      <NosotrosTabs />
      <h1>Metas de los dos</h1>
      <p className="ayuda">{t.intros.objetivos}</p>
      <Link to="/mi-plata" className="enlace-ayuda">Mi plata</Link>
      {nuevo && <FormObjetivo dueno={usuario.id} tipoInicial="conjunto" fijarTipo onListo={() => { setNuevo(false); void recargar(); }} />}
      {conjuntas.length === 0 && <p className="chico">Todavía no hay metas de los dos. Creen la primera: la mudanza, un viaje, lo que quieran juntar.</p>}
      {conjuntas.map(fila)}
      <button type="button" onClick={() => setNuevo(true)}>Nueva meta de los dos</button>
    </section>
  );
}
