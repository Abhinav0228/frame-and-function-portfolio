import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject, signal } from '@angular/core';
import { gsap } from 'gsap';
import { Motion } from '../../motion/motion';

/** A soft follower that grows and shows a word over anything with data-cursor="Word". */
@Component({
  selector: 'app-cursor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="cur" [class.is-label]="label()"><span>{{ label() }}</span></div>`,
  styles: `
    :host { position: fixed; inset: 0; pointer-events: none; z-index: 100; }
    .cur {
      position: fixed; left: 0; top: 0; width: 14px; height: 14px; margin: -7px 0 0 -7px; border-radius: 50%;
      background: var(--accent); mix-blend-mode: normal; opacity: 0;
      display: grid; place-items: center; transition: width .35s var(--ease), height .35s var(--ease), margin .35s var(--ease), opacity .3s;
    }
    .cur span { font-family: var(--f-display); font-weight: 600; font-size: 14px; color: #fff; opacity: 0; transition: opacity .2s; white-space: nowrap; }
    .cur.is-label { width: 86px; height: 86px; margin: -43px 0 0 -43px; }
    .cur.is-label span { opacity: 1; }
    @media (hover: none) { :host { display: none; } }
  `,
})
export class Cursor {
  readonly label = signal('');
  constructor() {
    const motion = inject(Motion);
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      if (motion.touch || motion.reduced) return;
      const dot = host.querySelector<HTMLElement>('.cur')!;
      const x = gsap.quickTo(dot, 'x', { duration: 0.45, ease: 'power3' });
      const y = gsap.quickTo(dot, 'y', { duration: 0.45, ease: 'power3' });
      const move = (e: PointerEvent) => {
        dot.style.opacity = '1';
        x(e.clientX); y(e.clientY);
        const t = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-cursor]');
        const l = t?.dataset['cursor'] ?? '';
        if (l !== this.label()) this.label.set(l);
      };
      const leave = () => (dot.style.opacity = '0');
      window.addEventListener('pointermove', move, { passive: true });
      document.addEventListener('pointerleave', leave);
      destroy.onDestroy(() => { window.removeEventListener('pointermove', move); document.removeEventListener('pointerleave', leave); });
    });
  }
}
