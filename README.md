# Ahorro y gastos

PWA para dos personas: objetivos de ahorro (conjuntos y personales privados), dónde está la plata y reparto de gastos de la casa. Montos en guaraníes.

Stack: Vite + React + TypeScript, Supabase (Postgres + Auth + RLS), Cloudflare Pages.

- `npm run dev`: desarrollo
- `npm test`: tests de la app
- `npm run build`: build de producción
- `npx supabase start` + `npx supabase test db`: base local y tests de privacidad (requiere Docker)

Diseño: `docs/superpowers/specs/`. Plan: `docs/superpowers/plans/`. Cómo publicar: `docs/publicar.md`.

Para probar con la base local: copiá `.env.example` a `.env.local` y completá `VITE_SUPABASE_URL=http://127.0.0.1:54321` y la clave publicable que imprime `npx supabase status`.