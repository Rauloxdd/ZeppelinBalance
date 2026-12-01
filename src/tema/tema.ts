import { useSesion } from '../sesion/SesionProvider';

export type Tema = 'neutro' | 'femenino' | 'masculino';

export function temaDe(perfil: { tema?: string; nombre?: string } | null | undefined): Tema {
  return perfil?.tema === 'femenino' || perfil?.tema === 'masculino' ? perfil.tema : 'neutro';
}

/** Aplica el tema a toda la app (atributo en <html>) y lo recuerda para la pantalla de ingreso. */
export function aplicarTema(tema: string | null | undefined): void {
  const raiz = document.documentElement;
  if (tema === 'femenino' || tema === 'masculino') raiz.dataset.tema = tema;
  else delete raiz.dataset.tema;
  try {
    if (tema === 'femenino' || tema === 'masculino') localStorage.setItem('tema', tema);
  } catch { /* sin almacenamiento: no pasa nada */ }
}

export interface Textos {
  saludo(nombre: string): string;
  total: string; metas: string; casa: string; alDia: string;
  gastosDe(mes: string): string; vacioTitulo(mes: string): string; vacioTexto: string; cargarGasto: string;
  ahorroMes: string; actividad: string; cinta: string | null;
  racha(n: number): string; sinRacha: string;
}

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

const NEUTRO: Textos = {
  saludo: (n) => `¡Hola, ${n}!`, total: 'Total ahorrado', metas: 'Metas', casa: 'La casa', alDia: 'Están a mano, sin deudas',
  gastosDe: (m) => `Gastos de ${m}`, vacioTitulo: (m) => `Todavía no hay gastos en ${m}`,
  vacioTexto: 'Cuando cargues el primero, acá vas a ver en qué se les va la plata.', cargarGasto: 'Cargar un gasto',
  ahorroMes: 'Ahorro mes a mes', actividad: 'Actividad reciente', cinta: null,
  racha: (n) => `${plural(n, 'mes seguido', 'meses seguidos')} sumando`, sinRacha: 'Este mes todavía no sumaron. ¡Se puede arrancar hoy!',
};

const FEMENINO: Textos = {
  saludo: (n) => `¡Hola, ${n}! ♡`, total: 'Tu tesorito', metas: 'Sueños por cumplir', casa: 'Nuestro nidito', alDia: 'Todo en orden, ¡miau!',
  gastosDe: (m) => `Gastitos de ${m}`, vacioTitulo: (m) => `Ni un gastito en ${m}`,
  vacioTexto: 'Cuando cargues el primero lo vas a ver acá, con florcitas y todo.', cargarGasto: 'Cargar un gastito',
  ahorroMes: 'Cómo florece el ahorro', actividad: 'Últimas novedades', cinta: null,
  racha: (n) => `${plural(n, 'mes seguido', 'meses seguidos')} floreciendo`, sinRacha: 'Este mes todavía no florece nada. ¡Plantá la primera semillita!',
};

const MASCULINO: Textos = {
  saludo: (n) => `¿Qué hacés, ${n}?`, total: 'El botín', metas: 'Blancos a liquidar', casa: 'El campo de batalla', alDia: 'Cuentas claras: acá nadie cobra a tiros',
  gastosDe: (m) => `Balas gastadas en ${m}`, vacioTitulo: (m) => `Ni un tiro gastado en ${m}`,
  vacioTexto: 'Cargá el primer gasto y mirá adónde se fue la munición.', cargarGasto: 'Cargar un gasto',
  ahorroMes: 'Munición ahorrada', actividad: 'Parte de guerra', cinta: 'NACIDO PARA AHORRAR',
  racha: (n) => `${plural(n, 'mes seguido', 'meses seguidos')} sin bajar los brazos`, sinRacha: 'Este mes todavía no disparaste ni un peso al ahorro. Dale, campeón.',
};

export function textos(tema: Tema): Textos {
  return tema === 'femenino' ? FEMENINO : tema === 'masculino' ? MASCULINO : NEUTRO;
}

export function usarTema(): { tema: Tema; t: Textos } {
  const { usuario } = useSesion();
  const tema = temaDe(usuario);
  return { tema, t: textos(tema) };
}