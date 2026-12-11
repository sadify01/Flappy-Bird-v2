import { DT, GAME_WIDTH, LAND_HEIGHT, LAND_WIDTH, LAND_Y, SCROLL_SPEED } from '../settings';
import type { Rect } from './geometry';

export class Land {
  x = 0;
  readonly y = LAND_Y;

  /** Full-width ground. The scrolling art is two tiles; the collider stays under the whole screen. */
  bounds(): Rect {
    return { x: 0, y: this.y, width: GAME_WIDTH, height: LAND_HEIGHT };
  }

  update(): void {
    this.x -= SCROLL_SPEED * DT;
    if (this.x <= -LAND_WIDTH) {
      this.x = 0;
    }
  }
}
