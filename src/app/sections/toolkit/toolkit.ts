import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject } from '@angular/core';
import { gsap } from 'gsap';
import { Draggable } from 'gsap/Draggable';
import { Motion } from '../../motion/motion';
import { TOOLS } from '../../data/site';

gsap.registerPlugin(Draggable);

/** Tool tiles drop into a pile when the section arrives; on desktop you can throw them around. */
@Component({
  selector: 'app-toolkit',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './toolkit.html',
  styleUrl: './toolkit.scss',
})
export class Toolkit {
  readonly tools = TOOLS.map((t, i) => {
    // Desktop: two loose rows (8 + 7). Phone: four rows of four. Each tile keeps its own tilt.
    const j = ((i * 37) % 11) / 11 - 0.5;
    const perRow = 8;
    const c = i % perRow, r = Math.floor(i / perRow);
    const cm = i % 4, rm = Math.floor(i / 4);
    return {
      ...t,
      l: 3.5 + c * 11.4 + j * 2.5 + (r ? 5.5 : 0), b: r ? 40 + j * 8 : 3 + Math.abs(j) * 8,
      lm: 2 + cm * 24 + j * 3, bm: 2 + rm * 23 + Math.abs(j) * 4,
      rot: ((i * 53) % 40) - 20,
    };
  });

  constructor() {
    const motion = inject(Motion);
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      if (motion.reduced) return;
      const floor = host.querySelector<HTMLElement>('.tk__floor')!;
      const tiles = gsap.utils.toArray<HTMLElement>('.tk__tile', host);
      const ctx = gsap.context(() => {
        gsap.from(tiles, {
          y: () => -(floor.clientHeight + 300 + Math.random() * 300),
          rotate: () => gsap.utils.random(-120, 120),
          duration: 1.5, ease: 'bounce.out', stagger: { each: 0.07, from: 'random' },
          scrollTrigger: { trigger: floor, start: 'top 70%', once: true },
        });
      }, host);
      const drags = motion.touch ? [] : Draggable.create(tiles, { type: 'x,y', bounds: floor, edgeResistance: 0.7, zIndexBoost: true,
        onPress() { gsap.to(this['target'], { scale: 1.08, duration: 0.2 }); },
        onRelease() { gsap.to(this['target'], { scale: 1, duration: 0.4, ease: 'back.out(3)' }); },
      });
      destroy.onDestroy(() => { ctx.revert(); drags.forEach((d) => d.kill()); });
    });
  }
}
