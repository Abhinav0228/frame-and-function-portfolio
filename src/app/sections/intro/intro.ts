import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject, signal } from '@angular/core';
import { gsap } from 'gsap';
import { Motion } from '../../motion/motion';
import { CLIENTS, SITE } from '../../data/site';

@Component({
  selector: 'app-intro',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './intro.html',
  styleUrl: './intro.scss',
})
export class Intro {
  readonly site = SITE;
  readonly clients = CLIENTS;

  /** The statement, word by word, so each word can light up as it is read. */
  readonly tokens = [
    ...'I design and build websites, posters, reels and feeds for shops, clinics, cafés and startups that want to be'
      .split(' ').map((text) => ({ text: text + ' ', italic: false })),
    { text: 'taken ', italic: true }, { text: 'seriously.', italic: true },
  ];

  /** The four crafts, in the same colours as the service cards further down. */
  readonly crafts = [
    { label: 'Websites & web apps', color: '#2A44E8', href: '#websites' },
    { label: 'Posters & brand visuals', color: '#C2410C', href: '#archive' },
    { label: 'Reels & motion', color: '#8A1F4C', href: '#reels' },
    { label: 'Social media handling', color: '#0F6B47', href: '#social' },
  ];

  /** Local time in Chandigarh, so a client abroad knows when to expect a reply. */
  readonly time = signal(this.now());
  private motion = inject(Motion);

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      const clock = setInterval(() => this.time.set(this.now()), 10_000);
      destroy.onDestroy(() => clearInterval(clock));
      if (this.motion.reduced) return;

      const ctx = gsap.context(() => {
        // Reading is the animation: words light up in order as the statement scrolls into view.
        gsap.fromTo('.intro__w', { opacity: 0.15 }, {
          opacity: 1, stagger: 0.12, ease: 'none',
          scrollTrigger: { trigger: '.intro__text', start: 'top 88%', end: 'bottom 92%', scrub: true },
        });
        // The card rises once, then its lines follow.
        const tl = gsap.timeline({ scrollTrigger: { trigger: '.intro__card', start: 'top 85%', once: true } });
        tl.from('.intro__card', { y: 60, opacity: 0, duration: 1.1, ease: 'expo.out' })
          .from('.intro__card-head, .intro__time, .intro__jump, .intro__crafts li', { y: 14, opacity: 0, duration: 0.7, stagger: 0.06, ease: 'power3.out' }, 0.25);
        gsap.from('.intro__band', { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out',
          scrollTrigger: { trigger: '.intro__band', start: 'top 90%' } });
      }, host);

      // The client name nearest the middle of the screen brightens to full ink.
      const names = Array.from(host.querySelectorAll<HTMLElement>('.intro__names li'));
      const band = host.querySelector<HTMLElement>('.intro__band')!;
      let bandOn = false;
      const bio = new IntersectionObserver(([e]) => (bandOn = e.isIntersecting));
      bio.observe(band);
      let lit: HTMLElement | null = null;
      let frame = 0;
      const tick = () => {
        if (!bandOn || ++frame % 6) return;
        const mid = window.innerWidth / 2;
        let best: HTMLElement | null = null, bestD = Infinity;
        for (const n of names) {
          const r = n.getBoundingClientRect();
          const d = Math.abs(r.left + r.width / 2 - mid);
          if (d < bestD) { bestD = d; best = n; }
        }
        if (best !== lit) { lit?.classList.remove('is-lit'); best?.classList.add('is-lit'); lit = best; }
      };
      gsap.ticker.add(tick);
      destroy.onDestroy(() => { ctx.revert(); bio.disconnect(); gsap.ticker.remove(tick); });
    });
  }

  go(e: Event, id: string) { e.preventDefault(); this.motion.scrollTo(id); }

  private now() {
    return new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' }).format(new Date());
  }
}
