import { useState } from 'react';
import { crearPago } from '../datos/repos';
import { useDatos } from '../datos/useDatos';
import { useSesion } from '../sesion/SesionProvider';
import { saldoEntre } from '../dominio/gastos';
import { parseGs } from '../dominio/dinero';
import { hoyLocal } from '../dominio/fechas';
import { porOrden } from './util';

/** Quien lo abre es responsable de recargar sus datos en `onListo`. */
export default function FormPago({ onListo }: { onListo(): void }) {
  const { gastos, pagos } = useDatos();
  const { usuario, otro } = useSesion();
  const [deElegido, setDeElegido] = useState<string | null>(null);
  const [montoTexto, setMontoTexto] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  if (!usuario || !otro) return null;

  const [p1, p2] = porOrden(usuario, otro);
  const saldo = saldoEntre(gastos, pagos, p1.id, p2!.id);
  const de = deElegido ?? saldo?.deudor ?? usuario.id;
  const monto = montoTexto ?? (saldo ? String(saldo.monto) : '');
  const a = de === usuario.id ? otro.id : usuario.id;

  async function guardar() {
    const m = parseGs(monto);
    if (m === null || m <= 0) { setError('Escribí un monto mayor a 0'); return; }
    try {
      await crearPago({ fecha: hoyLocal(), de, a, monto: m });
      onListo();
    } catch (e) { setError((e as Error).message); }
  }

  return (
    <div className="tarjeta">
      <label>Paga
        <select value={de} onChange={(e) => setDeElegido(e.target.value)}>
          <option value={usuario.id}>{usuario.nombre}</option>
          <option value={otro.id}>{otro.nombre}</option>
        </select>
      </label>
      <p className="chico">a {a === usuario.id ? usuario.nombre : otro.nombre}</p>
      <label>Monto<input inputMode="numeric" value={monto} onChange={(e) => setMontoTexto(e.target.value)} /></label>
      {error && <p className="error" role="alert">{error}</p>}
      <button type="button" onClick={guardar}>Guardar</button>
      <button type="button" className="secundario" onClick={onListo}>Cancelar</button>
    </div>
  );
}