import { NavLink } from 'react-router-dom';

/** Las dos pantallas de "lo nuestro": las metas de los dos y los gastos de la casa. */
export default function NosotrosTabs() {
  return (
    <nav className="subtabs" aria-label="Lo nuestro">
      <span className="subtabs-titulo">Lo nuestro</span>
      <div className="subtabs-opciones">
        <NavLink to="/objetivos">Metas de los dos</NavLink>
        <NavLink to="/gastos">Gastos de la casa</NavLink>
      </div>
    </nav>
  );
}
