import { useState } from 'react';
import { crearPago } from '../datos/repos';
import { useDatos } from '../datos/useDatos';
import { useSesion } from '../sesion/SesionProvider';
import { saldoEntre } from '../dominio/gastos';
import { parseGs } from '../dominio/dinero';
import { porOrden } from './util';

export default function FormPago({ onListo }: { onListo(): void }) {
  const { gastos, pagos, recargar } = useDatos();
  const { usuario, otro } = useSesion();
  const saldo = usuario && otro ? (() => { const [p1, p2] = porOrden(usuario, otro); return saldoEntre(gastos, pagos, p1.id, p2!.id); })() : null;
  const [de, setDe] = useState(saldo?.deudor ?? usuario?.id ?? '');
  const [monto, setMonto] = useState(saldo ? String(saldo.monto) : '');
  const [error, setError] = useState<string | null>(null);
  if (!usuario || !otro) return null;
  const a = de === usuario.id ? otro.id : usuario.id;

  async function guardar() {
    const m = parseGs(monto);
    if (m === null || m <= 0) { setError('Escribí un monto mayor a 0'); return; }
    try {
      await crearPago({ fecha: new Date().toISOString().slice(0, 10), de, a, monto: m });
      await recargar();
      onListo();
    } catch (e) { setError((e as Error).message); }
  }

  return (
    <div className="tarjeta">
      <label>Paga
        <select value={de} onChange={(e) => setDe(e.target.value)}>
          <option value={usuario.id}>{usuario.nombre}</option>
          <option value={otro.id}>{otro.nombre}</option>
        </select>
      </label>
      <p className="chico">a {a === usuario.id ? usuario.nombre : otro.nombre}</p>
      <label>Monto<input inputMode="numeric" value={monto} onChange={(e) => setMonto(e.target.value)} /></label>
      {error && <p className="error" role="alert">{error}</p>}
      <button type="button" onClick={guardar}>Guardar</button>
      <button type="button" className="secundario" onClick={onListo}>Cancelar</button>
    </div>
  );
}
