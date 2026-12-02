import { useEffect, useState } from 'react';

export interface ParticleItem {
  id: number;
  symbol: string;
  leftPercent: number;
  durationMs: number;
  delayMs: number;
  driftPx: number;
  sizeRem: number;
}

const CUTE_SYMBOLS = ['🌸', '🌷', '🩷', '🦋', '🌺', '✨'];

const AFFECTIONATE_PATTERN =
  /\b(love|cute|adorable|hug|kiss|baby|babyy|sleepyhead|kittycat|husband|marriage|mylove|sweetheart|forever)\b|[❤️🩷💖💘💌🥰😘]/i;

export function shouldTriggerCuteEffect(text: string): boolean {
  if (!AFFECTIONATE_PATTERN.test(text)) return false;
  // Trigger occasionally (~35% of affectionate messages) so it stays unexpected
  return Math.random() < 0.35;
}

export function createParticles(batchId: number): ParticleItem[] {
  const count = 14;
  return Array.from({ length: count }, (_, i) => ({
    id: batchId * 100 + i,
    symbol: CUTE_SYMBOLS[Math.floor(Math.random() * CUTE_SYMBOLS.length)],
    leftPercent: 6 + Math.random() * 88,
    durationMs: 2200 + Math.random() * 1100,
    delayMs: Math.random() * 350,
    driftPx: (Math.random() - 0.5) * 70,
    sizeRem: 1.05 + Math.random() * 0.55,
  }));
}

interface FallingParticlesProps {
  particles: ParticleItem[];
  onDone: () => void;
}

export function FallingParticles({ particles, onDone }: FallingParticlesProps) {
  const [active, setActive] = useState(true);

  useEffect(() => {
    setActive(true);
    const timer = window.setTimeout(() => {
      setActive(false);
      onDone();
    }, 3600);
    return () => window.clearTimeout(timer);
  }, [particles, onDone]);

  if (!active || particles.length === 0) return null;

  return (
    <div className="particles-layer" aria-hidden="true">
      {particles.map((p) => (
        <span
          key={p.id}
          className="falling-particle"
          style={
            {
              left: `${p.leftPercent}%`,
              fontSize: `${p.sizeRem}rem`,
              animationDuration: `${p.durationMs}ms`,
              animationDelay: `${p.delayMs}ms`,
              '--drift-x': `${p.driftPx}px`,
            } as React.CSSProperties
          }
        >
          {p.symbol}
        </span>
      ))}
    </div>
  );
}
