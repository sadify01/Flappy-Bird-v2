import Phaser from 'phaser';
import {
  BACKGROUND_HEIGHT,
  BACKGROUND_WIDTH,
  BIRD_HEIGHT,
  BIRD_WIDTH,
  GAME_HEIGHT,
  GAME_WIDTH,
  LAND_HEIGHT,
  LAND_WIDTH,
  LAND_Y,
  PIPE_HEIGHT,
  PIPE_WIDTH,
  SKY_COLOR,
  SPACE_SIZE,
  SPRITE_SCALE,
  STEP_MS,
} from '../settings';
import { keepScreenAwake } from '../native';
import type { SoundName } from '../sim/World';
import { World } from '../sim/World';

export class GameScene extends Phaser.Scene {
  private world = new World();
  private accumulator = 0;
  private awake = false;

  private sky!: Phaser.GameObjects.Image;
  private pipeTop!: Phaser.GameObjects.Image;
  private pipeBottom!: Phaser.GameObjects.Image;
  private bird!: Phaser.GameObjects.Image;
  private landA!: Phaser.GameObjects.Image;
  private landB!: Phaser.GameObjects.Image;
  private logo!: Phaser.GameObjects.Image;
  private getReady!: Phaser.GameObjects.Image;
  private gameOver!: Phaser.GameObjects.Image;
  private digits: Phaser.GameObjects.Image[] = [];

  constructor() {
    super('game');
  }

  preload(): void {
    this.load.image('sky', 'assets/sky_day.png');
    this.load.image('land', 'assets/land.png');
    this.load.image('pipe-top', 'assets/pipe_top.png');
    this.load.image('pipe-bottom', 'assets/pipe_bottom.png');
    this.load.image('logo', 'assets/flappy_bird.png');
    this.load.image('get-ready', 'assets/get_ready.png');
    this.load.image('game-over', 'assets/game_over.png');
    for (let frame = 1; frame <= 4; frame += 1) {
      this.load.image(`bird-${frame}`, `assets/bird_yellow_${frame}.png`);
    }
    for (let digit = 0; digit <= 9; digit += 1) {
      this.load.image(`digit-${digit}`, `assets/font_big_${digit}.png`);
    }
    this.load.audio('wing', 'assets/sounds/wing.ogg');
    this.load.audio('hit', 'assets/sounds/hit.ogg');
    this.load.audio('die', 'assets/sounds/die.ogg');
    this.load.audio('point', 'assets/sounds/point.ogg');
    this.load.audio('swoosh', 'assets/sounds/swooshing.ogg');
  }

  create(): void {
    this.cameras.main.setBackgroundColor(SKY_COLOR);

    this.sky = this.add.image(0, 0, 'sky').setOrigin(0, 0).setDisplaySize(BACKGROUND_WIDTH, BACKGROUND_HEIGHT);
    this.pipeTop = this.add.image(0, 0, 'pipe-top').setOrigin(0, 0).setDisplaySize(PIPE_WIDTH, PIPE_HEIGHT);
    this.pipeBottom = this.add.image(0, 0, 'pipe-bottom').setOrigin(0, 0).setDisplaySize(PIPE_WIDTH, PIPE_HEIGHT);
    this.bird = this.add.image(0, 0, 'bird-2').setOrigin(0.5, 0.5).setDisplaySize(BIRD_WIDTH, BIRD_HEIGHT);
    this.landA = this.add.image(0, LAND_Y, 'land').setOrigin(0, 0).setDisplaySize(LAND_WIDTH, LAND_HEIGHT);
    this.landB = this.add.image(0, LAND_Y, 'land').setOrigin(0, 0).setDisplaySize(LAND_WIDTH, LAND_HEIGHT);

    this.logo = this.add.image(GAME_WIDTH / 2, GAME_HEIGHT * 0.22, 'logo').setOrigin(0.5, 0.5).setScale(SPRITE_SCALE);
    this.getReady = this.add
      .image(GAME_WIDTH / 2, GAME_HEIGHT * 0.36, 'get-ready')
      .setOrigin(0.5, 0.5)
      .setScale(SPRITE_SCALE);
    this.gameOver = this.add
      .image(GAME_WIDTH / 2, GAME_HEIGHT * 0.32, 'game-over')
      .setOrigin(0.5, 0.5)
      .setScale(SPRITE_SCALE)
      .setVisible(false);

    this.sky.setDepth(0);
    this.pipeTop.setDepth(1);
    this.pipeBottom.setDepth(1);
    this.bird.setDepth(2);
    this.landA.setDepth(3);
    this.landB.setDepth(3);
    this.logo.setDepth(4);
    this.getReady.setDepth(4);
    this.gameOver.setDepth(5);

    this.input.on('pointerdown', () => this.onTap());
    this.input.mouse?.disableContextMenu();
    if (this.input.keyboard) {
      this.input.keyboard.addCapture(Phaser.Input.Keyboard.KeyCodes.SPACE);
      this.input.keyboard.on('keydown-SPACE', (event: KeyboardEvent) => {
        if (event.repeat) {
          return;
        }
        this.onTap();
      });
    }

    this.sync();
  }

  update(_time: number, delta: number): void {
    if (document.hidden) {
      this.accumulator = 0;
      return;
    }

    this.accumulator += Math.min(delta, 64);
    while (this.accumulator >= STEP_MS) {
      this.playCues(this.world.step());
      this.accumulator -= STEP_MS;
    }
    this.sync();
  }

  private onTap(): void {
    if (!this.awake) {
      this.awake = true;
      keepScreenAwake();
    }
    this.playCues(this.world.tap());
    this.sync();
  }

  private playCues(cues: SoundName[]): void {
    for (const cue of cues) {
      try {
        this.sound.play(cue);
      } catch {
        // The audio context stays locked until the first gesture lands.
      }
    }
  }

  private sync(): void {
    const { bird, pipe, land, phase, score } = this.world;

    this.bird.setPosition(bird.x, bird.y);
    this.bird.setTexture(`bird-${bird.frame + 1}`);
    this.bird.setDisplaySize(BIRD_WIDTH, BIRD_HEIGHT);
    this.bird.setAngle(-bird.rotation);

    this.pipeTop.setPosition(pipe.x, pipe.topY);
    this.pipeBottom.setPosition(pipe.x, pipe.topY + PIPE_HEIGHT + SPACE_SIZE);

    this.landA.setPosition(land.x, LAND_Y);
    this.landB.setPosition(land.x + LAND_WIDTH, LAND_Y);

    const showReady = phase === 'ready';
    this.logo.setVisible(showReady);
    this.getReady.setVisible(showReady);
    this.gameOver.setVisible(phase === 'dead');
    this.renderScore(showReady ? null : score);
  }

  private renderScore(score: number | null): void {
    if (score === null) {
      for (const digit of this.digits) {
        digit.setVisible(false);
      }
      return;
    }

    const text = String(score);
    while (this.digits.length < text.length) {
      const digit = this.add.image(0, 0, 'digit-0').setOrigin(0, 0).setScale(SPRITE_SCALE).setDepth(6);
      this.digits.push(digit);
    }

    const gap = 2 * SPRITE_SCALE;
    const widths = [...text].map((char) => (char === '1' ? 8 : 12) * SPRITE_SCALE);
    const total = widths.reduce((sum, width) => sum + width, 0) + gap * Math.max(0, text.length - 1);
    let x = (GAME_WIDTH - total) / 2;
    const y = 48;

    this.digits.forEach((digit, index) => {
      if (index >= text.length) {
        digit.setVisible(false);
        return;
      }
      digit.setTexture(`digit-${text[index]}`);
      digit.setScale(SPRITE_SCALE);
      digit.setPosition(x, y);
      digit.setVisible(true);
      x += widths[index] + gap;
    });
  }
}
