import { useState } from 'react';
import { crearMovimiento } from '../datos/repos';
import { parseGs, formatGs } from '../dominio/dinero';
import { hoyLocal } from '../dominio/fechas';
import type { Cuenta } from '../dominio/tipos';

export default function FormAjuste({ cuenta, saldoApp, persona, onListo }: { cuenta: Cuenta; saldoApp: number; persona: string; onListo(): void }) {
  const [texto, setTexto] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function guardar() {
    const real = parseGs(texto);
    if (real === null) { setError('Escribí un monto válido'); return; }
    const diferencia = real - saldoApp;
    if (diferencia !== 0) {
      try {
        await crearMovimiento({ fecha: hoyLocal(), tipo: 'ajuste', monto: diferencia, persona, objetivo_id: null, cuenta_id: cuenta.id });
      } catch (e) { setError((e as Error).message); return; }
    }
    onListo();
  }

  return (
    <div className="tarjeta">
      <p>{cuenta.nombre} · en la app: {formatGs(saldoApp)}</p>
      <label>Saldo real<input inputMode="numeric" value={texto} onChange={(e) => setTexto(e.target.value)} /></label>
      {error && <p className="error" role="alert">{error}</p>}
      <button type="button" onClick={guardar}>Guardar</button>
      <button type="button" className="secundario" onClick={onListo}>Cancelar</button>
    </div>
  );
}
