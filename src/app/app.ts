import { ChangeDetectionStrategy, Component, afterNextRender, inject } from '@angular/core';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Motion } from './motion/motion';
import { Nav } from './layout/nav/nav';
import { Cursor } from './layout/cursor/cursor';
import { Footer } from './layout/footer/footer';
import { Hero } from './sections/hero/hero';
import { Intro } from './sections/intro/intro';
import { Process } from './sections/process/process';
import { Services } from './sections/services/services';
import { Archive } from './sections/archive/archive';
import { Reels } from './sections/reels/reels';
import { Toolkit } from './sections/toolkit/toolkit';
import { Websites } from './sections/websites/websites';
import { Brand } from './sections/brand/brand';
import { Cta } from './sections/cta/cta';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Nav, Cursor, Footer, Hero, Intro, Process, Services, Archive, Reels, Toolkit, Websites, Brand, Cta],
  template: `
    <app-cursor />
    <app-nav />
    <main>
      <app-hero />
      <app-intro />
      <app-process />
      <app-services />
      <app-websites />
      <app-archive />
      <app-reels />
      <app-toolkit />
      <app-brand />
      <app-cta />
    </main>
    <app-footer />
  `,
})
export class App {
  constructor() {
    const motion = inject(Motion);
    afterNextRender(() => {
      motion.start();
      // Pinned sections change page height; re-measure once fonts and images settle.
      document.fonts?.ready.then(() => ScrollTrigger.refresh());
      window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
    });
  }
}
