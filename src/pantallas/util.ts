import type { Perfil } from '../dominio/tipos';

/** Devuelve [persona 1, persona 2] según `orden`. */
export function porOrden(usuario: Perfil, otro: Perfil | null): [Perfil, Perfil | null] {
  return usuario.orden === 1 ? [usuario, otro] : [otro ?? usuario, usuario];
}
