import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { HeroBackground } from './HeroBackground';
import { HeroActions, type HeroRoomMode } from './HeroActions';
import { HeroVisual } from './HeroVisual';

interface HeroSectionProps {
  roomType: HeroRoomMode;
  onRoomTypeChange: (mode: HeroRoomMode) => void;
  roomName: string;
  onRoomNameChange: (value: string) => void;
  roomCode: string;
  onRoomCodeChange: (value: string) => void;
  showJoinForm: boolean;
  onToggleJoinForm: (open: boolean) => void;
  loading: boolean;
  joinError: string | null;
  onCreateRoom: () => void;
  onJoinRoom: (e: React.FormEvent) => void;
}

export function HeroSection({
  roomType,
  onRoomTypeChange,
  roomName,
  onRoomNameChange,
  roomCode,
  onRoomCodeChange,
  showJoinForm,
  onToggleJoinForm,
  loading,
  joinError,
  onCreateRoom,
  onJoinRoom,
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  // One orchestrated GSAP entrance timeline — compositor-only transform/opacity,
  // scoped via gsap.context(), instant skip on prefers-reduced-motion.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.from('[data-hero="headline"]', { y: 20, opacity: 0, duration: 0.58 })
        .from('[data-hero="copy"]', { y: 14, opacity: 0, duration: 0.48 }, '-=0.38')
        .from('[data-hero="actions"]', { y: 12, opacity: 0, duration: 0.46 }, '-=0.34')
        .from(
          '[data-hero="visual"]',
          { y: 22, scale: 0.975, opacity: 0, duration: 0.72, clearProps: 'transform' },
          '-=0.42'
        );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Welcome to Ratri"
      className="relative w-full overflow-hidden -mt-16 pt-16"
    >
      <HeroBackground />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12 sm:pt-12 sm:pb-16 lg:pt-12 lg:pb-16 min-h-[calc(100svh-4.5rem)] flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left editorial column */}
          <div className="lg:col-span-5 space-y-6 lg:space-y-7 text-left">
            <h1
              data-hero="headline"
              className="font-display font-medium tracking-[-0.03em] text-[hsl(var(--text))] leading-[1.06] text-balance"
              style={{ fontSize: 'clamp(2.35rem, 4.6vw, 4.25rem)' }}
            >
              Good nights don’t need the same room.
            </h1>

            <p
              data-hero="copy"
              className="text-[16px] sm:text-[17px] leading-[1.55] text-[hsl(var(--text-secondary))] max-w-[44ch] [text-wrap:pretty]"
            >
              Open a private room in a second and watch videos, listen to music,
              or talk with friends — no signups, no downloads.
            </p>

            <div data-hero="actions">
              <HeroActions
                roomType={roomType}
                onRoomTypeChange={onRoomTypeChange}
                roomName={roomName}
                onRoomNameChange={onRoomNameChange}
                roomCode={roomCode}
                onRoomCodeChange={onRoomCodeChange}
                showJoinForm={showJoinForm}
                onToggleJoinForm={onToggleJoinForm}
                loading={loading}
                joinError={joinError}
                onCreateRoom={onCreateRoom}
                onJoinRoom={onJoinRoom}
              />
            </div>
          </div>

          {/* Right behind-the-player 3D character + interactive room player */}
          <div data-hero="visual" className="lg:col-span-7">
            <HeroVisual
              mode={roomType}
              onModeChange={onRoomTypeChange}
              onTriggerCreate={onCreateRoom}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
