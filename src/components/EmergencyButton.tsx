import { useCallback, useMemo, useState } from 'react';
import responsesData from '../data/responses.json';
import { createResponseEngine } from '../engine/responseEngine';
import type { ResponseItem } from '../types/response';
import {
  FallingParticles,
  createParticles,
  shouldTriggerCuteEffect,
  type ParticleItem,
} from './FallingParticles';

const responses = responsesData as ResponseItem[];

export function EmergencyButton() {
  const engine = useMemo(() => createResponseEngine(responses), []);
  const [revealedResponse, setRevealedResponse] = useState<ResponseItem | null>(null);
  const [revealKey, setRevealKey] = useState(0);
  const [particles, setParticles] = useState<ParticleItem[]>([]);

  const handlePress = () => {
    const next = engine.nextResponse();
    if (!next.currentResponse) return;

    setRevealedResponse(next.currentResponse);
    setRevealKey((k) => k + 1);

    if (shouldTriggerCuteEffect(next.currentResponse.text)) {
      setParticles(createParticles(Date.now()));
    }
  };

  const handleParticlesDone = useCallback(() => {
    setParticles([]);
  }, []);

  return (
    <main className="plain-stage">
      {particles.length > 0 && (
        <FallingParticles particles={particles} onDone={handleParticlesDone} />
      )}

      <div className="center-stack">
        <button
          type="button"
          className="press-me-button"
          onClick={handlePress}
          disabled={responses.length === 0}
        >
          PRESS ME
        </button>

        {revealedResponse && (
          <div key={revealKey} className="revealed-response" aria-live="polite">
            <p className="revealed-text">{revealedResponse.text}</p>
          </div>
        )}
      </div>
    </main>
  );
}
