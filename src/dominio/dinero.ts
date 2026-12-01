function agrupar(n: number): string {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function formatGs(monto: number): string {
  const m = Math.round(monto);
  return `${m < 0 ? '-' : ''}? ${agrupar(Math.abs(m))}`;
}

export function parseGs(texto: string): number | null {
  const t = texto.trim();
  if (!/^-?\d{1,3}(\.\d{3})*$|^-?\d+$/.test(t)) return null;
  return parseInt(t.replace(/\./g, ''), 10);
}
