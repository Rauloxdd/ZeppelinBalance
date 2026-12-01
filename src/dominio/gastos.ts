import type { Gasto, Id, PagoSaldo } from './tipos';

export function partes(gasto: Gasto): { persona1: number; persona2: number } {
  const persona1 = Math.round((gasto.monto * gasto.pct_persona1) / 100);
  return { persona1, persona2: gasto.monto - persona1 };
}

export function saldoEntre(
  gastos: Gasto[], pagos: PagoSaldo[], p1: Id, p2: Id,
): { deudor: Id; acreedor: Id; monto: number } | null {
  // neto = lo que p2 le debe a p1 (negativo: p1 le debe a p2)
  let neto = 0;
  for (const g of gastos) {
    const { persona1, persona2 } = partes(g);
    if (g.pago === p1) neto += persona2;
    else if (g.pago === p2) neto -= persona1;
  }
  for (const p of pagos) {
    if (p.de === p2 && p.a === p1) neto -= p.monto;
    else if (p.de === p1 && p.a === p2) neto += p.monto;
  }
  if (neto === 0) return null;
  return neto > 0 ? { deudor: p2, acreedor: p1, monto: neto } : { deudor: p1, acreedor: p2, monto: -neto };
}

const delMes = (gastos: Gasto[], mes: string) => gastos.filter((g) => g.fecha.startsWith(mes));

export function totalesPorCategoria(gastos: Gasto[], mes: string): Map<Id, number> {
  const res = new Map<Id, number>();
  for (const g of delMes(gastos, mes)) res.set(g.categoria_id, (res.get(g.categoria_id) ?? 0) + g.monto);
  return res;
}

export function totalesPorPersona(
  gastos: Gasto[], mes: string, p1: Id, p2: Id,
): { pagado: Record<Id, number>; corresponde: Record<Id, number> } {
  const pagado: Record<Id, number> = {};
  const corresponde: Record<Id, number> = { [p1]: 0, [p2]: 0 };
  for (const g of delMes(gastos, mes)) {
    pagado[g.pago] = (pagado[g.pago] ?? 0) + g.monto;
    const { persona1, persona2 } = partes(g);
    corresponde[p1] += persona1;
    corresponde[p2] += persona2;
  }
  return { pagado, corresponde };
}
