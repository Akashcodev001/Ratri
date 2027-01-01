import { Link } from 'react-router-dom';
import { Tv } from 'lucide-react';
import { SITE_URL } from '../../config/site';

/**
 * Shared production footer with crawlable internal links across all public routes.
 * Zero dead links, zero fabricated stats, explicit open-source brand identity.
 */
export function SiteFooter() {
  const year = 2027;
  return (
    <footer className="w-full bg-[#07090E] text-[#F5F7FA] border-t border-white/[0.08]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10 space-y-14 text-left">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 space-y-4">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--accent))] rounded-lg"
            >
              <span className="w-8 h-8 rounded-lg bg-[#D81B48] text-white flex items-center justify-center shadow-sm">
                <Tv className="w-4 h-4 fill-current text-white" aria-hidden="true" />
              </span>
              <span className="font-display font-semibold text-[18px] tracking-[-0.02em] text-white">
                Ratri
              </span>
            </Link>
            <p className="text-[14px] leading-[1.65] text-neutral-300 max-w-sm">
              Free, open-source browser rooms to watch videos, listen to music,
              talk over voice and video, share screens, and play games with friends.
              Not affiliated with the ratri.app OTT streaming service.
            </p>
          </div>

          <div className="lg:col-span-2 lg:col-start-5 space-y-3 border-t lg:border-t-0 lg:border-l border-white/[0.08] pt-6 lg:pt-0 lg:pl-7">
            <h3 className="text-[13px] font-semibold text-white">Features</h3>
            <ul className="space-y-2.5 text-[14px] text-neutral-300">
              <li><Link to="/features" className="hover:text-white transition-colors">All features</Link></li>
              <li><Link to="/features/watch-together" className="hover:text-white transition-colors">Watch Together</Link></li>
              <li><Link to="/features/listen-together" className="hover:text-white transition-colors">Listen Together</Link></li>
              <li><Link to="/features/voice-video" className="hover:text-white transition-colors">Voice &amp; Video</Link></li>
              <li><Link to="/features/screen-sharing" className="hover:text-white transition-colors">Screen Sharing</Link></li>
              <li><Link to="/features/games" className="hover:text-white transition-colors">Multiplayer Games</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3 border-t lg:border-t-0 lg:border-l border-white/[0.08] pt-6 lg:pt-0 lg:pl-7">
            <h3 className="text-[13px] font-semibold text-white">Resources</h3>
            <ul className="space-y-2.5 text-[14px] text-neutral-300">
              <li><Link to="/how-it-works" className="hover:text-white transition-colors">How it works</Link></li>
              <li><Link to="/guides" className="hover:text-white transition-colors">Guides</Link></li>
              <li><Link to="/guides/watch-videos-with-friends" className="hover:text-white transition-colors">Watch videos together</Link></li>
              <li><Link to="/guides/listen-to-music-together" className="hover:text-white transition-colors">Listen to music together</Link></li>
              <li><Link to="/guides/virtual-hangout-ideas" className="hover:text-white transition-colors">Virtual hangout ideas</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3 border-t lg:border-t-0 lg:border-l border-white/[0.08] pt-6 lg:pt-0 lg:pl-7">
            <h3 className="text-[13px] font-semibold text-white">Company &amp; Legal</h3>
            <ul className="space-y-2.5 text-[14px] text-neutral-300">
              <li><Link to="/about" className="hover:text-white transition-colors">About Ratri</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Contact &amp; Support</Link></li>
              <li><Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-white transition-colors">Terms of Use</Link></li>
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
            </ul>
          </div>
        </div>

        <div className="border-t border-white/[0.08] pt-10 flex flex-col gap-6">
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
              <a
                href={SITE_URL}
                className="text-neutral-300 hover:text-white transition-colors"
              >
                {SITE_URL.replace(/^https?:\/\//, '')}
              </a>
              {' · '}
              Built by{' '}
              <a
                href="https://github.com/Akashcodev001"
                target="_blank"
                rel="noreferrer"
                className="text-white hover:underline font-medium"
              >
                Akash
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
