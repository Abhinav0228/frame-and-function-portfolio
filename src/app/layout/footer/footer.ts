import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Motion } from '../../motion/motion';
import { SITE } from '../../data/site';

@Component({
  selector: 'app-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
})
export class Footer {
  readonly site = SITE;
  readonly year = new Date().getFullYear();
  private motion = inject(Motion);
  go(e: Event, id: string) { e.preventDefault(); this.motion.scrollTo(id); }
}
