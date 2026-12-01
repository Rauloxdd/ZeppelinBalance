import { useState, type FormEvent } from 'react';
import { supabase } from '../datos/supabase';

export default function Ingreso() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function entrar(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setError('Mail o contraseña incorrectos');
  }

  return (
    <main className="ingreso">
      <img src="/logo.png" alt="Zeppelin Systems" style={{ width: '70%', display: 'block', margin: '24px auto 0' }} />
      <h1 style={{ textAlign: 'center' }}>ZeppelinBalance</h1>
      <form onSubmit={entrar}>
        <label>Mail<input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
        <label>Contraseña<input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
        <button type="submit">Entrar</button>
      </form>
      {error && <p className="error" role="alert">{error}</p>}
    </main>
  );
}