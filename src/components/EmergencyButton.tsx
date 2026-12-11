import { useCallback, useMemo, useState } from 'react';
import anniversaryMessagesData from '../data/anniversary-messages.json';
import responsesData from '../data/responses.json';
import stickersData from '../data/stickers.json';
import {
  getAnniversaryCycleKey,
  getAnniversaryHeadline,
  isAnniversaryToday,
} from '../engine/anniversary';
import {
  createAnniversaryEngine,
  type AnniversaryMessage,
} from '../engine/anniversaryEngine';
import { createResponseEngine } from '../engine/responseEngine';
import { MAX_ACTIVE_STICKERS, createStickerEngine } from '../engine/stickerEngine';
import type { ResponseItem } from '../types/response';
import type { ActiveSticker, StickerItem } from '../types/sticker';
import {
  FallingParticles,
  createParticles,
  shouldTriggerCuteEffect,
  type ParticleItem,
} from './FallingParticles';
import { StickerLayer } from './StickerLayer';

const responses = responsesData as ResponseItem[];
const stickers = stickersData as StickerItem[];
const anniversaryMessages = anniversaryMessagesData as AnniversaryMessage[];

export function EmergencyButton() {
  const engine = useMemo(() => createResponseEngine(responses), []);
  const stickerEngine = useMemo(() => createStickerEngine(stickers), []);
  const anniversaryEngine = useMemo(
    () => createAnniversaryEngine(anniversaryMessages, getAnniversaryCycleKey()),
    [],
  );

  const [revealedText, setRevealedText] = useState<string | null>(null);
  const [anniversaryHeadline, setAnniversaryHeadline] = useState<string | null>(null);
  const [revealKey, setRevealKey] = useState(0);
  const [particles, setParticles] = useState<ParticleItem[]>([]);
  const [activeStickers, setActiveStickers] = useState<ActiveSticker[]>([]);

  const handlePress = () => {
    if (isAnniversaryToday() && anniversaryMessages.length > 0) {
      const next = anniversaryEngine.nextMessage();
      if (!next.currentMessage) return;

      setAnniversaryHeadline(getAnniversaryHeadline());
      setRevealedText(next.currentMessage.text);
      setRevealKey((k) => k + 1);

      if (revealKey === 0 || Math.random() < 0.45) {
        setParticles(createParticles(Date.now()));
      }
      return;
    }

    const next = engine.nextResponse();
    if (!next.currentResponse) return;

    setAnniversaryHeadline(null);
    setRevealedText(next.currentResponse.text);
    setRevealKey((k) => k + 1);

    if (shouldTriggerCuteEffect(next.currentResponse.text)) {
      setParticles(createParticles(Date.now()));
      return;
    }

    const spawned = stickerEngine.maybeTriggerForClick(next.totalClicks);
    if (spawned.length > 0) {
      setActiveStickers((prev) => [...prev, ...spawned].slice(-MAX_ACTIVE_STICKERS));
    }
  };

  const handleParticlesDone = useCallback(() => {
    setParticles([]);
  }, []);

  const handleStickerExpire = useCallback((instanceId: number) => {
    setActiveStickers((prev) => prev.filter((s) => s.instanceId !== instanceId));
  }, []);

  const handleStickerBroken = useCallback(
    (instanceId: number, stickerId: string) => {
      stickerEngine.markBroken(stickerId);
      setActiveStickers((prev) => prev.filter((s) => s.instanceId !== instanceId));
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
          disabled={responses.length === 0 && anniversaryMessages.length === 0}
        >
          PRESS ME
        </button>

        {revealedText && (
          <div
            key={revealKey}
            className={`revealed-response ${anniversaryHeadline ? 'is-anniversary' : ''}`}
            aria-live="polite"
          >
            {anniversaryHeadline && (
              <p className="anniversary-monthly-headline">{anniversaryHeadline} ❤️</p>
            )}
            <p className="revealed-text">{revealedText}</p>
          </div>
        )}
      </div>
    </main>
  );
}
