import { BIRD_HEIGHT, groundY, PIPE_WIDTH } from '../settings';
import { Bird } from './Bird';
import { intersects } from './geometry';
import { Land } from './Land';
import { bottomPipeRect, PipeField, topPipeRect } from './PipeField';

export type Phase = 'ready' | 'playing' | 'dead';
export type SoundName = 'wing' | 'hit' | 'die' | 'point' | 'swoosh';
type Hit = 'pipe' | 'ground' | 'ceiling';

const MAX_STEP = 1 / 30;

export class World {
  bird = new Bird();
  pipes: PipeField;
  land = new Land();
  phase: Phase = 'ready';
  score = 0;
  width: number;
  height: number;
  floorY: number;
  private rested = false;
  private dieSoundPending = false;

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.floorY = groundY(height);
    this.pipes = new PipeField(width, this.floorY);
    this.resetBird();
  }

  resize(width: number, height: number): void {
    this.width = width;
    this.height = height;
    this.floorY = groundY(height);
    this.pipes.resize(width, this.floorY);
    if (this.rested) {
      this.bird.y = this.floorY - BIRD_HEIGHT / 2;
    }
  }

  tap(): SoundName[] {
    if (this.phase === 'dead') {
      this.reset();
      this.bird.flap();
      return ['swoosh', 'wing'];
    }
    const starting = this.phase === 'ready';
    this.phase = 'playing';
    this.bird.flap();
    return starting ? ['swoosh', 'wing'] : ['wing'];
  }

  reset(): void {
    this.phase = 'playing';
    this.score = 0;
    this.rested = false;
    this.dieSoundPending = false;
    this.pipes.reset();
    this.resetBird();
  }

  advance(dt: number): SoundName[] {
    const sounds: SoundName[] = [];
    let left = Math.max(0, Math.min(dt, 0.1));
    while (left > 1e-8) {
      const step = Math.min(MAX_STEP, left);
      sounds.push(...this.advanceOnce(step));
      left -= step;
    }
    return sounds;
  }

  private resetBird(): void {
    this.bird.place(this.width / 3.5, this.height * 0.45);
  }

  private advanceOnce(dt: number): SoundName[] {
    if (this.phase === 'ready') {
      this.bird.animate(dt);
      this.land.advance(dt);
      return [];
    }

    if (this.rested) {
      this.bird.vy = 0;
      this.bird.frame = 1;
      return [];
    }

    const sounds: SoundName[] = [];
    this.bird.integrate(dt);
    const hit = this.collide();

    if (this.phase === 'playing' && hit) {
      this.phase = 'dead';
      sounds.push('hit');
      this.dieSoundPending = hit !== 'ground';
      if (hit === 'ground') {
        sounds.push('die');
      }
      if (hit === 'ceiling') {
        this.bird.vy = Math.max(0, this.bird.vy);
      }
    }

    if (this.phase === 'dead') {
      if (hit === 'ground' || this.bird.bottom >= this.floorY) {
        this.comeToRest(sounds);
      } else {
        this.bird.pitch(dt);
        if (this.bird.frame !== 1) {
          this.bird.animate(dt);
        }
      }
      return sounds;
    }

    this.bird.pitch(dt);
    this.bird.animate(dt);
    this.land.advance(dt);
    this.pipes.advance(dt);

    for (const pipe of this.pipes.pipes) {
      if (!pipe.scored && pipe.x + PIPE_WIDTH < this.bird.x) {
        pipe.scored = true;
        this.score += 1;
        sounds.push('point');
      }
    }

    return sounds;
  }

  private comeToRest(sounds: SoundName[]): void {
    this.bird.y = this.floorY - BIRD_HEIGHT / 2;
    this.bird.vy = 0;
    this.bird.frame = 1;
    if (!this.rested && this.dieSoundPending) {
      sounds.push('die');
    }
    this.dieSoundPending = false;
    this.rested = true;
  }

  private collide(): Hit | null {
    if (this.bird.bottom >= this.floorY) {
      return 'ground';
    }
    if (this.bird.top <= 0) {
      return 'ceiling';
    }
    const body = this.bird.hitbox();
    for (const pipe of this.pipes.pipes) {
      if (intersects(body, topPipeRect(pipe)) || intersects(body, bottomPipeRect(pipe, this.floorY))) {
        return 'pipe';
      }
    }
    return null;
  }
}
