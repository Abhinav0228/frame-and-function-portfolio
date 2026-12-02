import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject, signal } from '@angular/core';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Motion } from '../../motion/motion';
import { POSTERS } from '../../data/site';

/**
 * The Visual Archive: posters fly toward the camera through a 3D tunnel while the section is pinned.
 * With reduced motion it becomes a plain grid of the same posters.
 */
@Component({
  selector: 'app-archive',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './archive.html',
  styleUrl: './archive.scss',
})
export class Archive {
  readonly posters = POSTERS;
  readonly isStatic = signal(false);
  /** Where each poster sits around the title, as a fraction of half the stage (x, y). */
  private readonly spots: [number, number][] = [
    [-0.62, -0.28], [0.6, 0.3], [-0.48, 0.42], [0.56, -0.36], [-0.7, 0.08], [0.72, 0.02],
    [-0.3, -0.5], [0.32, 0.52], [-0.58, -0.05], [0.5, -0.1], [-0.36, 0.5], [0.26, -0.16],
  ];

  constructor() {
    const motion = inject(Motion);
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      if (motion.reduced) { this.isStatic.set(true); return; }

      const stage = host.querySelector<HTMLElement>('.arc__stage')!;
      const cards = Array.from(host.querySelectorAll<HTMLElement>('.arc__poster'));
      const caption = host.querySelector<HTMLElement>('.arc__now-name')!;
      const kind = host.querySelector<HTMLElement>('.arc__now-kind')!;
      const count = host.querySelector<HTMLElement>('.arc__now-count')!;
      const title = host.querySelector<HTMLElement>('.arc__title')!;
      const sub = host.querySelector<HTMLElement>('.arc__sub')!;
      // END_Z: where the last poster rests when the pin releases, in front of the title and fully visible.
      const N = cards.length, GAP = 620, START = -1700, EXIT = 640, END_Z = 120;
      const travel = -START + (N - 1) * GAP + END_Z;
      let current = -1;

      const render = (p: number) => {
        const w = stage.clientWidth / 2, h = stage.clientHeight / 2;
        const narrow = stage.clientWidth < 700;
        let best = -1, bestZ = -Infinity;
        cards.forEach((el, i) => {
          const z = START - i * GAP + p * travel;
          const [sx, sy] = this.spots[i % this.spots.length];
          const x = sx * w * (narrow ? 0.7 : 1), y = sy * h * (narrow ? 0.8 : 1);
          let o = 1;
          if (z < START + 500) o = Math.max(0, (z - START) / 500);
          if (z > 260) o = Math.max(0, 1 - (z - 260) / (EXIT - 260));
          el.style.transform = `translate3d(${x}px, ${y}px, ${z}px) rotate(${sx * 10}deg)`;
          el.style.opacity = String(o);
          el.style.visibility = o <= 0.01 ? 'hidden' : 'visible';
          if (o > 0.5 && z > bestZ) { bestZ = z; best = i; }
        });
        if (best !== current && best >= 0) {
          current = best;
          caption.textContent = this.posters[best].name;
          kind.textContent = this.posters[best].kind;
          count.textContent = `${String(best + 1).padStart(2, '0')} of ${N}`;
        }
        title.style.opacity = String(0.2 + 0.8 * (1 - Math.min(1, p * 3)));
        // The line under the title leaves before the first posters reach it.
        sub.style.opacity = String(1 - Math.min(1, p * 10));
      };

      render(0);
      const st = ScrollTrigger.create({
        trigger: host.querySelector('.arc')!, start: 'top top', end: () => `+=${window.innerHeight * 5}`,
        pin: true, scrub: true, invalidateOnRefresh: true,
        onUpdate: (self) => render(self.progress),
        onRefresh: (self) => render(self.progress),
      });
      destroy.onDestroy(() => st.kill());
    });
  }
}
