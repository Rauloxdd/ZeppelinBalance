import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDatos } from '../datos/useDatos';
import { useSesion } from '../sesion/SesionProvider';
import { avance } from '../dominio/ahorro';
import { formatGs } from '../dominio/dinero';
import { saldoEntre } from '../dominio/gastos';
import FormPago from './FormPago';
import { porOrden } from './util';

export default function Inicio() {
  const { objetivos, movimientos, gastos, pagos, recargar } = useDatos();
  const { usuario, otro } = useSesion();
  const [saldando, setSaldando] = useState(false);
  if (!usuario) return null;

  const visibles = objetivos
    .filter((o) => !o.archivado && (o.tipo === 'conjunto' || o.dueno === usuario.id))
    .sort((a, b) => Number(b.tipo === 'conjunto') - Number(a.tipo === 'conjunto'));
  let saldoTexto = 'Están al día';
  if (otro) {
    const [p1, p2] = porOrden(usuario, otro);
    const s = saldoEntre(gastos, pagos, p1.id, p2!.id);
    if (s) saldoTexto = s.deudor === usuario.id ? `Le debés ${formatGs(s.monto)} a ${otro.nombre}` : `${otro.nombre} te debe ${formatGs(s.monto)}`;
  }

  return (
    <section>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ display: 'flex', alignItems: 'center', gap: 8 }}><img src="/icons/icon-192.png" alt="" width={36} height={36} />ZeppelinBalance</h1>
        <Link to="/ajustes" aria-label="Ajustes">⚙</Link>
      </div>
      {visibles.map((o) => {
        const a = avance(o, movimientos);
        return (
          <Link key={o.id} to={`/objetivos/${o.id}`} className="tarjeta" style={{ display: 'block', color: 'inherit', textDecoration: 'none' }}>
            <strong>{o.nombre}</strong> <span className="chico">{o.tipo === 'conjunto' ? 'conjunto' : 'mío'}</span>
            <div className="barra-avance"><div style={{ width: `${a.pct}%` }} /></div>
            <span>{a.pct}%</span> <span className="chico">{`faltan ${formatGs(a.falta)}`}</span>
          </Link>
        );
      })}
      <div className="tarjeta">
        <strong>Gastos de la casa</strong>
        <p>{saldoTexto}</p>
        <button type="button" onClick={() => setSaldando(true)}>Saldar</button>
      </div>
      {saldando && <FormPago onListo={() => { setSaldando(false); void recargar(); }} />}
    </section>
  );
}
