import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject } from '@angular/core';
import { gsap } from 'gsap';
import { Motion } from '../../motion/motion';
import { BRAND, POSTERS, SITE } from '../../data/site';

/** The studio's own identity and Instagram feed: posters fan out, the phone feed scrolls. */
@Component({
  selector: 'app-brand',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './brand.html',
  styleUrl: './brand.scss',
})
export class Brand {
  readonly site = SITE;
  readonly brand = BRAND;
  /** The feed in the phone: brand posts mixed with client posters, repeated so the scroll loops. */
  readonly feed = (() => {
    const mix = BRAND.flatMap((b, i) => [b, POSTERS[i * 2], POSTERS[i * 2 + 1]]).filter(Boolean);
    return [...mix, ...mix];
  })();

  constructor() {
    const motion = inject(Motion);
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      const ctx = gsap.context(() => {
        const cards = gsap.utils.toArray<HTMLElement>('.br__card');
        const n = cards.length;
        const fanned = {
          rotate: (i: number) => (i - (n - 1) / 2) * 9,
          x: (i: number) => (i - (n - 1) / 2) * Math.min(62, window.innerWidth / (window.innerWidth < 700 ? 13 : 9)),
          y: (i: number) => Math.abs(i - (n - 1) / 2) * 18,
        };
        // Reduced motion: show the fan already open, so every card is visible.
        if (motion.reduced) { gsap.set(cards, fanned); return; }
        gsap.fromTo(cards, { rotate: 0, x: 0, y: 0 }, {
          ...fanned, ease: 'none',
          scrollTrigger: { trigger: host.querySelector('.br__fan'), start: 'top 85%', end: 'center 45%', scrub: true },
        });
      }, host);
      destroy.onDestroy(() => ctx.revert());
    });
  }
}
