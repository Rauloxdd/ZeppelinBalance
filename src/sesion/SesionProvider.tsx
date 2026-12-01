import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { supabase } from '../datos/supabase';
import type { Perfil } from '../dominio/tipos';

interface Sesion { usuario: Perfil | null; otro: Perfil | null; cargando: boolean; salir(): Promise<void> }
const Ctx = createContext<Sesion>({ usuario: null, otro: null, cargando: true, salir: async () => {} });
export const useSesion = () => useContext(Ctx);

export function SesionProvider({ children }: { children: ReactNode }) {
  const [userId, setUserId] = useState<string | null>(null);
  const [perfiles, setPerfiles] = useState<Perfil[]>([]);
  const [cargando, setCargando] = useState(true);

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
    supabase.from('perfil').select('*').order('orden').then(({ data }) => {
      setPerfiles((data ?? []) as Perfil[]);
      setCargando(false);
    });
  }, [userId]);

  const usuario = perfiles.find((p) => p.id === userId) ?? null;
  const otro = perfiles.find((p) => p.id !== userId) ?? null;
  return (
    <Ctx.Provider value={{ usuario, otro, cargando, salir: async () => { await supabase.auth.signOut(); } }}>
      {children}
    </Ctx.Provider>
  );
}
