import { describe, expect, it } from 'vitest';
import {
  FLAP_VELOCITY,
  GAP_MARGIN_BOTTOM,
  GAP_MARGIN_TOP,
  GAP_SIZE,
  GRAVITY,
  MAX_FALL_SPEED,
  DESIGN_WIDTH,
  MIN_WORLD_HEIGHT,
  PIPE_SPACING,
  PIPE_WIDTH,
  PITCH_HOLD,
  SCROLL_SPEED,
  worldSize,
} from '../settings';
import { Bird } from './Bird';
import { PipeField } from './PipeField';
import { World } from './World';

const WIDTH = 552;
const HEIGHT = MIN_WORLD_HEIGHT;

describe('Bird', () => {
  it('matches the old flap and the first 165 Hz frame of gravity', () => {
    const bird = new Bird();
    bird.place(100, 400);
    bird.flap();
    expect(bird.vy).toBeCloseTo(FLAP_VELOCITY);
    expect(bird.rotation).toBe(20);

    const frame = 1 / 165;
    bird.integrate(frame);
    expect(bird.vy).toBeCloseTo(FLAP_VELOCITY + GRAVITY * frame);
    expect(bird.y).toBeCloseTo(400 - 4.9);
  });

  it('caps fall speed', () => {
    const bird = new Bird();
    bird.place(0, 0);
    bird.integrate(5);
    expect(bird.vy).toBe(MAX_FALL_SPEED);
  });

  it('holds the nose up, then pitches down', () => {
    const bird = new Bird();
    bird.place(0, 100);
    bird.flap();
    bird.pitch(PITCH_HOLD - 0.01);
    expect(bird.rotation).toBe(20);
    bird.pitch(0.05);
    expect(bird.rotation).toBeLessThan(20);
  });
});

describe('PipeField', () => {
  it('keeps every opening inside the playable band', () => {
    const floorY = 784;
    const field = new PipeField(WIDTH, floorY, () => 0.37);
    for (let i = 0; i < 8; i += 1) {
      field.advance(0.4);
    }
    expect(field.pipes.length).toBeGreaterThan(1);
    for (const pipe of field.pipes) {
      expect(pipe.gapY).toBeGreaterThanOrEqual(GAP_MARGIN_TOP);
      expect(pipe.gapY + GAP_SIZE).toBeLessThanOrEqual(floorY - GAP_MARGIN_BOTTOM);
    }
    const xs = field.pipes.map((pipe) => pipe.x);
    for (let i = 1; i < xs.length; i += 1) {
      expect(xs[i] - xs[i - 1]).toBeCloseTo(PIPE_SPACING);
    }
  });

  it('scrolls a pipe off the left and spawns another on the right', () => {
    const field = new PipeField(WIDTH, 784, () => 0);
    const first = field.pipes[0].x;
    field.advance(1);
    expect(field.pipes.some((pipe) => pipe.x < first - SCROLL_SPEED + PIPE_WIDTH)).toBe(true);
    expect(field.pipes.some((pipe) => pipe.x > WIDTH)).toBe(true);
  });
});

describe('World', () => {
  it('does not fall until the first tap', () => {
    const world = new World(WIDTH, HEIGHT);
    const startY = world.bird.y;
    world.advance(0.5);
    expect(world.phase).toBe('ready');
    expect(world.bird.y).toBe(startY);
    expect(world.land.x).toBeLessThan(0);
  });

  it('falls to the ground after a flap when the pipes are out of reach', () => {
    const world = new World(WIDTH, HEIGHT);
    const cues = world.tap();
    expect(cues).toContain('wing');
    world.pipes = new PipeField(8000, world.floorY);
    let died = false;
    for (let i = 0; i < 120 && !died; i += 1) {
      const sounds = world.advance(1 / 60);
      if (sounds.includes('hit')) {
        died = true;
        expect(world.phase).toBe('dead');
      }
    }
    expect(died).toBe(true);
    expect(world.bird.bottom).toBeCloseTo(world.floorY);
  });

  it('awards a point when the bird clears a pipe', () => {
    const world = new World(WIDTH, HEIGHT);
    world.tap();
    const pipe = world.pipes.pipes[0];
    pipe.x = world.bird.x - PIPE_WIDTH - 1;
    pipe.gapY = world.bird.y - GAP_SIZE / 2;
    const sounds = world.advance(1 / 120);
    expect(sounds).toContain('point');
    expect(world.score).toBe(1);
  });

  it('restarts on tap after a crash', () => {
    const world = new World(WIDTH, HEIGHT);
    world.phase = 'dead';
    world.score = 4;
    world.tap();
    expect(world.phase).toBe('playing');
    expect(world.score).toBe(0);
    expect(world.bird.vy).toBeCloseTo(FLAP_VELOCITY);
    expect(world.pipes.pipes.every((pipe) => pipe.x > world.bird.x)).toBe(true);
  });
});

describe('layout', () => {
  it('matches the phone aspect so the playfield fills the screen', () => {
    const phone = worldSize(390, 844);
    expect(phone.width).toBe(DESIGN_WIDTH);
    expect(phone.width).toBeLessThan(552);
    expect(Math.abs(phone.height - (phone.width * 844) / 390)).toBeLessThan(0.5);
  });

  it('matches a short window instead of forcing a taller playfield', () => {
    const short = worldSize(1200, 700);
    expect(short.height).toBeLessThan(MIN_WORLD_HEIGHT);
    expect(Math.abs(short.height - (short.width * 700) / 1200)).toBeLessThan(0.5);
  });
});
