import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject } from '@angular/core';
import { gsap } from 'gsap';
import { Motion } from '../../motion/motion';
import { CASE_STUDIES, SIDE_PROJECTS } from '../../data/site';

/**
 * Website case studies. Each browser frame scrolls the real full-page capture down and back up
 * while it's on screen; hovering pauses it so the visitor can scroll the page themselves.
 */
@Component({
  selector: 'app-websites',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './websites.html',
  styleUrl: './websites.scss',
})
export class Websites {
  readonly cases = CASE_STUDIES;
  readonly side = SIDE_PROJECTS;

  constructor() {
    const motion = inject(Motion);
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      // ---- Each browser frame ----
      // By default the frame never captures the wheel: the page scrolls past it and the auto-scroll
      // keeps going. Clicking or focusing the frame opts in to scrolling the site by hand; leaving it
      // with the pointer, pressing Escape or moving focus away hands the wheel back. Even while opted
      // in, a wheel that would push past the top or bottom of the site goes to the page instead.
      const SPEED = 90; // px per second
      const HOLD = 1.4; // seconds to rest at the top and bottom
      const views = Array.from(host.querySelectorAll<HTMLElement>('.ws__view')).map((el) => ({
        el, frame: el.closest<HTMLElement>('.ws__frame')!, dir: 1, hold: HOLD, visible: false, active: false, resumeAt: 0, pos: 0,
      }));
      type View = (typeof views)[number];
      const setActive = (v: View, on: boolean) => {
        if (v.active === on) return;
        v.active = on;
        v.frame.classList.toggle('is-active', on);
        if (!on) { v.el.removeAttribute('data-lenis-prevent'); v.pos = v.el.scrollTop; v.resumeAt = performance.now() + 900; }
      };
      const offs: (() => void)[] = [];
      for (const v of views) {
        const on = () => setActive(v, true);
        const leave = () => { setActive(v, false); if (document.activeElement === v.el) v.el.blur(); };
        const blur = () => setActive(v, false);
        const key = (e: KeyboardEvent) => {
          if (e.key === 'Escape') setActive(v, false);
          if (e.key === 'Enter' || e.key === ' ') { if (!v.active) { e.preventDefault(); setActive(v, true); } }
        };
        const wheel = (e: WheelEvent) => {
          if (!v.active) { v.el.removeAttribute('data-lenis-prevent'); return; }
          const max = v.el.scrollHeight - v.el.clientHeight;
          const atEdge = (e.deltaY < 0 && v.el.scrollTop <= 0) || (e.deltaY > 0 && v.el.scrollTop >= max - 1);
          // Lenis reads this attribute on the same event, after this listener runs.
          if (atEdge) v.el.removeAttribute('data-lenis-prevent'); else v.el.setAttribute('data-lenis-prevent', '');
        };
        v.el.addEventListener('click', on);
        v.el.addEventListener('focus', on);
        v.el.addEventListener('blur', blur);
        v.el.addEventListener('keydown', key);
        v.el.addEventListener('wheel', wheel, { passive: true });
        v.frame.addEventListener('pointerleave', leave);
        offs.push(() => {
          v.el.removeEventListener('click', on); v.el.removeEventListener('focus', on); v.el.removeEventListener('blur', blur);
          v.el.removeEventListener('keydown', key); v.el.removeEventListener('wheel', wheel); v.frame.removeEventListener('pointerleave', leave);
        });
      }
      destroy.onDestroy(() => offs.forEach((f) => f()));

      if (motion.reduced) return; // Nothing moves on its own; the frames can still be scrolled by hand.

      const io = new IntersectionObserver((entries) => {
        for (const e of entries) { const v = views.find((x) => x.el === e.target); if (v) v.visible = e.isIntersecting; }
      }, { threshold: 0.35 });
      views.forEach((v) => io.observe(v.el));
      const tick = (_t: number, dt: number) => {
        const now = performance.now();
        for (const v of views) {
          if (!v.visible || v.active || now < v.resumeAt) continue;
          const max = v.el.scrollHeight - v.el.clientHeight;
          if (max <= 0) continue;
          if (v.hold > 0) { v.hold -= dt / 1000; continue; }
          v.pos += v.dir * SPEED * (dt / 1000);
          if (v.pos >= max) { v.pos = max; v.dir = -1; v.hold = HOLD; }
          if (v.pos <= 0) { v.pos = 0; v.dir = 1; v.hold = HOLD; }
          v.el.scrollTop = v.pos;
        }
      };
      gsap.ticker.add(tick);

      // ---- The stack: each panel eases back as the next one slides over it ----
      const ctx = gsap.context(() => {
        const mm = gsap.matchMedia();
        mm.add('(min-width: 901px)', () => {
          const cards = gsap.utils.toArray<HTMLElement>('.ws__case');
          cards.forEach((card, i) => {
            const next = cards[i + 1];
            if (!next) return;
            gsap.to(card.querySelector('.ws__panel'), {
              scale: 0.93, opacity: 0.45, ease: 'none',
              scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 25%', scrub: true },
            });
          });
        });
        gsap.from('.ws__small', { y: 60, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.1,
          scrollTrigger: { trigger: '.ws__more', start: 'top 85%' } });
      }, host);

      destroy.onDestroy(() => { gsap.ticker.remove(tick); io.disconnect(); ctx.revert(); });
    });
  }
}
