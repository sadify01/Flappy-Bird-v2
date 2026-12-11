import Phaser from 'phaser';
import {
  BIRD_HEIGHT,
  BIRD_WIDTH,
  GAP_SIZE,
  LAND_HEIGHT,
  LAND_WIDTH,
  PIPE_CAP_HEIGHT,
  PIPE_CAP_SOURCE,
  PIPE_WIDTH,
  SKY_COLOR,
  SPRITE_SCALE,
} from '../settings';
import { keepScreenAwake } from '../native';
import type { Pipe } from '../sim/PipeField';
import type { SoundName } from '../sim/World';
import { World } from '../sim/World';

class PipeView {
  private shapedGap = Number.NaN;
  private shapedFloor = Number.NaN;

  constructor(
    private readonly topBody: Phaser.GameObjects.TileSprite,
    private readonly topCap: Phaser.GameObjects.Image,
    private readonly bottomCap: Phaser.GameObjects.Image,
    private readonly bottomBody: Phaser.GameObjects.TileSprite,
  ) {}

  static create(scene: Phaser.Scene): PipeView {
    const topBody = scene.add.tileSprite(0, 0, PIPE_WIDTH, 32, 'pipe-top', 'shaft').setOrigin(0, 0);
    const bottomBody = scene.add.tileSprite(0, 0, PIPE_WIDTH, 32, 'pipe-bottom', 'shaft').setOrigin(0, 0);
    topBody.setTileScale(SPRITE_SCALE);
    bottomBody.setTileScale(SPRITE_SCALE);
    const topCap = scene.add.image(0, 0, 'pipe-top', 'cap').setOrigin(0, 0);
    const bottomCap = scene.add.image(0, 0, 'pipe-bottom', 'cap').setOrigin(0, 0);
    topCap.setDisplaySize(PIPE_WIDTH, PIPE_CAP_HEIGHT);
    bottomCap.setDisplaySize(PIPE_WIDTH, PIPE_CAP_HEIGHT);
    for (const part of [topBody, topCap, bottomCap, bottomBody]) {
      part.setDepth(1);
    }
    return new PipeView(topBody, topCap, bottomCap, bottomBody);
  }

  layout(pipe: Pipe, floorY: number, viewHeight: number): void {
    if (this.shapedGap !== pipe.gapY || this.shapedFloor !== floorY) {
      this.shapedGap = pipe.gapY;
      this.shapedFloor = floorY;
      const topHeight = Math.max(1, pipe.gapY - PIPE_CAP_HEIGHT);
      this.topBody.setSize(PIPE_WIDTH, topHeight);
      this.topBody.setVisible(pipe.gapY > PIPE_CAP_HEIGHT + 1);
      const bodyY = pipe.gapY + GAP_SIZE + PIPE_CAP_HEIGHT;
      this.bottomBody.setSize(PIPE_WIDTH, Math.max(1, viewHeight - bodyY + 48));
    }

    this.topBody.setPosition(pipe.x, 0);
    this.topCap.setPosition(pipe.x, pipe.gapY - PIPE_CAP_HEIGHT);
    this.bottomCap.setPosition(pipe.x, pipe.gapY + GAP_SIZE);
    this.bottomBody.setPosition(pipe.x, pipe.gapY + GAP_SIZE + PIPE_CAP_HEIGHT);
  }

  setVisible(visible: boolean): void {
    this.topCap.setVisible(visible);
    this.bottomCap.setVisible(visible);
    this.bottomBody.setVisible(visible);
    this.topBody.setVisible(visible && this.shapedGap > PIPE_CAP_HEIGHT + 1);
  }
}

export class GameScene extends Phaser.Scene {
  private world!: World;
  private awake = false;
  private pipeViews: PipeView[] = [];
  private shownScore: string | null = null;

  private sky!: Phaser.GameObjects.Image;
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
    this.world = new World(this.scale.width, this.scale.height);
    this.slicePipeTextures();
    // Stop the crop where the flat green starts, so the skyline sits on the ground.
    this.textures.get('sky').add('city', 0, 0, 0, 138, 208);
    this.cameras.main.setBackgroundColor(SKY_COLOR);
    this.cameras.main.roundPixels = false;

    this.sky = this.add.image(0, 0, 'sky', 'city').setOrigin(0, 1);
    this.bird = this.add.image(0, 0, 'bird-2').setOrigin(0.5, 0.5).setDisplaySize(BIRD_WIDTH, BIRD_HEIGHT).setDepth(2);
    this.landA = this.add.image(0, 0, 'land').setOrigin(0, 0).setDisplaySize(LAND_WIDTH, LAND_HEIGHT).setDepth(3);
    this.landB = this.add.image(0, 0, 'land').setOrigin(0, 0).setDisplaySize(LAND_WIDTH, LAND_HEIGHT).setDepth(3);
    this.logo = this.add.image(0, 0, 'logo').setOrigin(0.5, 0.5).setScale(SPRITE_SCALE).setDepth(4);
    this.getReady = this.add.image(0, 0, 'get-ready').setOrigin(0.5, 0.5).setScale(SPRITE_SCALE).setDepth(4);
    this.gameOver = this.add.image(0, 0, 'game-over').setOrigin(0.5, 0.5).setScale(SPRITE_SCALE).setDepth(5).setVisible(false);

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

    this.relayout(this.scale.width, this.scale.height);
  }

  relayout(width: number, height: number): void {
    this.world.resize(width, height);
    this.layoutHud();
    this.shownScore = null;
    this.sync();
  }

  update(_time: number, delta: number): void {
    if (document.hidden) {
      return;
    }
    this.playCues(this.world.advance(delta / 1000));
    this.sync();
  }

  private slicePipeTextures(): void {
    const top = this.textures.get('pipe-top');
    const bottom = this.textures.get('pipe-bottom');
    top.add('cap', 0, 0, 160 - PIPE_CAP_SOURCE, 26, PIPE_CAP_SOURCE);
    top.add('shaft', 0, 0, 32, 26, 8);
    bottom.add('cap', 0, 0, 0, 26, PIPE_CAP_SOURCE);
    bottom.add('shaft', 0, 0, 32, 26, 8);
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

  private layoutHud(): void {
    const { width, height, floorY } = this.world;
    const skyScale = Math.max(SPRITE_SCALE, width / 138);
    const skyWidth = 138 * skyScale;
    const skyHeight = 208 * skyScale;
    this.sky.setDisplaySize(skyWidth, skyHeight);
    this.sky.setPosition((width - skyWidth) / 2, floorY + 20);
    this.logo.setPosition(width / 2, height * 0.22);
    this.getReady.setPosition(width / 2, height * 0.38);
    this.gameOver.setPosition(width / 2, height * 0.32);
  }

  private sync(): void {
    const { bird, land, phase, floorY } = this.world;
    const frame = `bird-${bird.frame + 1}`;
    if (this.bird.texture.key !== frame) {
      this.bird.setTexture(frame);
      this.bird.setDisplaySize(BIRD_WIDTH, BIRD_HEIGHT);
    }
    this.bird.setPosition(bird.x, bird.y);
    this.bird.setAngle(-bird.rotation);

    this.syncPipes();

    this.landA.setPosition(land.x, floorY);
    this.landB.setPosition(land.x + LAND_WIDTH - 2, floorY);

    const showReady = phase === 'ready';
    this.logo.setVisible(showReady);
    this.getReady.setVisible(showReady);
    this.gameOver.setVisible(phase === 'dead');
    this.renderScore(showReady ? null : String(this.world.score));
  }

  private syncPipes(): void {
    const pipes = this.world.pipes.pipes;
    while (this.pipeViews.length < pipes.length) {
      this.pipeViews.push(PipeView.create(this));
    }
    for (let index = 0; index < this.pipeViews.length; index += 1) {
      const view = this.pipeViews[index];
      const pipe = pipes[index];
      if (!pipe) {
        view.setVisible(false);
        continue;
      }
      view.setVisible(true);
      view.layout(pipe, this.world.floorY, this.world.height);
    }
  }

  private renderScore(score: string | null): void {
    if (score === this.shownScore) {
      return;
    }
    this.shownScore = score;
    if (score === null) {
      for (const digit of this.digits) {
        digit.setVisible(false);
      }
      return;
    }

    while (this.digits.length < score.length) {
      this.digits.push(this.add.image(0, 0, 'digit-0').setOrigin(0, 0).setScale(SPRITE_SCALE).setDepth(6));
    }

    const gap = 2 * SPRITE_SCALE;
    const widths = [...score].map((char) => (char === '1' ? 8 : 12) * SPRITE_SCALE);
    const total = widths.reduce((sum, width) => sum + width, 0) + gap * Math.max(0, score.length - 1);
    let x = (this.world.width - total) / 2;

    this.digits.forEach((digit, index) => {
      if (index >= score.length) {
        digit.setVisible(false);
        return;
      }
      digit.setTexture(`digit-${score[index]}`);
      digit.setScale(SPRITE_SCALE);
      digit.setPosition(x, Math.max(72, Math.round(this.world.height * 0.06)));
      digit.setVisible(true);
      x += widths[index] + gap;
    });
  }
}
