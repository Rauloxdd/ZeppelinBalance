import { useState } from 'react';
import { useDatos } from '../datos/useDatos';
import { useSesion } from '../sesion/SesionProvider';
import { saldoCuenta, sinAsignar } from '../dominio/ahorro';
import { formatGs } from '../dominio/dinero';
import type { Cuenta } from '../dominio/tipos';
import FormAjuste from './FormAjuste';
import FormCuenta from './FormCuenta';

type Modo = { tipo: 'ajuste' | 'editar'; cuenta: Cuenta } | { tipo: 'nueva' } | null;

export default function Cuentas() {
  const { cuentas, movimientos, sinAsignarPorCuenta, recargar } = useDatos();
  const { usuario, otro } = useSesion();
  const [modo, setModo] = useState<Modo>(null);
  if (!usuario) return null;

  const cerrar = () => { setModo(null); void recargar(); };
  const mias = cuentas.filter((c) => c.dueno === usuario.id);
  const delOtro = cuentas.filter((c) => c.dueno !== usuario.id);

  function fila(c: Cuenta) {
    const sa = sinAsignarPorCuenta[c.id] ?? sinAsignar(movimientos, c.id);
    const mia = c.dueno === usuario!.id;
    return (
      <div className="tarjeta" key={c.id}>
        <strong>{c.nombre}</strong> <span className="chico">{c.banco}</span>
        {c.privada && <span className="chico"> · <em>Privada</em></span>}
        <div><span>{formatGs(saldoCuenta(movimientos, c.id))}</span></div>
        {sa !== 0 && <div className="chico">Sin asignar {formatGs(sa)}</div>}
        {mia && (
          <div>
            <button type="button" className="secundario" onClick={() => setModo({ tipo: 'editar', cuenta: c })}>Editar</button>
            <button type="button" className="secundario" onClick={() => setModo({ tipo: 'ajuste', cuenta: c })}>Ajustar saldo</button>
          </div>
        )}
      </div>
    );
  }

  return (
    <section>
      <h1>Cuentas</h1>
      <p className="ayuda">Dónde está la plata: bancos, billeteras y efectivo. Si marcás una cuenta como privada, la otra persona no la ve.</p>
      {modo?.tipo === 'ajuste' && <FormAjuste cuenta={modo.cuenta} saldoApp={saldoCuenta(movimientos, modo.cuenta.id)} persona={usuario.id} onListo={cerrar} />}
      {modo?.tipo === 'editar' && <FormCuenta cuenta={modo.cuenta} dueno={usuario.id} onListo={cerrar} />}
      {modo?.tipo === 'nueva' && <FormCuenta dueno={usuario.id} onListo={cerrar} />}
      <h2>Mis cuentas</h2>
      {mias.map(fila)}
      <button type="button" onClick={() => setModo({ tipo: 'nueva' })}>Nueva cuenta</button>
      {delOtro.length > 0 && <h2>{`Cuentas de ${otro?.nombre ?? 'la otra persona'}`}</h2>}
      {delOtro.map(fila)}
    </section>
  );
}
