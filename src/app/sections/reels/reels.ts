import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject, signal } from '@angular/core';
import { gsap } from 'gsap';
import { Motion } from '../../motion/motion';
import { REELS } from '../../data/site';

@Component({
  selector: 'app-reels',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './reels.html',
  styleUrl: './reels.scss',
})
export class Reels {
  readonly reels = REELS;
  /** Which reel is in view in the phone carousel (drives the dots). */
  readonly active = signal(0);

  onSwipe(e: Event) {
    const list = e.target as HTMLElement;
    const item = list.querySelector<HTMLElement>('.rl__item');
    if (!item) return;
    const step = item.offsetWidth + parseFloat(getComputedStyle(list).columnGap || '0');
    this.active.set(Math.min(this.reels.length - 1, Math.round(list.scrollLeft / step)));
  }

  constructor() {
    const motion = inject(Motion);
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      // Videos only play while on screen, so six loops never run at once off-screen.
      const vids = Array.from(host.querySelectorAll<HTMLVideoElement>('video'));
      const io = new IntersectionObserver((entries) => {
        for (const e of entries) {
          const v = e.target as HTMLVideoElement;
          if (e.isIntersecting && !motion.reduced) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
        }
      }, { threshold: 0.35 });
      vids.forEach((v) => io.observe(v));

      const mm = gsap.matchMedia();
      if (!motion.reduced) {
        mm.add('(min-width: 861px)', () => {
          const track = host.querySelector<HTMLElement>('.rl__track')!;
          const dist = () => track.scrollWidth - window.innerWidth + 80;
          gsap.to(track, {
            x: () => -dist(), ease: 'none',
            scrollTrigger: { trigger: host.querySelector('.rl__pin'), start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true },
          });
          gsap.utils.toArray<HTMLElement>('.rl__phone').forEach((el, i) => {
            gsap.fromTo(el, { rotate: i % 2 ? 4 : -4 }, { rotate: i % 2 ? -3 : 3, ease: 'none',
              scrollTrigger: { trigger: host.querySelector('.rl__pin'), start: 'top top', end: () => `+=${dist()}`, scrub: true } });
          });
        });
      }
      destroy.onDestroy(() => { io.disconnect(); mm.revert(); });
    });
  }
}
