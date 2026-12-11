import { DT, GAME_WIDTH, PIPE_HEIGHT, PIPE_WIDTH, SCROLL_SPEED, SPACE_SIZE } from '../settings';
import { randomInt, type Rect } from './geometry';

export class PipePair {
  x: number;
  topY: number;
  scored = false;

  constructor(x = GAME_WIDTH, topY = randomInt(-700, -200)) {
    this.x = x;
    this.topY = topY;
  }

  topBounds(): Rect {
    return { x: this.x, y: this.topY, width: PIPE_WIDTH, height: PIPE_HEIGHT };
  }

  bottomBounds(): Rect {
    return {
      x: this.x,
      y: this.topY + PIPE_HEIGHT + SPACE_SIZE,
      width: PIPE_WIDTH,
      height: PIPE_HEIGHT,
    };
  }

  update(): void {
    this.x -= SCROLL_SPEED * DT;
    if (this.x <= -PIPE_WIDTH) {
      this.x = GAME_WIDTH;
      this.topY = randomInt(-700, -200);
      this.scored = false;
    }
  }
}
