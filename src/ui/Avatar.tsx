import type { Perfil } from '../dominio/tipos';

export default function Avatar({ perfil, tamano = 36 }: { perfil: Pick<Perfil, 'nombre' | 'avatar' | 'color'> | null; tamano?: number }) {
  return (
    <span
      className="avatar"
      role="img"
      aria-label={perfil ? `Avatar de ${perfil.nombre}` : 'Avatar'}
      style={{ width: tamano, height: tamano, fontSize: tamano * 0.55, background: perfil?.color ?? '#7C5CFF' }}
    >
      {perfil?.avatar ?? '🙂'}
    </span>
  );
}