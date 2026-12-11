import {
  BIRD_HEIGHT,
  BIRD_WIDTH,
  FLAP_VELOCITY,
  GRAVITY,
  MAX_FALL_SPEED,
  PITCH_HOLD,
  PITCH_SPEED,
  WING_FRAME_TIME,
} from '../settings';
import type { Rect } from './geometry';

const HITBOX_INSET_X = 8;
const HITBOX_INSET_Y = 6;

export class Bird {
  x = 0;
  y = 0;
  /** Vertical speed in pixels per second. Positive is down. */
  vy = 0;
  /** Degrees, matching the old pygame sign: positive is nose up. */
  rotation = 0;
  frame = 1;
  private pitchHold = 0;
  private wingTime = 0;

  place(x: number, y: number): void {
    this.x = x;
    this.y = y;
    this.vy = 0;
    this.rotation = 0;
    this.frame = 1;
    this.pitchHold = 0;
    this.wingTime = 0;
  }

  /** Body used for pipe hits. Inset so the transparent corners of the sprite are not fatal. */
  hitbox(): Rect {
    return {
      x: this.x - BIRD_WIDTH / 2 + HITBOX_INSET_X,
      y: this.y - BIRD_HEIGHT / 2 + HITBOX_INSET_Y,
      width: BIRD_WIDTH - HITBOX_INSET_X * 2,
      height: BIRD_HEIGHT - HITBOX_INSET_Y * 2,
    };
  }

  get top(): number {
    return this.y - BIRD_HEIGHT / 2;
  }

  get bottom(): number {
    return this.y + BIRD_HEIGHT / 2;
  }

  integrate(dt: number): void {
    this.vy = Math.min(this.vy + GRAVITY * dt, MAX_FALL_SPEED);
    this.y += this.vy * dt;
  }

  pitch(dt: number): void {
    this.pitchHold = Math.max(0, this.pitchHold - dt);
    if (this.pitchHold > 0) {
      return;
    }
    if (this.rotation > -90) {
      this.rotation = Math.max(-90, this.rotation - PITCH_SPEED * dt);
    }
  }

  animate(dt: number): void {
    if (this.rotation <= -40) {
      this.frame = 1;
      this.wingTime = 0;
      return;
    }
    this.wingTime += dt;
    while (this.wingTime >= WING_FRAME_TIME) {
      this.wingTime -= WING_FRAME_TIME;
      this.frame = (this.frame + 1) % 4;
    }
  }

  flap(): void {
    this.vy = FLAP_VELOCITY;
    this.rotation = 20;
    this.pitchHold = PITCH_HOLD;
  }
}
