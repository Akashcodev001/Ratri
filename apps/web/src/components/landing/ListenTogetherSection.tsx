import { useState } from 'react';
import { ArrowRight, CheckCircle2, Disc3, Headphones } from 'lucide-react';
import { Input } from '../ui/input';
import voiceSceneImg from '../../assets/ratri-voice-scene.webp';

const MOODS = [
  'Late-night lofi',
  'Indie acoustic',
  'Synthwave',
  'Instrumental focus',
  'Rain & ambient',
];

/**
 * Section 3 — Listen Together.
 * Light mode: warm ivory surface with crisp white bordered card.
 * Dark mode: cohesive deep charcoal studio surface with elevated slate card.
 */
export function ListenTogetherSection() {
  const [notifyEmail, setNotifyEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifyEmail.trim()) return;
    setSubscribed(true);
    setNotifyEmail('');
  };

  return (
    <section
      aria-labelledby="listen-together-heading"
      className="w-full bg-[#F6F5F1] dark:bg-[#0E121B] text-[#0D1017] dark:text-[#F4F5F8] border-b border-[#E5E2DC] dark:border-white/[0.06]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
        <div
          data-reveal
          className="rounded-3xl bg-[#FFFFFF] dark:bg-[#131824] border border-[#DFDCD5] dark:border-white/[0.08] overflow-hidden shadow-[0_24px_60px_-36px_rgba(15,23,42,0.16)] dark:shadow-[0_36px_88px_-36px_rgba(0,0,0,0.82)]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Atmospheric dark audio visual */}
            <div className="lg:col-span-6 relative min-h-[280px] sm:min-h-[360px] lg:min-h-[480px] bg-[#131110]">
              <img
                data-reveal-media
                src={voiceSceneImg}
                loading="lazy"
                decoding="async"
                alt="Matte black headphones beside a warm brass lamp and rain-streaked night window"
                className="w-full h-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(19,17,16,0.08) 0%, rgba(19,17,16,0.78) 100%)',
                }}
              />
              <div className="absolute left-6 bottom-6 right-6 flex items-end justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white/15 border border-white/20 backdrop-blur-md flex items-center justify-center shrink-0">
                    <Disc3 className="w-5 h-5 text-amber-300" strokeWidth={1.6} aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-[14px] font-medium text-white">Shared listening queue</p>
                    <p className="text-[12px] text-neutral-200">Coming soon to Ratri rooms</p>
                  </div>
                </div>
                <div className="flex items-end gap-1 h-5 shrink-0" aria-hidden="true">
                  <span className="w-[3px] h-2.5 rounded-full bg-amber-300/80" />
                  <span className="w-[3px] h-5 rounded-full bg-amber-300" />
                  <span className="w-[3px] h-3.5 rounded-full bg-amber-300/85" />
                  <span className="w-[3px] h-4 rounded-full bg-amber-300/90" />
                </div>
              </div>
            </div>

            {/* Editorial content + waitlist */}
            <div className="lg:col-span-6 p-7 sm:p-10 lg:p-14 flex flex-col justify-between gap-8">
              <div className="space-y-5">
                <div className="inline-flex items-center gap-2 text-[13px] font-medium text-[#B45309] dark:text-amber-300">
                  <Headphones className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>Music lounges · Coming soon</span>
                </div>

                <h2
                  id="listen-together-heading"
                  className="font-display font-medium tracking-[-0.03em] text-[#0D1017] dark:text-white leading-[1.08] text-balance"
                  style={{ fontSize: 'clamp(1.85rem, 3vw, 2.65rem)' }}
                >
                  Listen to the same track, at the same second.
                </h2>

                <p className="text-[15px] sm:text-[16px] leading-[1.6] text-[#4B5563] dark:text-[#A8B0BE] max-w-[46ch] [text-wrap:pretty]">
                  Dedicated music lounges are in development so you can build
                  collaborative queues, sync every beat across the room, and keep
                  talking gently over the mix.
                </p>

                <div className="flex flex-wrap gap-2 pt-1">
                  {MOODS.map((mood) => (
                    <span
                      key={mood}
                      className="px-3 py-1 rounded-full border border-[#E5E2DC] dark:border-white/[0.1] bg-[#F7F5F2] dark:bg-white/[0.04] text-[12px] text-[#374151] dark:text-[#CBD2DF]"
                    >
                      {mood}
                    </span>
                  ))}
                </div>
              </div>

              <div className="border-t border-[#E5E7EB] dark:border-white/[0.08] pt-6 space-y-3">
                <p className="text-[14px] font-medium text-[#0D1017] dark:text-white">
                  Get early access when music lounges open
                </p>

                {subscribed ? (
                  <div
                    role="status"
                    className="flex items-center gap-2.5 p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-400/25 text-emerald-900 dark:text-emerald-200 text-[13px] font-medium"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    <span>You are on the early access list. We will reach out when beta opens.</span>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
                    <div className="flex-1">
                      <label htmlFor="music-waitlist-email" className="sr-only">
                        Email address for music lounge early access
                      </label>
                      <Input
                        id="music-waitlist-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={notifyEmail}
                        onChange={(e) => setNotifyEmail(e.target.value)}
                        className="h-11 px-3.5 text-base sm:text-sm rounded-xl bg-[#FAF9F7] dark:bg-white/[0.04] border-[#D1D5DB] dark:border-white/[0.12] text-[#0D1017] dark:text-white placeholder:text-[#6B7280] dark:placeholder:text-[#9AA3B2] focus-visible:border-[#0D1017] dark:focus-visible:border-white/40"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={!notifyEmail.trim()}
                      className="h-11 px-5 rounded-xl bg-[#0D1017] hover:bg-[#1F2430] dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-[#0D1017] text-[14px] font-medium inline-flex items-center justify-center gap-2 transition-[background-color,transform] duration-150 active:scale-[0.97] cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--accent))]"
                    >
                      <span>Notify me</span>
                      <ArrowRight className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
