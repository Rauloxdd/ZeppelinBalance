# App de ahorro y gastos compartidos: plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** PWA instalable en iPhone para dos personas: objetivos de ahorro (personales privados y conjuntos), dónde está la plata, y reparto de gastos de la casa por categoría.

**Architecture:** La lógica de cálculo (saldos, reparto, avance, estimación) vive en funciones puras de TypeScript en `src/dominio/`, testeadas con Vitest. Supabase guarda los datos y aplica privacidad con RLS más triggers de validación, testeados con pgTAP. Las pantallas en React leen con `src/datos/` y calculan con `src/dominio/`.

**Tech Stack:** Vite + React 18 + TypeScript (strict), React Router 6, vite-plugin-pwa, @supabase/supabase-js 2, Vitest + @testing-library/react, Supabase CLI (migraciones, `supabase test db` con pgTAP), Cloudflare Pages.

**Spec:** `/mnt/project-files/specs/2026-12-01-app-ahorro-gastos-design.md` (copiarlo al repo en `docs/superpowers/specs/` en la Tarea 1).

## Global Constraints

- Todo en planes gratuitos (Supabase Free, Cloudflare Pages Free). Sin servicios pagos.
- Exactamente dos usuarios. Registro deshabilitado (`enable_signup = false` en Auth); los dos usuarios se crean a mano desde el panel de Supabase.
- Ingreso: código de 6 dígitos por mail (`signInWithOtp` con `shouldCreateUser: false`, luego `verifyOtp({type: 'email'})`). Sin link mágico, sin contraseña.
- Moneda única guaraníes: montos `bigint` enteros, sin decimales. Formato `₲ 1.250.000` (punto de miles).
- Interfaz en español, pensada para iPhone (ancho 375px como referencia).
- La privacidad la aplica la base (RLS en todas las tablas). Nunca filtrar privacidad solo en la app.
- La plata de un objetivo conjunto solo puede estar en cuentas visibles (`privada = false`); la base lo rechaza.
- Cada fila guarda `creado_por = auth.uid()`; solo su autor la edita o borra.
- Repartos: porcentaje entero 0–100 de la "persona 1" (`perfil.orden = 1`); la persona 2 paga el resto.
- Categorías de arranque, 50/50: Alquiler, Expensas, Luz, Agua, Gas, Internet/celular, Súper, Limpieza, Mantenimiento, Muebles/equipamiento, Otros.

## Review Focus

1. **Reparto con redondeo:** un gasto de ₲ 10.001 al 50/50 debe dar partes enteras que sumen exactamente 10.001 (persona 1 = `Math.round(monto*pct/100)`, persona 2 = resto). Test en Tarea 4.
2. **Asignar más de lo "Sin asignar":** asignar a un objetivo más plata de la que hay sin asignar en la cuenta debe rechazarse en el formulario. Test en Tarea 3 (`puedeAsignar`) y Tarea 10.
3. **Retiro mayor al saldo del objetivo:** debe rechazarse en el formulario (el objetivo nunca queda negativo). Test en Tarea 3 (`puedeRetirar`).
4. **El otro ve una cuenta visible con plata de mi objetivo privado:** ve solo lo conjunto y lo sin asignar, nunca filas del objetivo privado. Test pgTAP en Tarea 5.
5. **Montos tipeados con puntos o vacíos** ("1.250.000", "", "abc", "-5"): `parseGs` devuelve el entero o `null`, y los formularios no envían con `null` ni con ≤ 0 (salvo ajuste, que admite negativo). Test en Tarea 2.

---

### Task 1: Proyecto base y PWA

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/main.tsx`, `src/App.tsx`, `public/icons/icon-192.png`, `public/icons/icon-512.png`, `public/icons/apple-touch-icon.png`, `.env.example`, `README.md`, `docs/superpowers/specs/2026-12-01-app-ahorro-gastos-design.md`, `docs/superpowers/plans/2026-12-01-app-ahorro-gastos.md`
- Test: `src/App.test.tsx`

**Interfaces:**
- Produces: `npm test` (Vitest, jsdom), `npm run build`, `npm run dev`. Variables `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.

- [ ] **Step 1:** `git init`, Vite React TS template, agregar Vitest + Testing Library + jsdom, React Router, vite-plugin-pwa.
- [ ] **Step 2: Test que falla** — `src/App.test.tsx`: `render(<App />)` muestra el texto `"Ahorro y gastos"`.
- [ ] **Step 3:** Run `npm test` → FAIL.
- [ ] **Step 4:** `App` mínima con ese título. Manifest de vite-plugin-pwa: `name: "Ahorro y gastos"`, `short_name: "Ahorro"`, `lang: "es"`, `display: "standalone"`, `start_url: "/"`, íconos 192/512; en `index.html` meta `apple-mobile-web-app-capable`, `apple-touch-icon`, `viewport-fit=cover`.
- [ ] **Step 5:** Run `npm test` → PASS; `npm run build` → sin errores y genera `dist/manifest.webmanifest`.
- [ ] **Step 6:** Commit `chore: proyecto base PWA`.

### Task 2: Dinero en guaraníes

**Files:**
- Create: `src/dominio/dinero.ts`
- Test: `src/dominio/dinero.test.ts`

**Interfaces:**
- Produces: `formatGs(monto: number): string`, `parseGs(texto: string): number | null`

- [ ] **Step 1: Tests que fallan:**
```ts
expect(formatGs(1250000)).toBe('₲ 1.250.000');
expect(formatGs(0)).toBe('₲ 0');
expect(formatGs(-5000)).toBe('-₲ 5.000');
expect(parseGs('1.250.000')).toBe(1250000);
expect(parseGs(' 1250000 ')).toBe(1250000);
expect(parseGs('-5.000')).toBe(-5000);
expect(parseGs('')).toBeNull();
expect(parseGs('abc')).toBeNull();
expect(parseGs('12,5')).toBeNull();
```
- [ ] **Step 2:** Run `npx vitest run src/dominio/dinero.test.ts` → FAIL.
- [ ] **Step 3:** Implementar ambas en `dinero.ts` (formateo manual con punto; no depender de `Intl` para el símbolo).
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat: formato y parseo de guaraníes`.

### Task 3: Dominio de ahorro

**Files:**
- Create: `src/dominio/tipos.ts`, `src/dominio/ahorro.ts`
- Test: `src/dominio/ahorro.test.ts`

**Interfaces:**
- Produces (en `tipos.ts`, mismos nombres que columnas de la Tarea 5):
```ts
export type Id = string;
export interface Perfil { id: Id; nombre: string; orden: 1 | 2 }
export interface Cuenta { id: Id; dueno: Id; nombre: string; banco: string; privada: boolean }
export interface Objetivo { id: Id; tipo: 'conjunto' | 'personal'; dueno: Id | null; nombre: string; monto_meta: number; fecha_meta: string | null; archivado: boolean }
export type TipoMovimiento = 'aporte' | 'retiro' | 'ajuste' | 'asignacion';
export interface Movimiento { id: Id; fecha: string; tipo: TipoMovimiento; monto: number; persona: Id; objetivo_id: Id | null; cuenta_id: Id; creado_por: Id }
export interface Categoria { id: Id; nombre: string; pct_persona1: number; archivada: boolean }
export interface Gasto { id: Id; fecha: string; monto: number; categoria_id: Id; pago: Id; pct_persona1: number; descripcion: string | null; creado_por: Id }
export interface PagoSaldo { id: Id; fecha: string; de: Id; a: Id; monto: number; creado_por: Id }
```
- Produces (en `ahorro.ts`):
  - `saldoCuenta(movs: Movimiento[], cuentaId: Id): number` = Σaporte − Σretiro + Σajuste (asignación no mueve la cuenta).
  - `saldoObjetivo(movs: Movimiento[], objetivoId: Id): number` = Σaporte + Σasignacion − Σretiro.
  - `distribucionObjetivo(movs: Movimiento[], objetivoId: Id): { cuentaId: Id; monto: number }[]` (solo montos ≠ 0, de mayor a menor).
  - `sinAsignar(movs: Movimiento[], cuentaId: Id): number` = saldoCuenta − Σ(aporte + asignacion − retiro) de esa cuenta con objetivo.
  - `avance(objetivo: Objetivo, movs: Movimiento[]): { ahorrado: number; falta: number; pct: number }` (`falta` ≥ 0, `pct` entero 0–100, tope 100).
  - `estimarFecha(objetivo: Objetivo, movs: Movimiento[], hoy: Date): Date | null` — ritmo = (aporte + asignacion − retiro) del objetivo en los últimos 90 días ÷ 3 por mes; `null` si ritmo ≤ 0; si ya llegó, `hoy`.
  - `puedeRetirar(movs, objetivoId, monto): boolean` (monto ≤ saldoObjetivo), `puedeAsignar(movs, cuentaId, monto): boolean` (monto ≤ sinAsignar).

- [ ] **Step 1: Tests que fallan** con un fixture: cuenta C1; objetivo O1 (meta 1.000.000); movimientos: aporte 300.000 O1/C1, aporte 200.000 O1/C2, retiro 50.000 O1/C1, ajuste +20.000 C1, asignacion 10.000 O1/C1. Afirmar:
  - `saldoCuenta(C1) === 270000`, `saldoObjetivo(O1) === 460000`
  - `distribucionObjetivo(O1)` = `[{ cuentaId: C1, monto: 260000 }, { cuentaId: C2, monto: 200000 }]` (en ese orden).
  - `sinAsignar(C1) === 10000`, `puedeAsignar(C1, 10001) === false`, `puedeAsignar(C1, 10000) === true`
  - `puedeRetirar(O1, 460001) === false`
  - `avance(O1)` = `{ ahorrado: 460000, falta: 540000, pct: 46 }`
  - `estimarFecha` con hoy = 2026-12-01 y todos los movimientos en noviembre: ritmo 153.333/mes → falta 540.000 → 4 meses → abril 2027 (afirmar año y mes). Sin movimientos recientes → `null`.
- [ ] **Step 2:** Run `npx vitest run src/dominio/ahorro.test.ts` → FAIL.
- [ ] **Step 3:** Implementar en `ahorro.ts` (meses a sumar = `Math.ceil(falta / ritmo)`).
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat: cálculos de ahorro`.

### Task 4: Dominio de gastos

**Files:**
- Create: `src/dominio/gastos.ts`
- Test: `src/dominio/gastos.test.ts`

**Interfaces:**
- Consumes: tipos de la Tarea 3.
- Produces:
  - `partes(gasto: Gasto): { persona1: number; persona2: number }` — persona1 = `Math.round(monto * pct_persona1 / 100)`, persona2 = monto − persona1.
  - `saldoEntre(gastos: Gasto[], pagos: PagoSaldo[], p1: Id, p2: Id): { deudor: Id; acreedor: Id; monto: number } | null` — por gasto pagado por p1, p2 debe su parte; por gasto pagado por p2, p1 debe su parte; un pago `de → a` reduce lo que `de` le debe a `a`. `null` si queda en 0.
  - `totalesPorCategoria(gastos: Gasto[], mes: string /* 'YYYY-MM' */): Map<Id, number>`
  - `totalesPorPersona(gastos: Gasto[], mes: string): { pagado: Record<Id, number>; corresponde: Record<Id, number> }`

- [ ] **Step 1: Tests que fallan:**
  - `partes({monto: 10001, pct_persona1: 50})` → `{persona1: 5001, persona2: 5000}`; `pct 60`, monto 1.000.000 → 600.000/400.000; `pct 0` y `pct 100` correctos.
  - p1 paga alquiler 2.000.000 al 60 → p2 debe 800.000; p2 paga súper 300.000 al 50 → p1 debe 150.000; `saldoEntre` → `{deudor: p2, acreedor: p1, monto: 650000}`; con un pago p2→p1 de 650.000 → `null`; con pago de 700.000 → `{deudor: p1, acreedor: p2, monto: 50000}`.
  - `totalesPorCategoria` ignora gastos de otro mes.
- [ ] **Step 2:** Run `npx vitest run src/dominio/gastos.test.ts` → FAIL.
- [ ] **Step 3:** Implementar en `gastos.ts`.
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat: reparto y saldo de gastos`.

### Task 5: Base de datos, privacidad y validaciones

**Files:**
- Create: `supabase/config.toml` (vía `supabase init`; `[auth] enable_signup = false`; `[auth.email] otp_length = 6`), `supabase/migrations/0001_esquema.sql`, `supabase/migrations/0002_rls.sql`, `supabase/migrations/0003_validaciones.sql`, `supabase/seed.sql`
- Test: `supabase/tests/rls.test.sql`

**Interfaces:**
- Produces: tablas `perfil, cuenta, objetivo, movimiento, categoria, gasto, pago_saldo` con las columnas exactas de `tipos.ts` (Tarea 3); `monto bigint`, `pct_persona1 smallint check (0..100)`, `creado_por uuid default auth.uid()`. `perfil` se crea por trigger `on auth.users insert` con `nombre` = parte del mail antes de `@` y `orden` = 1 si es el primero, 2 si es el segundo (rechazar un tercero). Función `es_miembro() returns boolean` (existe `perfil` con `id = auth.uid()`).

Reglas (RLS, todas exigen `es_miembro()`):
- `cuenta`: select si `privada = false or dueno = auth.uid()`; insert/update/delete solo `dueno = auth.uid()`.
- `objetivo`: select si `tipo = 'conjunto' or dueno = auth.uid()`; conjunto editable por los dos, personal solo por su dueño; check `(tipo = 'personal') = (dueno is not null)`.
- `movimiento`: select si la cuenta es visible para el usuario y (`objetivo_id is null` o el objetivo es visible); update/delete solo `creado_por = auth.uid()`.
- `categoria`: select/insert/update los dos; sin delete (se archiva).
- `gasto`, `pago_saldo`: select los dos; update/delete solo `creado_por = auth.uid()`.

Validaciones (trigger `before insert or update` en `movimiento`, `raise exception`):
- objetivo conjunto → la cuenta debe tener `privada = false`;
- objetivo personal → la cuenta debe ser del dueño del objetivo;
- `aporte/retiro/asignacion` requieren `objetivo_id` y `monto > 0`; `ajuste` requiere `objetivo_id is null` y `monto <> 0`.
- Al pasar una cuenta a `privada = true` (trigger en `cuenta`), rechazar si tiene movimientos de objetivos conjuntos.

- [ ] **Step 1:** `supabase init`, escribir `seed.sql` con las 11 categorías al 50.
- [ ] **Step 2: Tests pgTAP que fallan** en `rls.test.sql` (crear dos usuarios en `auth.users`, simular cada uno con `set local role authenticated` + `request.jwt.claims`):
  - B no ve la cuenta privada de A ni el objetivo personal de A (`is(count, 0)`).
  - A tiene una cuenta visible con un aporte a su objetivo personal y otro a un objetivo conjunto: B ve exactamente 1 movimiento de esa cuenta.
  - Aporte a objetivo conjunto en cuenta privada → `throws_ok`.
  - B no puede borrar un gasto creado por A (0 filas afectadas).
  - Un usuario anónimo no ve ninguna fila de ninguna tabla.
  - Un tercer usuario en `auth.users` → `throws_ok`.
- [ ] **Step 3:** Run `supabase start && supabase test db` → FAIL.
- [ ] **Step 4:** Escribir las tres migraciones.
- [ ] **Step 5:** Run `supabase db reset && supabase test db` → todos PASS.
- [ ] **Step 6:** Commit `feat: esquema, RLS y validaciones`.

### Task 6: Cliente Supabase e ingreso con código

**Files:**
- Create: `src/datos/supabase.ts`, `src/datos/tipos-db.ts` (generado: `supabase gen types typescript --local`), `src/sesion/SesionProvider.tsx`, `src/pantallas/Ingreso.tsx`
- Modify: `src/App.tsx`
- Test: `src/pantallas/Ingreso.test.tsx`

**Interfaces:**
- Produces: `supabase` (cliente tipado), `useSesion(): { usuario: Perfil | null; otro: Perfil | null; cargando: boolean; salir(): Promise<void> }`. `App` muestra `Ingreso` si no hay sesión.

- [ ] **Step 1: Test que falla** (mock de `supabase.auth`): escribir mail + "Enviar código" llama `signInWithOtp({ email, options: { shouldCreateUser: false } })` y muestra un campo "Código"; escribir `123456` + "Entrar" llama `verifyOtp({ email, token: '123456', type: 'email' })`. Si `signInWithOtp` devuelve error, se muestra "Ese mail no tiene acceso".
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implementar `Ingreso` y `SesionProvider` (escucha `onAuthStateChange`, carga los dos perfiles).
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat: ingreso con código por mail`.

### Task 7: Capa de datos

**Files:**
- Create: `src/datos/repos.ts`, `src/datos/useDatos.ts`
- Test: `src/datos/repos.test.ts`

**Interfaces:**
- Produces en `repos.ts` (todas devuelven `Promise`, lanzan `Error` con el mensaje de Supabase):
  `listarCuentas(): Cuenta[]`, `guardarCuenta(c: Omit<Cuenta,'id'> & {id?: Id})`, `listarObjetivos(): Objetivo[]`, `guardarObjetivo(...)`, `listarMovimientos(): Movimiento[]`, `crearMovimiento(m: Omit<Movimiento,'id'|'creado_por'>)`, `borrarMovimiento(id)`, `listarCategorias(): Categoria[]`, `guardarCategoria(...)`, `listarGastos(): Gasto[]`, `crearGasto(g: Omit<Gasto,'id'|'creado_por'>)`, `borrarGasto(id)`, `listarPagos(): PagoSaldo[]`, `crearPago(p: Omit<PagoSaldo,'id'|'creado_por'>)`.
- Produces en `useDatos.ts`: `useDatos(): { cuentas, objetivos, movimientos, categorias, gastos, pagos, cargando, error, recargar(): Promise<void> }` — carga todo una vez (son dos personas: volumen chico) y `recargar` después de cada alta/baja.

- [ ] **Step 1: Test que falla** con cliente mockeado: `crearMovimiento` hace `insert` en `movimiento` con los campos dados y sin `creado_por`; un error de Supabase se propaga como `Error` con su mensaje.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implementar. **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat: capa de datos`.

### Task 8: Navegación

**Files:**
- Create: `src/ui/Layout.tsx`, `src/ui/BarraInferior.tsx`, `src/ui/BotonMas.tsx`, `src/ui/estilos.css`
- Modify: `src/App.tsx`
- Test: `src/ui/Layout.test.tsx`

**Interfaces:**
- Produces: rutas `/` (Inicio), `/objetivos`, `/objetivos/:id`, `/gastos`, `/cuentas`, `/ajustes`, `/nuevo/aporte`, `/nuevo/gasto`. `BotonMas` abre menú con "Nuevo aporte" y "Nuevo gasto".

- [ ] **Step 1: Test que falla:** la barra muestra "Inicio, Objetivos, Gastos, Cuentas"; tocar "Gastos" navega a `/gastos`; tocar "+" muestra las dos opciones.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implementar (barra fija abajo con `padding-bottom: env(safe-area-inset-bottom)`). **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat: navegación`.

### Task 9: Cuentas

**Files:**
- Create: `src/pantallas/Cuentas.tsx`, `src/pantallas/FormCuenta.tsx`, `src/pantallas/FormAjuste.tsx`
- Test: `src/pantallas/Cuentas.test.tsx`

**Interfaces:**
- Consumes: `useDatos`, `useSesion`, `saldoCuenta`, `sinAsignar`, `formatGs`, `parseGs`, `guardarCuenta`, `crearMovimiento`.

- [ ] **Step 1: Test que falla:** lista agrupada por dueño ("Mis cuentas", "Cuentas de <nombre>") con banco, saldo y "Sin asignar" si ≠ 0; cuentas privadas muestran "Privada"; el formulario "Ajustar saldo" pide el **saldo real** y crea un `ajuste` por la diferencia (saldo app 270.000, real 275.000 → ajuste +5.000); si la diferencia es 0 no crea nada. Solo el dueño ve "Editar" y "Ajustar saldo".
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implementar. **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat: pantalla de cuentas`.

### Task 10: Objetivos y aportes

**Files:**
- Create: `src/pantallas/Objetivos.tsx`, `src/pantallas/DetalleObjetivo.tsx`, `src/pantallas/FormObjetivo.tsx`, `src/pantallas/FormAporte.tsx`
- Test: `src/pantallas/Objetivos.test.tsx`, `src/pantallas/FormAporte.test.tsx`

**Interfaces:**
- Consumes: `avance`, `estimarFecha`, `distribucionObjetivo`, `puedeRetirar`, `puedeAsignar`, `crearMovimiento`, `guardarObjetivo`.

- [ ] **Step 1: Tests que fallan:**
  - Lista separa "Conjuntos" y "Míos", con barra y `pct`. Detalle muestra "Faltan ₲ X", "A este ritmo llegan en <mes> <año>" (o "Sin aportes recientes"), "Dónde está la plata" con cuenta, banco y dueño, e historial con botón borrar solo en lo propio.
  - `FormAporte` tiene selector Aporte / Retiro / Asignar sin asignar. Defaults: fecha hoy, persona = yo, última cuenta usada (`localStorage`). Para objetivo conjunto solo ofrece cuentas visibles; para personal, solo mis cuentas. Retiro > saldo → mensaje "No hay tanto en este objetivo" y no envía. Asignar > sin asignar → "Esa cuenta tiene ₲ X sin asignar" y no envía. Monto vacío o ≤ 0 → no envía.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implementar. **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat: objetivos y aportes`.

### Task 11: Gastos y saldar

**Files:**
- Create: `src/pantallas/Gastos.tsx`, `src/pantallas/FormGasto.tsx`, `src/pantallas/FormPago.tsx`
- Test: `src/pantallas/Gastos.test.tsx`

**Interfaces:**
- Consumes: `partes`, `saldoEntre`, `totalesPorCategoria`, `totalesPorPersona`, `crearGasto`, `crearPago`.

- [ ] **Step 1: Tests que fallan:**
  - `Gastos` muestra el mes actual con flechas para cambiar de mes, totales por categoría, "Pagaste ₲ X / te corresponde ₲ Y", la lista y los pagos del mes.
  - `FormGasto`: al elegir categoría precarga su `pct_persona1` mostrado como "Vos 60% · <otro> 40%"; se puede cambiar solo para ese gasto; guarda `pct_persona1` aplicado. "Pagó" por defecto = yo, elegible el otro.
  - `FormPago` precarga de/a/monto desde `saldoEntre` y guarda un `pago_saldo`.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implementar. **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat: gastos de la casa y saldar`.

### Task 12: Inicio y Ajustes

**Files:**
- Create: `src/pantallas/Inicio.tsx`, `src/pantallas/Ajustes.tsx`
- Test: `src/pantallas/Inicio.test.tsx`, `src/pantallas/Ajustes.test.tsx`

**Interfaces:**
- Consumes: `avance`, `saldoEntre`, `guardarCategoria`, `useSesion().salir`.

- [ ] **Step 1: Tests que fallan:**
  - `Inicio`: objetivos no archivados (conjuntos primero) con barra y "faltan ₲ X"; tarjeta de gastos con "<nombre> te debe ₲ X" / "Le debés ₲ X a <nombre>" / "Están al día", y botón "Saldar" que abre `FormPago`; ícono a Ajustes.
  - `Ajustes`: lista de categorías con % editable (0–100, entero) y archivar; agregar categoría; cambiar mi nombre; "Salir".
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implementar. **Step 4:** Run → PASS (y `npm test` completo).
- [ ] **Step 5:** Commit `feat: inicio y ajustes`.

### Task 13: Publicación

**Files:**
- Create: `docs/publicar.md`
- Modify: `README.md`

- [ ] **Step 1:** Crear proyecto Supabase (Free), `supabase link`, `supabase db push`, aplicar `seed.sql`; en Auth: signup deshabilitado, OTP 6 dígitos, plantilla de mail en español con `{{ .Token }}`; crear los dos usuarios a mano (Raulo primero → persona 1).
- [ ] **Step 2:** Correr `supabase test db` contra local otra vez → PASS.
- [ ] **Step 3:** Cloudflare Pages conectado al repo de GitHub: build `npm run build`, salida `dist`, variables `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`. En Supabase Auth, URL del sitio = dominio `*.pages.dev`.
- [ ] **Step 4: Verificación manual en iPhone:** abrir en Safari → Compartir → "Agregar a pantalla de inicio" → abrir la app instalada → pedir código → entrar. Cargar una cuenta privada y un objetivo personal con el usuario 1 y confirmar que el usuario 2 no los ve.
- [ ] **Step 5:** `docs/publicar.md` con estos pasos en español para Raulo. Commit `docs: cómo publicar`.
