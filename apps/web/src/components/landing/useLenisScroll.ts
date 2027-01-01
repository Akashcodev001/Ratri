import { useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Landing-page GSAP ScrollTrigger reveals synced with the global <SmoothScroll />
 * Lenis instance (which fires ScrollTrigger.update on every Lenis scroll frame).
 * Automatically bypassed when prefers-reduced-motion: reduce is active.
 */
export function useLenisScroll(containerRef: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    // Refresh measurements once images/fonts settle
    const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 300);

    const ctx = gsap.context(() => {
      // Staggered editorial reveals (keep opacity: 1 at rest so text is never hidden from users/bots)
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 18 },
          {
            y: 0,
            duration: 0.68,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: el,
              start: 'top 92%',
              once: true,
            },
          }
        );
      });

      // Subtle masked image entrance scale
      gsap.utils.toArray<HTMLElement>('[data-reveal-media]').forEach((el) => {
        gsap.fromTo(
          el,
          { scale: 1.05, opacity: 0.85 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.9,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              once: true,
            },
          }
        );
      });

      // Subtle scroll-linked horizontal divider line draw
      gsap.utils.toArray<HTMLElement>('[data-reveal-line]').forEach((el) => {
        gsap.fromTo(
          el,
          { scaleX: 0 },
          {
            scaleX: 1,
            transformOrigin: 'left center',
            duration: 0.85,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });

      // Scroll-linked journey progress rail fill (How Ratri works)
      const rail = document.querySelector<HTMLElement>('[data-journey-progress]');
      if (rail) {
        gsap.fromTo(
          rail,
          { scaleX: 0 },
          {
            scaleX: 1,
            transformOrigin: 'left center',
            ease: 'none',
            scrollTrigger: {
              trigger: '#how-it-works',
              start: 'top 72%',
              end: 'bottom 68%',
              scrub: 0.4,
            },
          }
        );
      }

      // Gentle vertical parallax on editorial photos
      gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: -4 },
          {
            yPercent: 4,
            ease: 'none',
            scrollTrigger: {
              trigger: el.parentElement || el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      });
    }, containerRef);

    return () => {
      window.clearTimeout(refreshTimer);
      ctx.revert();
    };
  }, [containerRef]);
}
