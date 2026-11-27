import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  LANES,
  HORIZON_Y,
  TRACK_BOTTOM_Y,
  ESCAPE_DISTANCE,
  SPEED,
  JUMP,
} from './config.js';
import { drawTurkey } from './turkey.js';
import { drawFarmer } from './farmer.js';
import {
  drawOven,
  drawCarvingBlock,
  drawPumpkin,
  drawCorn,
  drawSanctuaryGate,
  drawTrackAndEnvironment,
} from './hazards.js';
import { audio } from './audio.js';

export class GameWorld {
  constructor() {
    this.reset();
  }

  reset() {
    this.state = 'title'; // 'title' | 'playing' | 'victory' | 'gameover'
    this.distance = 0;
    this.scrollOffset = 0;
    this.score = 0;
    this.cornCount = 0;
    this.animPhase = 0;
    this.currentSpeed = SPEED.NORMAL;

    this.player = {
      lane: 1,
      targetLane: 1,
      x: LANES[1],
      y: TRACK_BOTTOM_Y - 40,
      jumpY: 0,
      jumpVy: 0,
      isJumping: false,
      lives: 3,
      turboMeter: 50,
      isTurbo: false,
      invulnerableTimer: 0,
    };

    this.farmer = {
      distanceBehind: 28,
      lane: 1,
      dialogue: 'GET BACK HERE, TURKEY!',
      speechTimer: 2.5,
    };

    this.obstacles = [];
    this.collectibles = [];
    this.generateTrack();
  }

  generateTrack(seed = 42) {
    this.obstacles = [];
    this.collectibles = [];

    // Deterministic pseudo-random distribution of hazards and corn
    let currentDist = 50;
    let s = seed;
    const random = () => {
      s = (s * 9301 + 49297) % 233280;
      return s / 233280;
    };

    const types = ['pumpkin', 'oven', 'block', 'pumpkin'];

    while (currentDist < ESCAPE_DISTANCE - 40) {
      const type = types[Math.floor(random() * types.length)];
      const lane = Math.floor(random() * 3);

      this.obstacles.push({
        id: `obs_${currentDist}`,
        type,
        lane,
        distance: currentDist,
        hit: false,
      });

      // Place corn cobs in alternating lanes
      if (random() > 0.3) {
        const cornLane = (lane + 1 + Math.floor(random() * 2)) % 3;
        this.collectibles.push({
          id: `corn_${currentDist + 15}`,
          type: 'corn',
          lane: cornLane,
          distance: currentDist + 15,
          collected: false,
        });
      }

      currentDist += 45 + Math.floor(random() * 35);
    }
  }

  update(dt, input) {
    if (this.state === 'title') {
      if (input.consumeConfirm()) {
        audio.init();
        audio.playGobble();
        this.state = 'playing';
      }
      return;
    }

    if (this.state === 'victory' || this.state === 'gameover') {
      if (input.consumeConfirm()) {
        this.reset();
        this.state = 'playing';
        audio.playGobble();
      }
      return;
    }

    this.animPhase += dt * 4;

    // Handle Input: Lane Change
    const laneDir = input.consumeLaneChange();
    if (laneDir !== 0) {
      const nextLane = Math.min(Math.max(this.player.targetLane + laneDir, 0), 2);
      if (nextLane !== this.player.targetLane) {
        this.player.targetLane = nextLane;
        this.player.lane = nextLane;
      }
    }

    // Smooth lane transition
    const targetX = LANES[this.player.targetLane];
    this.player.x += (targetX - this.player.x) * Math.min(dt * 15, 1);

    // Jump Physics
    if (input.consumeJump() && !this.player.isJumping) {
      this.player.isJumping = true;
      this.player.jumpVy = JUMP.VELOCITY;
      audio.playJump();
    }

    if (this.player.isJumping) {
      this.player.jumpY += this.player.jumpVy;
      this.player.jumpVy += JUMP.GRAVITY * dt;
      if (this.player.jumpY >= 0) {
        this.player.jumpY = 0;
        this.player.jumpVy = 0;
        this.player.isJumping = false;
      }
    }

    // Turbo Sprint
    const wantsTurbo = input.isTurboActive();
    if (wantsTurbo && this.player.turboMeter > 0) {
      this.player.isTurbo = true;
      this.player.turboMeter = Math.max(0, this.player.turboMeter - dt * 25);
      this.currentSpeed = SPEED.TURBO;
      if (Math.random() < 0.1) audio.playTurbo();
    } else {
      this.player.isTurbo = false;
      this.player.turboMeter = Math.min(100, this.player.turboMeter + dt * 10);
      this.currentSpeed = SPEED.NORMAL;
    }

    // Advance Distance
    const metersAdvanced = this.currentSpeed * dt;
    this.distance += metersAdvanced;
    this.scrollOffset += metersAdvanced * 18;
    this.score += Math.round(metersAdvanced * 2);

    // Invulnerability cooldown
    if (this.player.invulnerableTimer > 0) {
      this.player.invulnerableTimer -= dt;
    }

    // Farmer Bob AI logic
    if (this.player.isTurbo) {
      this.farmer.distanceBehind = Math.min(38, this.farmer.distanceBehind + dt * 5);
    } else {
      this.farmer.distanceBehind = Math.max(8, this.farmer.distanceBehind - dt * 0.8);
    }
    this.farmer.lane = this.player.targetLane;

    // Farmer speech bubbles
    this.farmer.speechTimer -= dt;
    if (this.farmer.speechTimer <= 0) {
      const barks = [
        'GET IN MY ROASTER!',
        '450 DEGREES WAITING!',
        'MY GRAVY IS READY!',
        'STOP RUNNING, TURKEY!',
        'THANKSGIVING DINNER!',
      ];
      this.farmer.dialogue = barks[Math.floor(Math.random() * barks.length)];
      this.farmer.speechTimer = 3.5 + Math.random() * 2;
    }

    // Collision Detection with Obstacles
    for (const obs of this.obstacles) {
      if (obs.hit) continue;
      const d = obs.distance - this.distance;
      if (d > -5 && d < 6 && obs.lane === this.player.targetLane) {
        // Check if jumped over pumpkin
        if (obs.type === 'pumpkin' && this.player.jumpY < -35) {
          // Successfully leaped over pumpkin!
          this.score += 50;
          obs.hit = true;
        } else if (this.player.invulnerableTimer <= 0) {
          // Hit hazard!
          obs.hit = true;
          this.player.lives -= 1;
          this.player.invulnerableTimer = 1.2;
          this.farmer.distanceBehind = Math.max(6, this.farmer.distanceBehind - 8);
          audio.playHit();

          if (this.player.lives <= 0 || this.farmer.distanceBehind <= 6) {
            this.state = 'gameover';
            this.stats = {
              score: this.score,
              distance: this.distance,
              corn: this.cornCount,
            };
            return;
          }
        }
      }
    }

    // Collection of Corn
    for (const corn of this.collectibles) {
      if (corn.collected) continue;
      const d = corn.distance - this.distance;
      if (d > -6 && d < 6 && corn.lane === this.player.targetLane) {
        corn.collected = true;
        this.cornCount += 1;
        this.score += 100;
        this.player.turboMeter = Math.min(100, this.player.turboMeter + 20);
        audio.playCollect();
      }
    }

    // Victory Condition: Reached 1000m
    if (this.distance >= ESCAPE_DISTANCE) {
      this.state = 'victory';
      this.stats = {
        score: this.score + 2000,
        distance: ESCAPE_DISTANCE,
        corn: this.cornCount,
        lives: this.player.lives,
        bobDistance: Math.round(this.farmer.distanceBehind + 40),
      };
      audio.playVictory();
    }
  }

  draw(ctx) {
    // 1. Draw Environment and 3-Lane Track
    drawTrackAndEnvironment(ctx, this.scrollOffset, this.distance);

    // 2. Draw Sanctuary Gate at 1000m if close enough
    const gateDist = ESCAPE_DISTANCE - this.distance;
    if (gateDist > -20 && gateDist < 200) {
      const gateProgress = 1 - Math.max(0, gateDist) / 200;
      const gateY = HORIZON_Y + gateProgress * (TRACK_BOTTOM_Y - HORIZON_Y - 40);
      const gateScale = 0.35 + gateProgress * 0.75;
      drawSanctuaryGate(ctx, CANVAS_WIDTH / 2, gateY, gateScale);
    }

    // 3. Depth-sort and draw visible obstacles and collectibles
    const renderItems = [];

    for (const obs of this.obstacles) {
      const d = obs.distance - this.distance;
      if (d > -10 && d < 240) {
        renderItems.push({ item: obs, d, isCorn: false });
      }
    }

    for (const corn of this.collectibles) {
      if (corn.collected) continue;
      const d = corn.distance - this.distance;
      if (d > -10 && d < 240) {
        renderItems.push({ item: corn, d, isCorn: true });
      }
    }

    // Sort far to near (descending distance)
    renderItems.sort((a, b) => b.d - a.d);

    for (const r of renderItems) {
      const progress = 1 - Math.max(0, r.d) / 240;
      const itemY = HORIZON_Y + progress * (TRACK_BOTTOM_Y - HORIZON_Y);
      const itemScale = 0.25 + progress * 0.85;

      // Perspective lane interpolation
      const topX = 520 + r.item.lane * 120;
      const bottomX = LANES[r.item.lane];
      const itemX = topX + (bottomX - topX) * progress;

      if (r.isCorn) {
        drawCorn(ctx, itemX, itemY, itemScale, this.animPhase);
      } else if (r.item.type === 'oven') {
        drawOven(ctx, itemX, itemY, itemScale, this.animPhase);
      } else if (r.item.type === 'block') {
        drawCarvingBlock(ctx, itemX, itemY, itemScale, this.animPhase);
      } else if (r.item.type === 'pumpkin') {
        drawPumpkin(ctx, itemX, itemY, itemScale, this.animPhase);
      }
    }

    // 4. Draw Farmer Bob behind Barnaby
    if (this.state === 'playing' || this.state === 'title') {
      const bobDistance = this.farmer.distanceBehind;
      const bobProgress = Math.max(0.65, 0.95 - bobDistance * 0.012);
      const bobY = HORIZON_Y + bobProgress * (TRACK_BOTTOM_Y - HORIZON_Y);
      const bobScale = 0.55 + bobProgress * 0.55;
      const bobX = this.player.x - 40;
      drawFarmer(ctx, bobX, bobY, bobScale, this.animPhase, this.farmer.dialogue);
    }

    // 5. Draw Player Turkey Barnaby
    const turkeyY = this.player.y + this.player.jumpY;
    const turkeyScale = 1.05;
    drawTurkey(
      ctx,
      this.player.x,
      turkeyY,
      turkeyScale,
      this.animPhase,
      this.player.isJumping,
      this.player.isTurbo
    );
  }
}
