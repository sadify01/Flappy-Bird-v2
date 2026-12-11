import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, SKY_COLOR } from './settings';
import { GameScene } from './scenes/GameScene';
import { configureNativeShell } from './native';

void configureNativeShell();

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: SKY_COLOR,
  banner: false,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
  },
  render: {
    pixelArt: true,
    antialias: false,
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
