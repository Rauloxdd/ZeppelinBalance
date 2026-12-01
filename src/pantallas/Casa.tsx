import { useState } from 'react';
import { guardarCategoria } from '../datos/repos';
import { useDatos } from '../datos/useDatos';
import { useSesion } from '../sesion/SesionProvider';
import type { Categoria } from '../dominio/tipos';
import Avatar from '../ui/Avatar';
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

export default function Casa() {
  const { categorias, recargar } = useDatos();
  const { usuario, otro } = useSesion();
  const [nueva, setNueva] = useState('');
  if (!usuario) return null;
  const [p1, p2] = porOrden(usuario, otro);
  const refrescar = () => { void recargar(); };

  return (
    <section>
      <h1>Casa</h1>
      <div className="miembros">
        {[p1, p2].map((p) => p && (
          <div className="tarjeta miembro" key={p.id}>
            <Avatar perfil={p} tamano={56} />
            <strong>{p.nombre}</strong>
            <span className="chico">{p.orden === 1 ? 'Persona 1' : 'Persona 2'}</span>
          </div>
        ))}
      </div>
      <h2>Reparto por categoría</h2>
      <p className="chico">El porcentaje es lo que paga {p1.nombre}; el resto lo paga {p2?.nombre ?? 'la otra persona'}. Cada gasto puede cambiarlo solo para ese gasto.</p>
      {categorias.filter((c) => !c.archivada).map((c) => <FilaCategoria key={`${c.id}-${c.pct_persona1}`} c={c} quien={p1.nombre} onCambio={refrescar} />)}
      <label>Nueva categoría<input value={nueva} onChange={(e) => setNueva(e.target.value)} /></label>
      <button type="button" onClick={async () => {
        if (!nueva.trim()) return;
        await guardarCategoria({ nombre: nueva.trim(), pct_persona1: 50, archivada: false });
        setNueva('');
        refrescar();
      }}>Agregar</button>
    </section>
  );
}