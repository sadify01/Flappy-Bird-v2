import Phaser from 'phaser';
import { SKY_COLOR, worldSize } from './settings';
import { GameScene } from './scenes/GameScene';
import { configureNativeShell } from './native';

void configureNativeShell();

const frame = document.getElementById('game');

/** Size the container to the visible screen, then match the playfield to that aspect. */
function screenBox(): { width: number; height: number } {
  const viewport = window.visualViewport;
  const width = Math.max(1, Math.round(viewport?.width ?? window.innerWidth));
  const height = Math.max(1, Math.round(viewport?.height ?? window.innerHeight));
  if (frame) {
    frame.style.left = `${viewport?.offsetLeft ?? 0}px`;
    frame.style.top = `${viewport?.offsetTop ?? 0}px`;
    frame.style.right = 'auto';
    frame.style.bottom = 'auto';
    frame.style.width = `${width}px`;
    frame.style.height = `${height}px`;
  }
  return worldSize(width, height);
}

const initial = screenBox();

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
    mode: Phaser.Scale.NONE,
    autoCenter: Phaser.Scale.NO_CENTER,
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

function relayout(): void {
  const size = screenBox();
  game.scale.resize(size.width, size.height);
  const scene = game.scene.getScene('game') as GameScene | undefined;
  if (scene?.scene.isActive()) {
    scene.relayout(size.width, size.height);
  }
}

window.addEventListener('resize', relayout);
window.visualViewport?.addEventListener('resize', relayout);
window.visualViewport?.addEventListener('scroll', relayout);
