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
  teDebe(nombre: string, monto: string): string;
  leDebes(nombre: string, monto: string): string;
  saldar: string;
  gastosDe(mes: string): string; vacioTitulo(mes: string): string; vacioTexto: string; cargarGasto: string;
  ahorroMes: string; actividad: string; cinta: string | null;
  racha(n: number): string; sinRacha: string;
  comoSeUsa: string;
  nuevoAporte: string; nuevoGasto: string;
  nuestro: string; nuestroAyuda: string; lomio: string; lomioAyuda: string;
  queda: string; sinSueldo: string; cargarSueldo: string; saldoCuentas: string; irMiPlata: string;
  ayuda: { metas: string; casa: string; gastos: string; ahorroMes: string; actividad: string };
  intros: { objetivos: string; gastos: string; cuentas: string };
}

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

const NEUTRO: Textos = {
  nuevoAporte: 'Nuevo aporte', nuevoGasto: 'Nuevo gasto',
  saludo: (n) => `¡Hola, ${n}!`, total: 'Total ahorrado', metas: 'Metas', casa: 'La casa', alDia: 'Están a mano, sin deudas',
  teDebe: (n, m) => `${n} te debe ${m}`, leDebes: (n, m) => `Le debés ${m} a ${n}`, saldar: 'Saldar',
  gastosDe: (m) => `Gastos de ${m}`, vacioTitulo: (m) => `Todavía no hay gastos en ${m}`,
  vacioTexto: 'Cuando cargues el primero, acá vas a ver en qué se les va la plata.', cargarGasto: 'Cargar un gasto',
  ahorroMes: 'Ahorro mes a mes', actividad: 'Actividad reciente', cinta: null,
  racha: (n) => `${plural(n, 'mes seguido', 'meses seguidos')} sumando`, sinRacha: 'Este mes todavía no sumaron. ¡Se puede arrancar hoy!',
  comoSeUsa: '¿Cómo se usa?',
  nuestro: 'Lo nuestro', nuestroAyuda: 'Lo que manejan juntos: metas de los dos y gastos de la casa. Lo ven los dos.',
  lomio: 'Lo mío', lomioAyuda: 'Solo lo ves vos: tu sueldo, tus metas y tus cuentas privadas.',
  queda: 'Te queda este mes', sinSueldo: 'Cargá tu sueldo y la app te dice cuánto te queda cada mes, restando lo que aportás y gastás.',
  cargarSueldo: 'Cargar mi sueldo', saldoCuentas: 'Saldo en mis cuentas', irMiPlata: 'Ir a Mi plata',
  ayuda: {
    metas: 'Lo que están juntando. Tocá una meta para ver el detalle y aportar.',
    casa: 'Quién le debe a quién por los gastos compartidos. "Saldar" registra que se pagaron.',
    gastos: 'Cuánto gastó la casa este mes, por categoría.',
    ahorroMes: 'Cuánto sumaron cada mes a sus metas.',
    actividad: 'Lo último que cargaron, los dos.',
  },
  intros: {
    objetivos: 'Las metas que juntan los dos. Tus metas personales están en Mi plata, donde solo las ves vos.',
    gastos: 'Los gastos de la casa, mes por mes. Cada gasto se reparte según el porcentaje de su categoría y la app calcula quién le debe a quién.',
    cuentas: 'Dónde está la plata: bancos, billeteras y efectivo. Si marcás una cuenta como privada, la otra persona no la ve.',
  },
};

const FEMENINO: Textos = {
  nuevoAporte: 'Sumar al tesorito', nuevoGasto: 'Anotar un gastito',
  saludo: (n) => `¡Holi, ${n}! ♡`, total: 'Tu tesorito', metas: 'Sueños por cumplir', casa: 'Nuestro nidito', alDia: 'Todo en orden, ¡miau! ♡',
  teDebe: (n, m) => `${n} te debe ${m} ♡ ¡pedile con cariñito!`, leDebes: (n, m) => `Le debés ${m} a ${n} ♡ ¡no te olvides, bebé!`, saldar: 'Saldar ♡',
  gastosDe: (m) => `Gastitos de ${m}`, vacioTitulo: (m) => `Ni un gastito en ${m} ♡`,
  vacioTexto: 'Cuando cargues el primero lo vas a ver acá, con florcitas y todo.', cargarGasto: 'Cargar un gastito',
  ahorroMes: 'Cómo florece el ahorro', actividad: 'Últimas novedades', cinta: null,
  racha: (n) => `${plural(n, 'mes seguido', 'meses seguidos')} floreciendo ✿`, sinRacha: 'Este mes todavía no florece nada. ¡Plantá la primera semillita! ✿',
  comoSeUsa: '¿Cómo se usa, paso a pasito? ♡',
  nuestro: 'Lo nuestro ♡', nuestroAyuda: 'Lo que cuidan juntas: sueños de las dos y gastitos de la casa. Lo ven las dos.',
  lomio: 'Mi secretito ♡', lomioAyuda: 'Solo lo ves vos ♡ tu sueldito, tus metas y tus cuentas secretas.',
  queda: 'Te queda este mes ♡', sinSueldo: 'Cargá tu sueldito y la app te cuenta cuánto te queda cada mes ♡',
  cargarSueldo: 'Cargar mi sueldito', saldoCuentas: 'Saldo en mis cuentitas', irMiPlata: 'Ir a Mi plata ♡',
  ayuda: {
    metas: 'Lo que están juntando ♡ Tocá una meta para ver cómo viene y aportar.',
    casa: 'Quién le debe a quién por los gastos de la casa. "Saldar" anota que ya se pagaron ♡',
    gastos: 'En qué se fue la plata de la casa este mes.',
    ahorroMes: 'Cuánto sumaron cada mes a sus sueños ✿',
    actividad: 'Lo último que cargaron las dos ♡',
  },
  intros: {
    objetivos: 'Los sueños que juntan las dos ♡ Tus sueñitos secretos están en Mi plata, ahí solo los ves vos.',
    gastos: 'Los gastitos de la casa, mes por mes ✿ Cada uno se reparte según el porcentaje de su categoría y la app cuenta quién le debe a quién.',
    cuentas: 'Dónde está la plata: bancos, billeteras y efectivo ♡ Si marcás una cuenta como privada, la otra persona no la ve.',
  },
};

const MASCULINO: Textos = {
  nuevoAporte: 'Meter guita, dale', nuevoGasto: 'Anotar una cagada',
  saludo: (n) => `¿Qué carajo mirás, ${n}, pedazo de vago?`, total: 'El botín', metas: 'Blancos a reventar', casa: 'El quilombo de la casa', alDia: 'Nadie le debe un carajo a nadie. Qué embole de mierda.',
  teDebe: (n, m) => `${n} te debe ${m}, y vos haciéndote el boludo. Andá a cobrarle ya, forro.`, leDebes: (n, m) => `Le debés ${m} a ${n}, muerto de hambre. Pagá de una vez, forro.`, saldar: 'Pagar de una vez, pelotudo',
  gastosDe: (m) => `La guita que quemaste en ${m}, boludo`, vacioTitulo: (m) => `Ni un mango gastado en ${m}. ¿Te moriste, pelotudo?`,
  vacioTexto: 'Cargá un gasto, la puta madre. Algo gastaste, no me vengas a hacer el santo.', cargarGasto: 'Anotar la cagada, dale',
  ahorroMes: 'Munición ahorrada', actividad: 'El parte de guerra', cinta: 'NACIDO PARA AHORRAR',
  racha: (n) => `${plural(n, 'mes seguido', 'meses seguidos')} ahorrando. Mirá vos, el pelotudo aprendió.`, sinRacha: 'Este mes no ahorraste una mierda. Dejá de hacerte el vivo y movete.',
  comoSeUsa: 'Leé cómo se usa, pelotudo, no me hagas repetirlo',
  nuestro: 'Lo de los dos', nuestroAyuda: 'Lo que manejan juntos, metas y quilombo de la casa. Los dos lo ven, así que dejen de hacerse los boludos.',
  lomio: 'Lo mío, que nadie se meta', lomioAyuda: 'Solo lo ves vos, así que el otro que se joda: sueldo, metas y cuentas privadas. Nadie te mira la guita.',
  queda: 'Te queda este mes (si no la quemaste toda, derrochador)', sinSueldo: 'Cargá tu sueldo, tacaño de mierda, y mirá cuánto te sobra después de gastarla toda.',
  cargarSueldo: 'Cargar mi sueldo, dale pelotudo', saldoCuentas: 'Lo que tenés en las cuentas, si es que tenés', irMiPlata: 'Ir a mi guita, carajo',
  ayuda: {
    metas: 'Lo que están juntando, si es que juntan algo, vagos. Tocá una meta para ver el detalle y aportar.',
    casa: 'Quién le debe a quién. "Saldar" anota que ya pagaron, así dejan de hacerse los boludos.',
    gastos: 'A dónde carajo se fue la plata de la casa este mes, derrochadores.',
    ahorroMes: 'Cuánto aportaron cada mes. Los meses en cero son una vergüenza de mierda.',
    actividad: 'Lo último que cargaron, los dos. Todo queda anotado, no se hagan los boludos.',
  },
  intros: {
    objetivos: 'Lo que juntan los dos, si juntan algo, vagos. Tus metas personales están en Mi plata y ahí nadie se mete, que se jodan.',
    gastos: 'En qué carajo se les va la plata de la casa. Cada gasto se reparte según el porcentaje de su categoría y la app dice quién es el que debe, así que dejen de hacerse los giles.',
    cuentas: 'Dónde está la guita: bancos, billeteras y efectivo. Si la cuenta es privada, el otro no ve un carajo y que se joda.',
  },
};
export function textos(tema: Tema): Textos {
  return tema === 'femenino' ? FEMENINO : tema === 'masculino' ? MASCULINO : NEUTRO;
}

export function usarTema(): { tema: Tema; t: Textos } {
  const { usuario } = useSesion();
  const tema = temaDe(usuario);
  return { tema, t: textos(tema) };
}
