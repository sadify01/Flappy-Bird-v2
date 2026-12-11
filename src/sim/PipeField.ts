import {
  GAP_MARGIN_BOTTOM,
  GAP_MARGIN_TOP,
  GAP_SIZE,
  PIPE_SPACING,
  PIPE_WIDTH,
  SCROLL_SPEED,
} from '../settings';
import type { Rect } from './geometry';

export interface Pipe {
  x: number;
  /** Top of the opening. */
  gapY: number;
  scored: boolean;
}

export class PipeField {
  pipes: Pipe[] = [];
  private nextX = 0;

  constructor(
    private width: number,
    private floorY: number,
    private readonly random: () => number = Math.random,
  ) {
    this.reset();
  }

  reset(): void {
    this.pipes = [];
    this.nextX = this.width + PIPE_WIDTH;
    this.fill();
  }

  resize(width: number, floorY: number): void {
    this.width = width;
    this.floorY = floorY;
    for (const pipe of this.pipes) {
      pipe.gapY = this.clampGap(pipe.gapY);
    }
  }

  advance(dt: number): void {
    const distance = SCROLL_SPEED * dt;
    for (const pipe of this.pipes) {
      pipe.x -= distance;
    }
    this.nextX -= distance;
    this.pipes = this.pipes.filter((pipe) => pipe.x + PIPE_WIDTH > -8);
    this.fill();
  }

  private fill(): void {
    const horizon = this.width + PIPE_SPACING;
    while (this.nextX < horizon) {
      this.pipes.push({
        x: this.nextX,
        gapY: this.randomGap(),
        scored: false,
      });
      this.nextX += PIPE_SPACING;
    }
  }

  private randomGap(): number {
    const min = this.minGap();
    const max = this.maxGap();
    if (max <= min) {
      return min;
    }
    return min + Math.floor(this.random() * (max - min + 1));
  }

  private clampGap(gapY: number): number {
    return Math.min(this.maxGap(), Math.max(this.minGap(), gapY));
  }

  private minGap(): number {
    return GAP_MARGIN_TOP;
  }

  private maxGap(): number {
    return Math.max(this.minGap(), this.floorY - GAP_SIZE - GAP_MARGIN_BOTTOM);
  }
}

export function topPipeRect(pipe: Pipe): Rect {
  return {
    x: pipe.x + 4,
    y: -200,
    width: PIPE_WIDTH - 8,
    height: pipe.gapY + 200,
  };
}

export function bottomPipeRect(pipe: Pipe, floorY: number): Rect {
  const y = pipe.gapY + GAP_SIZE;
  return {
    x: pipe.x + 4,
    y,
    width: PIPE_WIDTH - 8,
    height: Math.max(0, floorY - y + 80),
  };
}
