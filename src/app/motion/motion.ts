import { Injectable, NgZone, inject } from '@angular/core';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

/** One place that owns smooth scrolling and tells components whether to animate at all. */
@Injectable({ providedIn: 'root' })
export class Motion {
  readonly reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  readonly touch = typeof matchMedia !== 'undefined' && matchMedia('(hover: none)').matches;
  lenis?: Lenis;
  private zone = inject(NgZone);

  start() {
    if (this.reduced || this.lenis) return;
    this.zone.runOutsideAngular(() => {
      const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
      this.lenis = lenis;
    });
  }

  scrollTo(target: string | HTMLElement) {
    const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
    if (!el) return;
    if (this.lenis) this.lenis.scrollTo(el, { offset: 0, duration: 1.4 });
    else el.scrollIntoView({ behavior: this.reduced ? 'auto' : 'smooth' });
  }
}
