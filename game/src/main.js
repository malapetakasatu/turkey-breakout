import { CONFIG } from './config.js';
import { InputHandler } from './input.js';
import { SoundFX } from './audio.js';
import { TelemetryOverlay } from './shots.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
import { HazardManager } from './hazards.js';
import { World } from './world.js';
import { HUD } from './hud.js';

class Game {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.width = CONFIG.canvas.width;
    this.height = CONFIG.canvas.height;

    this.input = new InputHandler(this.canvas);
    this.sound = new SoundFX();
    this.telemetry = new TelemetryOverlay();
    this.hud = new HUD();
    this.world = new World();
    this.hazards = new HazardManager();

    this.state = 'TITLE'; // 'TITLE', 'PLAYING', 'GAME_OVER', 'VICTORY'
    this.score = 0;
    this.distance = 0;
    this.currentStage = CONFIG.stages[0];
    this.deathCause = '';

    this.turkey = new Turkey(420, CONFIG.canvas.groundY - 60);
    this.farmer = new Farmer(70, CONFIG.canvas.groundY - 110);

    this.lastTime = 0;
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  startNewGame() {
    this.score = 0;
    this.distance = 0;
    this.currentStage = CONFIG.stages[0];
    this.deathCause = '';
    this.hazards.reset();

    this.turkey = new Turkey(420, CONFIG.canvas.groundY - 60);
    this.farmer = new Farmer(70, CONFIG.canvas.groundY - 110);
    this.state = 'PLAYING';
    this.sound.playGobble();
  }

  updateStage() {
    if (this.distance >= CONFIG.stages[2].distance) {
      this.currentStage = CONFIG.stages[2];
    } else if (this.distance >= CONFIG.stages[1].distance) {
      this.currentStage = CONFIG.stages[1];
    } else {
      this.currentStage = CONFIG.stages[0];
    }

    if (this.distance >= CONFIG.stages[2].targetDist) {
      this.state = 'VICTORY';
      this.sound.playVictory();
    }
  }

  update(dt) {
    this.hud.update(dt);

    if (this.state === 'TITLE') {
      if (this.input.consumeJump() || this.input.consumeClick()) {
        this.startNewGame();
      }
      return;
    }

    if (this.state === 'GAME_OVER' || this.state === 'VICTORY') {
      if (this.input.consumeRestart() || this.input.consumeJump() || this.input.consumeClick()) {
        this.startNewGame();
      }
      return;
    }

    if (this.state === 'PLAYING') {
      // Dynamic world speed based on turkey movement
      const baseWorldSpeed = 4.8;
      const worldSpeed = baseWorldSpeed + (this.turkey.isDashing ? 6.5 : (this.turkey.vx > 0 ? 1.5 : 0));

      this.distance += (worldSpeed * dt * 3.8);
      this.updateStage();

      // Entity updates
      this.turkey.update(this.input, this.sound, dt);
      this.farmer.update(this.turkey.x, this.currentStage, this.sound, dt);
      this.world.update(worldSpeed, dt);
      this.hazards.update(worldSpeed, dt, this.sound, this.distance, this.currentStage);

      // Collisions and pickups
      const points = this.hazards.checkCollisions(this.turkey, this.sound);
      this.score += points;

      // Telemetry update
      this.telemetry.update(dt, this.turkey, this.farmer, this.hazards);

      // Caught by Farmer Bob check
      if (this.farmer.distanceToTurkey <= CONFIG.gameplay.catchDistance) {
        this.deathCause = 'Farmer Bob netted you! Destined for the roasting platter!';
        this.state = 'GAME_OVER';
        this.sound.playGameOver();
      }

      // Out of lives check
      if (this.turkey.lives <= 0) {
        this.deathCause = 'Overcooked in the kitchen! Served at 500°F with stuffing!';
        this.state = 'GAME_OVER';
        this.sound.playGameOver();
      }
    }
  }

  render() {
    this.ctx.clearRect(0, 0, this.width, this.height);

    // Draw Parallax World
    this.world.draw(this.ctx, this.currentStage);

    // Draw Hazards and Pickups
    this.hazards.draw(this.ctx);

    // Draw Farmer Bob
    this.farmer.draw(this.ctx);

    // Draw Turkey Hero
    const isFarmerClose = this.farmer.distanceToTurkey < 150;
    this.turkey.draw(this.ctx, isFarmerClose);

    // Draw HUD based on game state
    if (this.state === 'PLAYING') {
      this.hud.drawGameHUD(this.ctx, this.turkey, this.farmer, this.score, this.distance, this.currentStage);
      this.telemetry.draw(this.ctx, this.width, this.height, this.turkey);
    } else if (this.state === 'TITLE') {
      this.hud.drawStartScreen(this.ctx, this.width, this.height);
      this.telemetry.draw(this.ctx, this.width, this.height, this.turkey);
    } else if (this.state === 'GAME_OVER') {
      this.hud.drawGameOver(this.ctx, this.width, this.height, this.score, this.distance, this.deathCause);
      this.telemetry.draw(this.ctx, this.width, this.height, this.turkey);
    } else if (this.state === 'VICTORY') {
      this.hud.drawVictory(this.ctx, this.width, this.height, this.score, this.distance);
      this.telemetry.draw(this.ctx, this.width, this.height, this.turkey);
    }
  }

  loop(timestamp) {
    if (!this.lastTime) this.lastTime = timestamp;
    const dt = Math.min((timestamp - this.lastTime) / 1000, 0.1);
    this.lastTime = timestamp;

    this.update(dt);
    this.render();

    requestAnimationFrame(this.loop);
  }
}

window.addEventListener('load', () => {
  new Game();
});
