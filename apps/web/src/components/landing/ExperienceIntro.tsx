import friendsWatchImg from '../../assets/ratri-friends-watch.webp';

/**
 * Section 1 — Experience Introduction.
 * Light mode: crisp white editorial band.
 * Dark mode: cohesive studio obsidian band with subtle hairline separation.
 */
export function ExperienceIntro() {
  return (
    <section
      aria-label="About Ratri"
      className="relative w-full bg-[#FFFFFF] dark:bg-[#0D1119] text-[#0D1017] dark:text-[#F4F5F8] border-y border-[#E5E7EB] dark:border-white/[0.06] overflow-hidden"
    >
      {/* Subtle studio ambience in dark mode */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden dark:block absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 65% 55% at 78% 50%, rgba(255,51,85,0.06) 0%, transparent 70%)',
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-7 space-y-6">
            <h2
              data-reveal
              className="font-display font-medium tracking-[-0.03em] text-[#0D1017] dark:text-white leading-[1.06] text-balance"
              style={{ fontSize: 'clamp(2.1rem, 4vw, 3.5rem)' }}
            >
              Your friends can be somewhere else, and you can still share the same moment.
            </h2>
            <div data-reveal-line className="h-px w-full max-w-md bg-[#E5E7EB] dark:bg-white/[0.12]" />
            <p
              data-reveal
              className="text-[16px] sm:text-[18px] leading-[1.6] text-[#4B5563] dark:text-[#A8B0BE] max-w-[54ch] [text-wrap:pretty]"
            >
              Named after the Sanskrit and Hindi word for night, Ratri brings
              watching, listening, voice, chat, and games into one quiet browser
              room. No accounts to manage, no apps to install, and no out-of-sync
              countdowns.
            </p>
          </div>

          <div data-reveal className="lg:col-span-5">
            <figure className="rounded-2xl border border-[#E5E7EB] dark:border-white/[0.09] bg-[#FAF9F7] dark:bg-[#131824] p-2.5 shadow-[0_18px_45px_-28px_rgba(15,23,42,0.18)] dark:shadow-[0_32px_72px_-32px_rgba(0,0,0,0.8)]">
              <div className="overflow-hidden rounded-[12px] aspect-[16/10] bg-[#141821] ring-1 ring-inset ring-black/5 dark:ring-white/[0.06]">
                <img
                  data-reveal-media
                  data-parallax
                  src={friendsWatchImg}
                  loading="lazy"
                  decoding="async"
                  alt="Three friends laughing together on a sofa late at night in warm apartment lighting"
                  className="w-full h-[112%] -mt-[6%] object-cover object-center"
                />
              </div>
              <figcaption className="px-2 pt-3 pb-1 text-[13px] text-[#6B7280] dark:text-[#9AA3B2]">
                Built for late-night watch parties, long catch-ups, and unhurried evenings.
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
