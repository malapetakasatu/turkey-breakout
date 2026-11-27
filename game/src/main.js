import { CANVAS_WIDTH, CANVAS_HEIGHT } from './config.js';
import { InputController } from './input.js';
import { GameHUD } from './hud.js';
import { GameWorld } from './world.js';
import { stageScreenshot } from './shots.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const input = new InputController();
input.attach();

const world = new GameWorld();
const hud = new GameHUD();

const urlParams = new URLSearchParams(window.location.search);
const shotName = urlParams.get('shot');

if (shotName) {
  // Screenshot staging mode
  stageScreenshot(shotName, world);
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  world.draw(ctx);
  hud.draw(world.state, world, ctx);
  window.__shotReady = true;
} else {
  // Interactive gameplay loop
  let lastTime = performance.now();

  function gameLoop(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;

    world.update(dt, input);

    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    world.draw(ctx);
    hud.draw(world.state, world, ctx);

    requestAnimationFrame(gameLoop);
  }

  requestAnimationFrame(gameLoop);
}
