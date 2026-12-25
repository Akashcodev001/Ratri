import { useCallback, useRef } from 'react';
import {
  BehindPlayerCharacter3D,
  type MotionSyncPayload,
} from '../character/BehindPlayerCharacter3D';
import { PlayerEdgeGrips } from '../character/PlayerEdgeGrips';
import { HeroRatriPlayer } from './HeroRatriPlayer';
import type { HeroRoomMode } from './HeroActions';

interface HeroVisualProps {
  mode: HeroRoomMode;
  onModeChange?: (mode: HeroRoomMode) => void;
  onTriggerCreate?: () => void;
}

const MODE_ACCENT: Record<HeroRoomMode, string> = {
  watch: '#F5365D',
  talk: '#20C997',
  chill: '#8B5CF6',
};

/**
 * Behind-the-player 3D mascot holding the real interactive Ratri Room Player.
 * Both the 3D character and the held player + gripping hands share ONE unified
 * breathing & pointer-parallax loop (`onMotionFrame` -> direct GPU transform,
 * zero React re-renders) so the hands and tablet always move physically together.
 */
export function HeroVisual({ mode, onModeChange, onTriggerCreate }: HeroVisualProps) {
  const accent = MODE_ACCENT[mode];
  const heldUnitRef = useRef<HTMLDivElement>(null);

  const handleMotionFrame = useCallback((m: MotionSyncPayload) => {
    const el = heldUnitRef.current;
    if (!el) return;
    el.style.transform = `translate3d(${m.shiftX.toFixed(2)}px, ${(m.breatheY + m.shiftY).toFixed(2)}px, 0)`;
  }, []);

  return (
    <div className="relative w-full overflow-visible">
      {/* Subtle atmospheric aura behind the mascot & tablet */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-6 -inset-y-6 rounded-full blur-3xl opacity-50 -z-10"
        style={{
          background: `radial-gradient(ellipse 58% 52% at 50% 44%, color-mix(in srgb, ${accent} 32%, transparent) 0%, rgba(16,14,26,0) 72%)`,
        }}
      />

      {/* Layered Holding Stage */}
      <div className="relative w-full pt-[144px] sm:pt-[168px] md:pt-[176px] lg:pt-[172px] xl:pt-[182px] pb-10 sm:pb-14 overflow-visible">
        {/* Back Layer (z-0): Custom stylized 3D mascot behind the player */}
        <div className="pointer-events-none absolute inset-x-[-10%] top-[-18px] sm:top-[-24px] bottom-[-22px] sm:bottom-[-28px] z-0">
          <BehindPlayerCharacter3D
            variant="hero"
            accentColor={accent}
            className="w-full h-full"
            onMotionFrame={handleMotionFrame}
          />
        </div>

        {/* Synchronized Held Unit: Medium Player Tablet (z-10) + Gripping Hands (z-20) */}
        <div
          ref={heldUnitRef}
          className="relative z-10 w-[88%] sm:w-[82%] max-w-[600px] mx-auto overflow-visible will-change-transform"
        >
          <HeroRatriPlayer
            mode={mode}
            onModeChange={onModeChange}
            onTriggerCreate={onTriggerCreate}
          />
          <PlayerEdgeGrips accentColor={accent} size="hero" />
        </div>
      </div>
    </div>
  );
}
