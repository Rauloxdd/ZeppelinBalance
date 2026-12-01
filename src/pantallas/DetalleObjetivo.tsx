import { Link, useParams } from 'react-router-dom';
import { borrarMovimiento } from '../datos/repos';
import { useDatos } from '../datos/useDatos';
import { useSesion } from '../sesion/SesionProvider';
import { avance, distribucionObjetivo, estimarFecha } from '../dominio/ahorro';
import { formatGs } from '../dominio/dinero';
import PlanCuotas from './PlanCuotas';

export default function DetalleObjetivo() {
  const { id } = useParams();
  const { objetivos, movimientos, cuentas, recargar } = useDatos();
  const { usuario, otro } = useSesion();
  const o = objetivos.find((x) => x.id === id);
  if (!o || !usuario) return <p>No encontrado. <Link to="/objetivos">Volver</Link></p>;

  const a = avance(o, movimientos);
  const fin = estimarFecha(o, movimientos, new Date());
  const nombreDe = (uid: string) => (uid === usuario.id ? usuario.nombre : otro?.nombre ?? '—');
  const historial = movimientos.filter((m) => m.objetivo_id === o.id).sort((x, y) => y.fecha.localeCompare(x.fecha));
  const etiqueta = { aporte: 'Aporte', retiro: 'Retiro', asignacion: 'Asignación', ajuste: 'Ajuste' } as const;

  return (
    <section>
      <Link to="/objetivos">← Objetivos</Link>
      <div className="hero">
        <h1>{o.nombre}</h1>
        <div className="barra-avance"><div style={{ width: `${a.pct}%` }} /></div>
        <p>{formatGs(a.ahorrado)} de {formatGs(o.monto_meta)} · {a.pct}%</p>
        <p>{`Faltan ${formatGs(a.falta)}`}</p>
        {o.fecha_meta && <p className="chico">Fecha meta: {o.fecha_meta}</p>}
        <p>{fin ? `A este ritmo llegan en ${fin.toLocaleDateString('es', { month: 'long', year: 'numeric' })}` : 'Sin aportes recientes'}</p>
      </div>
      <Link to={`/nuevo/aporte?objetivo=${o.id}`} className="enlace-tarjeta">➕ Aportar / retirar</Link>
      <PlanCuotas objetivo={o} movimientos={movimientos} onCambio={() => void recargar()} />
      <h2>Dónde está la plata</h2>
      <ul>
        {distribucionObjetivo(movimientos, o.id).map((d) => {
          const c = cuentas.find((x) => x.id === d.cuentaId);
          return (
            <li key={d.cuentaId}>
              <span>{c ? `${c.banco} · ${c.nombre} · ${nombreDe(c.dueno)}` : 'Cuenta'}</span> {formatGs(d.monto)}
            </li>
          );
        })}
      </ul>
      <h2>Historial</h2>
      <ul>
        {historial.map((m) => (
          <li key={m.id}>
            {m.fecha} · {etiqueta[m.tipo]} {formatGs(m.monto)} · {nombreDe(m.persona)}
            {m.creado_por === usuario.id && (
              <button type="button" className="secundario" onClick={async () => { await borrarMovimiento(m.id); await recargar(); }}>Borrar</button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
