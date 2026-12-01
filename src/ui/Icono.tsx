const D: Record<string, string> = {
  inicio: 'M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  objetivos: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm0 3.2a.8.8 0 1 0 0 1.6.8.8 0 0 0 0-1.6z',
  gastos: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
  nosotros: 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2.5 19c.6-3 3-4.5 5.5-4.5s4.9 1.5 5.5 4.5M13 15c.9-.4 1.9-.5 3-.5 2.5 0 4.9 1.5 5.5 4.5',
  miplata: 'M4 7h15a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h12M16 13.5h.01',
  cuentas: 'M3 10 12 4l9 6M5 10v8m4.5-8v8m5-8v8M19 10v8M3 20h18',
  aporte: 'M12 4v11m0 0-4-4m4 4 4-4M5 20h14',
  retiro: 'M12 15V4m0 0-4 4m4-4 4 4M5 20h14',
  asignacion: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  ajuste: 'M12 4v16M5 8h14M5 8l-2.5 6h5zM19 8l-2.5 6h5z',
  gasto: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
  pago: 'M4 8h13l-3-3m3 3-3 3M20 16H7l3 3m-3-3 3-3',
};

export default function Icono({ nombre }: { nombre: keyof typeof D | string }) {
  return (
    <svg className="icono-svg" viewBox="0 0 24 24" aria-hidden="true">
      <path d={D[nombre] ?? D.inicio} />
    </svg>
  );
}