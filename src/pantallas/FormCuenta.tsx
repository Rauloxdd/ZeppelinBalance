import { useState } from 'react';
import { guardarCuenta } from '../datos/repos';
import type { Cuenta } from '../dominio/tipos';

export default function FormCuenta({ cuenta, dueno, onListo }: { cuenta?: Cuenta; dueno: string; onListo(): void }) {
  const [nombre, setNombre] = useState(cuenta?.nombre ?? '');
  const [banco, setBanco] = useState(cuenta?.banco ?? '');
  const [privada, setPrivada] = useState(cuenta?.privada ?? false);
  const [error, setError] = useState<string | null>(null);

  async function guardar() {
    if (!nombre.trim() || !banco.trim()) { setError('Completá nombre y banco'); return; }
    try {
      await guardarCuenta({ id: cuenta?.id, dueno, nombre: nombre.trim(), banco: banco.trim(), privada });
      onListo();
    } catch (e) { setError((e as Error).message); }
  }

  return (
    <div className="tarjeta">
      <label>Nombre<input value={nombre} onChange={(e) => setNombre(e.target.value)} /></label>
      <label>Banco (o "Efectivo")<input value={banco} onChange={(e) => setBanco(e.target.value)} /></label>
      <label><input type="checkbox" checked={privada} onChange={(e) => setPrivada(e.target.checked)} style={{ width: 'auto' }} /> Privada (solo la veo yo)</label>
      {error && <p className="error" role="alert">{error}</p>}
      <button type="button" onClick={guardar}>Guardar cuenta</button>
      <button type="button" className="secundario" onClick={onListo}>Cancelar</button>
    </div>
  );
}
