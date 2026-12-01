import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { supabase } from '../datos/supabase';
import type { Perfil } from '../dominio/tipos';

interface Sesion { usuario: Perfil | null; otro: Perfil | null; cargando: boolean; haySesion: boolean; error: string | null; salir(): Promise<void> }
const Ctx = createContext<Sesion>({ usuario: null, otro: null, cargando: true, haySesion: false, error: null, salir: async () => {} });
export const useSesion = () => useContext(Ctx);

export function SesionProvider({ children }: { children: ReactNode }) {
  const [userId, setUserId] = useState<string | null>(null);
  const [perfiles, setPerfiles] = useState<Perfil[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUserId(data.session?.user.id ?? null);
      if (!data.session) setCargando(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_e, s) => {
      setUserId(s?.user.id ?? null);
      if (!s) { setPerfiles([]); setCargando(false); }
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!userId) return;
    supabase.from('perfil').select('*').order('orden').then(({ data, error }) => {
      setError(error ? error.message : null);
      setPerfiles((data ?? []) as Perfil[]);
      setCargando(false);
    });
  }, [userId]);

  const usuario = perfiles.find((p) => p.id === userId) ?? null;
  const otro = perfiles.find((p) => p.id !== userId) ?? null;
  return (
    <Ctx.Provider value={{ usuario, otro, cargando, haySesion: userId !== null, error, salir: async () => { await supabase.auth.signOut(); } }}>
      {children}
    </Ctx.Provider>
  );
}
