# App de ahorro y gastos compartidos: diseño

Fecha: 2026-12-01 · Estado: borrador para revisión de Raulo

## 1. Para qué es

Raulo y una amiga se quieren mudar juntos y necesitan juntar plata para eso. Hoy no tienen un lugar común donde ver cuánto llevan, cuánto falta y **dónde está la plata** (en qué banco y a nombre de quién). Una vez mudados, quieren usar la misma app para **repartir los gastos de la casa por categoría** y saber quién le debe a quién.

Usuarios: exactamente dos personas, cada una con su iPhone. Todo tiene que ser gratis.

Raulo es desarrollador Oracle PL/SQL y no programa en estas tecnologías: Claude hace el desarrollo y Raulo guía y revisa.

## 2. Objetivos

1. **Objetivos de ahorro**, varios a la vez, de dos tipos:
   - **Conjuntos**: los ven y aportan los dos (ej. "Mudanza", "Depósito", "Muebles").
   - **Personales**: de una sola persona y **privados** (solo los ve su dueño).
   Cada objetivo tiene nombre, monto meta y fecha meta opcional. Muestra avance (monto y %), cuánto falta y una estimación "a este ritmo llegan en <mes>".
2. **Dónde está la plata**: cada objetivo muestra cómo se reparte su saldo entre cuentas (cuenta, banco, dueño).
3. **Cuentas**: cada cuenta tiene dueño, banco (texto libre; "Efectivo" es válido) y nombre. Una cuenta puede ser **privada** (solo la ve su dueño) o **visible** para el otro. La plata de un objetivo conjunto puede estar en cuentas de cualquiera de los dos.
4. **Carga de la plata, de dos formas** (las dos):
   - **Aporte**: monto, fecha, quién aportó, a qué objetivo y en qué cuenta quedó. También se permiten **retiros** (aporte negativo) para cuando sacan plata de un objetivo.
   - **Ajuste de saldo**: corregir el saldo de una cuenta para que coincida con el banco (por intereses, comisiones o errores). El ajuste se registra como un movimiento más (diferencia), no pisa el historial.
5. **Gastos de la casa** (desde la primera versión):
   - Cada gasto: monto, categoría, quién pagó, fecha y descripción opcional.
   - Cada **categoría tiene un porcentaje de reparto** (ej. Alquiler 60/40, Súper 50/50). Al cargar un gasto se usa el de la categoría y se puede cambiar solo para ese gasto.
   - La app calcula el **saldo entre los dos** ("Ella te debe ₲X").
   - **Saldar**: se carga un "pago" de uno al otro, que reduce el saldo. Nada se borra para saldar.
   - Totales del mes por categoría y por persona.
6. **Categorías de arranque** (editables: agregar, renombrar, cambiar %, archivar): Alquiler, Expensas, Luz, Agua, Gas, Internet/celular, Súper, Limpieza, Mantenimiento, Muebles/equipamiento, Otros. Porcentaje por defecto 50/50.
7. **Moneda única: guaraníes (₲)**, montos enteros sin decimales, formato con punto de miles (₲ 1.250.000).
8. **Ingreso**: cada uno con su mail, por link mágico (sin contraseña). Solo esas dos cuentas pueden entrar; no hay registro abierto.
9. **Instalable en el iPhone** desde Safari ("Agregar a pantalla de inicio"), en español.

## 3. No objetivos

- Más de dos usuarios, invitaciones, grupos.
- Varias monedas o cotizaciones.
- Conexión automática con bancos o importar extractos.
- Presupuestos mensuales por categoría, alertas o notificaciones push.
- Gastos personales no compartidos (la app de gastos es solo para la casa).
- App nativa en el App Store.

## 4. Anti-objetivos (sería un fracaso aunque funcione)

- Que uno pueda ver objetivos o cuentas privadas del otro, por la app o consultando la base directamente.
- Que cargar un gasto o un aporte desde el celular lleve más de unos segundos o varias pantallas.
- Que los saldos queden "mágicos": cualquier número tiene que poder explicarse con el historial de movimientos.
- Que cueste plata mantenerla.

## 5. Restricciones

- Stack acordado: PWA con React + TypeScript; backend Supabase (Postgres + Auth); hosting en Cloudflare Pages. Todo en planes gratuitos.
- Oracle Always Free queda como plan B, fuera de esta versión.
- Uso principal en iPhone (Safari / PWA), pantalla chica.

## 6. Enfoques considerados

- **A. Lógica en la base (funciones PL/pgSQL y vistas).** Saldos, reparto y avance calculados en Postgres; la app solo muestra y carga. Ventaja: Raulo puede revisar la lógica en un lenguaje que domina; privacidad garantizada por la base.
- **B. Lógica en la app (React).** La base guarda datos; los cálculos se hacen en TypeScript. Un poco más rápido de arrancar; la lógica es más difícil de revisar para Raulo.
- **C. Todo en Oracle Always Free (APEX/ORDS).** Terreno conocido, pero peor experiencia como app instalable en iPhone y más mantenimiento.

**Elegido por Raulo: B.** Claude recomendaba A.

**Condición no negociable (decisión de Claude, por seguridad):** aunque la lógica vaya en la app, **la privacidad se aplica en la base con Row Level Security (RLS)** en todas las tablas. En Supabase la app se conecta directo a la base con una clave pública, así que una regla que solo existe en React no protege nada.

## 7. Pantallas

Barra inferior: **Inicio · Objetivos · Gastos · Cuentas**, más un botón flotante **+** (abre "Nuevo aporte" o "Nuevo gasto"). Ajustes desde Inicio.

1. **Inicio**: objetivos conjuntos y mis objetivos con barra de avance; saldo de gastos de la casa con botón "Saldar".
   ```
   Mudanza (conjunto)   ████████░░  68%   faltan ₲ X
   Mi notebook (mío)    ███░░░░░░░  30%
   Gastos de la casa:   Ella te debe ₲ Y   [Saldar]
   ```
2. **Objetivos**: lista; **detalle** con barra, fecha meta, estimación, **dónde está la plata** (por cuenta/banco/dueño) e historial de aportes y retiros.
3. **Gastos**: lista del mes (cambiar de mes), total por categoría y por persona, historial de pagos de saldo.
4. **Cuentas**: cada cuenta con dueño, banco, saldo y si es privada; "Ajustar saldo".
5. **Ajustes**: categorías y sus porcentajes; mi perfil (nombre); salir.
6. **Ingreso**: pedir mail → link al correo.

Formularios de carga (aporte, gasto, pago, ajuste) en una sola pantalla con valores por defecto (fecha de hoy, quién = yo, última cuenta usada).

## 8. Modelo de datos (orientativo)

- `perfil` (usuario de Auth, nombre)
- `cuenta` (dueño, nombre, banco, privada)
- `objetivo` (tipo conjunto/personal, dueño si es personal, nombre, monto_meta, fecha_meta, archivado)
- `movimiento_ahorro` (fecha, tipo aporte/retiro/ajuste, monto, persona, objetivo — opcional en ajustes —, cuenta)
- `categoria` (nombre, porcentaje_raulo / porcentaje_amiga o equivalente, archivada)
- `gasto` (fecha, monto, categoría, pagó, porcentaje aplicado, descripción)
- `pago_saldo` (fecha, de, a, monto)

Saldo de cuenta = suma de sus movimientos (aportes, retiros y ajustes). Saldo de objetivo = suma de aportes − retiros asignados a él.

**Ajustes de saldo** *(decisión de Claude)*: no cuentan para ningún objetivo por defecto. La diferencia entre el saldo de una cuenta y la suma de los objetivos que guarda se muestra en la cuenta como **"Sin asignar"**. Desde ahí se puede asignar esa plata a un objetivo con un aporte normal (sin mover plata de cuenta).

**Editar y borrar** *(decisión de Claude)*: cada movimiento, gasto y pago guarda quién lo cargó (`creado_por`). Solo quien lo cargó puede editarlo o borrarlo. Los gastos pueden cargarse a nombre de cualquiera de los dos como "pagó"; los aportes solo en cuentas que el que carga puede ver.

**Ingreso** *(decisión de Claude)*: código de 6 dígitos por mail en vez de link mágico. En iPhone el link abre Safari, que no comparte sesión con la app instalada en la pantalla de inicio; el código se escribe dentro de la app. Sigue siendo sin contraseña y gratis.

**Reglas de visibilidad (RLS):**
- Objetivo personal: solo su dueño.
- Cuenta privada: solo su dueño.
- **La plata de un objetivo conjunto solo puede estar en cuentas visibles** *(decisión de Raulo)*. La app no ofrece cuentas privadas al aportar a un objetivo conjunto, y la base lo rechaza. Así los dos ven los mismos números en los objetivos conjuntos.
- Movimiento: visible si se ven su objetivo y su cuenta.
- La plata de un objetivo personal privado puede estar en cualquier cuenta de su dueño. Si está en una cuenta visible, el otro ve de esa cuenta solo lo que corresponde a objetivos conjuntos y lo "Sin asignar", no el saldo total *(decisión de Claude)*.
- Gastos, categorías, pagos: los dos.
- Ninguna tabla accesible sin sesión, y solo para los dos mails permitidos.

## 9. Queda a criterio del constructor

- Librerías de UI, ruteo y manejo de estado.
- Estructura del repo, nombres de tablas y columnas.
- Fórmula exacta de "a este ritmo llegan en…" (sugerido: promedio de aportes de los últimos 3 meses).
- Diseño visual, siempre que sea claro y cómodo en iPhone.
- Cómo se dan de alta los dos usuarios permitidos (lista en la base o configuración).
