import { useState } from 'react';
import { guardarObjetivo } from '../datos/repos';
import { formatGs } from '../dominio/dinero';
import { fechaFinPlan, planCuotas } from '../dominio/plan';
import type { Movimiento, Objetivo } from '../dominio/tipos';

export default function PlanCuotas({ objetivo, movimientos, onCambio }: { objetivo: Objetivo; movimientos: Movimiento[]; onCambio(): void }) {
  const [meses, setMeses] = useState('');
  const [error, setError] = useState<string | null>(null);
  const hoy = new Date();
  const plan = planCuotas(objetivo, movimientos, hoy);

  async function guardar(fecha_meta: string | null) {
    setError(null);
    try {
      await guardarObjetivo({ id: objetivo.id, tipo: objetivo.tipo, dueno: objetivo.dueno, nombre: objetivo.nombre, monto_meta: objetivo.monto_meta, fecha_meta, archivado: objetivo.archivado });
      setMeses('');
      onCambio();
    } catch (e) { setError((e as Error).message); }
  }

  function armar() {
    const n = Number(meses);
    if (!Number.isInteger(n) || n < 1 || n > 600) { setError('Escribí cuántos meses (un número entero mayor a 0)'); return; }
    void guardar(fechaFinPlan(hoy, n));
  }

  const hasta = objetivo.fecha_meta
    ? new Date(Number(objetivo.fecha_meta.slice(0, 4)), Number(objetivo.fecha_meta.slice(5, 7)) - 1, 1).toLocaleDateString('es', { month: 'long', year: 'numeric' })
    : '';
  const pctMes = plan && plan.cuota > 0 ? Math.min(100, Math.floor((Math.max(0, plan.aportadoEsteMes) * 100) / plan.cuota)) : 100;

  return (
    <section className="tarjeta plan" aria-labelledby="plan-titulo">
      <h2 id="plan-titulo">Plan de cuotas</h2>
      {!plan && <p className="chico">Elegí en cuántos meses quieren juntar lo que falta y la app calcula cuánto poner cada mes.</p>}

      {plan && plan.cuota === 0 && plan.cumplida && <p className="grande">¡Meta lograda!</p>}
      {plan && plan.cuota > 0 && (
        <>
          <div className="cuota">{formatGs(plan.cuota)}</div>
          <p className="chico">
            {plan.vencido
              ? 'La fecha límite ya pasó: lo que falta se junta ya. Cambiá el plazo para armar nuevas cuotas.'
              : `por mes durante ${plan.mesesRestantes} ${plan.mesesRestantes === 1 ? 'mes' : 'meses'} (hasta ${hasta})`}
          </p>
          {objetivo.tipo === 'conjunto' && <p>{`Si la parten en dos: ${formatGs(Math.ceil(plan.cuota / 2))} cada uno`}</p>}
          <p>{`Este mes llevan ${formatGs(Math.max(0, plan.aportadoEsteMes))} de ${formatGs(plan.cuota)}`}</p>
          <div className="barra-avance"><div style={{ width: `${pctMes}%` }} /></div>
          <p className={plan.cumplida ? 'ok' : 'chico'}>
            {plan.cumplida ? '¡Cuota del mes cumplida!' : `Les faltan ${formatGs(plan.faltaEsteMes)} para cumplir la cuota del mes`}
          </p>
        </>
      )}

      <label>¿En cuántos meses lo quieren juntar?
        <input type="number" inputMode="numeric" min={1} value={meses} onChange={(e) => setMeses(e.target.value)} />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <button type="button" onClick={armar}>{plan ? 'Cambiar plazo' : 'Armar plan de cuotas'}</button>
      {plan && <button type="button" className="secundario" onClick={() => void guardar(null)}>Quitar plan</button>}
    </section>
  );
}
