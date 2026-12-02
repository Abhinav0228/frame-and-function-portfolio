import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject } from '@angular/core';
import { gsap } from 'gsap';
import { Motion } from '../../motion/motion';
import { SITE } from '../../data/site';

type WallItem = { t: 'poster' | 'reel' | 'web'; src: string; video?: string };

@Component({
  selector: 'app-hero',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
})
export class Hero {
  readonly site = SITE;
  private motion = inject(Motion);

  /** The wall of real work: three columns that drift in opposite directions. */
  readonly columns: WallItem[][] = [
    [
      { t: 'poster', src: 'work/posters/04-petal-lab.webp' },
      { t: 'web', src: 'work/web/zippi-home.webp' },
      { t: 'poster', src: 'work/posters/06-kesar-bakehouse.webp' },
      { t: 'poster', src: 'work/posters/08-noor-attar.webp' },
    ],
    [
      { t: 'reel', src: 'work/reels/klara.jpg', video: 'work/reels/klara.mp4' },
      { t: 'poster', src: 'work/posters/03-tin-roof-coffee.webp' },
      { t: 'reel', src: 'work/reels/taylor-suite.jpg', video: 'work/reels/taylor-suite.mp4' },
      { t: 'poster', src: 'work/posters/12-iron-yard.webp' },
    ],
    [
      { t: 'poster', src: 'work/posters/09-phool-and-co.webp' },
      { t: 'web', src: 'work/web/balcao-home.webp' },
      { t: 'poster', src: 'work/posters/01-amber-room.webp' },
      { t: 'poster', src: 'work/posters/07-stride-lab.webp' },
    ],
  ];

  /** The phone version: one sideways row. */
  readonly row: WallItem[] = [
    { t: 'poster', src: 'work/posters/04-petal-lab.webp' },
    { t: 'web', src: 'work/web/zippi-home.webp' },
    { t: 'poster', src: 'work/posters/06-kesar-bakehouse.webp' },
    { t: 'poster', src: 'work/reels/klara.jpg' },
    { t: 'poster', src: 'work/posters/03-tin-roof-coffee.webp' },
    { t: 'web', src: 'work/web/balcao-home.webp' },
    { t: 'poster', src: 'work/posters/09-phool-and-co.webp' },
  ];

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      // Reel loops in the wall play only while the hero is on screen (and never with reduced motion).
      const vids = Array.from(host.querySelectorAll<HTMLVideoElement>('.hero__wall video'));
      const io = new IntersectionObserver(([e]) => {
        vids.forEach((v) => {
          if (e.isIntersecting && !this.motion.reduced && getComputedStyle(host.querySelector('.hero__wall')!).display !== 'none') {
            v.preload = 'auto'; v.play().catch(() => {});
          } else v.pause();
        });
      }, { threshold: 0.1 });
      io.observe(host.querySelector('.hero')!);

      if (this.motion.reduced) { destroy.onDestroy(() => io.disconnect()); return; }
      const ctx = gsap.context(() => {
        const tl = gsap.timeline({ defaults: { ease: 'expo.out' }, delay: 0.1 });
        tl.from('.hero__ln > span', { yPercent: 110, duration: 1.3, stagger: 0.08 })
          .from('.hero__who, .hero__lead, .hero__act', { y: 24, opacity: 0, duration: 1, stagger: 0.08 }, 0.35)
          .from('.hero__plane, .hero__row', { opacity: 0, scale: 0.92, duration: 1.8 }, 0.2);
        // Leaving the hero: the copy lifts a little and the wall sinks back.
        const st = { trigger: host, start: 'top top', end: 'bottom top', scrub: true };
        gsap.to('.hero__copy', { yPercent: -12, opacity: 0.4, ease: 'none', scrollTrigger: st });
        gsap.to('.hero__wall', { yPercent: 10, ease: 'none', scrollTrigger: { ...st } });
      }, host);
      destroy.onDestroy(() => { ctx.revert(); io.disconnect(); });
    });
  }

  go(e: Event, id: string) { e.preventDefault(); this.motion.scrollTo(id); }
}
