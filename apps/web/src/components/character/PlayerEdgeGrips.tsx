import type { CSSProperties } from 'react';
import mascotHandLeft from '../../assets/mascot-hand-left.png';

interface PlayerEdgeGripsProps {
  accentColor?: string;
  size?: 'hero' | 'room';
}

/**
 * Real 3D-rendered Pixar-style cartoon gripping hands (matte clay peach skin
 * matched to the custom mascot, transparent RGBA PNG with green despill)
 * locked strictly to the outer left & right bezel edges (`z-20`,
 * `pointer-events-none`) so zero pixels block playable controls or media.
 */
export function PlayerEdgeGrips({
  accentColor = '#F5365D',
  size = 'hero',
}: PlayerEdgeGripsProps) {
  const wClass =
    size === 'hero'
      ? 'w-[54px] sm:w-[68px] md:w-[76px]'
      : 'w-[44px] sm:w-[56px] lg:w-[68px]';
  const leftPos =
    size === 'hero'
      ? '-left-[32px] sm:-left-[42px] md:-left-[46px]'
      : '-left-[26px] sm:-left-[34px] lg:-left-[42px]';
  const rightPos =
    size === 'hero'
      ? '-right-[32px] sm:-right-[42px] md:-right-[46px]'
      : '-right-[26px] sm:-right-[34px] lg:-right-[42px]';

  // Soft studio ambient occlusion cast onto the dark glass tablet bezel + faint accent rim glow
  const handStyle: CSSProperties = {
    filter: `drop-shadow(3px 5px 6px rgba(0, 0, 0, 0.62)) drop-shadow(0 0 10px color-mix(in srgb, ${accentColor} 14%, transparent))`,
  };

  return (
    <>
      <div
        aria-hidden="true"
        className={`pointer-events-none select-none absolute top-[54%] -translate-y-1/2 z-20 ${leftPos} ${wClass}`}
      >
        <img
          src={mascotHandLeft}
          alt=""
          draggable={false}
          style={handStyle}
          className="w-full h-auto block object-contain -rotate-[4deg]"
        />
      </div>
      <div
        aria-hidden="true"
        className={`pointer-events-none select-none absolute top-[54%] -translate-y-1/2 z-20 ${rightPos} ${wClass}`}
      >
        <img
          src={mascotHandLeft}
          alt=""
          draggable={false}
          style={handStyle}
          className="w-full h-auto block object-contain -scale-x-100 rotate-[4deg]"
        />
      </div>
    </>
  );
}
