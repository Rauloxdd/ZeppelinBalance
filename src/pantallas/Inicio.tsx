import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useDatos } from '../datos/useDatos';
import { useSesion } from '../sesion/SesionProvider';
import { avance } from '../dominio/ahorro';
import { formatGs } from '../dominio/dinero';
import { saldoEntre, totalesPorCategoria } from '../dominio/gastos';
import { planCuotas } from '../dominio/plan';
import { actividad, ahorroPorMes, racha, totalAhorrado, type ClaseActividad } from '../dominio/resumen';
import Avatar from '../ui/Avatar';
import { Anillo, Barras, Dona, PALETA } from '../ui/graficos';
import Icono from '../ui/Icono';
import { Cinta, Decoracion, Mascota } from '../ui/ilustraciones';
import { usarTema } from '../tema/tema';
import FormPago from './FormPago';
import { porOrden } from './util';

const TEXTOS: Record<ClaseActividad, string> = { aporte: 'Aporte', retiro: 'Retiro', asignacion: 'Asignación', ajuste: 'Ajuste de saldo', gasto: 'Gasto', pago: 'Pago de saldo' };
const mesLargo = (d: Date) => d.toLocaleDateString('es', { month: 'long' });
const fechaCorta = (f: string) => new Date(Number(f.slice(0, 4)), Number(f.slice(5, 7)) - 1, Number(f.slice(8, 10))).toLocaleDateString('es', { day: 'numeric', month: 'short' }).replace('.', '');
const claveMes = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
const RUTAS_PASOS = ['/cuentas', '/objetivos', '/nuevo/aporte', '/nuevo/gasto'];

function Seccion({ titulo, ayuda, children }: { titulo: string; ayuda: string; children: ReactNode }) {
  return (
    <section className="seccion">
      <h2>{titulo}</h2>
      <p className="ayuda">{ayuda}</p>
      {children}
    </section>
  );
}

export default function Inicio() {
  const { cuentas, objetivos, movimientos, gastos, pagos, categorias, recargar } = useDatos();
  const { usuario, otro } = useSesion();
  const [saldando, setSaldando] = useState(false);
  const { tema, t } = usarTema();
  if (!usuario) return null;

  const hoy = new Date();
  const visibles = objetivos
    .filter((o) => !o.archivado && (o.tipo === 'conjunto' || o.dueno === usuario.id))
    .sort((a, b) => Number(b.tipo === 'conjunto') - Number(a.tipo === 'conjunto'));
  const ids = visibles.map((o) => o.id);
  const total = totalAhorrado(visibles, movimientos);
  const meta = visibles.reduce((a, o) => a + o.monto_meta, 0);
  const pctTotal = meta > 0 ? Math.min(100, Math.floor((total * 100) / meta)) : 0;
  const meses = racha(movimientos, ids, hoy);
  const cuotaDe = (o: (typeof visibles)[number]) => { const p = planCuotas(o, movimientos, hoy); return p && !p.vencido ? p.cuota : 0; };

  const hecho = [
    cuentas.some((c) => c.dueno === usuario.id),
    objetivos.length > 0,
    movimientos.some((m) => m.tipo === 'aporte'),
    gastos.length > 0,
  ];
  const faltan = hecho.filter((h) => !h).length;
  const proximo = hecho.indexOf(false);

  let saldoTexto = t.alDia;
  if (otro) {
    const [p1, p2] = porOrden(usuario, otro);
    const s = saldoEntre(gastos, pagos, p1.id, p2!.id);
    if (s) saldoTexto = s.deudor === usuario.id ? t.leDebes(otro.nombre, formatGs(s.monto)) : t.teDebe(otro.nombre, formatGs(s.monto));
  }

  const porCat = [...totalesPorCategoria(gastos, claveMes(hoy)).entries()].sort((a, b) => b[1] - a[1]);
  const totalMes = porCat.reduce((a, [, v]) => a + v, 0);
  const partes = porCat.map(([id, valor], i) => ({ valor, color: PALETA[i % PALETA.length], etiqueta: categorias.find((c) => c.id === id)?.nombre ?? 'Otros' }));
  const barras = ahorroPorMes(movimientos, ids, hoy, 6).map((m) => ({
    etiqueta: new Date(Number(m.mes.slice(0, 4)), Number(m.mes.slice(5)) - 1, 1).toLocaleDateString('es', { month: 'short' }).replace('.', ''),
    valor: m.neto,
  }));
  const nombreDe = (id: string) => (id === usuario.id ? 'Vos' : otro?.nombre ?? '—');
  const recientes = actividad(movimientos.filter((m) => m.objetivo_id === null || ids.includes(m.objetivo_id)), gastos, pagos, 6);

  return (
    <div>
      <div className="saludo">
        <Avatar perfil={usuario} tamano={46} />
        <div>
          <h1>{t.saludo(usuario.nombre)}</h1>
          <div className="chico">{hoy.toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
        </div>
        <span className="mascota"><Mascota tema={tema} tamano={52} /></span>
      </div>
      <Link to="/ayuda" className="enlace-ayuda">{t.comoSeUsa}</Link>

      {faltan > 0 && (
        <section className="tarjeta pasos" aria-labelledby="pasos-titulo">
          <h2 id="pasos-titulo">{t.pasosTitulo}</h2>
          <p className="chico">{`Paso ${proximo + 1} de 4. Hacelos en orden y la app queda lista.`}</p>
          <ol>
            {t.pasos.map((p, i) => (
              <li key={p.titulo} className={hecho[i] ? 'hecho' : i === proximo ? 'actual' : ''}>
                <span className="num">{hecho[i] ? '✓' : i + 1}</span>
                <div>
                  <strong>{p.titulo}</strong>
                  <div className="chico">{p.detalle}</div>
                  {!hecho[i] && i === proximo && <Link to={RUTAS_PASOS[i]} className="boton-link">{p.boton}</Link>}
                  {!hecho[i] && i !== proximo && <Link to={RUTAS_PASOS[i]} className="enlace-chico">{p.boton}</Link>}
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      <div className="hero">
        <Decoracion tema={tema} />
        <div className="chico">{t.total}</div>
        <div className="monto">{formatGs(total)}</div>
        <div className="chico">{`de ${formatGs(meta)} en sus metas · ${pctTotal}%`}</div>
        <div className="barra-avance"><div style={{ width: `${pctTotal}%` }} /></div>
        <p className="hero-linea">
          {meses > 0 ? t.racha(meses) : t.sinRacha}
          {` · ${visibles.length} ${visibles.length === 1 ? 'meta' : 'metas'}`}
        </p>
        {t.cinta && <Cinta texto={t.cinta} />}
      </div>

      <Seccion titulo={t.metas} ayuda={t.ayuda.metas}>
        {visibles.map((o) => {
          const a = avance(o, movimientos);
          return (
            <Link key={o.id} to={`/objetivos/${o.id}`} className="tarjeta fila-obj">
              <Anillo pct={a.pct} color={o.tipo === 'conjunto' ? 'var(--accent)' : 'var(--c2)'} />
              <div className="texto">
                <strong>{o.nombre}</strong>
                <span className="chico">{`faltan ${formatGs(a.falta)}`}</span>
                <span className="meta">{o.tipo === 'conjunto' ? ' · de los dos' : ' · solo tuya'}</span>
                {cuotaDe(o) > 0 && <span className="meta">{` · cuota ${formatGs(cuotaDe(o))}/mes`}</span>}
              </div>
            </Link>
          );
        })}
      </Seccion>

      <Seccion titulo={t.casa} ayuda={t.ayuda.casa}>
        <div className="tarjeta">
          <strong className="grande">{saldoTexto}</strong>
          <button type="button" onClick={() => setSaldando(true)}>{t.saldar}</button>
        </div>
        {saldando && <FormPago onListo={() => { setSaldando(false); void recargar(); }} />}
      </Seccion>

      <Seccion titulo={t.gastosDe(mesLargo(hoy))} ayuda={t.ayuda.gastos}>
        <div className="tarjeta">
          {partes.length === 0 ? (
            <div className="vacio">
              <Mascota tema={tema} tamano={64} />
              <strong>{t.vacioTitulo(mesLargo(hoy))}</strong>
              <p className="chico">{t.vacioTexto}</p>
              <Link to="/nuevo/gasto" className="enlace-tarjeta">{t.cargarGasto}</Link>
            </div>
          ) : (
            <div className="dona-fila">
              <Dona partes={partes} centro={formatGs(totalMes)} />
              <div className="leyenda">
                {partes.map((p) => <span key={p.etiqueta}><i className="punto" style={{ background: p.color }} />{p.etiqueta}</span>)}
              </div>
            </div>
          )}
        </div>
      </Seccion>

      <Seccion titulo={t.ahorroMes} ayuda={t.ayuda.ahorroMes}>
        <div className="tarjeta"><Barras datos={barras} /></div>
      </Seccion>

      <Seccion titulo={t.actividad} ayuda={t.ayuda.actividad}>
        <div className="tarjeta">
          <ul className="actividad">
            {recientes.map((a) => (
              <li key={a.id}>
                <Icono nombre={a.clase} />
                <span className="texto"><strong>{TEXTOS[a.clase]}</strong><br /><span className="meta">{`${nombreDe(a.quien)} · ${fechaCorta(a.fecha)}`}</span></span>
                <span className={`monto-act ${a.clase === 'retiro' || a.clase === 'gasto' ? 'negativo' : 'positivo'}`}>{formatGs(a.monto)}</span>
              </li>
            ))}
          </ul>
        </div>
      </Seccion>
    </div>
  );
}
