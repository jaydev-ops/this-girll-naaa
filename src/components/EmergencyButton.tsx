import { useCallback, useMemo, useState } from 'react';
import responsesData from '../data/responses.json';
import stickersData from '../data/stickers.json';
import { isAnniversaryToday } from '../engine/anniversary';
import { createResponseEngine } from '../engine/responseEngine';
import { MAX_ACTIVE_STICKERS, createStickerEngine } from '../engine/stickerEngine';
import type { ResponseItem } from '../types/response';
import type { ActiveSticker, StickerItem } from '../types/sticker';
import { AnniversaryReveal } from './AnniversaryReveal';
import {
  MAX_ACTIVE_STICKERS,
  createStickerEngine,
} from "../engine/stickerEngine";
import type { ResponseItem } from "../types/response";
import type { ActiveSticker, StickerItem } from "../types/sticker";
import {
  FallingParticles,
  createParticles,
  shouldTriggerCuteEffect,
  type ParticleItem,
} from "./FallingParticles";
import { StickerLayer } from "./StickerLayer";

const responses = responsesData as ResponseItem[];
const stickers = stickersData as StickerItem[];

export function EmergencyButton() {
  const engine = useMemo(() => createResponseEngine(responses), []);
  const stickerEngine = useMemo(() => createStickerEngine(stickers), []);

  const [revealedResponse, setRevealedResponse] = useState<ResponseItem | null>(
    null,
  );
  const [revealKey, setRevealKey] = useState(0);
  const [particles, setParticles] = useState<ParticleItem[]>([]);
  const [activeStickers, setActiveStickers] = useState<ActiveSticker[]>([]);
  const [showAnniversary, setShowAnniversary] = useState(false);

  const handlePress = () => {
    if (isAnniversaryToday()) {
      setShowAnniversary(true);
      return;
    }

    const next = engine.nextResponse();
    if (!next.currentResponse) return;

    setRevealedResponse(next.currentResponse);
    setRevealKey((k) => k + 1);

    if (shouldTriggerCuteEffect(next.currentResponse.text)) {
      setParticles(createParticles(Date.now()));
      return;
    }

    const spawned = stickerEngine.maybeTriggerForClick(next.totalClicks);
    if (spawned.length > 0) {
      setActiveStickers((prev) =>
        [...prev, ...spawned].slice(-MAX_ACTIVE_STICKERS),
      );
    }
  };

  const handleParticlesDone = useCallback(() => {
    setParticles([]);
  }, []);

  const handleStickerExpire = useCallback((instanceId: number) => {
    setActiveStickers((prev) =>
      prev.filter((s) => s.instanceId !== instanceId),
    );
  }, []);

  const handleStickerBroken = useCallback(
    (instanceId: number, stickerId: string) => {
      stickerEngine.markBroken(stickerId);
      setActiveStickers((prev) =>
        prev.filter((s) => s.instanceId !== instanceId),
      );
    },
    [stickerEngine],
  );

  return (
    <main className="plain-stage">
      {particles.length > 0 && (
        <FallingParticles particles={particles} onDone={handleParticlesDone} />
      )}

      {activeStickers.length > 0 && (
        <StickerLayer
          stickers={activeStickers}
          onExpire={handleStickerExpire}
          onBroken={handleStickerBroken}
        />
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

      {showAnniversary && (
        <AnniversaryReveal onClose={() => setShowAnniversary(false)} />
      )}
    </main>
  );
}
