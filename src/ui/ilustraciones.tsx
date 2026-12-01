import type { Tema } from '../tema/tema';

const base = { viewBox: '0 0 64 64', fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round', strokeWidth: 3, stroke: 'var(--ink)' } as const;
const ocultar = { 'aria-hidden': true } as const;

export function Gato({ tamano = 56, decorativo = false }: { tamano?: number; decorativo?: boolean }) {
  return (
    <svg {...base} width={tamano} height={tamano} {...(decorativo ? ocultar : { role: 'img', 'aria-label': 'Gatito' })}>
      <path d="M13 27 14 8 29 17M51 27 50 8 35 17" fill="var(--surface)" />
      <path d="M16 22 17 13 24 17M48 22 47 13 40 17" fill="var(--accent)" stroke="none" opacity=".6" />
      <ellipse cx="32" cy="37" rx="22" ry="19" fill="var(--surface)" />
      <circle cx="23" cy="36" r="4.2" fill="var(--ink)" /><circle cx="41" cy="36" r="4.2" fill="var(--ink)" />
      <circle cx="24.6" cy="34.4" r="1.5" fill="#FFFFFF" stroke="none" /><circle cx="42.6" cy="34.4" r="1.5" fill="#FFFFFF" stroke="none" />
      <path d="M30.5 41.5h3L32 43z" fill="var(--accent)" stroke="var(--accent)" strokeWidth={2} />
      <path d="M32 43.5q-2.5 3.5-5 1.5M32 43.5q2.5 3.5 5 1.5" strokeWidth={2} />
      <circle cx="15.5" cy="42" r="3.6" fill="var(--accent)" stroke="none" opacity=".55" /><circle cx="48.5" cy="42" r="3.6" fill="var(--accent)" stroke="none" opacity=".55" />
      <path d="M6 40l9 1.5M6 46l9-1M58 40l-9 1.5M58 46l-9-1" strokeWidth={1.8} />
      <path d="M44 12 54 6 52 18zM44 12 34 6 36 18z" fill="var(--accent)" strokeWidth={2} /><circle cx="44" cy="12" r="3" fill="var(--surface)" strokeWidth={2} />
    </svg>
  );
}

export function Estrella({ tamano = 30, color = '#FFE08A' }: { tamano?: number; color?: string }) {
  return (
    <svg {...base} width={tamano} height={tamano} {...ocultar}>
      <path d="M32 6l7.5 17 18.5 2-13.8 12.6L48 56 32 46.6 16 56l3.8-18.4L6 25l18.5-2z" fill={color} strokeWidth={2.5} />
    </svg>
  );
}

export function Flor({ tamano = 40, color = 'var(--accent)' }: { tamano?: number; color?: string }) {
  const petalos = [0, 72, 144, 216, 288].map((a) => {
    const r = (a * Math.PI) / 180;
    return <circle key={a} cx={32 + 13 * Math.sin(r)} cy={30 - 13 * Math.cos(r)} r="9" fill={color} stroke="var(--ink)" strokeWidth={2.5} />;
  });
  return (
    <svg {...base} width={tamano} height={tamano} {...ocultar}>
      <path d="M32 40v20M32 52q-8-2-10-8M32 56q8-2 10-8" strokeWidth={2.5} />
      {petalos}
      <circle cx="32" cy="30" r="6.5" fill="#FFD166" stroke="var(--ink)" strokeWidth={2.5} />
    </svg>
  );
}

export function Corazon({ tamano = 28 }: { tamano?: number }) {
  return (
    <svg {...base} width={tamano} height={tamano} {...ocultar}>
      <path d="M32 54C8 38 8 18 20 14c6-2 10 2 12 6 2-4 6-8 12-6 12 4 12 24-12 40z" fill="var(--accent)" strokeWidth={2.5} />
    </svg>
  );
}

export function Calavera({ tamano = 56, decorativo = false }: { tamano?: number; decorativo?: boolean }) {
  return (
    <svg {...base} width={tamano} height={tamano} {...(decorativo ? ocultar : { role: 'img', 'aria-label': 'Calavera' })}>
      <path d="M32 6C16 6 8 18 10 30c1 6 5 8 7 10v10h30V40c2-2 6-4 7-10C56 18 48 6 32 6z" fill="var(--surface)" />
      <circle cx="23" cy="29" r="6" fill="var(--ink)" /><circle cx="41" cy="29" r="6" fill="var(--ink)" />
      <path d="M32 36l-4 7h8z" fill="var(--ink)" /><path d="M24 50v-6M32 50v-6M40 50v-6" strokeWidth={2.5} />
    </svg>
  );
}

export function Revolver({ tamano = 56 }: { tamano?: number }) {
  return (
    <svg {...base} width={tamano} height={tamano} {...ocultar}>
      <rect x="3" y="17" width="42" height="10" rx="2" fill="var(--surface)" />
      <rect x="36" y="15" width="19" height="19" rx="4" fill="var(--surface)" />
      <circle cx="42" cy="24" r="6" fill="var(--accent)" />
      <path d="M46 34l10 0-4 21H42zM36 34q-1 8-8 8" fill="var(--surface)" />
    </svg>
  );
}

export function AgujeroBala({ tamano = 36 }: { tamano?: number }) {
  return (
    <svg {...base} width={tamano} height={tamano} {...ocultar}>
      <circle cx="32" cy="32" r="6" fill="var(--ink)" /><circle cx="32" cy="32" r="12" strokeWidth={2} />
      <path d="M32 6v14M32 44v14M6 32h14M44 32h14M14 14l8 8M42 42l8 8M50 14l-8 8M22 42l-8 8" strokeWidth={2} />
    </svg>
  );
}

export function Ancla({ tamano = 40 }: { tamano?: number }) {
  return (
    <svg {...base} width={tamano} height={tamano} {...ocultar}>
      <circle cx="32" cy="10" r="4.5" /><path d="M32 15v40M22 24h20M12 40c3 15 37 15 40 0M12 40l-5 6M52 40l5 6" />
    </svg>
  );
}

export function Cinta({ texto }: { texto: string }) {
  return (
    <svg viewBox="0 0 220 40" width="100%" height="40" role="img" aria-label={texto} className="cinta">
      <path d="M4 8h30l8 6h136l8-6h30l-10 12 10 12h-30l-8-6H42l-8 6H4l10-12z" fill="var(--accent)" stroke="var(--ink)" strokeWidth={2.5} strokeLinejoin="round" />
      <text x="110" y="25" textAnchor="middle" fontSize="16" fill="var(--accent-ink)" fontFamily="var(--titulos)" letterSpacing="1.5">{texto}</text>
    </svg>
  );
}

export function Mascota({ tema, tamano = 56 }: { tema: Tema; tamano?: number }) {
  if (tema === 'femenino') return <Gato tamano={tamano} />;
  if (tema === 'masculino') return <Calavera tamano={tamano} />;
  return null;
}

/** Dibujitos de fondo para las tarjetas grandes. Son solo decoración. */
export function Decoracion({ tema }: { tema: Tema }) {
  if (tema === 'femenino') {
    return (
      <span className="decoracion" aria-hidden="true">
        <span className="d1"><Flor tamano={46} /></span>
        <span className="d2"><Estrella tamano={32} /></span>
        <span className="d3"><Corazon tamano={24} /></span>
        <span className="d4"><Gato tamano={46} decorativo /></span>
        <span className="d6"><Estrella tamano={20} color="#C9B5FF" /></span>
      </span>
    );
  }  if (tema === 'masculino') {
    return (
      <span className="decoracion" aria-hidden="true">
        <span className="d1"><Revolver tamano={52} /></span>
        <span className="d2"><AgujeroBala tamano={34} /></span>
        <span className="d3"><AgujeroBala tamano={22} /></span>
        <span className="d4"><Ancla tamano={40} /></span>
      </span>
    );
  }
  return null;
}