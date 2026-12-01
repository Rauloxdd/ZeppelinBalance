export const PALETA = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--c5)'];

/** Anillo de progreso 0-100. */
export function Anillo({ pct, tamano = 56, color = 'var(--accent)', texto }: { pct: number; tamano?: number; color?: string; texto?: string }) {
  const r = (tamano - 8) / 2;
  const c = 2 * Math.PI * r;
  return (
    <svg width={tamano} height={tamano} viewBox={`0 0 ${tamano} ${tamano}`} className="anillo" role="img" aria-label={`${pct}%`}>
      <circle cx={tamano / 2} cy={tamano / 2} r={r} fill="none" stroke="var(--line)" strokeWidth={8} />
      <circle
        cx={tamano / 2} cy={tamano / 2} r={r} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round"
        strokeDasharray={`${(c * pct) / 100} ${c}`} transform={`rotate(-90 ${tamano / 2} ${tamano / 2})`}
      />
      <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central" fontSize={tamano * 0.26} fontWeight={700} fill="var(--ink)">{texto ?? `${pct}%`}</text>
    </svg>
  );
}

/** Dona: partes proporcionales al total. */
export function Dona({ partes, tamano = 132, centro }: { partes: { valor: number; color: string; etiqueta: string }[]; tamano?: number; centro?: string }) {
  const total = partes.reduce((a, p) => a + p.valor, 0);
  const r = (tamano - 20) / 2;
  const c = 2 * Math.PI * r;
  let acumulado = 0;
  return (
    <svg width={tamano} height={tamano} viewBox={`0 0 ${tamano} ${tamano}`} role="img" aria-label="Gastos por categoría">
      <circle cx={tamano / 2} cy={tamano / 2} r={r} fill="none" stroke="var(--line)" strokeWidth={18} />
      {total > 0 && partes.map((p) => {
        const largo = (c * p.valor) / total;
        const el = (
          <circle key={p.etiqueta} cx={tamano / 2} cy={tamano / 2} r={r} fill="none" stroke={p.color} strokeWidth={18}
            strokeDasharray={`${Math.max(largo - 2, 0)} ${c}`} strokeDashoffset={-acumulado} transform={`rotate(-90 ${tamano / 2} ${tamano / 2})`} />
        );
        acumulado += largo;
        return el;
      })}
      {centro && <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central" fontSize={14} fontWeight={700} fill="var(--ink)">{centro}</text>}
    </svg>
  );
}

const corto = (v: number) => (Math.abs(v) >= 1_000_000 ? `${(v / 1_000_000).toFixed(1).replace('.0', '')}M` : Math.abs(v) >= 1000 ? `${Math.round(v / 1000)}k` : String(v));

/** Barras mensuales; la última se resalta. */
export function Barras({ datos }: { datos: { etiqueta: string; valor: number }[] }) {
  const ancho = 300, alto = 130, base = 104, tope = 78;
  const max = Math.max(1, ...datos.map((d) => Math.abs(d.valor)));
  const paso = ancho / datos.length;
  return (
    <svg viewBox={`0 0 ${ancho} ${alto}`} width="100%" role="img" aria-label="Ahorro mes a mes">
      <line x1={0} x2={ancho} y1={base} y2={base} stroke="var(--line)" />
      {datos.map((d, i) => {
        const h = (Math.abs(d.valor) / max) * tope;
        const x = i * paso + paso * 0.2;
        const ultimo = i === datos.length - 1;
        return (
          <g key={d.etiqueta}>
            <rect x={x} y={base - h} width={paso * 0.6} height={Math.max(h, d.valor === 0 ? 0 : 2)} rx={6} fill={d.valor < 0 ? 'var(--danger)' : ultimo ? 'var(--accent)' : 'var(--c3)'} />
            {d.valor !== 0 && <text x={x + paso * 0.3} y={base - h - 5} textAnchor="middle" fontSize={12} fill="var(--muted)">{corto(d.valor)}</text>}
            <text x={x + paso * 0.3} y={base + 16} textAnchor="middle" fontSize={12} fill="var(--muted)">{d.etiqueta}</text>
          </g>
        );
      })}
    </svg>
  );
}