import { useState } from 'react';
import { Link } from 'react-router-dom';
import { usarTema } from '../tema/tema';

export default function BotonMas() {
  const [abierto, setAbierto] = useState(false);
  const { t } = usarTema();
  return (
    <div className="mas">
      {abierto && (
        <div className="mas-menu" onClick={() => setAbierto(false)}>
          <Link to="/nuevo/aporte">{t.nuevoAporte}</Link>
          <Link to="/nuevo/gasto">{t.nuevoGasto}</Link>
        </div>
      )}
      <button type="button" className="mas-boton" onClick={() => setAbierto(!abierto)}>+</button>
    </div>
  );
}
