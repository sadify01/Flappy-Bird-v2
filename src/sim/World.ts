import { BIRD_HEIGHT, LAND_Y, PIPE_WIDTH } from '../settings';
import { Bird } from './Bird';
import { intersects } from './geometry';
import { Land } from './Land';
import { PipePair } from './PipePair';

export type Phase = 'ready' | 'playing' | 'dead';
export type SoundName = 'wing' | 'hit' | 'die' | 'point' | 'swoosh';

export class World {
  bird = new Bird();
  pipe = new PipePair();
  land = new Land();
  phase: Phase = 'ready';
  score = 0;
  private rested = false;
  private dieSoundPending = false;

  tap(): SoundName[] {
    if (this.phase === 'ready') {
      this.phase = 'playing';
      this.bird.flap();
      return ['swoosh', 'wing'];
    }
    if (this.phase === 'dead') {
      this.reset();
      this.phase = 'playing';
      this.bird.flap();
      return ['swoosh', 'wing'];
    }
    this.bird.flap();
    return ['wing'];
  }

  reset(): void {
    this.bird.reset();
    this.pipe = new PipePair();
    this.score = 0;
    this.rested = false;
    this.dieSoundPending = false;
  }

  step(): SoundName[] {
    if (this.phase === 'ready') {
      this.bird.animate();
      this.land.update();
      return [];
    }

    if (this.rested) {
      this.bird.movement = 0;
      this.bird.frame = 1;
      return [];
    }

    const sounds: SoundName[] = [];
    this.bird.stepPhysics();
    const hit = this.collide();

    if (this.phase === 'playing' && hit) {
      this.phase = 'dead';
      sounds.push('hit');
      if (this.bird.landCollision) {
        sounds.push('die');
      } else {
        this.dieSoundPending = true;
      }
    }

    if (this.phase === 'dead') {
      if (this.bird.landCollision) {
        this.bird.movement = 0;
        this.bird.frame = 1;
        this.bird.y = LAND_Y - BIRD_HEIGHT / 2;
        if (!this.rested && this.dieSoundPending) {
          sounds.push('die');
        }
        this.dieSoundPending = false;
        this.rested = true;
      } else {
        this.bird.rotate();
        if (this.bird.frame !== 1) {
          this.bird.animate();
        }
      }
      return sounds;
    }

    this.bird.animate();
    this.bird.rotate();
    this.land.update();
    this.pipe.update();

    if (!this.pipe.scored && this.pipe.x + PIPE_WIDTH < this.bird.x) {
      this.pipe.scored = true;
      this.score += 1;
      sounds.push('point');
    }

    return sounds;
  }

  private collide(): boolean {
    const bird = this.bird.bounds();
    this.bird.pipeTopCollision = intersects(bird, this.pipe.topBounds());
    this.bird.pipeBottomCollision = intersects(bird, this.pipe.bottomBounds());
    this.bird.landCollision = intersects(bird, this.land.bounds());
    return this.bird.pipeTopCollision || this.bird.pipeBottomCollision || this.bird.landCollision;
  }
}
