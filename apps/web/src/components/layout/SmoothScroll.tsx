import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Site-wide Lenis smooth scroll for public website pages.
 * Automatically disabled on active real-time rooms (/r/*) and admin views
 * so WebRTC chat drawers, modals, and drag controls remain native.
 *
 * Follows Darkroom Engineering's recommended React Router + GSAP setup:
 * - Single driver (autoRaf: true) + ScrollTrigger.update on Lenis scroll
 * - No gsap.ticker.lagSmoothing(0)
 * - respectReducedMotion left at default (true)
 * - stopInertiaOnNavigate + popstate reset() for clean SPA navigation
 */
export function SmoothScroll() {
  const { pathname, hash } = useLocation();
  const lenisRef = useRef<Lenis | null>(null);
  const isRoomRoute = pathname.startsWith('/r/');

  useEffect(() => {
    if (isRoomRoute) return;

    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.09,
      smoothWheel: true,
      anchors: { offset: -72 },
      stopInertiaOnNavigate: true,
      autoToggle: true,
      allowNestedScroll: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const onPopState = () => {
      lenis.reset();
    };
    window.addEventListener('popstate', onPopState);

    return () => {
      window.removeEventListener('popstate', onPopState);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [isRoomRoute]);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis || isRoomRoute) return;

    if (hash) {
      const target = document.querySelector<HTMLElement>(hash);
      if (target) {
        lenis.scrollTo(target, { offset: -72 });
      }
      return;
    }

    lenis.scrollTo(0, { immediate: true });
    const timer = window.setTimeout(() => ScrollTrigger.refresh(), 120);
    return () => window.clearTimeout(timer);
  }, [pathname, hash, isRoomRoute]);

  return null;
}
