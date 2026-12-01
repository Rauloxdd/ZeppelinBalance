import { useState, type FormEvent } from 'react';
import { supabase } from '../datos/supabase';

export default function Ingreso() {
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [enviado, setEnviado] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
    if (error) setError('Ese mail no tiene acceso');
    else setEnviado(true);
  }

  async function entrar(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const { error } = await supabase.auth.verifyOtp({ email, token, type: 'email' });
    if (error) setError('Código incorrecto o vencido');
  }

  return (
    <main className="ingreso">
      <img src="/logo.png" alt="Zeppelin Systems" style={{ width: '70%', display: 'block', margin: '24px auto 0' }} />`n      <h1 style={{ textAlign: 'center' }}>ZeppelinBalance</h1>
      {!enviado ? (
        <form onSubmit={enviar}>
          <label>Mail<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
          <button type="submit">Enviar código</button>
        </form>
      ) : (
        <form onSubmit={entrar}>
          <p>Te mandamos un código de 6 dígitos a {email}</p>
          <label>Código<input inputMode="numeric" autoComplete="one-time-code" value={token} onChange={(e) => setToken(e.target.value)} required /></label>
          <button type="submit">Entrar</button>
        </form>
      )}
      {error && <p role="alert">{error}</p>}
    </main>
  );
}
