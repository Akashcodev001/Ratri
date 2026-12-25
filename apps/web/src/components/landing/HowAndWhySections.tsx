import { ArrowRight, HelpCircle, Tv } from 'lucide-react';
import { SITE_URL } from '../../config/site';

const JOURNEY_STEPS = [
  {
    step: '1',
    title: 'Create a room',
    detail: 'Pick Watch, Voice, or Chill and launch a private room link in a second.',
  },
  {
    step: '2',
    title: 'Invite your friends',
    detail: 'Share the URL or room code. Everyone joins directly in the browser.',
  },
  {
    step: '3',
    title: 'Select an activity',
    detail: 'Queue a video, start voice or camera, share a screen, or open a game.',
  },
  {
    step: '4',
    title: 'Enjoy the experience together',
    detail: 'Stay in sync until everyone leaves — rooms auto-expire five minutes later.',
  },
];

const WHY_POINTS = [
  {
    title: 'Sub-second playback sync',
    body: 'Play, pause, and seek events relay over Socket.IO so everyone watches the same moment without drifting apart.',
  },
  {
    title: 'Everything in one tab',
    body: 'Video, voice, camera, screen sharing, chat, and five multiplayer games live inside the same room.',
  },
  {
    title: 'Guest-first privacy',
    body: 'Zero mandatory signups, no personal profiles required, and ephemeral rooms expire automatically after everyone leaves.',
  },
  {
    title: 'Honest about what it is',
    body: 'Ratri is not an OTT streaming service or piracy platform — it is a real-time hangout utility built for friends.',
  },
];

const FAQS = [
  {
    q: 'How do I create and share a Ratri room?',
    a: 'Choose Watch, Voice, or Chill on the homepage, add an optional title, and click Create a room. Send the URL or room code to your friends so they can join directly from their browser.',
  },
  {
    q: 'Is Ratri free to use?',
    a: 'Yes. Ratri is free with no hidden paywalls or subscription tiers.',
  },
  {
    q: 'Do my friends need to install anything?',
    a: 'No downloads or extensions. Ratri runs in modern browsers across desktop, laptop, tablet, and mobile devices using standard WebSockets and WebRTC.',
  },
  {
    q: 'Can I stream my screen with audio?',
    a: 'Yes. Inside any room you can share your full screen, an application window, or a browser tab. System audio sharing is supported on Chromium-based browsers.',
  },
];

/**
 * Sections 8, 9, 10 & 11 —
 * - How Ratri Works (PURE WHITE band with scroll-linked progress hairline)
 * - Why Ratri & FAQ (LIGHT NEUTRAL band with crisp editorial dividers)
 * - Final CTA (DEEP OBSIDIAN DARK band)
 * - Studio Footer (DEEP OBSIDIAN FOOTER with oversized expressive wordmark)
 */
export function HowAndWhySections() {
  return (
    <>
      {/* Section 8 — How Ratri Works */}
      <section
        id="how-it-works"
        aria-labelledby="how-heading"
        className="scroll-mt-16 w-full bg-[#FFFFFF] dark:bg-[#0D1119] text-[#0D1017] dark:text-[#F4F5F8] border-b border-[#E5E7EB] dark:border-white/[0.06]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
          <div className="space-y-4 max-w-2xl mb-14">
            <h2
              id="how-heading"
              data-reveal
              className="font-display font-medium tracking-[-0.03em] text-[#0D1017] dark:text-white leading-[1.08] text-balance"
              style={{ fontSize: 'clamp(1.9rem, 3.2vw, 2.8rem)' }}
            >
              From an idea to a shared room in seconds.
            </h2>
            <p
              data-reveal
              className="text-[16px] leading-[1.6] text-[#4B5563] dark:text-[#A8B0BE] max-w-[50ch]"
            >
              Four straightforward steps — no downloads, no passwords, and nothing
              to configure before your friends arrive.
            </p>
          </div>

          {/* Scroll-linked journey progress rail */}
          <div className="relative h-px w-full bg-[#E5E7EB] dark:bg-white/[0.1] mb-10 overflow-hidden" aria-hidden="true">
            <div
              data-journey-progress
              className="h-full w-full bg-[hsl(var(--accent))]"
            />
          </div>

          <ol data-reveal className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
            {JOURNEY_STEPS.map((item) => (
              <li
                key={item.step}
                className="space-y-3"
              >
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-[#E5E7EB] dark:border-white/[0.12] bg-[#FAF9F7] dark:bg-white/[0.04] font-mono tabular-nums text-[12px] font-medium text-[hsl(var(--accent))]">
                  {item.step}
                </span>
                <h3 className="font-display text-[19px] font-medium tracking-[-0.015em] text-[#0D1017] dark:text-white">
                  {item.title}
                </h3>
                <p className="text-[14px] leading-[1.6] text-[#4B5563] dark:text-[#A8B0BE]">
                  {item.detail}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Section 9 — Why Ratri & FAQ */}
      <section
        aria-labelledby="why-heading"
        className="w-full bg-[#F5F4F0] dark:bg-[#090C12] text-[#0D1017] dark:text-[#F4F5F8]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 space-y-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
            <div className="lg:col-span-4 space-y-4">
              <h2
                id="why-heading"
                data-reveal
                className="font-display font-medium tracking-[-0.03em] text-[#0D1017] dark:text-white leading-[1.08]"
                style={{ fontSize: 'clamp(1.85rem, 3vw, 2.55rem)' }}
              >
                Why friends choose Ratri.
              </h2>
              <p
                data-reveal
                className="text-[15px] leading-[1.6] text-[#4B5563] dark:text-[#A8B0BE]"
              >
                Designed to feel effortless on the first visit and stay quiet once
                your evening begins.
              </p>
            </div>

            <div
              data-reveal
              className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-8"
            >
              {WHY_POINTS.map((point) => (
                <div key={point.title} className="space-y-2 border-t border-[#D6D3CD] dark:border-white/[0.1] pt-5">
                  <h3 className="text-[16px] font-medium text-[#0D1017] dark:text-white">
                    {point.title}
                  </h3>
                  <p className="text-[14px] leading-[1.6] text-[#4B5563] dark:text-[#A8B0BE]">
                    {point.body}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div
            id="faq"
            className="scroll-mt-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 pt-14 border-t border-[#DFDCD5] dark:border-white/[0.08]"
          >
            <div className="lg:col-span-4 space-y-3">
              <h2 className="font-display font-medium tracking-[-0.025em] text-[26px] sm:text-[30px] text-[#0D1017] dark:text-white flex items-center gap-2.5">
                <HelpCircle className="w-5 h-5 text-[hsl(var(--accent))] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>Common questions</span>
              </h2>
              <p className="text-[14px] leading-[1.6] text-[#4B5563] dark:text-[#A8B0BE]">
                Straight answers on rooms, privacy, and browser support.
              </p>
            </div>

            <div className="lg:col-span-8 rounded-2xl bg-[#FFFFFF] dark:bg-[#111622] border border-[#DFDCD5] dark:border-white/[0.08] divide-y divide-[#ECEAE4] dark:divide-white/[0.06] px-6">
              {FAQS.map((item) => (
                <details key={item.q} className="group py-5">
                  <summary className="list-none flex items-center justify-between gap-4 text-[15px] font-medium text-[#0D1017] dark:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--accent))] rounded">
                    <span>{item.q}</span>
                    <span
                      aria-hidden="true"
                      className="text-[#6B7280] dark:text-[#8B95A7] text-[18px] leading-none transition-transform duration-150 group-open:rotate-45 shrink-0"
                    >
                      +
                    </span>
                  </summary>
                  <p className="pt-3 pr-8 text-[14px] leading-[1.65] text-[#4B5563] dark:text-[#A8B0BE] max-w-[66ch]">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 10 — Final CTA (Deep Obsidian Dark) */}
      <FinalCtaBand />

      {/* Section 11 — Expressive Studio Footer */}
      <LandingFooter />
    </>
  );
}

function FinalCtaBand() {
  const triggerCreate = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.setTimeout(() => {
      window.dispatchEvent(new CustomEvent('hero-trigger-create'));
    }, 380);
  };

  const triggerJoin = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.dispatchEvent(new CustomEvent('hero-open-join'));
  };

  return (
    <section
      aria-labelledby="final-cta-heading"
      className="relative w-full bg-[#090C12] dark:bg-[#070A10] text-[#F5F7FA] border-t border-white/[0.06] overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 60% 60% at 50% 0%, rgba(255,51,85,0.12) 0%, transparent 72%)',
        }}
      />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32 text-center space-y-6">
        <h2
          id="final-cta-heading"
          data-reveal
          className="font-display font-medium tracking-[-0.03em] text-white leading-[1.04] text-balance max-w-3xl mx-auto"
          style={{ fontSize: 'clamp(2.25rem, 4.8vw, 4rem)' }}
        >
          Your people. Your moments. One room.
        </h2>
        <p data-reveal className="text-[16px] sm:text-[17px] leading-[1.6] text-neutral-300 max-w-xl mx-auto text-balance">
          Open a room, send the link, and hang out tonight — no signups required.
        </p>
        <div data-reveal className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-3">
          <button
            type="button"
            onClick={triggerCreate}
            className="w-full sm:w-auto h-12 px-7 rounded-xl bg-white text-[#0D1017] hover:opacity-92 text-[15px] font-medium inline-flex items-center justify-center gap-2 transition-[opacity,transform] duration-150 active:scale-[0.97] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--accent))]"
          >
            <span>Create a room</span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={triggerJoin}
            className="w-full sm:w-auto h-12 px-6 rounded-xl border border-white/20 bg-white/[0.04] hover:bg-white/[0.1] text-white text-[15px] font-medium transition-[background-color,transform] duration-150 active:scale-[0.97] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--accent))]"
          >
            Join a room
          </button>
        </div>
      </div>
    </section>
  );
}

function LandingFooter() {
  const year = 2026;
  return (
    <footer className="w-full bg-[#07090E] text-[#F5F7FA] border-t border-white/[0.08]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10 space-y-14 text-left">
        <div data-reveal className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-4">
            <a
              href="/"
              className="inline-flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--accent))] rounded-lg"
            >
              <span className="w-8 h-8 rounded-lg bg-[hsl(var(--accent))] text-white flex items-center justify-center shadow-sm">
                <Tv className="w-4 h-4 fill-current text-white" aria-hidden="true" />
              </span>
              <span className="font-display font-semibold text-[18px] tracking-[-0.02em] text-white">
                Ratri
              </span>
            </a>
            <p className="text-[14px] leading-[1.65] text-neutral-400 max-w-sm">
              Real-time social rooms to watch videos, talk over voice and video,
              share screens, and play games with friends directly in your browser.
            </p>
          </div>

          <div className="lg:col-span-2 lg:col-start-7 space-y-3 border-t lg:border-t-0 lg:border-l border-white/[0.08] pt-6 lg:pt-0 lg:pl-8">
            <h3 className="text-[13px] font-medium text-white">Product</h3>
            <ul className="space-y-2.5 text-[14px] text-neutral-400">
              <li><a href="/features" className="hover:text-white transition-colors">Features</a></li>
              <li><a href="#how-it-works" className="hover:text-white transition-colors">How it works</a></li>
              <li><a href="#faq" className="hover:text-white transition-colors">Common questions</a></li>
            </ul>
          </div>

          <div className="lg:col-span-3 lg:col-start-10 space-y-3 border-t lg:border-t-0 lg:border-l border-white/[0.08] pt-6 lg:pt-0 lg:pl-8">
            <h3 className="text-[13px] font-medium text-white">Project</h3>
            <ul className="space-y-2.5 text-[14px] text-neutral-400">
              <li>
                <a
                  href="https://github.com/Akashcodev001/Ratri"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Source on GitHub
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/akashcodev001"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Maintainer profile
                </a>
              </li>
              <li>
                <a
                  href={SITE_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Official site
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Expressive Brand Statement / Wordmark */}
        <div data-reveal className="border-t border-white/[0.08] pt-10 flex flex-col gap-6">
          <p
            aria-hidden="true"
            className="font-display font-medium tracking-[-0.04em] leading-[0.88] text-white/[0.92] select-none"
            style={{ fontSize: 'clamp(3.6rem, 15vw, 11.5rem)' }}
          >
            Ratri
          </p>

          <div className="pt-4 border-t border-white/[0.08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[13px] text-neutral-400">
            <p>© {year} Ratri. Open-source real-time social platform.</p>
            <p>
              Built by{' '}
              <a
                href="https://github.com/akashcodev001"
                target="_blank"
                rel="noreferrer"
                className="text-white hover:text-[hsl(var(--accent))] transition-colors font-medium"
              >
                ak
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
