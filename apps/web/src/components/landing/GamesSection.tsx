import { useState } from 'react';
import { ArrowRight, Brain, Film, Gamepad2, Trophy, Type, Zap } from 'lucide-react';

interface GamesSectionProps {
  onCreateRoom: () => void;
}

const REAL_GAMES = [
  {
    id: 'trivia-clash',
    name: 'Trivia Clash',
    category: 'Pop culture quiz',
    summary: 'Speed rounds across movies, music, gaming, and tech with streak bonuses.',
    icon: Trophy,
    samplePrompt: 'Which studio released Spirited Away?',
    sampleChoices: ['Ghibli', 'Kyoto Animation', 'Madhouse', 'Toei'],
  },
  {
    id: 'word-dash',
    name: 'Word Dash',
    category: 'Word unscramble',
    summary: 'Race the 12-second timer to unscramble watch-party and film terms.',
    icon: Type,
    samplePrompt: 'Unscramble: C R N E S E',
    sampleChoices: ['SCREEN', 'SCENER', 'CENSER', 'SCREED'],
  },
  {
    id: 'emoji-riddle',
    name: 'Emoji Riddle',
    category: 'Movie charades',
    summary: 'Decode well-known movies, songs, and stories from short visual clues.',
    icon: Film,
    samplePrompt: 'Clue: A ship, an iceberg, and a timeless soundtrack',
    sampleChoices: ['Titanic', 'Interstellar', 'Gravity', 'Cast Away'],
  },
  {
    id: 'math-blitz',
    name: 'Math Blitz',
    category: 'Brain speed',
    summary: 'Quick mental arithmetic rounds with a 10-second blitz timer per prompt.',
    icon: Zap,
    samplePrompt: '14 × 6 − 12 = ?',
    sampleChoices: ['72', '68', '74', '82'],
  },
  {
    id: 'memory-matrix',
    name: 'Memory Matrix',
    category: 'Pattern recall',
    summary: 'Remember color sequences and icon orders before the board clears.',
    icon: Brain,
    samplePrompt: 'Recall the order shown across the grid',
    sampleChoices: ['Slate', 'Amber', 'Rose', 'Emerald'],
  },
];

/**
 * Section 7 — Games & Activities (LIGHT NEUTRAL band with crisp bordered list & dark preview stage).
 */
export function GamesSection({ onCreateRoom }: GamesSectionProps) {
  const [selectedId, setSelectedId] = useState(REAL_GAMES[0].id);
  const [pickedChoice, setPickedChoice] = useState<string | null>(null);
  const active = REAL_GAMES.find((g) => g.id === selectedId) || REAL_GAMES[0];
  const ActiveIcon = active.icon;

  return (
    <section
      aria-labelledby="games-heading"
      className="w-full bg-[#F5F4F0] dark:bg-[#0B0E15] text-[#0D1017] dark:text-[#F4F5F8] border-b border-[#E5E2DC] dark:border-white/[0.06]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="space-y-4 max-w-2xl">
            <h2
              id="games-heading"
              data-reveal
              className="font-display font-medium tracking-[-0.03em] text-[#0D1017] dark:text-white leading-[1.08] text-balance"
              style={{ fontSize: 'clamp(1.9rem, 3.2vw, 2.8rem)' }}
            >
              Five built-in games for the quiet moments between videos.
            </h2>
            <p
              data-reveal
              className="text-[16px] leading-[1.6] text-[#4B5563] dark:text-[#A8B0BE] max-w-[54ch] [text-wrap:pretty]"
            >
              Launch a multiplayer round directly inside your room while everyone
              stays on voice and video. No separate lobby required.
            </p>
          </div>

          <button
            data-reveal
            type="button"
            onClick={onCreateRoom}
            className="self-start md:self-auto inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-[#0D1017] hover:bg-[#1F2430] dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-[#0D1017] text-[14px] font-medium transition-[background-color,transform] duration-150 active:scale-[0.97] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--accent))]"
          >
            <span>Play in a room</span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>

        <div data-reveal className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          <div
            role="tablist"
            aria-label="Ratri room games"
            className="lg:col-span-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#121722] border border-[#DFDCD5] dark:border-white/[0.08] divide-y divide-[#ECEAE4] dark:divide-white/[0.06] overflow-hidden"
          >
            {REAL_GAMES.map((game) => {
              const Icon = game.icon;
              const isSelected = game.id === selectedId;
              return (
                <button
                  key={game.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    setSelectedId(game.id);
                    setPickedChoice(null);
                  }}
                  className={`w-full text-left py-4 px-4 flex items-center justify-between gap-4 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[hsl(var(--accent))] ${
                    isSelected
                      ? 'bg-[#FAF9F7] dark:bg-white/[0.06]'
                      : 'hover:bg-[#FAF9F7]/70 dark:hover:bg-white/[0.03]'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? 'bg-[hsl(var(--accent))] text-white'
                          : 'bg-[#F3F4F6] dark:bg-white/[0.06] text-[#4B5563] dark:text-[#A8B0BE]'
                      }`}
                    >
                      <Icon className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[15px] font-medium text-[#0D1017] dark:text-white truncate">
                        {game.name}
                      </p>
                      <p className="text-[12px] text-[#6B7280] dark:text-[#8B95A7] truncate">
                        {game.category}
                      </p>
                    </div>
                  </div>
                  <ArrowRight
                    className={`w-4 h-4 shrink-0 transition-opacity ${
                      isSelected ? 'opacity-100 text-[hsl(var(--accent-text))]' : 'opacity-25 text-[#9CA3AF]'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7 rounded-2xl bg-[#10131A] dark:bg-[#131824] border border-[#0D1017]/15 dark:border-white/[0.09] p-6 sm:p-8 text-[#F5F7FA] flex flex-col justify-between gap-8 shadow-[0_24px_64px_-34px_rgba(15,23,42,0.3)] dark:shadow-[0_36px_88px_-36px_rgba(0,0,0,0.82)]">
            <div className="flex items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 text-[13px] font-medium text-neutral-300">
                <Gamepad2 className="w-4 h-4 text-[hsl(var(--accent-text))]" strokeWidth={1.75} aria-hidden="true" />
                <span>{active.category}</span>
              </div>
              <span className="text-[11px] font-mono text-neutral-400 px-2 py-0.5 rounded-md bg-white/[0.05] border border-white/[0.08]">
                Sample round
              </span>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-lg bg-white/[0.08] border border-white/[0.1] flex items-center justify-center shrink-0">
                  <ActiveIcon className="w-4 h-4 text-white" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <h3 className="font-display text-[26px] sm:text-[30px] font-medium tracking-[-0.02em] text-white">
                  {active.name}
                </h3>
              </div>
              <p className="text-[15px] leading-[1.6] text-neutral-300 max-w-[46ch]">
                {active.summary}
              </p>
            </div>

            <div className="space-y-3 pt-4 border-t border-white/[0.08]">
              <p className="text-[14px] font-medium text-white">{active.samplePrompt}</p>
              <div className="grid grid-cols-2 gap-2.5">
                {active.sampleChoices.map((choice) => {
                  const picked = pickedChoice === choice;
                  return (
                    <button
                      key={choice}
                      type="button"
                      onClick={() => setPickedChoice(choice)}
                      className={`text-left px-3.5 py-2.5 rounded-xl border text-[13px] transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--accent))] ${
                        picked
                          ? 'bg-[hsl(var(--accent)/0.2)] border-[hsl(var(--accent)/0.65)] text-white font-medium'
                          : 'bg-white/[0.05] border-white/[0.08] text-neutral-200 hover:bg-white/[0.1]'
                      }`}
                    >
                      {choice}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
