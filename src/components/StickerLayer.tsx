import { useEffect } from 'react';
import type { ActiveSticker } from '../types/sticker';

interface StickerNodeProps {
  item: ActiveSticker;
  onExpire: (instanceId: number) => void;
  onBroken: (instanceId: number, stickerId: string) => void;
}

function StickerNode({ item, onExpire, onBroken }: StickerNodeProps) {
  useEffect(() => {
    const timer = window.setTimeout(
      () => onExpire(item.instanceId),
      item.durationMs + item.delayMs + 80,
    );
    return () => window.clearTimeout(timer);
  }, [item.instanceId, item.durationMs, item.delayMs, onExpire]);

  return (
    <div
      className="sticker-anchor"
      style={{
        left: `${item.xPercent}%`,
        top: `${item.yPercent}%`,
      }}
    >
      <img
        src={item.sticker.src}
        alt=""
        draggable={false}
        decoding="async"
        className={`sticker-item sticker-anim-${item.animationStyle}`}
        style={
          {
            '--sticker-scale': item.scale,
            '--sticker-rotate': `${item.rotateDeg}deg`,
            animationDuration: `${item.durationMs}ms`,
            animationDelay: `${item.delayMs}ms`,
          } as React.CSSProperties
        }
        onError={() => onBroken(item.instanceId, item.sticker.id)}
      />
    </div>
  );
}

interface StickerLayerProps {
  stickers: ActiveSticker[];
  onExpire: (instanceId: number) => void;
  onBroken: (instanceId: number, stickerId: string) => void;
}

export function StickerLayer({ stickers, onExpire, onBroken }: StickerLayerProps) {
  if (stickers.length === 0) return null;

  return (
    <div className="sticker-layer" aria-hidden="true">
      {stickers.map((item) => (
        <StickerNode
          key={item.instanceId}
          item={item}
          onExpire={onExpire}
          onBroken={onBroken}
        />
      ))}
    </div>
  );
}
