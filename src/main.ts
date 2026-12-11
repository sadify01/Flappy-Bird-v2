import Phaser from 'phaser';
import { SKY_COLOR, worldSize } from './settings';
import { GameScene } from './scenes/GameScene';
import { configureNativeShell } from './native';

void configureNativeShell();

const view = (): { width: number; height: number } => worldSize(window.innerWidth, window.innerHeight);
const initial = view();

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: initial.width,
  height: initial.height,
  backgroundColor: SKY_COLOR,
  banner: false,
  fps: {
    // Zero means every requestAnimationFrame, so the game tracks the display refresh.
    limit: 0,
    smoothStep: false,
    target: 240,
  },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: initial.width,
    height: initial.height,
  },
  render: {
    antialias: false,
    antialiasGL: false,
    pixelArt: false,
    roundPixels: false,
    powerPreference: 'high-performance',
  },
  input: {
    activePointers: 2,
  },
  audio: {
    noAudio: false,
  },
  scene: [GameScene],
});

window.addEventListener('resize', () => {
  const size = view();
  game.scale.resize(size.width, size.height);
  const scene = game.scene.getScene('game') as GameScene | undefined;
  if (scene?.scene.isActive()) {
    scene.relayout(size.width, size.height);
  }
});
