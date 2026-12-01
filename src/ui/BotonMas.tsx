import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function BotonMas() {
  const [abierto, setAbierto] = useState(false);
  return (
    <div className="mas">
      {abierto && (
        <div className="mas-menu" onClick={() => setAbierto(false)}>
          <Link to="/nuevo/aporte">Nuevo aporte</Link>
          <Link to="/nuevo/gasto">Nuevo gasto</Link>
        </div>
      )}
      <button type="button" className="mas-boton" onClick={() => setAbierto(!abierto)}>+</button>
    </div>
  );
}
