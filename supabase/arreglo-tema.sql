-- ZeppelinBalance: tema visual por persona. Pegar en Supabase > SQL Editor > Run (una sola vez). Es seguro: solo agrega una columna.

-- Perfil: tema visual elegido por cada persona.
alter table public.perfil
  add column tema text not null default 'masculino' check (tema in ('femenino', 'masculino'));

grant update (nombre, avatar, color, tema) on public.perfil to authenticated;