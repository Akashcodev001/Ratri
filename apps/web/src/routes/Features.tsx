import { Link } from 'react-router-dom';
import { ArrowRight, Gamepad2, Monitor, Music, Shield, Users, Video, Zap } from 'lucide-react';
import { SeoHead } from '../components/seo/SeoHead';
import { SiteFooter } from '../components/layout/SiteFooter';
import { FEATURE_PAGES } from '../data/seoContent';
import { getCanonicalUrl } from '../config/site';

const ICONS = {
  'watch-together': Video,
  'listen-together': Music,
  'voice-video': Users,
  'screen-sharing': Monitor,
  games: Gamepad2,
} as const;

const jsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Ratri Features — Watch, Listen, Talk, Share & Play Together',
    url: getCanonicalUrl('/features'),
    description:
      'Explore everything inside a Ratri browser room: Watch Together, Listen Together, WebRTC voice and video, screen sharing, and multiplayer party games.',
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: FEATURE_PAGES.map((feature, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: feature.navLabel,
        url: getCanonicalUrl(feature.path),
      })),
    },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: getCanonicalUrl('/') },
      { '@type': 'ListItem', position: 2, name: 'Features', item: getCanonicalUrl('/features') },
    ],
  },
];

export function Features() {
  return (
    <div className="min-h-screen bg-[hsl(var(--bg))] text-[hsl(var(--text))] flex flex-col">
      <SeoHead
        title="Ratri Features — Watch, Share, Listen and Hang Out Together"
        description="Explore everything Ratri offers: synchronized video watching, shared music rooms, WebRTC voice and video, screen sharing, and five built-in party games."
        canonicalPath="/features"
        jsonLd={jsonLd}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16 text-left">
        <section className="space-y-5 max-w-3xl">
          <p className="text-[14px] font-medium text-[#BE173F] dark:text-[#FF6B8B]">
            One social room for everything
          </p>
          <h1
            className="font-display font-medium tracking-[-0.03em] leading-[1.06] text-balance"
            style={{ fontSize: 'clamp(2.2rem, 4.2vw, 3.5rem)' }}
          >
            Everything you can do with Ratri
          </h1>
          <p className="max-w-[65ch] text-pretty text-[16px] sm:text-[17px] text-[hsl(var(--text-secondary))] leading-[1.65]">
            Ratri gives friends one private browser room for watching videos, listening
            to music, talking over voice and video, sharing screens, and playing party
            games together — with zero downloads or mandatory accounts.
          </p>
          <Link
            to="/"
            className="h-11 px-6 rounded-xl bg-[#D81B48] hover:bg-[#BE173F] text-white text-[14px] font-semibold inline-flex items-center gap-2 transition-colors"
          >
            <span>Create a free room</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" aria-label="Ratri features">
          {FEATURE_PAGES.map((feature) => {
            const Icon = ICONS[feature.slug as keyof typeof ICONS] || Video;
            return (
              <Link
                key={feature.slug}
                to={feature.path}
                className="group p-6 rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))] hover:border-[hsl(var(--border-strong))] transition-colors flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-lg bg-[#D81B48]/12 text-[#D81B48] dark:text-[#FF6B8B] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <h2 className="font-display text-[19px] font-medium tracking-[-0.015em]">
                      {feature.navLabel}
                    </h2>
                  </div>
                  <p className="text-pretty text-[14px] text-[hsl(var(--text-secondary))] leading-[1.6]">
                    {feature.metaDescription}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[14px] font-medium group-hover:text-[#D81B48] dark:group-hover:text-[#FF6B8B] transition-colors">
                  <span>Explore {feature.navLabel}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </Link>
            );
          })}
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-[hsl(var(--border))] pt-12">
          <div className="space-y-2.5">
            <Shield className="w-5 h-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <h2 className="text-[16px] font-semibold">Guest-first &amp; ephemeral</h2>
            <p className="text-[14px] text-[hsl(var(--text-secondary))] leading-[1.6]">
              Start with a room link and display name. Empty rooms expire five minutes after everyone leaves.
            </p>
          </div>
          <div className="space-y-2.5">
            <Users className="w-5 h-5 text-[#D81B48] dark:text-[#FF6B8B]" aria-hidden="true" />
            <h2 className="text-[16px] font-semibold">Up to 10 participants</h2>
            <p className="text-[14px] text-[hsl(var(--text-secondary))] leading-[1.6]">
              Adaptive 1–10 tile grid powered by standard WebRTC and optional LiveKit SFU routing.
            </p>
          </div>
          <div className="space-y-2.5">
            <Zap className="w-5 h-5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
            <h2 className="text-[16px] font-semibold">Zero installs required</h2>
            <p className="text-[14px] text-[hsl(var(--text-secondary))] leading-[1.6]">
              Works directly in modern desktop and mobile browsers — no extensions, no desktop downloads.
            </p>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
