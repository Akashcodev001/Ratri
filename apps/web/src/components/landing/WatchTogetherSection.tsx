import { useState } from 'react';
import { Mic, Pause, Play, Volume2, ArrowRight } from 'lucide-react';
import watchSceneImg from '../../assets/ratri-watch-scene.webp';

interface WatchTogetherSectionProps {
  onCreateWatchRoom: () => void;
}

const SYNC_CHAPTERS = [
  { id: 'opening', label: '00:18', title: 'Opening sequence', progress: 14 },
  { id: 'harbor', label: '01:04', title: 'Harbor lights', progress: 48 },
  { id: 'finale', label: '01:52', title: 'Late train arrival', progress: 82 },
];

/**
 * Section 2 — Watch Together (DEEP OBSIDIAN DARK band).
 */
export function WatchTogetherSection({ onCreateWatchRoom }: WatchTogetherSectionProps) {
  const [playing, setPlaying] = useState(true);
  const [activeChapter, setActiveChapter] = useState(1);
  const chapter = SYNC_CHAPTERS[activeChapter];

  return (
    <section
      aria-labelledby="watch-together-heading"
      className="w-full bg-[#0B0E14] dark:bg-[#080B10] text-[#F5F7FA] dark:border-b dark:border-white/[0.06]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end mb-12">
          <div className="lg:col-span-7 space-y-4">
            <h2
              id="watch-together-heading"
              data-reveal
              className="font-display font-medium tracking-[-0.03em] text-white leading-[1.08] text-balance"
              style={{ fontSize: 'clamp(1.9rem, 3.3vw, 2.9rem)' }}
            >
              Watch together without the countdown.
            </h2>
            <p
              data-reveal
              className="text-[16px] leading-[1.6] text-neutral-300 max-w-[54ch] [text-wrap:pretty]"
            >
              Paste a video link and press play once. Play, pause, and seek events
              mirror across everyone in the room over WebSockets so reactions land
              on the exact same frame.
            </p>
          </div>

          <div data-reveal className="lg:col-span-5 lg:text-right">
            <button
              type="button"
              onClick={onCreateWatchRoom}
              className="inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 text-[14px] font-medium text-white transition-[background-color,transform] duration-150 active:scale-[0.97] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--accent))]"
            >
              <span>Open a watch room</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div
          data-reveal
          className="rounded-2xl overflow-hidden bg-[#10131A] border border-white/10 shadow-[0_36px_96px_-36px_rgba(0,0,0,0.75)]"
        >
          <div className="relative aspect-[16/9] sm:aspect-[21/10] w-full overflow-hidden">
            <img
              data-reveal-media
              src={watchSceneImg}
              loading="lazy"
              decoding="async"
              alt="Warm train window overlooking coastal lights at dusk"
              className="w-full h-full object-cover object-center transition-transform duration-700 ease-out"
              style={{ transform: playing ? 'scale(1.02)' : 'scale(1)' }}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(11,14,20,0.34) 0%, rgba(11,14,20,0.08) 45%, rgba(11,14,20,0.9) 100%)',
              }}
            />

            <div className="absolute inset-x-4 sm:inset-x-6 top-4 sm:top-5 flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/50 border border-white/12 backdrop-blur-md text-[12px] font-medium text-neutral-100">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    playing ? 'bg-[hsl(var(--accent))]' : 'bg-amber-400'
                  }`}
                  aria-hidden="true"
                />
                <span>{playing ? 'Synchronized playback' : 'Paused for everyone'}</span>
              </span>
              <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/50 border border-white/12 backdrop-blur-md text-[12px] text-neutral-200">
                <Mic className="w-3.5 h-3.5 text-emerald-400" strokeWidth={1.75} aria-hidden="true" />
                <span>Voice beside the frame</span>
              </span>
            </div>

            <div className="absolute inset-x-4 sm:inset-x-6 bottom-4 sm:bottom-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => setPlaying((p) => !p)}
                    aria-label={playing ? 'Pause synchronized demo' : 'Play synchronized demo'}
                    className="w-10 h-10 rounded-full bg-white text-[#0D1017] flex items-center justify-center shrink-0 hover:opacity-90 active:scale-95 transition-[opacity,transform] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    {playing ? (
                      <Pause className="w-4 h-4 fill-current" aria-hidden="true" />
                    ) : (
                      <Play className="w-4 h-4 fill-current ml-0.5" aria-hidden="true" />
                    )}
                  </button>
                  <div className="min-w-0">
                    <p className="text-[14px] sm:text-[15px] font-medium text-white truncate">
                      {chapter.title}
                    </p>
                    <p className="text-[12px] font-mono tabular-nums text-neutral-300">
                      {chapter.label} / 02:18 · Player demo
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  {SYNC_CHAPTERS.map((ch, idx) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setActiveChapter(idx)}
                      className={`px-2.5 py-1 rounded-md text-[12px] font-mono tabular-nums transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white ${
                        activeChapter === idx
                          ? 'bg-white text-[#0D1017] font-medium'
                          : 'bg-white/10 text-neutral-200 hover:bg-white/20'
                      }`}
                    >
                      {ch.label}
                    </button>
                  ))}
                  <Volume2 className="w-4 h-4 text-neutral-300 ml-1 hidden sm:block" strokeWidth={1.75} aria-hidden="true" />
                </div>
              </div>

              <div className="h-1.5 w-full rounded-full bg-white/20 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[hsl(var(--accent))] transition-[width] duration-500 ease-out"
                  style={{ width: `${chapter.progress}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
