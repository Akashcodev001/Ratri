import { Mic, MicOff, Monitor, Video, VideoOff, Volume2 } from 'lucide-react';
import screenshareDeskImg from '../../assets/ratri-screenshare-desk.webp';

const ILLUSTRATIVE_TILES = [
  { id: 'host', label: 'Host', role: 'Speaking', speaking: true, micOn: true, camOn: true },
  { id: 'guest-a', label: 'Guest A', role: 'Camera on', speaking: false, micOn: true, camOn: true },
  { id: 'guest-b', label: 'Guest B', role: 'Listening', speaking: false, micOn: false, camOn: false },
];

/**
 * Sections 4 & 5 — Voice & Video (PURE WHITE band) and Screen Sharing (DEEP DARK band).
 */
export function CommunicationShowcase() {
  return (
    <>
      {/* Section 4 — Voice & Video */}
      <section
        aria-labelledby="voice-video-heading"
        className="w-full bg-[#FFFFFF] dark:bg-[#0B0E15] text-[#0D1017] dark:text-[#F4F5F8] border-b border-[#E5E7EB] dark:border-white/[0.06]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-5 space-y-5">
              <h2
                id="voice-video-heading"
                data-reveal
                className="font-display font-medium tracking-[-0.03em] text-[#0D1017] dark:text-white leading-[1.08] text-balance"
                style={{ fontSize: 'clamp(1.85rem, 3vw, 2.7rem)' }}
              >
                Voice and video right beside what you watch.
              </h2>
              <p
                data-reveal
                className="text-[16px] leading-[1.6] text-[#4B5563] dark:text-[#A8B0BE] max-w-[46ch] [text-wrap:pretty]"
              >
                Skip running a separate call app in another tab. Ratri includes
                built-in WebRTC audio and camera controls, adaptive quality for
                multi-participant rooms, and clear speaker state inside the same
                window.
              </p>
              <ul data-reveal className="space-y-3 text-[14px] text-[#374151] dark:text-[#CBD2DF] pt-3 border-t border-[#E5E7EB] dark:border-white/[0.08]">
                <li className="flex items-center gap-2.5">
                  <Volume2 className="w-4 h-4 text-[hsl(var(--accent-text))] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>Echo cancellation, noise suppression, and auto gain control</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Video className="w-4 h-4 text-[hsl(var(--accent-text))] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>Toggle camera or microphone at any time without leaving</span>
                </li>
              </ul>
            </div>

            <div
              data-reveal
              className="lg:col-span-7 rounded-2xl bg-[#0F131B] dark:bg-[#121722] border border-[#0F131B]/10 dark:border-white/[0.09] p-4 sm:p-6 text-[#F5F7FA] space-y-4 shadow-[0_24px_60px_-32px_rgba(15,23,42,0.28)] dark:shadow-[0_32px_80px_-32px_rgba(0,0,0,0.82)]"
            >
              <div className="flex items-center justify-between text-[12px] text-neutral-400">
                <span className="font-medium text-neutral-200">Voice & video stage</span>
                <span className="font-mono text-[11px] px-2 py-0.5 rounded-md bg-white/[0.06] border border-white/[0.08]">
                  Layout preview
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {ILLUSTRATIVE_TILES.map((tile) => (
                  <div
                    key={tile.id}
                    className={`relative aspect-[4/3] sm:aspect-[3/4] rounded-xl overflow-hidden flex flex-col justify-between p-3.5 ${
                      tile.speaking
                        ? 'bg-[#181E2B] ring-1 ring-emerald-400/65 border border-transparent'
                        : 'bg-[#151923] border border-white/[0.08]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-neutral-400">{tile.role}</span>
                      <span className="w-6 h-6 rounded-full bg-white/[0.06] flex items-center justify-center">
                        {tile.micOn ? (
                          <Mic
                            className={`w-3 h-3 ${tile.speaking ? 'text-emerald-400' : 'text-neutral-300'}`}
                            strokeWidth={1.8}
                            aria-hidden="true"
                          />
                        ) : (
                          <MicOff className="w-3 h-3 text-rose-400" strokeWidth={1.8} aria-hidden="true" />
                        )}
                      </span>
                    </div>

                    <div className="mx-auto my-auto w-14 h-14 rounded-full bg-white/[0.06] border border-white/[0.1] flex items-center justify-center text-[15px] font-display font-medium text-neutral-200">
                      {tile.label === 'Host' ? 'H' : tile.label.slice(-1)}
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13px] font-medium text-white truncate">{tile.label}</span>
                      {tile.camOn ? (
                        <Video className="w-3.5 h-3.5 text-neutral-400 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                      ) : (
                        <VideoOff className="w-3.5 h-3.5 text-neutral-500 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 5 — Screen Sharing (Deep Dark Reversed Split) */}
      <section aria-labelledby="screen-share-heading" className="w-full bg-[#0D1017] dark:bg-[#090C12] text-[#F5F7FA] dark:border-b dark:border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div data-reveal className="lg:col-span-7 order-2 lg:order-1">
              <div className="rounded-2xl bg-[#11151E] border border-white/10 overflow-hidden shadow-[0_32px_80px_-34px_rgba(0,0,0,0.75)]">
                <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.08] bg-[#141923]">
                  <div className="flex items-center gap-2 text-[12px] text-neutral-200 font-medium">
                    <Monitor className="w-3.5 h-3.5 text-[hsl(var(--accent-text))]" strokeWidth={1.75} aria-hidden="true" />
                    <span>Shared window · Presenter view</span>
                  </div>
                  <span className="text-[11px] font-mono text-neutral-400">Preview</span>
                </div>

                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <img
                    data-reveal-media
                    src={screenshareDeskImg}
                    loading="lazy"
                    decoding="async"
                    alt="Over-the-shoulder view of an open laptop on a warm walnut desk beside a rain-speckled night window"
                    className="w-full h-full object-cover object-center"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0"
                    style={{
                      background: 'linear-gradient(180deg, transparent 52%, rgba(11,14,20,0.82) 100%)',
                    }}
                  />
                  <div className="absolute bottom-4 inset-x-4 flex flex-wrap items-center justify-between gap-2 text-[12px]">
                    <span className="px-2.5 py-1 rounded-md bg-black/55 border border-white/12 backdrop-blur-md text-neutral-100">
                      Tab, window, or full screen
                    </span>
                    <span className="text-neutral-300">
                      Audio supported on Chromium browsers
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 order-1 lg:order-2 space-y-5">
              <h2
                id="screen-share-heading"
                data-reveal
                className="font-display font-medium tracking-[-0.03em] text-white leading-[1.08] text-balance"
                style={{ fontSize: 'clamp(1.85rem, 3vw, 2.7rem)' }}
              >
                Share your screen straight from the browser.
              </h2>
              <p
                data-reveal
                className="text-[16px] leading-[1.6] text-neutral-300 max-w-[46ch] [text-wrap:pretty]"
              >
                Walk through slides, review code, show a design draft, or stream a
                browser tab with your room. No extensions or desktop apps needed,
                and your camera track stays cleanly separated from the share.
              </p>
              <div data-reveal className="flex flex-wrap gap-2 pt-1 text-[13px] text-neutral-200">
                {['Full screen', 'App window', 'Browser tab'].map((mode) => (
                  <span
                    key={mode}
                    className="px-3 py-1 rounded-full border border-white/15 bg-white/[0.04]"
                  >
                    {mode}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
