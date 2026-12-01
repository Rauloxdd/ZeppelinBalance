import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { actualizarPerfil } from '../datos/repos';
import { supabase } from '../datos/supabase';
import { useSesion } from '../sesion/SesionProvider';
import Avatar from '../ui/Avatar';
import { Calavera, Gato } from '../ui/ilustraciones';
import { aplicarTema } from '../tema/tema';

const AVATARES = ['🙂', '😎', '🤓', '🦊', '🐼', '🐯', '🦄', '🐙', '🚀', '🌈', '🍀', '🔥'];
const COLORES = ['#7C5CFF', '#14B8A6', '#F97316', '#EC4899', '#3B82F6', '#EAB308', '#22C55E', '#EF4444'];

export default function Perfil() {
  const { usuario, otro, salir, recargar } = useSesion();
  const [nombre, setNombre] = useState(usuario?.nombre ?? '');
  const [avatar, setAvatar] = useState(usuario?.avatar ?? '🙂');
  const [color, setColor] = useState(usuario?.color ?? '#7C5CFF');
  const [tema, setTema] = useState<'femenino' | 'masculino'>(usuario?.tema ?? 'masculino');
  const guardado = useRef(usuario?.tema);
  useEffect(() => () => aplicarTema(guardado.current), []);
  const [avisoPerfil, setAvisoPerfil] = useState<{ ok: boolean; texto: string } | null>(null);
  const [clave, setClave] = useState('');
  const [clave2, setClave2] = useState('');
  const [avisoClave, setAvisoClave] = useState<{ ok: boolean; texto: string } | null>(null);
  if (!usuario) return null;

  async function guardarPerfil() {
    if (!nombre.trim()) { setAvisoPerfil({ ok: false, texto: 'Escribí un nombre' }); return; }
    try {
      await actualizarPerfil(usuario!.id, { nombre: nombre.trim(), avatar, color, tema });
      guardado.current = tema;
      await recargar();
      setAvisoPerfil({ ok: true, texto: 'Perfil guardado' });
    } catch (e) { setAvisoPerfil({ ok: false, texto: (e as Error).message }); }
  }

  async function cambiarClave() {
    if (clave.length < 8) { setAvisoClave({ ok: false, texto: 'Mínimo 8 caracteres' }); return; }
    if (clave !== clave2) { setAvisoClave({ ok: false, texto: 'Las contraseñas no coinciden' }); return; }
    const { error } = await supabase.auth.updateUser({ password: clave });
    if (error) setAvisoClave({ ok: false, texto: error.message });
    else { setAvisoClave({ ok: true, texto: 'Contraseña cambiada' }); setClave(''); setClave2(''); }
  }

  return (
    <section>
      <h1>Mi perfil</h1>
      <div className="tarjeta perfil-cabecera">
        <Avatar perfil={{ nombre, avatar, color }} tamano={72} />
        <div>
          <strong className="grande">{nombre || '—'}</strong>
          <div className="chico">{usuario.orden === 1 ? 'Persona 1' : 'Persona 2'}{otro ? ` · con ${otro.nombre}` : ''}</div>
        </div>
      </div>

      <div className="tarjeta">
        <label>Mi nombre<input value={nombre} onChange={(e) => setNombre(e.target.value)} /></label>
        <p className="etiqueta">Avatar</p>
        <div className="opciones">
          {AVATARES.map((a) => (
            <button key={a} type="button" aria-label={`Avatar ${a}`} aria-pressed={avatar === a} className={`opcion ${avatar === a ? 'activa' : ''}`} onClick={() => setAvatar(a)}>{a}</button>
          ))}
        </div>
        <p className="etiqueta">Color</p>
        <div className="opciones">
          {COLORES.map((c) => (
            <button key={c} type="button" aria-label={`Color ${c}`} aria-pressed={color === c} className={`opcion color ${color === c ? 'activa' : ''}`} style={{ background: c }} onClick={() => setColor(c)} />
          ))}
        </div>
        <p className="etiqueta">Estilo de la app</p>
        <div className="temas">
          <button type="button" aria-pressed={tema === 'femenino'} className={`tema-opcion ${tema === 'femenino' ? 'activa' : ''}`} onClick={() => { setTema('femenino'); aplicarTema('femenino'); }}>
            <Gato tamano={44} decorativo />Rosa con gatitos
          </button>
          <button type="button" aria-pressed={tema === 'masculino'} className={`tema-opcion ${tema === 'masculino' ? 'activa' : ''}`} onClick={() => { setTema('masculino'); aplicarTema('masculino'); }}>
            <Calavera tamano={44} decorativo />Rudo, con tatuajes
          </button>
        </div>
        {avisoPerfil && <p className={avisoPerfil.ok ? 'ok' : 'error'} role="status">{avisoPerfil.texto}</p>}
        <button type="button" onClick={guardarPerfil}>Guardar perfil</button>
      </div>

      <div className="tarjeta">
        <h2>Contraseña</h2>
        <label>Nueva contraseña<input type="password" autoComplete="new-password" value={clave} onChange={(e) => setClave(e.target.value)} /></label>
        <label>Repetir contraseña<input type="password" autoComplete="new-password" value={clave2} onChange={(e) => setClave2(e.target.value)} /></label>
        {avisoClave && <p className={avisoClave.ok ? 'ok' : 'error'} role="status">{avisoClave.texto}</p>}
        <button type="button" onClick={cambiarClave}>Cambiar contraseña</button>
      </div>

      <Link to="/ayuda" className="enlace-tarjeta">Cómo se usa la app</Link>
      <Link to="/casa" className="enlace-tarjeta">🏠 Casa: personas y porcentajes de reparto</Link>
      <button type="button" className="secundario" onClick={() => void salir()}>Salir</button>
    </section>
  );
}