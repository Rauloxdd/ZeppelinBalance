import { useState } from 'react';
import { guardarObjetivo } from '../datos/repos';
import { parseGs } from '../dominio/dinero';

export default function FormObjetivo({ dueno, tipoInicial = 'conjunto', fijarTipo = false, onListo }: { dueno: string; tipoInicial?: 'conjunto' | 'personal'; fijarTipo?: boolean; onListo(): void }) {
  const [nombre, setNombre] = useState('');
  const [tipo, setTipo] = useState<'conjunto' | 'personal'>(tipoInicial);
  const [meta, setMeta] = useState('');
  const [fecha, setFecha] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function guardar() {
    const monto = parseGs(meta);
    if (!nombre.trim() || monto === null || monto <= 0) { setError('Completá el nombre y una meta mayor a 0'); return; }
    try {
      await guardarObjetivo({ tipo, dueno: tipo === 'personal' ? dueno : null, nombre: nombre.trim(), monto_meta: monto, fecha_meta: fecha || null, archivado: false });
      onListo();
    } catch (e) { setError((e as Error).message); }
  }

  return (
    <div className="tarjeta">
      <label>Nombre<input value={nombre} onChange={(e) => setNombre(e.target.value)} /></label>
      {!fijarTipo && (
      <label>Tipo
        <select value={tipo} onChange={(e) => setTipo(e.target.value as 'conjunto' | 'personal')}>
          <option value="conjunto">Conjunto</option>
          <option value="personal">Personal (privado)</option>
        </select>
      </label>
      )}
      <label>Meta<input inputMode="numeric" value={meta} onChange={(e) => setMeta(e.target.value)} /></label>
      <label>Fecha límite (opcional: con una fecha armamos la cuota mensual)<input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} /></label>
      {error && <p className="error" role="alert">{error}</p>}
      <button type="button" onClick={guardar}>Guardar objetivo</button>
      <button type="button" className="secundario" onClick={onListo}>Cancelar</button>
    </div>
  );
}
