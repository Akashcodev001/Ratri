import { useEffect, useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { SoftAurora } from './SoftAurora';

/**
 * Ratri signature nocturnal atmosphere:
 * Deep obsidian sky with a muted ember-rose and warm tungsten aurora curtain,
 * delicate inline grain texture, and seamless edge fade into page surface.
 * Simplifies automatically on coarse pointers / narrow mobile screens.
 */
export function HeroBackground() {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const [allowMouse, setAllowMouse] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px) and (pointer: fine)');
    const update = () => setAllowMouse(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Static atmospheric fallback (always renders immediately on frame 0) */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{
          background: isLight
            ? 'radial-gradient(ellipse 85% 60% at 68% 18%, rgba(225, 29, 72, 0.08) 0%, rgba(217, 119, 6, 0.05) 38%, rgba(246, 247, 249, 0) 72%)'
            : 'radial-gradient(ellipse 80% 58% at 68% 22%, rgba(225, 29, 72, 0.14) 0%, rgba(180, 83, 9, 0.07) 42%, rgba(13, 16, 23, 0) 74%), radial-gradient(ellipse 65% 48% at 15% 10%, rgba(56, 70, 112, 0.16) 0%, rgba(13, 16, 23, 0) 70%)',
        }}
      />

      {/* WebGL2 ReactBits SoftAurora layer */}
      <div className="absolute inset-0 opacity-90">
        <SoftAurora
          speed={0.26}
          scale={1.55}
          brightness={isLight ? 0.72 : 0.88}
          color1={isLight ? '#e11d48' : '#d62850'}
          color2={isLight ? '#b45309' : '#c27428'}
          noiseFrequency={2.0}
          noiseAmplitude={0.9}
          bandHeight={isLight ? 0.68 : 0.6}
          bandSpread={0.86}
          octaveDecay={0.14}
          layerOffset={0.42}
          spectrum={0}
          tilt={-7}
          enableMouseInteraction={allowMouse}
          mouseInfluence={0.16}
          clickPulse={false}
          intro={true}
          lightMode={isLight}
          opacity={isLight ? 0.22 : 0.34}
        />
      </div>

      {/* Subtle architectural film grain (zero JS, pure inline SVG noise) */}
      <div
        className={isLight ? 'absolute inset-0 opacity-[0.025]' : 'absolute inset-0 opacity-[0.045]'}
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E")`,
          backgroundSize: '180px 180px',
        }}
      />

      {/* Clean bottom horizon dissolve into the page background */}
      <div
        className="absolute inset-x-0 bottom-0 h-44"
        style={{
          background:
            'linear-gradient(to bottom, transparent 0%, hsl(var(--bg) / 0.82) 68%, hsl(var(--bg)) 100%)',
        }}
      />
    </div>
  );
}
