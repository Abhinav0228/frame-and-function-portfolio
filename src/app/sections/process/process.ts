import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject } from '@angular/core';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Motion } from '../../motion/motion';
import { PROCESS } from '../../data/site';

/** Accent per step: the accent itself, a darker shade for text on porcelain, and the panel tint (dark → light). */
const TONES = [
  { accent: '#2A44E8', ink: '#2A44E8', dark: '#121C6E', light: '#2A44E8' }, // Brief: cobalt
  { accent: '#F4581F', ink: '#B83D10', dark: '#5E1E06', light: '#D24A16' }, // Design: ember
  { accent: '#1F9D6B', ink: '#137A52', dark: '#06362A', light: '#1A8A5E' }, // Build & edit: emerald
  { accent: '#D9A441', ink: '#8E6416', dark: '#3F2C0B', light: '#B8862C' }, // Launch & support: gold
];

type Tok = { t: string; c?: 'k' | 'f' | 's' | 'p' };

/**
 * "How a project runs". On desktop the section pins and plays as a four-step story, each step with
 * its own colour and a small animated artefact. On phones (and with reduced motion) the steps stack.
 */
@Component({
  selector: 'app-process',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './process.html',
  styleUrl: './process.scss',
})
export class Process {
  readonly steps = PROCESS.map((s, i) => ({ ...s, ...TONES[i] }));
  readonly briefQs = ['Who are your customers?', 'What needs to change?', 'Timeline and budget'];
  readonly swatches = ['#5E1E06', '#B83D10', '#F4581F', '#F9B48F'];
  readonly code: Tok[][] = [
    [{ t: '@Component', c: 'k' }, { t: '({ selector: ' }, { t: "'app-hero'", c: 's' }, { t: ' })' }],
    [{ t: 'export class', c: 'k' }, { t: ' Hero {' }],
    [{ t: '  readonly ' }, { t: 'work', c: 'f' }, { t: ' = ' }, { t: 'signal', c: 'f' }, { t: '(WORK);' }],
    [{ t: '  constructor', c: 'k' }, { t: '() {' }],
    [{ t: '    afterNextRender', c: 'f' }, { t: '(() => ' }, { t: 'reveal', c: 'f' }, { t: '(' }, { t: "'.hero'", c: 's' }, { t: '));' }],
    [{ t: '  }' }],
    [{ t: '}' }],
  ];

  constructor() {
    const motion = inject(Motion);
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      if (motion.reduced) return; // Everything is already in its final state; no pinning.
      const section = host.querySelector<HTMLElement>('.pr')!;
      const steps = Array.from(host.querySelectorAll<HTMLElement>('.pr__step'));
      const mm = gsap.matchMedia();

      // Desktop: pin and scrub through the four steps.
      mm.add('(min-width: 901px)', () => {
        section.classList.add('is-pinned');
        const rail = Array.from(host.querySelectorAll<HTMLElement>('.pr__rail li'));
        const fill = host.querySelector<HTMLElement>('.pr__fill')!;
        const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });
        const starts: number[] = [];
        // Transitions: the outgoing copy fades out first, then the new copy fades in, so text never
        // overprints. The new panel wipes up over the old one at full opacity, so no mixed-colour frame.
        const copy = (st: HTMLElement) => st.querySelector<HTMLElement>('.pr__copy')!;
        const panel = (st: HTMLElement) => st.querySelector<HTMLElement>('.pr__panel')!;
        const SHUT = 'inset(100% 0% 0% 0% round 28px)', OPEN = 'inset(0% 0% 0% 0% round 28px)';
        gsap.set(steps.slice(1), { autoAlpha: 0 });
        steps.forEach((step, i) => {
          if (i > 0) {
            const prev = steps[i - 1];
            tl.set(step, { autoAlpha: 1 })
              .set(copy(step), { opacity: 0 })
              .to(copy(prev), { opacity: 0, y: -24, duration: 0.22, ease: 'power1.in' })
              .fromTo(panel(step), { clipPath: SHUT }, { clipPath: OPEN, duration: 0.5, ease: 'power2.inOut' }, '<')
              .fromTo(copy(step), { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }, '<0.24')
              .set(prev, { autoAlpha: 0 });
          }
          starts.push(tl.duration() - (i ? 0.26 : 0));
          tl.add(this.artefact(i, step));
          tl.to({}, { duration: 0.6 }); // a beat to look at the finished artefact
        });
        tl.to(fill, { scaleX: 1, duration: tl.duration(), ease: 'none' }, 0);
        let now = -1;
        const st = ScrollTrigger.create({
          trigger: section, start: 'top top', end: () => `+=${window.innerHeight * 4}`,
          pin: true, scrub: 0.6, animation: tl, invalidateOnRefresh: true,
          onUpdate: () => {
            const t = tl.time();
            let k = 0;
            starts.forEach((s, j) => { if (t >= s - 0.01) k = j; });
            if (k !== now) {
              now = k;
              rail.forEach((li, j) => { li.classList.toggle('is-on', j <= k); li.classList.toggle('is-now', j === k); });
            }
          },
        });
        ScrollTrigger.refresh();
        return () => { st.kill(); tl.kill(); gsap.set(steps, { clearProps: 'all' }); section.classList.remove('is-pinned'); };
      });

      // Phones: each step's artefact plays once as it comes into view.
      mm.add('(max-width: 900px)', () => {
        steps.forEach((step, i) => {
          const tl = this.artefact(i, step).pause();
          ScrollTrigger.create({ trigger: step.querySelector('.pr__panel'), start: 'top 78%', once: true, onEnter: () => tl.play() });
        });
      });
      destroy.onDestroy(() => mm.revert());
    });
  }

  /** The little animation inside step i's panel. Every tween is a `from`, so the resting CSS is the final state. */
  private artefact(i: number, step: HTMLElement): gsap.core.Timeline {
    const q = (s: string) => Array.from(step.querySelectorAll<HTMLElement>(s));
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    switch (i) {
      case 0: // Brief: lines type in, ticks pop, the plan goes out.
        tl.from(q('.a1__card'), { y: 50, opacity: 0, scale: 0.96, duration: 0.5 });
        q('.a1__list li').forEach((li) => {
          tl.from(li.querySelector('.a1__q'), { clipPath: 'inset(0 100% 0 0)', duration: 0.45, ease: 'none' })
            .from(li.querySelector('.a1__box'), { backgroundColor: 'rgba(255,255,255,0)', duration: 0.15, ease: 'none' })
            .from(li.querySelector('.a1__box svg'), { scale: 0, rotate: -30, duration: 0.25, ease: 'back.out(3)' }, '<');
        });
        tl.from(q('.a1__sent'), { y: 24, opacity: 0, scale: 0.9, duration: 0.4, ease: 'back.out(2)' });
        break;
      case 1: // Design: blocks snap into a layout, swatches and type arrive, the poster drops in.
        tl.from(q('.a2__board'), { y: 40, opacity: 0, duration: 0.45 })
          .from(q('.a2__b'), {
            x: (j) => [-60, 80, 120, -90, 70, -110, 40, 100][j] ?? 0, y: (j) => [-40, 60, -70, 50, 90, 70, 110, -60][j] ?? 0,
            rotate: (j) => [-12, 8, 14, -10, 6, -8, 12, -14][j] ?? 0, opacity: 0, duration: 0.6, stagger: 0.07, ease: 'back.out(1.4)',
          })
          .from(q('.a2__sw span'), { scale: 0, duration: 0.3, stagger: 0.06, ease: 'back.out(2.5)' })
          .from(q('.a2__type'), { y: 16, opacity: 0, duration: 0.35 }, '<0.1')
          .from(q('.a2__hero img'), { yPercent: -70, opacity: 0, scale: 1.25, duration: 0.55, ease: 'back.out(1.2)' });
        break;
      case 2: // Build & edit: code types in, clips slide onto the timeline, the playhead sweeps.
        tl.from(q('.a3__ed'), { y: 40, opacity: 0, duration: 0.45 })
          .from(q('.a3__ln'), { clipPath: 'inset(0 100% 0 0)', duration: 0.3, stagger: 0.22, ease: 'none' })
          .from(q('.a3__tl'), { y: 30, opacity: 0, duration: 0.4 }, '-=0.4')
          .from(q('.a3__clip'), { x: 160, opacity: 0, duration: 0.4, stagger: 0.06, ease: 'power2.out' })
          .fromTo(q('.a3__head'), { x: 0 }, { x: () => (step.querySelector<HTMLElement>('.a3__tracks')?.clientWidth ?? 200) * 0.94, duration: 0.9, ease: 'none' });
        break;
      default: // Launch: the site goes live, a toast confirms it, the hand-over chips land.
        tl.from(q('.a4__browser'), { y: 50, opacity: 0, scale: 0.95, duration: 0.5 })
          .from(q('.a4__live'), { scale: 0, opacity: 0, duration: 0.3, ease: 'back.out(3)' })
          .from(q('.a4__toast'), { x: 80, opacity: 0, duration: 0.45, ease: 'back.out(1.6)' })
          .from(q('.a4__chips li'), { y: 18, opacity: 0, duration: 0.35, stagger: 0.12 });
    }
    return tl;
  }
}
