import { useState } from 'react';

interface AnniversaryBannerProps {
  onCelebrate: () => void;
}

/**
 * Temporary 7-month anniversary wish for Prapti.
 * Self-contained so it can be removed cleanly without affecting core app logic.
 */
export function AnniversaryBanner({ onCelebrate }: AnniversaryBannerProps) {
  const [expanded, setExpanded] = useState(false);

  const handleTap = () => {
    setExpanded((prev) => !prev);
    onCelebrate();
  };

  return (
    <div className="anniversary-wrap">
      <button
        type="button"
        className="anniversary-pill"
        onClick={handleTap}
        aria-expanded={expanded}
      >
        happy 7 months, Prapti ❤️
      </button>

      {expanded && (
        <p className="anniversary-note">
          7 months of bakchodi, sneaky calls &amp; my fav person. love u alott 😭❤️
        </p>
      )}
    </div>
  );
}
