import { LANES } from './config.js';

export function stageScreenshot(name, world) {
  if (name === 'start') {
    world.state = 'title';
    world.distance = 0;
    world.player.lane = 1;
    world.player.targetLane = 1;
    world.player.x = LANES[1];
    world.player.jumpY = 0;
    world.player.isJumping = false;
    world.player.isTurbo = false;
    world.animPhase = 0.5;
  } else if (name === 'play') {
    world.state = 'playing';
    world.distance = 485;
    world.player.lane = 1;
    world.player.targetLane = 1;
    world.player.x = LANES[1];
    world.player.jumpY = -95; // Mid-air jump!
    world.player.isJumping = true;
    world.player.isTurbo = false;
    world.farmer.distanceBehind = 14; // Close pursuit!
    world.farmer.dialogue = 'GET BACK HERE, THANKSGIVING ROAST!';
    world.score = 2450;
    world.cornCount = 18;
    world.player.turboMeter = 65;
    world.currentSpeed = 32;
    world.animPhase = 3.2;

    // Stage exact obstacle scenario for this shot
    world.obstacles = [
      { id: 'obs_pumpkin', type: 'pumpkin', lane: 1, distance: 485, hit: false },
      { id: 'obs_oven', type: 'oven', lane: 0, distance: 520, hit: false },
    ];
    world.collectibles = [
      { id: 'corn_1', type: 'corn', lane: 2, distance: 510, collected: false },
    ];
  } else if (name === 'hazard') {
    world.state = 'playing';
    world.distance = 310;
    world.player.lane = 0;
    world.player.targetLane = 0;
    world.player.x = LANES[0] + 30; // Swerving into left lane!
    world.player.jumpY = 0;
    world.player.isJumping = false;
    world.player.isTurbo = true;
    world.farmer.distanceBehind = 12; // Critical threat radar!
    world.farmer.dialogue = '450 DEGREES IN MY OVEN!';
    world.score = 1600;
    world.cornCount = 11;
    world.player.turboMeter = 88;
    world.currentSpeed = 46;
    world.animPhase = 5.1;

    // Stage roaring oven in center lane and carving block in right lane
    world.obstacles = [
      { id: 'obs_oven_center', type: 'oven', lane: 1, distance: 326, hit: false },
      { id: 'obs_block_right', type: 'block', lane: 2, distance: 330, hit: false },
    ];
    world.collectibles = [
      { id: 'corn_haz', type: 'corn', lane: 0, distance: 350, collected: false },
    ];
  } else if (name === 'end') {
    world.state = 'victory';
    world.distance = 1000;
    world.player.lane = 1;
    world.player.targetLane = 1;
    world.player.x = LANES[1];
    world.player.jumpY = -35; // Cheering victory jump!
    world.player.isJumping = true;
    world.player.isTurbo = false;
    world.farmer.distanceBehind = 85; // Farmer left far behind!
    world.farmer.dialogue = '';
    world.score = 5820;
    world.cornCount = 42;
    world.player.lives = 3;
    world.currentSpeed = 0;
    world.animPhase = 8.0;

    world.stats = {
      score: 5820,
      distance: 1000,
      corn: 42,
      lives: 3,
      bobDistance: 85,
    };
    world.obstacles = [];
    world.collectibles = [];
  }
}
