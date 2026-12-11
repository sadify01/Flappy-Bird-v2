import { describe, expect, it } from 'vitest';
import { BIRD_START_Y, GRAVITY, LAND_Y, PIPE_WIDTH, STEP_MS } from '../settings';
import { Bird } from './Bird';
import { PipePair } from './PipePair';
import { World } from './World';

describe('Bird', () => {
  it('flaps upward and then falls under gravity', () => {
    const bird = new Bird();
    bird.flap();
    expect(bird.movement).toBe(-5);
    expect(bird.rotation).toBe(20);
    expect(bird.frameCounter).toBe(0);

    bird.stepPhysics();
    expect(bird.movement).toBeCloseTo(-5 + GRAVITY);
    expect(bird.y).toBeLessThan(BIRD_START_Y);
  });

  it('caps fall speed at 12 pixels per step', () => {
    const bird = new Bird();
    for (let i = 0; i < 200; i += 1) {
      bird.stepPhysics();
    }
    expect(bird.movement).toBe(12);
  });

  it('holds the nose up for 90 steps, then pitches down', () => {
    const bird = new Bird();
    bird.flap();
    for (let i = 0; i < 89; i += 1) {
      bird.stepPhysics();
      bird.rotate();
    }
    expect(bird.rotation).toBe(20);
    bird.stepPhysics();
    bird.rotate();
    expect(bird.frameCounter).toBe(90);
    expect(bird.rotation).toBeLessThan(20);
  });
});

describe('PipePair', () => {
  it('scrolls left and wraps back to the right edge', () => {
    const pipe = new PipePair(0, -400);
    pipe.scored = true;
    pipe.update();
    expect(pipe.x).toBeLessThan(0);
    pipe.x = -PIPE_WIDTH;
    pipe.update();
    expect(pipe.x).toBeGreaterThan(0);
    expect(pipe.scored).toBe(false);
    expect(pipe.topY).toBeGreaterThanOrEqual(-700);
    expect(pipe.topY).toBeLessThanOrEqual(-200);
  });
});

describe('World', () => {
  it('does not fall until the first tap', () => {
    const world = new World();
    const startY = world.bird.y;
    for (let i = 0; i < 30; i += 1) {
      world.step();
    }
    expect(world.phase).toBe('ready');
    expect(world.bird.y).toBe(startY);
    expect(world.land.x).toBeLessThan(0);
  });

  it('starts playing on the first tap and dies on the ground without another tap', () => {
    const world = new World();
    const cues = world.tap();
    expect(cues).toContain('wing');
    expect(world.phase).toBe('playing');
    world.pipe = new PipePair(2000, -300);

    let died = false;
    for (let i = 0; i < 400 && !died; i += 1) {
      const sounds = world.step();
      if (sounds.includes('hit')) {
        died = true;
        expect(world.phase).toBe('dead');
        expect(world.bird.landCollision).toBe(true);
      }
    }
    expect(died).toBe(true);
    expect(world.bird.y).toBeLessThanOrEqual(LAND_Y);
  });

  it('awards a point when a pipe passes the bird', () => {
    const world = new World();
    world.tap();
    world.pipe = new PipePair(world.bird.x - PIPE_WIDTH - 1, -300);
    const sounds = world.step();
    expect(sounds).toContain('point');
    expect(world.score).toBe(1);
  });

  it('restarts on tap after a crash', () => {
    const world = new World();
    world.phase = 'dead';
    world.score = 4;
    world.tap();
    expect(world.phase).toBe('playing');
    expect(world.score).toBe(0);
    expect(world.bird.movement).toBe(-5);
    expect(world.pipe.x).toBeGreaterThan(world.bird.x);
  });
});

describe('timing', () => {
  it('steps the simulation at the original 165 Hz', () => {
    expect(STEP_MS).toBeCloseTo(1000 / 165);
  });
});
