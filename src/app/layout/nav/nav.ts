import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject, signal } from '@angular/core';
import { Motion } from '../../motion/motion';
import { SITE } from '../../data/site';

@Component({
  selector: 'app-nav',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './nav.html',
  styleUrl: './nav.scss',
})
export class Nav {
  readonly site = SITE;
  readonly hidden = signal(false);
  readonly open = signal(false);
  readonly links = [
    { id: '#services', label: 'Services' },
    { id: '#process', label: 'Process' },
    { id: '#archive', label: 'Posters' },
    { id: '#reels', label: 'Reels' },
    { id: '#websites', label: 'Websites' },
  ];
  private motion = inject(Motion);
  private host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  constructor() {
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      let last = 0;
      const onScroll = () => {
        const y = window.scrollY;
        this.hidden.set(y > 300 && y > last && !this.open());
        last = y;
      };
      // Escape closes the phone menu and puts focus back on the burger.
      const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && this.open()) this.setOpen(false, true); };
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('keydown', onKey);
      destroy.onDestroy(() => {
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('keydown', onKey);
        this.lockScroll(false);
      });
    });
  }

  toggle() { this.setOpen(!this.open(), false); }

  go(e: Event, id: string) {
    e.preventDefault();
    this.setOpen(false, false);
    this.motion.scrollTo(id);
  }

  private setOpen(open: boolean, returnFocus: boolean) {
    this.open.set(open);
    this.lockScroll(open);
    if (!open && returnFocus) this.host.querySelector<HTMLElement>('.nav__burger')?.focus();
  }

  /** While the menu is open the page behind it must not scroll (Lenis and native). */
  private lockScroll(lock: boolean) {
    document.documentElement.style.overflow = lock ? 'hidden' : '';
    if (lock) this.motion.lenis?.stop(); else this.motion.lenis?.start();
  }
}
