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

export interface Paso { titulo: string; detalle: string; boton: string }

export interface Textos {
  saludo(nombre: string): string;
  total: string; metas: string; casa: string; alDia: string;
  teDebe(nombre: string, monto: string): string;
  leDebes(nombre: string, monto: string): string;
  saldar: string;
  gastosDe(mes: string): string; vacioTitulo(mes: string): string; vacioTexto: string; cargarGasto: string;
  ahorroMes: string; actividad: string; cinta: string | null;
  racha(n: number): string; sinRacha: string;
  pasosTitulo: string; pasos: Paso[]; comoSeUsa: string;
  ayuda: { metas: string; casa: string; gastos: string; ahorroMes: string; actividad: string };
  intros: { objetivos: string; gastos: string; cuentas: string };
}

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

const NEUTRO: Textos = {
  saludo: (n) => `¡Hola, ${n}!`, total: 'Total ahorrado', metas: 'Metas', casa: 'La casa', alDia: 'Están a mano, sin deudas',
  teDebe: (n, m) => `${n} te debe ${m}`, leDebes: (n, m) => `Le debés ${m} a ${n}`, saldar: 'Saldar',
  gastosDe: (m) => `Gastos de ${m}`, vacioTitulo: (m) => `Todavía no hay gastos en ${m}`,
  vacioTexto: 'Cuando cargues el primero, acá vas a ver en qué se les va la plata.', cargarGasto: 'Cargar un gasto',
  ahorroMes: 'Ahorro mes a mes', actividad: 'Actividad reciente', cinta: null,
  racha: (n) => `${plural(n, 'mes seguido', 'meses seguidos')} sumando`, sinRacha: 'Este mes todavía no sumaron. ¡Se puede arrancar hoy!',
  pasosTitulo: 'Primeros pasos', comoSeUsa: '¿Cómo se usa?',
  pasos: [
    { titulo: 'Cargá una cuenta', detalle: 'Es dónde está la plata: un banco, una billetera o efectivo.', boton: 'Ir a cuentas' },
    { titulo: 'Creá una meta', detalle: 'Lo que quieren juntar, por ejemplo la mudanza.', boton: 'Crear meta' },
    { titulo: 'Registrá un aporte', detalle: 'Cada vez que pongan plata en una meta, anótenlo.', boton: 'Cargar aporte' },
    { titulo: 'Cargá un gasto de la casa', detalle: 'Alquiler, súper, luz... la app calcula quién le debe a quién.', boton: 'Cargar gasto' },
  ],
  ayuda: {
    metas: 'Lo que están juntando. Tocá una meta para ver el detalle y aportar.',
    casa: 'Quién le debe a quién por los gastos compartidos. "Saldar" registra que se pagaron.',
    gastos: 'Cuánto gastó la casa este mes, por categoría.',
    ahorroMes: 'Cuánto sumaron cada mes a sus metas.',
    actividad: 'Lo último que cargaron, los dos.',
  },
  intros: {
    objetivos: 'Lo que están juntando. Las "conjuntas" las ven y las alimentan los dos; las "mías" son privadas y solo las ves vos.',
    gastos: 'Los gastos de la casa, mes por mes. Cada gasto se reparte según el porcentaje de su categoría y la app calcula quién le debe a quién.',
    cuentas: 'Dónde está la plata: bancos, billeteras y efectivo. Si marcás una cuenta como privada, la otra persona no la ve.',
  },
};

const FEMENINO: Textos = {
  saludo: (n) => `¡Holi, ${n}! ♡`, total: 'Tu tesorito', metas: 'Sueños por cumplir', casa: 'Nuestro nidito', alDia: 'Todo en orden, ¡miau! ♡',
  teDebe: (n, m) => `${n} te debe ${m} ♡ ¡pedile con cariñito!`, leDebes: (n, m) => `Le debés ${m} a ${n} ♡ ¡no te olvides, bebé!`, saldar: 'Saldar ♡',
  gastosDe: (m) => `Gastitos de ${m}`, vacioTitulo: (m) => `Ni un gastito en ${m} ♡`,
  vacioTexto: 'Cuando cargues el primero lo vas a ver acá, con florcitas y todo.', cargarGasto: 'Cargar un gastito',
  ahorroMes: 'Cómo florece el ahorro', actividad: 'Últimas novedades', cinta: null,
  racha: (n) => `${plural(n, 'mes seguido', 'meses seguidos')} floreciendo ✿`, sinRacha: 'Este mes todavía no florece nada. ¡Plantá la primera semillita! ✿',
  pasosTitulo: 'Primeros pasitos ✿', comoSeUsa: '¿Cómo se usa, paso a pasito? ♡',
  pasos: [
    { titulo: 'Cargá una cuentita', detalle: 'Es dónde guardan la plata: un banco, una billetera o efectivo.', boton: 'Ir a cuentas' },
    { titulo: 'Creá una metita', detalle: 'Lo que sueñan juntar, ¡por ejemplo la mudanza!', boton: 'Crear meta' },
    { titulo: 'Registrá un aportecito', detalle: 'Cada vez que pongan plata en una meta, anótenlo para verla crecer.', boton: 'Cargar aporte' },
    { titulo: 'Cargá un gastito de la casa', detalle: 'Alquiler, súper, luz... la app calcula quién le debe a quién.', boton: 'Cargar gasto' },
  ],
  ayuda: {
    metas: 'Lo que están juntando ♡ Tocá una meta para ver cómo viene y aportar.',
    casa: 'Quién le debe a quién por los gastos de la casa. "Saldar" anota que ya se pagaron ♡',
    gastos: 'En qué se fue la plata de la casa este mes.',
    ahorroMes: 'Cuánto sumaron cada mes a sus sueños ✿',
    actividad: 'Lo último que cargaron las dos ♡',
  },
  intros: {
    objetivos: 'Los sueños que están juntando ♡ Los "conjuntos" los ven y los cuidan las dos; los "míos" son un secretito solo tuyo.',
    gastos: 'Los gastitos de la casa, mes por mes ✿ Cada uno se reparte según el porcentaje de su categoría y la app cuenta quién le debe a quién.',
    cuentas: 'Dónde está la plata: bancos, billeteras y efectivo ♡ Si marcás una cuenta como privada, la otra persona no la ve.',
  },
};

const MASCULINO: Textos = {
  saludo: (n) => `¿Qué carajo mirás, ${n}?`, total: 'El botín', metas: 'Blancos a reventar', casa: 'El quilombo de la casa', alDia: 'Nadie debe un carajo. Qué embole.',
  teDebe: (n, m) => `${n} te debe ${m}. Cobrale, pelotudo, no seas blando.`, leDebes: (n, m) => `Le debés ${m} a ${n}. Pagá de una vez, forro.`, saldar: 'Pagar de una vez, boludo',
  gastosDe: (m) => `La plata que quemaste en ${m}`, vacioTitulo: (m) => `Ni un mango gastado en ${m}. ¿Te moriste o qué?`,
  vacioTexto: 'Cargá un gasto, la puta madre. Algo gastaste seguro.', cargarGasto: 'Cargar un gasto, dale, forro',
  ahorroMes: 'Munición ahorrada', actividad: 'El parte de guerra', cinta: 'NACIDO PARA AHORRAR',
  racha: (n) => `${plural(n, 'mes seguido', 'meses seguidos')} ahorrando. Mirá vos, el boludo aprendió.`, sinRacha: 'Este mes no ahorraste una mierda. Movete, boludo.',
  pasosTitulo: 'Arrancá de una puta vez', comoSeUsa: 'Leé cómo se usa, no seas pelotudo',
  pasos: [
    { titulo: 'Cargá una cuenta, rata', detalle: 'Banco, billetera o el colchón. Decí dónde carajo está la guita.', boton: 'Ir a cuentas' },
    { titulo: 'Creá una meta, si tenés huevos', detalle: 'Qué querés juntar. La mudanza, un auto, lo que sea.', boton: 'Crear meta' },
    { titulo: 'Registrá un aporte, tacaño', detalle: 'Cada vez que metas plata en una meta, anotalo. No te hagas el boludo.', boton: 'Cargar aporte' },
    { titulo: 'Cargá un gasto, algo quemaste seguro', detalle: 'Alquiler, súper, luz. La app dice quién le debe a quién.', boton: 'Cargar gasto' },
  ],
  ayuda: {
    metas: 'Lo que están juntando, si es que juntan algo. Tocá una meta para ver el detalle y aportar.',
    casa: 'Quién le debe a quién. "Saldar" anota que ya pagaron, así dejan de hacerse los boludos.',
    gastos: 'A dónde carajo se fue la plata de la casa este mes.',
    ahorroMes: 'Cuánto aportaron cada mes. Los meses en cero son una vergüenza.',
    actividad: 'Lo último que cargaron, los dos. Todo queda anotado, no se hagan los boludos.',
  },
  intros: {
    objetivos: 'Lo que juntan, si juntan algo. Las "conjuntas" las ven los dos; las "mías" son tuyas y nadie se mete, que se jodan.',
    gastos: 'En qué se les va la plata de la casa. Cada gasto se reparte según el porcentaje de su categoría y la app dice quién es el que debe.',
    cuentas: 'Dónde está la guita: bancos, billeteras y efectivo. Si la cuenta es privada, el otro no ve un carajo.',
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
