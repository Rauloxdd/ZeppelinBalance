import { useState } from 'react';
import { borrarGasto } from '../datos/repos';
import { useDatos } from '../datos/useDatos';
import { useSesion } from '../sesion/SesionProvider';
import { formatGs } from '../dominio/dinero';
import { saldoEntre, totalesPorCategoria, totalesPorPersona } from '../dominio/gastos';
import { Dona, PALETA } from '../ui/graficos';
import { usarTema } from '../tema/tema';
import NosotrosTabs from '../ui/NosotrosTabs';
import FormPago from './FormPago';
import { porOrden } from './util';

const claveMes = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
const sumarMes = (mes: string, n: number) => {
  const [a, m] = mes.split('-').map(Number);
  return claveMes(new Date(a, m - 1 + n, 1));
};
const etiquetaMes = (mes: string) => {
  const [a, m] = mes.split('-').map(Number);
  return new Date(a, m - 1, 1).toLocaleDateString('es', { month: 'long', year: 'numeric' });
};

export default function Gastos() {
  const { gastos, pagos, categorias, recargar } = useDatos();
  const { usuario, otro } = useSesion();
  const { t } = usarTema();
  const [mes, setMes] = useState(claveMes(new Date()));
  const [pagando, setPagando] = useState(false);
  if (!usuario || !otro) return null;

  const [p1, p2] = porOrden(usuario, otro);
  const delMes = gastos.filter((g) => g.fecha.startsWith(mes)).sort((a, b) => b.fecha.localeCompare(a.fecha));
  const porCat = totalesPorCategoria(gastos, mes);
  const porPersona = totalesPorPersona(gastos, mes, p1.id, p2!.id);
  const saldo = saldoEntre(gastos, pagos, p1.id, p2!.id);
  const nombreCat = (id: string) => categorias.find((c) => c.id === id)?.nombre ?? '—';
  const nombreDe = (id: string) => (id === usuario.id ? 'Vos' : otro.nombre);

  return (
    <section>
      <NosotrosTabs />
      <h1>Gastos de la casa</h1>
      <p className="ayuda">{t.intros.gastos}</p>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <button type="button" className="secundario" aria-label="Mes anterior" onClick={() => setMes(sumarMes(mes, -1))}>‹</button>
        <strong style={{ flex: 1, textAlign: 'center' }}>{etiquetaMes(mes)}</strong>
        <button type="button" className="secundario" aria-label="Mes siguiente" onClick={() => setMes(sumarMes(mes, 1))}>›</button>
      </div>
      {saldo && <p>{saldo.deudor === usuario.id ? `Le debés ${formatGs(saldo.monto)} a ${otro.nombre}` : `${otro.nombre} te debe ${formatGs(saldo.monto)}`}</p>}
      {!saldo && <p>Están al día</p>}
      <button type="button" onClick={() => setPagando(true)}>Saldar</button>
      {pagando && <FormPago onListo={() => { setPagando(false); void recargar(); }} />}
      <p>{`Pagaste ${formatGs(porPersona.pagado[usuario.id] ?? 0)} / te corresponde ${formatGs(porPersona.corresponde[usuario.id] ?? 0)}`}</p>
      <h2>Por categoría</h2>
      {porCat.size > 0 && (
        <div className="tarjeta dona-fila">
          <Dona
            partes={[...porCat.entries()].map(([id, valor], i) => ({ valor, color: PALETA[i % PALETA.length], etiqueta: nombreCat(id) }))}
            centro={formatGs([...porCat.values()].reduce((a, b) => a + b, 0))}
          />
          <div className="leyenda">
            {[...porCat.entries()].map(([id, total], i) => (
              <span key={id}><i className="punto" style={{ background: PALETA[i % PALETA.length] }} /><b>{`${nombreCat(id)} ${formatGs(total)}`}</b></span>
            ))}
          </div>
        </div>
      )}
      <h2>Gastos</h2>
      {delMes.length === 0 && <p className="chico">Sin gastos este mes</p>}
      {delMes.map((g) => (
        <div className="tarjeta" key={g.id}>
          {g.fecha} · {nombreCat(g.categoria_id)} · {formatGs(g.monto)} · pagó {nombreDe(g.pago)}
          {g.descripcion && <div className="chico">{g.descripcion}</div>}
          {g.creado_por === usuario.id && (
            <button type="button" className="secundario" onClick={async () => { await borrarGasto(g.id); await recargar(); }}>Borrar</button>
          )}
        </div>
      ))}
      <h2>Pagos de saldo</h2>
      {pagos.filter((p) => p.fecha.startsWith(mes)).map((p) => (
        <p key={p.id}>{p.fecha} · {nombreDe(p.de)} → {nombreDe(p.a)} · {formatGs(p.monto)}</p>
      ))}
    </section>
  );
}
