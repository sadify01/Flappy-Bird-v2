import { LAND_WIDTH, SCROLL_SPEED } from '../settings';

export class Land {
  x = 0;

  advance(dt: number): void {
    this.x -= SCROLL_SPEED * dt;
    while (this.x <= -LAND_WIDTH) {
      this.x += LAND_WIDTH;
    }
  }
}
