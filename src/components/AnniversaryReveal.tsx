import { useCallback, useEffect, useState } from 'react';
import { FallingParticles, createParticles, type ParticleItem } from './FallingParticles';

const ANNIVERSARY_LETTER =
  "happy anniversary babyyyy 😭❤️ idkk how to explain how happy and grateful i am to have u in my life praptiii like genuinelyy having u around has made my life so much more beautiful in ways i probably don't even realise every little conversation every stupid joke every random moment and every memory we've made means so much to meee i love having u as my person and i hope u know how special u are to me thank you for loving me for caring for me and for making even the most ordinary days feel special i want to keep making memories with u annoying u making u laugh listening to ur endless bakbak and loving u in every little way i can i am so so lucky that it's youuu and if i had to choose all over again i'd still choose u every single time i love youuu so fucking muchhh my babyyyy muah muah muahhhhh 😭❤️";

interface AnniversaryRevealProps {
  onClose: () => void;
}

export function AnniversaryReveal({ onClose }: AnniversaryRevealProps) {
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
        <h1 className="anniversary-headline">happy anniversary my love ❤️</h1>

        <div className="anniversary-letter-card">
          <p className="anniversary-letter-text">{ANNIVERSARY_LETTER}</p>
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
