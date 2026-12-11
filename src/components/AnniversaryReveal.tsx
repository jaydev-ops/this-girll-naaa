import { useCallback, useEffect, useState } from 'react';
import { FallingParticles, createParticles, type ParticleItem } from './FallingParticles';

interface AnniversaryRevealProps {
  headline: string;
  letterText: string;
  onClose: () => void;
}

export function AnniversaryReveal({ headline, letterText, onClose }: AnniversaryRevealProps) {
  const [curtainsOpen, setCurtainsOpen] = useState(false);
  const [contentVisible, setContentVisible] = useState(false);
  const [replayCount, setReplayCount] = useState(0);
  const [particles, setParticles] = useState<ParticleItem[]>([]);

  useEffect(() => {
    setCurtainsOpen(false);
    setContentVisible(false);

    const openTimer = window.setTimeout(() => {
      setCurtainsOpen(true);
    }, 60);

    const contentTimer = window.setTimeout(() => {
      setContentVisible(true);
      setParticles(createParticles(Date.now()));
    }, 650);

    return () => {
      window.clearTimeout(openTimer);
      window.clearTimeout(contentTimer);
    };
  }, [replayCount]);

  const handleParticlesDone = useCallback(() => {
    setParticles([]);
  }, []);

  const handleReplay = () => {
    setParticles([]);
    setReplayCount((c) => c + 1);
  };

  return (
    <div
      className="anniversary-stage"
      role="dialog"
      aria-modal="true"
      aria-label="Anniversary surprise"
    >
      {particles.length > 0 && (
        <FallingParticles particles={particles} onDone={handleParticlesDone} />
      )}

      <div className="anniversary-backdrop" aria-hidden="true" />

      <article className={`anniversary-content ${contentVisible ? 'is-visible' : ''}`}>
        <h1 className="anniversary-headline">{headline} ❤️</h1>

        <div className="anniversary-letter-card">
          <p className="anniversary-letter-text">{letterText}</p>
        </div>

        <div className="anniversary-actions">
          <button type="button" className="anniversary-btn" onClick={handleReplay}>
            replay
          </button>
          <button
            type="button"
            className="anniversary-btn anniversary-btn-subtle"
            onClick={onClose}
          >
            back
          </button>
        </div>
      </article>

      <div
        className={`curtain-container ${curtainsOpen ? 'is-open' : ''}`}
        aria-hidden="true"
      >
        <div className="curtain-valance" />
        <div className="curtain-panel curtain-left" />
        <div className="curtain-panel curtain-right" />
      </div>
    </div>
  );
}
