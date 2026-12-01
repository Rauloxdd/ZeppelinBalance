# Cómo publicar la app (gratis)

Todo esto se hace una sola vez. Necesitás una cuenta de GitHub (ya tenés), una de Supabase y una de Cloudflare. Los tres planes gratuitos alcanzan.

## 1. Base de datos en Supabase

1. Entrá a https://supabase.com, creá una cuenta y un proyecto nuevo (plan **Free**). Elegí una región cercana (São Paulo) y guardá la contraseña de la base.
2. En la carpeta del proyecto, en PowerShell:
   ```powershell
   npx supabase login
   npx supabase link --project-ref TU_PROJECT_REF
   npx supabase db push
   ```
   (`TU_PROJECT_REF` está en la URL del panel: `https://supabase.com/dashboard/project/<ESTE_VALOR>`.)
3. Cargá las categorías de arranque: en el panel, **SQL Editor**, pegá el contenido de `supabase/seed.sql` y ejecutalo.
4. **Authentication → Sign In / Providers**: dejá activado **Email**, desactivá **Allow new users to sign up** (registro cerrado) y desactivá **Confirm email** (los usuarios los creás vos).
5. **Authentication → Users → Add user → Create new user**: creá **primero tu usuario** (tu mail y una contraseña, con "Auto Confirm User") y **después el de tu amiga**. El primero queda como persona 1 y la segunda como persona 2 (el orden importa para los porcentajes de reparto). Un tercero va a ser rechazado. Cada uno entra a la app con ese mail y esa contraseña.
6. (No hace falta configurar mails: la app usa mail y contraseña.)7. **Project Settings → API**: copiá la **Project URL** y la clave **anon / publishable**. No uses nunca la clave `service_role` en la app.

## 2. Publicar la app en Cloudflare Pages

1. Subí el proyecto a un repositorio de GitHub (privado está bien).
2. En https://dash.cloudflare.com → **Workers & Pages → Create → Pages → Connect to Git**, elegí el repo.
3. Configuración de build:
   - Framework: **Vite** (o ninguno)
   - Build command: `npm run build`
   - Output directory: `dist`
   - Variables de entorno: `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` (los valores del paso 1.7)
4. Cuando termine, Cloudflare te da una dirección `https://algo.pages.dev`. Copiala y pegala en Supabase: **Authentication → URL Configuration → Site URL**.
5. Para que las pantallas internas funcionen al recargar, el repo incluye `wrangler.jsonc` con el fallback de aplicación de una sola página. No agregues un archivo `_redirects`: en Cloudflare provoca un bucle y el deploy falla.

## 3. Probar en el iPhone

1. Abrí la dirección `*.pages.dev` en **Safari**.
2. **Compartir → Agregar a pantalla de inicio**.
3. Abrí la app desde el ícono: pedí el código con tu mail, escribilo y entrá.
4. Con tu usuario, cargá una **cuenta privada** y un **objetivo personal**. Entrá con el usuario de tu amiga y confirmá que **no los ve**.

## Probar todo en tu PC (opcional)

Con Docker Desktop andando:

```powershell
npx supabase start
npx supabase test db     # tests de privacidad
npm test                 # tests de la app
npm run dev              # la app en http://localhost:5173
```