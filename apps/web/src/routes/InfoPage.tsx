import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { SeoHead } from '../components/seo/SeoHead';
import { SiteFooter } from '../components/layout/SiteFooter';
import { getCanonicalUrl } from '../config/site';

interface InfoShellProps {
  title: string;
  description: string;
  path: string;
  kicker: string;
  h1: string;
  lead: string;
  children: React.ReactNode;
}

function InfoShell({ title, description, path, kicker, h1, lead, children }: InfoShellProps) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    url: getCanonicalUrl(path),
    description,
  };

  return (
    <div className="min-h-screen bg-[hsl(var(--bg))] text-[hsl(var(--text))] flex flex-col">
      <SeoHead title={title} description={description} canonicalPath={path} jsonLd={jsonLd} />
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10 text-left">
        <header className="space-y-4">
          <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[#D81B48] dark:text-[#FF6B8B]">
            {kicker}
          </p>
          <h1
            className="font-display font-medium tracking-[-0.03em] leading-[1.08]"
            style={{ fontSize: 'clamp(2rem, 3.8vw, 3rem)' }}
          >
            {h1}
          </h1>
          <p className="text-[17px] leading-[1.65] text-[hsl(var(--text-secondary))] max-w-[65ch]">
            {lead}
          </p>
        </header>
        <div className="space-y-8 text-[15px] leading-[1.72] text-[hsl(var(--text-secondary))]">
          {children}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export function HowItWorksPage() {
  return (
    <InfoShell
      title="How Ratri Works — Private Browser Rooms in Seconds"
      description="Learn how to create a Ratri room, invite friends with a link, watch videos or listen to music in sync, use WebRTC voice/video, and auto-expire rooms."
      path="/how-it-works"
      kicker="How it works"
      h1="From an idea to a shared room in four steps"
      lead="Ratri keeps remote nights simple: open one link in your browser, bring your friends, and pick what you want to do together."
    >
      <ol className="grid grid-cols-1 sm:grid-cols-2 gap-6 list-none pl-0">
        {[
          { step: '1', title: 'Create a room', body: 'Choose Watch, Voice, or Chill on the homepage. Ratri generates a unique private room URL immediately with no account required.' },
          { step: '2', title: 'Share your invite link', body: 'Send the room URL or 6-character code to friends. Guests join straight from desktop or mobile browsers with mic and camera muted by default.' },
          { step: '3', title: 'Pick an activity', body: 'Load a YouTube or direct MP4 link, share a browser tab or window, enable WebRTC voice/video, chat, react, or launch one of the built-in games.' },
          { step: '4', title: 'Close & auto-expire', body: 'When everyone leaves, ephemeral rooms expire automatically five minutes later so private links do not linger.' },
        ].map((item) => (
          <li key={item.step} className="p-6 rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))] space-y-2">
            <span className="inline-flex w-7 h-7 rounded-full border border-[hsl(var(--border-strong))] items-center justify-center font-mono text-[12px] font-semibold text-[#D81B48] dark:text-[#FF6B8B]">
              {item.step}
            </span>
            <h2 className="text-[17px] font-semibold text-[hsl(var(--text))]">{item.title}</h2>
            <p className="text-[14px] leading-[1.65]">{item.body}</p>
          </li>
        ))}
      </ol>
      <div className="pt-2">
        <Link
          to="/"
          className="h-11 px-6 rounded-xl bg-[#D81B48] hover:bg-[#BE173F] text-white text-[14px] font-semibold inline-flex items-center gap-2"
        >
          <span>Create a room now</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>
    </InfoShell>
  );
}

export function AboutPage() {
  return (
    <InfoShell
      title="About Ratri — Open-Source Social Hangout Rooms"
      description="Ratri is an open-source real-time social room platform built with React, NestJS, Socket.IO, and WebRTC. Not affiliated with the ratri.app OTT streaming app."
      path="/about"
      kicker="About"
      h1="Built for quiet, unhurried nights with friends"
      lead="Named after the Sanskrit and Hindi word for night, Ratri brings synchronized watching, shared listening, voice and video, screen sharing, chat, and games into one browser tab."
    >
      <section className="space-y-3">
        <h2 className="font-display text-2xl font-medium text-[hsl(var(--text))]">Not the OTT app</h2>
        <p>
          Ratri (this open-source web project at <strong className="text-[hsl(var(--text))]">ratri-silk.vercel.app</strong>) is
          independent and <strong className="text-[hsl(var(--text))]">not affiliated with ratri.app</strong> (Flowing Water Films Private Limited).
          We do not host, sell, or stream copyrighted movies or TV shows. Ratri is a real-time hangout utility where friends share supported media links or their own screens.
        </p>
      </section>
      <section className="space-y-3">
        <h2 className="font-display text-2xl font-medium text-[hsl(var(--text))]">Open-source architecture</h2>
        <p>
          Ratri is built transparently with React 19, TypeScript, Tailwind CSS, NestJS, Socket.IO for sub-second room state and playback sync, and WebRTC (with optional LiveKit SFU &amp; TURN support) for voice, video, and screen sharing.
        </p>
      </section>
    </InfoShell>
  );
}

export function ContactPage() {
  return (
    <InfoShell
      title="Contact & Support — Ratri"
      description="Report bugs, request features, or reach the open-source Ratri maintainer on GitHub."
      path="/contact"
      kicker="Contact"
      h1="Questions, bugs, or feedback"
      lead="Ratri is maintained openly on GitHub. Issue reports and pull requests are the fastest way to reach the project."
    >
      <div className="p-6 rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))] space-y-4">
        <h2 className="text-[18px] font-semibold text-[hsl(var(--text))]">GitHub Issues &amp; Repository</h2>
        <p className="text-[14px]">
          For bug reports (include browser name and steps to reproduce), feature ideas, or security disclosures, open an issue in the official repository.
        </p>
        <a
          href="https://github.com/Akashcodev001/Ratri/issues"
          target="_blank"
          rel="noreferrer"
          className="h-10 px-5 rounded-xl bg-[#D81B48] hover:bg-[#BE173F] text-white text-[14px] font-semibold inline-flex items-center gap-2"
        >
          <ExternalLink className="w-4 h-4" aria-hidden="true" />
          <span>Open GitHub Issues</span>
        </a>
      </div>
    </InfoShell>
  );
}

export function PrivacyPage() {
  return (
    <InfoShell
      title="Privacy Policy — Ratri"
      description="How Ratri handles guest display names, ephemeral rooms, real-time media streams, and privacy."
      path="/privacy"
      kicker="Legal"
      h1="Privacy Policy"
      lead="Ratri is designed around guest-first, ephemeral rooms with minimal data collection."
    >
      <section className="space-y-3">
        <h2 className="font-display text-xl font-medium text-[hsl(var(--text))]">Guest-first rooms</h2>
        <p>You do not need an account, email address, or password to create or join a Ratri room. Display names and room theme preferences are stored locally in your browser.</p>
      </section>
      <section className="space-y-3">
        <h2 className="font-display text-xl font-medium text-[hsl(var(--text))]">Audio, video, and screen shares</h2>
        <p>Camera, microphone, and screen-share tracks are only captured after you click a control and grant browser permission. Media is transmitted in real time via WebRTC (peer-to-peer or configured SFU relay) and is not recorded by Ratri.</p>
      </section>
      <section className="space-y-3">
        <h2 className="font-display text-xl font-medium text-[hsl(var(--text))]">Ephemeral room expiration &amp; search privacy</h2>
        <p>Empty rooms are automatically marked idle and scheduled to expire five minutes after all participants leave. Room URLs under <code className="text-[hsl(var(--text))]">/r/</code> are blocked from search indexing via <code className="text-[hsl(var(--text))]">robots.txt</code>, <code className="text-[hsl(var(--text))]">X-Robots-Tag: noindex, nofollow</code>, and meta robots tags.</p>
      </section>
    </InfoShell>
  );
}

export function TermsPage() {
  return (
    <InfoShell
      title="Terms of Use — Ratri"
      description="Acceptable use and user-provided media guidelines for Ratri browser rooms."
      path="/terms"
      kicker="Legal"
      h1="Terms of Use"
      lead="Ratri is provided as-is for lawful, respectful real-time social hangouts between friends."
    >
      <section className="space-y-3">
        <h2 className="font-display text-xl font-medium text-[hsl(var(--text))]">User-provided links &amp; media</h2>
        <p>Ratri does not host, claim ownership of, or distribute copyrighted movies, TV series, or music. Participants are responsible for ensuring they have the right to view or share any link or screen content inside a room.</p>
      </section>
      <section className="space-y-3">
        <h2 className="font-display text-xl font-medium text-[hsl(var(--text))]">Acceptable behavior</h2>
        <p>Do not use Ratri to distribute unlawful content, harass other users, attempt unauthorized access to private rooms, or disrupt real-time infrastructure.</p>
      </section>
      <section className="space-y-3">
        <h2 className="font-display text-xl font-medium text-[hsl(var(--text))]">No affiliation with ratri.app</h2>
        <p>Ratri (this open-source project) has no affiliation with Flowing Water Films Private Limited or the subscription OTT app at ratri.app.</p>
      </section>
    </InfoShell>
  );
}
