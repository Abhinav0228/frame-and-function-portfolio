import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject } from '@angular/core';
import { gsap } from 'gsap';
import { Motion } from '../../motion/motion';
import { SITE } from '../../data/site';

@Component({
  selector: 'app-cta',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './cta.html',
  styleUrl: './cta.scss',
})
export class Cta {
  readonly site = SITE;
  readonly mailto = `mailto:${SITE.email}?subject=${encodeURIComponent('New project for Frame & Function')}`;

  constructor() {
    const motion = inject(Motion);
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      if (motion.reduced) return;
      const ctx = gsap.context(() => {
        // The orange panel opens up from a rounded card to full bleed as it arrives.
        gsap.fromTo('.cta__panel', { clipPath: 'inset(12% 8% 12% 8% round 48px)' }, {
          clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none',
          scrollTrigger: { trigger: host, start: 'top 90%', end: 'top 20%', scrub: true },
        });
      }, host);
      // Magnetic main button.
      let off = () => {};
      const btn = host.querySelector<HTMLElement>('.cta__big');
      if (btn && !motion.touch) {
        const x = gsap.quickTo(btn, 'x', { duration: 0.6, ease: 'power3' });
        const y = gsap.quickTo(btn, 'y', { duration: 0.6, ease: 'power3' });
        const move = (e: PointerEvent) => { const r = btn.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * 0.3); y((e.clientY - r.top - r.height / 2) * 0.3); };
        const leave = () => { x(0); y(0); };
        btn.addEventListener('pointermove', move); btn.addEventListener('pointerleave', leave);
        off = () => { btn.removeEventListener('pointermove', move); btn.removeEventListener('pointerleave', leave); };
      }
      destroy.onDestroy(() => { ctx.revert(); off(); });
    });
  }
}
