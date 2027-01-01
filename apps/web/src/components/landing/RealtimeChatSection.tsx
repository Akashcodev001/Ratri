import { useRef, useState } from 'react';
import { MessageSquare, Send, Smile } from 'lucide-react';

const SAMPLE_MESSAGES = [
  { id: '1', sender: 'Host', time: '22:14', body: 'Ready to start when everyone joins.' },
  { id: '2', sender: 'Guest A', time: '22:14', body: 'Audio sounds clear on my end.' },
  { id: '3', sender: 'Guest B', time: '22:15', body: 'Pause right after the intro so I can grab tea.' },
];

const REACTIONS = [
  { id: 'applause', label: 'Applause', glyph: '👏' },
  { id: 'heart', label: 'Heart', glyph: '❤️' },
  { id: 'laugh', label: 'Laugh', glyph: '😂' },
  { id: 'fire', label: 'Fire', glyph: '🔥' },
];

/**
 * Section 6 — Real-Time Chat (CLEAN WHITE band with crisp bordered panel).
 */
export function RealtimeChatSection() {
  const [recentReaction, setRecentReaction] = useState<{ id: number; glyph: string; label: string } | null>(null);
  const counterRef = useRef(0);

  const triggerReaction = (glyph: string, label: string) => {
    counterRef.current += 1;
    setRecentReaction({ id: counterRef.current, glyph, label });
  };

  return (
    <section
      aria-labelledby="realtime-chat-heading"
      className="w-full bg-[#FFFFFF] dark:bg-[#0E121B] text-[#0D1017] dark:text-[#F4F5F8] border-b border-[#E5E7EB] dark:border-white/[0.06]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-5 space-y-5">
            <h2
              id="realtime-chat-heading"
              data-reveal
              className="font-display font-medium tracking-[-0.03em] text-[#0D1017] dark:text-white leading-[1.08] text-balance"
              style={{ fontSize: 'clamp(1.85rem, 3vw, 2.7rem)' }}
            >
              Chat quietly when you don’t want to interrupt.
            </h2>
            <p
              data-reveal
              className="text-[16px] leading-[1.6] text-[#4B5563] dark:text-[#A8B0BE] max-w-[46ch] [text-wrap:pretty]"
            >
              Send messages, drop links, or react with a single click while a
              video plays. Everything stays inside the room session and clears out
              after the room expires.
            </p>
          </div>

          <div
            data-reveal
            className="lg:col-span-7 relative rounded-2xl bg-[#FAF9F7] dark:bg-[#131824] border border-[#DFDCD5] dark:border-white/[0.09] overflow-hidden shadow-[0_20px_50px_-36px_rgba(15,23,42,0.16)] dark:shadow-[0_32px_80px_-34px_rgba(0,0,0,0.82)]"
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E5E2DC] dark:border-white/[0.08] bg-[#FFFFFF] dark:bg-[#161C29]">
              <div className="flex items-center gap-2 text-[14px] font-medium text-[#0D1017] dark:text-white">
                <MessageSquare className="w-4 h-4 text-[hsl(var(--accent-text))]" strokeWidth={1.75} aria-hidden="true" />
                <span>Room chat</span>
              </div>
              <span className="text-[11px] font-mono text-[#6B7280] dark:text-[#8B95A7]">Sample dialogue</span>
            </div>

            <div className="p-5 sm:p-6 space-y-4 min-h-[228px] relative">
              {SAMPLE_MESSAGES.map((msg) => (
                <div key={msg.id} className="space-y-1 max-w-[85%]">
                  <div className="flex items-baseline gap-2 text-[12px]">
                    <span className="font-medium text-[#0D1017] dark:text-white">{msg.sender}</span>
                    <span className="font-mono tabular-nums text-[#6B7280] dark:text-[#8B95A7]">{msg.time}</span>
                  </div>
                  <p className="inline-block px-3.5 py-2 rounded-2xl rounded-tl-md bg-[#FFFFFF] dark:bg-white/[0.06] border border-[#E5E2DC] dark:border-white/[0.08] text-[14px] leading-[1.45] text-[#1F2937] dark:text-[#E5E9F2]">
                    {msg.body}
                  </p>
                </div>
              ))}

              {recentReaction && (
                <div
                  key={recentReaction.id}
                  role="status"
                  aria-label={`Sent ${recentReaction.label} reaction`}
                  className="pointer-events-none absolute right-6 bottom-5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0D1017] dark:bg-white text-white dark:text-[#0D1017] text-[13px] shadow-md animate-in fade-in slide-in-from-bottom-2 duration-200"
                >
                  <span aria-hidden="true">{recentReaction.glyph}</span>
                  <span className="text-[12px] text-neutral-200 dark:text-[#374151]">Sent to room</span>
                </div>
              )}
            </div>

            <div className="px-5 py-3.5 border-t border-[#E5E2DC] dark:border-white/[0.08] bg-[#FFFFFF] dark:bg-[#161C29] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5" role="group" aria-label="Try a live reaction">
                <Smile className="w-4 h-4 text-[#6B7280] dark:text-[#8B95A7] mr-1" strokeWidth={1.75} aria-hidden="true" />
                {REACTIONS.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => triggerReaction(r.glyph, r.label)}
                    aria-label={`Preview ${r.label} reaction`}
                    className="w-8 h-8 rounded-lg hover:bg-[#F3F4F6] dark:hover:bg-white/[0.08] flex items-center justify-center text-[15px] transition-transform duration-150 active:scale-90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--accent))]"
                  >
                    <span aria-hidden="true">{r.glyph}</span>
                  </button>
                ))}
              </div>
              <div className="inline-flex items-center gap-2 text-[12px] text-[#6B7280] dark:text-[#8B95A7]">
                <span>Available in every room</span>
                <Send className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
