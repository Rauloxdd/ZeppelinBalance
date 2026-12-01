-- ZeppelinBalance: avatar y color de perfil. Pegar en Supabase > SQL Editor > Run (una sola vez). Es seguro: solo agrega columnas.

-- Perfil: avatar (emoji) y color propios.
alter table public.perfil
  add column avatar text not null default '🙂' check (char_length(avatar) between 1 and 8),
  add column color text not null default '#7C5CFF' check (color ~ '^#[0-9A-Fa-f]{6}$');

grant update (nombre, avatar, color) on public.perfil to authenticated;