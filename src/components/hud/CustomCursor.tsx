import { useEffect, useState } from 'react';
import { SparkleBurst } from '../../types/studio';

interface CustomCursorProps {
  bursts: SparkleBurst[];
  reducedMotion: boolean;
}

export function CustomCursor({ bursts, reducedMotion }: CustomCursorProps) {
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [isPointerFine, setIsPointerFine] = useState(false);
  const [pressing, setPressing] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)');
    setIsPointerFine(mq.matches);
    const onMove = (e: MouseEvent) => setPos({ x: e.clientX, y: e.clientY });
    const onDown = () => setPressing(true);
    const onUp = () => setPressing(false);

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
    };
  }, []);

  if (!isPointerFine || reducedMotion) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[100] overflow-hidden">
      {/* Click Sparkle Ripples */}
      {bursts.map((burst) => (
        <span
          key={burst.id}
          style={{ left: burst.x, top: burst.y }}
          className="absolute -translate-x-1/2 -translate-y-1/2"
        >
          <span className="block h-16 w-16 animate-ping rounded-full border border-cyan-300/70 bg-cyan-400/15" />
          <span className="absolute inset-2 animate-pulse rounded-full bg-fuchsia-400/25 blur-sm" />
        </span>
      ))}

      {/* Glowing Cyan Vector Cursor matching frame_10 / frame_14 / frame_20 */}
      <div
        style={{
          transform: `translate3d(${pos.x}px, ${pos.y}px, 0) scale(${pressing ? 0.88 : 1})`,
        }}
        className="absolute left-0 top-0 transition-transform duration-75 ease-out"
      >
        <svg
          width="30"
          height="32"
          viewBox="0 0 28 30"
          fill="none"
          className="-translate-x-[3px] -translate-y-[3px] drop-shadow-[0_0_8px_rgba(56,232,255,0.95)]"
        >
          <path
            d="M3 2L24 13.5L13.5 16.5L10.5 27L3 2Z"
            fill="rgba(8, 16, 30, 0.72)"
            stroke="#67e8f9"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}
