import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { crearGasto } from '../datos/repos';
import { useDatos } from '../datos/useDatos';
import { useSesion } from '../sesion/SesionProvider';
import { parseGs } from '../dominio/dinero';
import { hoyLocal } from '../dominio/fechas';

export default function FormGasto() {
  const { categorias, recargar } = useDatos();
  const { usuario, otro } = useSesion();
  const navegar = useNavigate();
  const activas = categorias.filter((c) => !c.archivada);
  const [categoriaElegida, setCategoriaElegida] = useState('');
  const [pctTexto, setPctTexto] = useState<string | null>(null);
  const [monto, setMonto] = useState('');
  const [pago, setPago] = useState(usuario?.id ?? '');
  const [fecha, setFecha] = useState(hoyLocal());
  const [descripcion, setDescripcion] = useState('');
  const [error, setError] = useState<string | null>(null);
  if (!usuario) return null;

  const soyUno = usuario.orden === 1;
  const categoriaId = activas.find((c) => c.id === categoriaElegida)?.id ?? activas[0]?.id ?? '';
  const categoria = categorias.find((c) => c.id === categoriaId);
  const pctCat = categoria?.pct_persona1 ?? 50;
  const vosCat = soyUno ? pctCat : 100 - pctCat;
  const n = pctTexto === null ? NaN : Number(pctTexto);
  const manualValido = pctTexto !== null && pctTexto !== '' && Number.isInteger(n) && n >= 0 && n <= 100;
  const vos = manualValido ? n : vosCat;
  const pct1 = soyUno ? vos : 100 - vos;
  const nombreOtro = otro?.nombre ?? 'la otra persona';

  async function guardar() {
    const m = parseGs(monto);
    if (m === null || m <= 0 || !categoria) { setError('Escribí un monto mayor a 0 y elegí categoría'); return; }
    try {
      await crearGasto({ fecha, monto: m, categoria_id: categoria.id, pago, pct_persona1: pct1, descripcion: descripcion.trim() || null });
      await recargar();
      navegar('/gastos');
    } catch (e) { setError((e as Error).message); }
  }

  return (
    <section>
      <h1>Nuevo gasto</h1>
      <label>Monto<input inputMode="numeric" value={monto} onChange={(e) => setMonto(e.target.value)} /></label>
      <label>Categoría
        <select value={categoriaId} onChange={(e) => { setCategoriaElegida(e.target.value); setPctTexto(null); }}>
          {activas.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
        </select>
      </label>
      <p>{`Vos ${vos}% · ${nombreOtro} ${100 - vos}%`}</p>
      <label>Tu %<input inputMode="numeric" value={pctTexto ?? String(vosCat)} onChange={(e) => setPctTexto(e.target.value)} /></label>
      <label>Pagó
        <select value={pago} onChange={(e) => setPago(e.target.value)}>
          <option value={usuario.id}>{usuario.nombre}</option>
          {otro && <option value={otro.id}>{otro.nombre}</option>}
        </select>
      </label>
      <label>Fecha<input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} /></label>
      <label>Descripción (opcional)<input value={descripcion} onChange={(e) => setDescripcion(e.target.value)} /></label>
      {error && <p className="error" role="alert">{error}</p>}
      <button type="button" onClick={guardar}>Guardar</button>
    </section>
  );
}

