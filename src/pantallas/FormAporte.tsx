import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { crearMovimiento } from '../datos/repos';
import { useDatos } from '../datos/useDatos';
import { useSesion } from '../sesion/SesionProvider';
import { puedeRetirar, puedeRetirarDeCuenta, sinAsignar } from '../dominio/ahorro';
import { hoyLocal } from '../dominio/fechas';
import { formatGs, parseGs } from '../dominio/dinero';

type Tipo = 'aporte' | 'retiro' | 'asignacion';

export default function FormAporte() {
  const { objetivos, cuentas, movimientos, sinAsignarPorCuenta, recargar } = useDatos();
  const { usuario, otro } = useSesion();
  const [params] = useSearchParams();
  const navegar = useNavigate();
  const activos = objetivos.filter((o) => !o.archivado);
  const [objetivoElegido, setObjetivoElegido] = useState(params.get('objetivo') ?? '');
  const [tipo, setTipo] = useState<Tipo>('aporte');
  const [cuentaElegida, setCuentaElegida] = useState(localStorage.getItem('ultimaCuenta') ?? '');
  const [monto, setMonto] = useState('');
  const [fecha, setFecha] = useState(hoyLocal());
  const [persona, setPersona] = useState(usuario?.id ?? '');
  const [error, setError] = useState<string | null>(null);
  if (!usuario) return null;

  const objetivoId = activos.find((o) => o.id === objetivoElegido)?.id ?? activos[0]?.id ?? '';
  const objetivo = objetivos.find((o) => o.id === objetivoId);
  const permitidas = cuentas.filter((c) => (objetivo?.tipo === 'personal' ? c.dueno === usuario.id : !c.privada));
  const cuentaId = permitidas.find((c) => c.id === cuentaElegida)?.id ?? permitidas[0]?.id ?? '';

  async function guardar() {
    setError(null);
    const m = parseGs(monto);
    if (!objetivo || !cuentaId) { setError('Elegí objetivo y cuenta'); return; }
    if (m === null || m <= 0) { setError('Escribí un monto mayor a 0'); return; }
    if (tipo === 'retiro' && !puedeRetirar(movimientos, objetivo.id, m)) { setError('No hay tanto en este objetivo'); return; }
    if (tipo === 'retiro' && !puedeRetirarDeCuenta(movimientos, objetivo.id, cuentaId, m)) { setError('Ese objetivo no tiene tanto en esa cuenta'); return; }
    const sinAsig = sinAsignarPorCuenta[cuentaId] ?? sinAsignar(movimientos, cuentaId);
    if (tipo === 'asignacion' && m > sinAsig) {
      setError(`Esa cuenta tiene ${formatGs(Math.max(0, sinAsig))} sin asignar`);
      return;
    }
    try {
      await crearMovimiento({ fecha, tipo, monto: m, persona, objetivo_id: objetivo.id, cuenta_id: cuentaId });
      localStorage.setItem('ultimaCuenta', cuentaId);
      await recargar();
      navegar(`/objetivos/${objetivo.id}`);
    } catch (e) { setError((e as Error).message); }
  }

  return (
    <section>
      <h1>Nuevo aporte</h1>
      <label>Tipo
        <select value={tipo} onChange={(e) => setTipo(e.target.value as Tipo)}>
          <option value="aporte">Aporte</option>
          <option value="retiro">Retiro</option>
          <option value="asignacion">Asignar sin asignar</option>
        </select>
      </label>
      <label>Objetivo
        <select value={objetivoId} onChange={(e) => setObjetivoElegido(e.target.value)}>
          {activos.map((o) => <option key={o.id} value={o.id}>{o.nombre}</option>)}
        </select>
      </label>
      <label>Cuenta
        <select value={cuentaId} onChange={(e) => setCuentaElegida(e.target.value)}>
          {permitidas.map((c) => <option key={c.id} value={c.id}>{`${c.banco} · ${c.nombre}`}</option>)}
        </select>
      </label>
      <label>Monto<input inputMode="numeric" value={monto} onChange={(e) => setMonto(e.target.value)} /></label>
      <label>Fecha<input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} /></label>
      <label>Quién
        <select value={persona} onChange={(e) => setPersona(e.target.value)}>
          <option value={usuario.id}>{usuario.nombre}</option>
          {otro && <option value={otro.id}>{otro.nombre}</option>}
        </select>
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <button type="button" onClick={guardar}>Guardar</button>
    </section>
  );
}
