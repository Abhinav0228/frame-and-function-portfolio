import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject } from '@angular/core';
import { gsap } from 'gsap';
import { Motion } from '../../motion/motion';
import { SERVICES } from '../../data/site';

@Component({
  selector: 'app-services',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './services.html',
  styleUrl: './services.scss',
})
export class Services {
  readonly services = SERVICES;

  constructor() {
    const motion = inject(Motion);
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      // The reel card's phone plays the Klara loop while hovered (never with reduced motion).
      const cards = Array.from(host.querySelectorAll<HTMLElement>('.svc__card'));
      const offs: (() => void)[] = [];
      if (!motion.reduced) {
        cards.forEach((card) => {
          const v = card.querySelector<HTMLVideoElement>('video');
          if (!v) return;
          const on = () => { v.preload = 'auto'; v.play().catch(() => {}); };
          const off = () => v.pause();
          card.addEventListener('pointerenter', on); card.addEventListener('pointerleave', off);
          offs.push(() => { card.removeEventListener('pointerenter', on); card.removeEventListener('pointerleave', off); });
        });
      }
      destroy.onDestroy(() => offs.forEach((f) => f()));
      if (motion.reduced) return;
      const mm = gsap.matchMedia();
      mm.add('(min-width: 861px)', () => {
        // Cards rise out of the bottom edge tilted, then settle in a row as you scroll (like the reference).
        gsap.fromTo('.svc__card', {
          y: (i) => 380 + i * 90, rotate: (i) => [-14, 9, -7, 12][i] ?? 0, scale: 0.9,
        }, {
          y: 0, rotate: (i) => [-3, 2, -2, 3][i] ?? 0, scale: 1, ease: 'power2.out', stagger: 0.06,
          scrollTrigger: { trigger: host.querySelector('.svc'), start: 'top 75%', end: 'center 55%', scrub: 1 },
        });

        // Pointer tilt (max 6°) with a glare that follows the pointer; the artwork lifts in parallax.
        if (motion.touch) return;
        const handlers = cards.map((card) => {
          const tilt = card.querySelector<HTMLElement>('.svc__tilt')!;
          const art = card.querySelector<HTMLElement>('.svc__art > *');
          // GSAP's own property names (rotationX/Y); the rotateX/Y aliases aren't allowed in quickTo.
          gsap.set(tilt, { rotationX: 0, rotationY: 0 });
          const rx = gsap.quickTo(tilt, 'rotationX', { duration: 0.6, ease: 'power3' });
          const ry = gsap.quickTo(tilt, 'rotationY', { duration: 0.6, ease: 'power3' });
          if (art) gsap.set(art, { x: 0, y: 0 });
          const ax = art ? gsap.quickTo(art, 'x', { duration: 0.8, ease: 'power3' }) : null;
          const ay = art ? gsap.quickTo(art, 'y', { duration: 0.8, ease: 'power3' }) : null;
          const move = (e: PointerEvent) => {
            const r = tilt.getBoundingClientRect();
            const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
            ry(nx * 12); rx(-ny * 12); ax?.(nx * 10); ay?.(ny * 10 - 6);
            tilt.style.setProperty('--gx', `${(nx + 0.5) * 100}%`);
            tilt.style.setProperty('--gy', `${(ny + 0.5) * 100}%`);
          };
          const leave = () => { rx(0); ry(0); ax?.(0); ay?.(0); };
          card.addEventListener('pointermove', move); card.addEventListener('pointerleave', leave);
          return () => { card.removeEventListener('pointermove', move); card.removeEventListener('pointerleave', leave); };
        });
        return () => handlers.forEach((f) => f());
      });
      mm.add('(max-width: 860px)', () => {
        gsap.utils.toArray<HTMLElement>('.svc__card').forEach((el, i) => {
          gsap.from(el, { y: 80, rotate: i % 2 ? 6 : -6, opacity: 0, duration: 1, ease: 'expo.out',
            scrollTrigger: { trigger: el, start: 'top 90%' } });
        });
      });
      destroy.onDestroy(() => mm.revert());
    });
  }
}
