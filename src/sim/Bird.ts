import {
  BIRD_HEIGHT,
  BIRD_START_X,
  BIRD_START_Y,
  BIRD_WIDTH,
  DT,
  FLAP_VELOCITY,
  GRAVITY,
  MAX_FALL_SPEED,
} from '../settings';
import type { Rect } from './geometry';

export class Bird {
  x = BIRD_START_X;
  y = BIRD_START_Y;
  movement = 0;
  rotation = 0;
  /** Index into the four wing frames. Starts on frame 1, same as the pygame code. */
  frame = 1;
  frameCounter = 0;
  frameCounter2 = 0;
  pipeTopCollision = false;
  pipeBottomCollision = false;
  landCollision = false;

  bounds(): Rect {
    return {
      x: this.x - BIRD_WIDTH / 2,
      y: this.y - BIRD_HEIGHT / 2,
      width: BIRD_WIDTH,
      height: BIRD_HEIGHT,
    };
  }

  reset(): void {
    this.x = BIRD_START_X;
    this.y = BIRD_START_Y;
    this.movement = 0;
    this.rotation = 0;
    this.frame = 1;
    this.frameCounter = 0;
    this.frameCounter2 = 0;
    this.pipeTopCollision = false;
    this.pipeBottomCollision = false;
    this.landCollision = false;
  }

  stepPhysics(): void {
    this.movement += GRAVITY;
    this.y += this.movement;
    if (this.movement > MAX_FALL_SPEED) {
      this.movement = MAX_FALL_SPEED;
    }
    if (this.frameCounter < 90) {
      this.frameCounter += 1;
    }
  }

  animate(): void {
    if (this.rotation > -40) {
      this.frameCounter2 += 1 * DT;
    } else {
      this.frame = 1;
    }
    if (this.frameCounter2 >= 5) {
      this.frameCounter2 = 0;
      this.frame += 1;
      if (this.frame === 4) {
        this.frame = 0;
      }
    }
  }

  rotate(): void {
    if (this.frameCounter === 90) {
      if (this.rotation > -90) {
        this.rotation -= 6 * DT;
      }
      if (this.rotation < -90) {
        this.rotation = -90;
      }
    }
  }

  flap(): void {
    this.movement = FLAP_VELOCITY;
    this.rotation = 20;
    this.frameCounter = 0;
  }
}
