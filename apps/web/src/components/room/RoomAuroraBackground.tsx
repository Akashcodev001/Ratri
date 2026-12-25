import { SoftAurora } from '../hero/SoftAurora';
import type { RoomTheme } from './roomThemes';

interface RoomAuroraBackgroundProps {
  theme: RoomTheme;
}

/**
 * Outer ambient flowing silk-wave aurora backdrop for the Ratri room,
 * powered by ReactBits SoftAurora (WebGL2 shader) and tinted dynamically
 * by the active room theme (Ratri Pink / Aurora Blue / Neon Purple / Cyber Green).
 * GPU-only, pointer-events-none, and automatically paused on prefers-reduced-motion.
 */
export function RoomAuroraBackground({ theme }: RoomAuroraBackgroundProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden z-0 bg-[#080A0F]"
    >
      {/* ReactBits SoftAurora silk-wave glow sweeping along the lower edge */}
      <div className="absolute inset-0">
        <SoftAurora
          color1={theme.auroraColor1}
          color2={theme.auroraColor2}
          speed={0.34}
          scale={1.3}
          brightness={1.1}
          noiseFrequency={1.55}
          noiseAmplitude={0.58}
          bandHeight={-0.38}
          bandSpread={0.72}
          octaveDecay={0.44}
          layerOffset={0.36}
          colorSpeed={0.38}
          tilt={-0.05}
          enableMouseInteraction={false}
          clickPulse={false}
          intro={false}
          opacity={0.92}
        />
      </div>

      {/* Subtle corner vignette so the room chrome stays high-contrast while aurora glows cleanly */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 88% 72% at 50% 34%, rgba(8,10,15,0.44) 0%, rgba(8,10,15,0.72) 100%)',
        }}
      />
    </div>
  );
}
