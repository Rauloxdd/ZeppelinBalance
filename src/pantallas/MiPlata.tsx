import { useState } from 'react';
import { Link } from 'react-router-dom';
import { borrarDescuento, crearDescuento, guardarSueldo } from '../datos/repos';
import { useDatos } from '../datos/useDatos';
import { useSesion } from '../sesion/SesionProvider';
import { avance, saldoCuenta } from '../dominio/ahorro';
import { formatGs, parseGs } from '../dominio/dinero';
import { resumenPersonal } from '../dominio/personal';
import { Anillo } from '../ui/graficos';
import FormObjetivo from './FormObjetivo';

export default function MiPlata() {
  const { cuentas, objetivos, movimientos, gastos, pagos, sueldo, descuentos, recargar } = useDatos();
  const { usuario } = useSesion();
  const [editando, setEditando] = useState(false);
  const [montoTxt, setMontoTxt] = useState('');
  const [cuentaId, setCuentaId] = useState('');
  const [dia, setDia] = useState('');
  const [errSueldo, setErrSueldo] = useState<string | null>(null);
  const [nombreD, setNombreD] = useState('');
  const [tipoD, setTipoD] = useState<'porcentaje' | 'monto'>('porcentaje');
  const [valorD, setValorD] = useState('');
  const [errDesc, setErrDesc] = useState<string | null>(null);
  const [nuevaMeta, setNuevaMeta] = useState(false);
  if (!usuario) return null;

  const mias = cuentas.filter((c) => c.dueno === usuario.id);
  const metas = objetivos.filter((o) => o.tipo === 'personal' && o.dueno === usuario.id && !o.archivado);
  const cuentaSueldo = mias.find((c) => c.id === sueldo?.cuenta_id);
  const r = resumenPersonal({ sueldo, descuentos, movimientos, gastos, pagos, yo: usuario.id, hoy: new Date() });
  const mostrarFormSueldo = !sueldo || editando;

  function abrirEdicion() {
    setMontoTxt(sueldo ? String(sueldo.monto) : '');
    setCuentaId(sueldo?.cuenta_id ?? '');
    setDia(sueldo?.dia_cobro ? String(sueldo.dia_cobro) : '');
    setEditando(true);
  }

  async function guardarElSueldo() {
    setErrSueldo(null);
    const monto = parseGs(montoTxt);
    if (monto === null || monto <= 0) { setErrSueldo('Escribí tu sueldo (un monto mayor a 0)'); return; }
    let diaCobro: number | null = null;
    if (dia.trim() !== '') {
      const n = Number(dia);
      if (!Number.isInteger(n) || n < 1 || n > 31) { setErrSueldo('El día de cobro va de 1 a 31'); return; }
      diaCobro = n;
    }
    try {
      await guardarSueldo(usuario!.id, { monto, cuenta_id: cuentaId || null, dia_cobro: diaCobro });
      setEditando(false);
      await recargar();
    } catch (e) { setErrSueldo((e as Error).message); }
  }

  async function agregarDescuento(d: { nombre: string; tipo: 'porcentaje' | 'monto'; valor: number }) {
    setErrDesc(null);
    try {
      await crearDescuento(d);
      setNombreD(''); setValorD('');
      await recargar();
    } catch (e) { setErrDesc((e as Error).message); }
  }

  function agregarManual() {
    const valor = parseGs(valorD);
    if (!nombreD.trim()) { setErrDesc('Ponele un nombre al descuento'); return; }
    if (valor === null || valor <= 0) { setErrDesc('Escribí un valor mayor a 0'); return; }
    if (tipoD === 'porcentaje' && valor > 100) { setErrDesc('Un porcentaje va de 1 a 100'); return; }
    void agregarDescuento({ nombre: nombreD.trim(), tipo: tipoD, valor });
  }

  return (
    <div>
      <h1>Mi plata</h1>
      <p className="privado">Esto lo ves solo vos. La otra persona no ve tu sueldo, tus descuentos ni tus metas personales.</p>

      <section className="tarjeta" aria-labelledby="mp-sueldo">
        <h2 id="mp-sueldo">Mi sueldo</h2>
        {mostrarFormSueldo ? (
          <>
            <label>Sueldo mensual<input inputMode="numeric" value={montoTxt} onChange={(e) => setMontoTxt(e.target.value)} /></label>
            <label>Cuenta donde te lo acreditan
              <select value={cuentaId} onChange={(e) => setCuentaId(e.target.value)}>
                <option value="">Elegí una cuenta</option>
                {mias.map((c) => <option key={c.id} value={c.id}>{`${c.banco} · ${c.nombre}`}</option>)}
              </select>
            </label>
            <label>Día de cobro (opcional)<input type="number" inputMode="numeric" min={1} max={31} value={dia} onChange={(e) => setDia(e.target.value)} /></label>
            {errSueldo && <p className="error" role="alert">{errSueldo}</p>}
            <button type="button" onClick={guardarElSueldo}>Guardar sueldo</button>
            {sueldo && <button type="button" className="secundario" onClick={() => setEditando(false)}>Cancelar</button>}
            {mias.length === 0 && <p className="chico">Todavía no tenés cuentas. <Link to="/cuentas">Cargá una</Link> para elegir dónde te acreditan.</p>}
          </>
        ) : (
          <>
            <div className="cuota">{formatGs(sueldo!.monto)}</div>
            <p className="chico">
              {cuentaSueldo ? `Se acredita en ${cuentaSueldo.banco} · ${cuentaSueldo.nombre}` : 'Sin cuenta elegida'}
              {sueldo!.dia_cobro ? ` · cobrás el ${sueldo!.dia_cobro}` : ''}
            </p>
            <button type="button" className="secundario" onClick={abrirEdicion}>Editar sueldo</button>
          </>
        )}
      </section>

      {sueldo && (
        <section className="tarjeta" aria-labelledby="mp-desc">
          <h2 id="mp-desc">Descuentos fijos</h2>
          <p className="chico">Lo que te sacan del sueldo todos los meses, como el IPS. El aporte habitual del trabajador al IPS es 9%; ajustalo si el tuyo es otro.</p>
          <ul className="lista-simple">
            {r.lineasDescuento.map((l) => (
              <li key={l.id}>
                <span>{`${l.nombre} −${formatGs(l.monto)}`}</span>
                <button type="button" className="secundario chico-boton" aria-label={`Quitar ${l.nombre}`} onClick={async () => { await borrarDescuento(l.id); await recargar(); }}>Quitar</button>
              </li>
            ))}
          </ul>
          <button type="button" className="secundario" onClick={() => void agregarDescuento({ nombre: 'IPS', tipo: 'porcentaje', valor: 9 })}>Agregar IPS (9%)</button>
          <label>Nombre del descuento<input value={nombreD} onChange={(e) => setNombreD(e.target.value)} /></label>
          <label>Tipo de descuento
            <select value={tipoD} onChange={(e) => setTipoD(e.target.value as 'porcentaje' | 'monto')}>
              <option value="porcentaje">Porcentaje del sueldo (%)</option>
              <option value="monto">Monto fijo (₲)</option>
            </select>
          </label>
          <label>Valor del descuento<input inputMode="numeric" value={valorD} onChange={(e) => setValorD(e.target.value)} /></label>
          {errDesc && <p className="error" role="alert">{errDesc}</p>}
          <button type="button" onClick={agregarManual}>Agregar descuento</button>
        </section>
      )}

      {sueldo && (
        <section className="tarjeta" aria-labelledby="mp-mes">
          <h2 id="mp-mes">Mi mes</h2>
          <p className="chico">Parte de tu sueldo neto y se va restando con cada aporte o gasto que cargás.</p>
          <ul className="lista-simple">
            <li><span>{`Sueldo neto ${formatGs(r.neto)}`}</span></li>
            {r.aportes > 0 && <li><span>{`Aportes a metas −${formatGs(r.aportes)}`}</span></li>}
            {r.retiros > 0 && <li><span>{`Retiros de metas +${formatGs(r.retiros)}`}</span></li>}
            {r.gastosPagados > 0 && <li><span>{`Gastos de la casa que pagaste −${formatGs(r.gastosPagados)}`}</span></li>}
            {r.saldoPagado > 0 && <li><span>{`Saldos que pagaste −${formatGs(r.saldoPagado)}`}</span></li>}
            {r.saldoCobrado > 0 && <li><span>{`Saldos que te pagaron +${formatGs(r.saldoCobrado)}`}</span></li>}
          </ul>
          <div className="chico">Te queda este mes</div>
          <div className={`cuota ${r.queda < 0 ? 'negativo' : ''}`}>{formatGs(r.queda)}</div>
        </section>
      )}

      <section className="tarjeta" aria-labelledby="mp-metas">
        <h2 id="mp-metas">Mis metas</h2>
        <p className="chico">Metas solo tuyas. La otra persona no las ve.</p>
        {metas.length === 0 && <p className="chico">Todavía no tenés metas personales.</p>}
        {metas.map((o) => {
          const a = avance(o, movimientos);
          return (
            <Link key={o.id} to={`/objetivos/${o.id}`} className="fila-obj fila-simple">
              <Anillo pct={a.pct} color="var(--c2)" tamano={48} />
              <div className="texto"><strong>{o.nombre}</strong><span className="chico">{`faltan ${formatGs(a.falta)}`}</span></div>
            </Link>
          );
        })}
        {nuevaMeta ? <FormObjetivo dueno={usuario.id} tipoInicial="personal" fijarTipo onListo={() => { setNuevaMeta(false); void recargar(); }} /> : (
          <button type="button" className="secundario" onClick={() => setNuevaMeta(true)}>Nueva meta personal</button>
        )}
      </section>

      <section className="tarjeta" aria-labelledby="mp-cuentas">
        <h2 id="mp-cuentas">Mis cuentas</h2>
        <ul className="lista-simple">
          {mias.map((c) => (
            <li key={c.id}>
              <span>{`${c.banco} · ${c.nombre}${c.privada ? ' (privada)' : ''}`}</span>
              <strong>{formatGs(saldoCuenta(movimientos, c.id))}</strong>
            </li>
          ))}
        </ul>
        <Link to="/cuentas" className="enlace-tarjeta">Ver y editar mis cuentas</Link>
      </section>
    </div>
  );
}
