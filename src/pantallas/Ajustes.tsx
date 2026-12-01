import { useState } from 'react';
import { actualizarNombre, guardarCategoria } from '../datos/repos';
import { useDatos } from '../datos/useDatos';
import { useSesion } from '../sesion/SesionProvider';
import type { Categoria } from '../dominio/tipos';
import { porOrden } from './util';

const pctValido = (t: string) => t !== '' && /^\d{1,3}$/.test(t) && Number(t) <= 100;

function FilaCategoria({ c, quien, onCambio }: { c: Categoria; quien: string; onCambio(): void }) {
  const [pct, setPct] = useState(String(c.pct_persona1));
  const [error, setError] = useState<string | null>(null);
  async function guardar(cambios: Partial<Categoria>) {
    if (!pctValido(pct)) { setError('El porcentaje es un entero de 0 a 100'); return; }
    await guardarCategoria({ id: c.id, nombre: c.nombre, pct_persona1: Number(pct), archivada: c.archivada, ...cambios });
    onCambio();
  }
  return (
    <div className="tarjeta">
      <label>{`${c.nombre} %`}<input inputMode="numeric" value={pct} onChange={(e) => setPct(e.target.value)} /></label>
      <span className="chico">% que paga {quien}</span>
      {error && <p className="error" role="alert">{error}</p>}
      <button type="button" aria-label={`Guardar ${c.nombre}`} onClick={() => guardar({})}>Guardar</button>
      <button type="button" className="secundario" aria-label={`Archivar ${c.nombre}`} onClick={() => guardar({ archivada: true })}>Archivar</button>
    </div>
  );
}

export default function Ajustes() {
  const { categorias, recargar } = useDatos();
  const { usuario, otro, salir } = useSesion();
  const [nueva, setNueva] = useState('');
  const [nombre, setNombre] = useState(usuario?.nombre ?? '');
  if (!usuario) return null;
  const [p1] = porOrden(usuario, otro);
  const refrescar = () => { void recargar(); };

  return (
    <section>
      <h1>Ajustes</h1>
      <h2>Categorías</h2>
      {categorias.filter((c) => !c.archivada).map((c) => <FilaCategoria key={`${c.id}-${c.pct_persona1}`} c={c} quien={p1.nombre} onCambio={refrescar} />)}
      <label>Nueva categoría<input value={nueva} onChange={(e) => setNueva(e.target.value)} /></label>
      <button type="button" onClick={async () => {
        if (!nueva.trim()) return;
        await guardarCategoria({ nombre: nueva.trim(), pct_persona1: 50, archivada: false });
        setNueva('');
        refrescar();
      }}>Agregar</button>
      <h2>Mi perfil</h2>
      <label>Mi nombre<input value={nombre} onChange={(e) => setNombre(e.target.value)} /></label>
      <button type="button" onClick={async () => { if (nombre.trim()) await actualizarNombre(usuario.id, nombre.trim()); }}>Guardar nombre</button>
      <button type="button" className="secundario" onClick={() => void salir()}>Salir</button>
    </section>
  );
}
