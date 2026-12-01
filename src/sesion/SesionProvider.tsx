import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { supabase } from '../datos/supabase';
import type { Perfil } from '../dominio/tipos';
import { aplicarTema } from '../tema/tema';

interface Sesion { usuario: Perfil | null; otro: Perfil | null; cargando: boolean; haySesion: boolean; error: string | null; salir(): Promise<void>; recargar(): Promise<void> }
const Ctx = createContext<Sesion>({ usuario: null, otro: null, cargando: true, haySesion: false, error: null, salir: async () => {}, recargar: async () => {} });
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

  const cargarPerfiles = useCallback(async () => {
    const { data, error } = await supabase.from('perfil').select('*').order('orden');
    setError(error ? error.message : null);
    setPerfiles((data ?? []) as Perfil[]);
    setCargando(false);
  }, []);

  useEffect(() => {
    if (userId) void cargarPerfiles();
  }, [userId, cargarPerfiles]);
  const usuario = perfiles.find((p) => p.id === userId) ?? null;
  useEffect(() => { if (usuario) aplicarTema(usuario.tema); }, [usuario]);
  const otro = perfiles.find((p) => p.id !== userId) ?? null;
  return (
    <Ctx.Provider value={{ usuario, otro, cargando, haySesion: userId !== null, error, recargar: cargarPerfiles, salir: async () => { await supabase.auth.signOut(); } }}>
      {children}
    </Ctx.Provider>
  );
}
