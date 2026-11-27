import { CONFIG } from './config.js';

export class HazardManager {
  constructor() {
    this.hazards = [];
    this.pickups = [];
    this.particles = [];
    this.spawnTimer = 1.2;
    this.dodges = 0;
  }

  reset() {
    this.hazards = [];
    this.pickups = [];
    this.particles = [];
    this.spawnTimer = 1.2;
    this.dodges = 0;
  }

  spawn(distance, stage) {
    const stageIdx = CONFIG.stages.findIndex(s => s.name === stage.name);
    const spawnX = CONFIG.canvas.width + 80;
    const groundY = CONFIG.canvas.groundY;

    // Pick hazard types based on stage
    const types = ['oven', 'knife', 'pot'];
    if (stageIdx === 1) types.push('oven', 'knife');
    if (stageIdx === 2) types.push('pot', 'knife');

    const chosenType = types[Math.floor(Math.random() * types.length)];

    if (chosenType === 'oven') {
      this.hazards.push({
        type: 'oven',
        x: spawnX,
        y: groundY - 75,
        width: 65,
        height: 75,
        flameTimer: 0,
        passed: false
      });
    } else if (chosenType === 'knife') {
      this.hazards.push({
        type: 'knife',
        x: spawnX,
        y: groundY - 210,
        startY: groundY - 210,
        width: 32,
        height: 120,
        dropPhase: 0,
        warningAlpha: 1.0,
        passed: false
      });
    } else if (chosenType === 'pot') {
      this.hazards.push({
        type: 'pot',
        x: spawnX,
        y: groundY - 45,
        width: 50,
        height: 45,
        spillTimer: 0,
        passed: false
      });
    }

    // Chance to spawn golden corn pickup or feather shield
    if (Math.random() < 0.65) {
      const isShield = Math.random() < 0.15;
      const pickupY = groundY - 70 - Math.random() * 80;
      this.pickups.push({
        type: isShield ? 'shield' : 'corn',
        x: spawnX + 80 + Math.random() * 60,
        y: pickupY,
        width: 26,
        height: 26,
        baseY: pickupY,
        bobTimer: Math.random() * Math.PI * 2
      });
    }
  }

  update(worldSpeed, dt, sound, distance, currentStage) {
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = 1.6 + Math.random() * 1.4;
      this.spawn(distance, currentStage);
    }

    // Update hazards
    for (let i = this.hazards.length - 1; i >= 0; i--) {
      const h = this.hazards[i];
      h.x -= worldSpeed * dt * 60;

      if (h.type === 'oven') {
        h.flameTimer += dt * 8;
        if (Math.random() < 0.3) {
          this.particles.push({
            x: h.x + 15 + Math.random() * 35,
            y: h.y + 45 - Math.random() * 20,
            vx: (Math.random() - 0.5) * 2,
            vy: -1.5 - Math.random() * 2,
            life: 0.45,
            color: ['#ef4444', '#f97316', '#fbbf24'][Math.floor(Math.random() * 3)],
            size: 3 + Math.random() * 4
          });
        }
      } else if (h.type === 'knife') {
        h.dropPhase += dt * 3.5;
        // Chop motion down and up
        const dropOffset = Math.max(0, Math.sin(h.dropPhase) * 110);
        h.y = h.startY + dropOffset;
      } else if (h.type === 'pot') {
        h.spillTimer += dt * 4;
        if (Math.random() < 0.25) {
          this.particles.push({
            x: h.x + 20 + Math.random() * 20,
            y: h.y + 4,
            vx: (Math.random() - 0.5) * 1.5,
            vy: -2 - Math.random() * 1.5,
            life: 0.4,
            color: 'rgba(255, 255, 255, 0.7)',
            size: 4
          });
        }
      }

      // Despawn
      if (h.x + h.width < -100) {
        this.hazards.splice(i, 1);
      }
    }

    // Update pickups
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const p = this.pickups[i];
      p.x -= worldSpeed * dt * 60;
      p.bobTimer += dt * 4;
      p.y = p.baseY + Math.sin(p.bobTimer) * 8;

      if (p.x + p.width < -100) {
        this.pickups.splice(i, 1);
      }
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const part = this.particles[i];
      part.x += part.vx;
      part.y += part.vy;
      part.life -= dt;
      if (part.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  checkCollisions(turkey, sound) {
    let scoreGained = 0;
    const turkeyBox = {
      x: turkey.x + 12,
      y: turkey.y + 10,
      width: turkey.width - 24,
      height: turkey.height - 15
    };

    // Check hazards
    for (const h of this.hazards) {
      // Check if dodged
      if (!h.passed && h.x + h.width < turkey.x) {
        h.passed = true;
        this.dodges += 1;
      }

      let hit = false;
      if (h.type === 'oven') {
        const ovenBox = { x: h.x + 8, y: h.y + 12, width: h.width - 16, height: h.height - 12 };
        if (this.rectsIntersect(turkeyBox, ovenBox)) hit = true;
      } else if (h.type === 'knife') {
        const knifeBox = { x: h.x + 8, y: h.y + 40, width: h.width - 16, height: h.height - 45 };
        if (this.rectsIntersect(turkeyBox, knifeBox)) hit = true;
      } else if (h.type === 'pot') {
        const potBox = { x: h.x + 6, y: h.y + 8, width: h.width - 12, height: h.height - 8 };
        if (this.rectsIntersect(turkeyBox, potBox)) hit = true;
      }

      if (hit) {
        if (turkey.takeDamage(sound)) {
          if (h.type === 'oven' && sound) sound.playSizzle();
          if (h.type === 'knife' && sound) sound.playClang();
        }
      }
    }

    // Check pickups
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const p = this.pickups[i];
      if (this.rectsIntersect(turkeyBox, p)) {
        if (p.type === 'corn') {
          scoreGained += 100;
          turkey.stamina = Math.min(100, turkey.stamina + 35);
          if (sound) sound.playCornPickup();
        } else if (p.type === 'shield') {
          scoreGained += 250;
          turkey.invulnerableTimer = 5.0;
          if (sound) sound.playVictory();
        }

        // Burst sparkles
        for (let s = 0; s < 12; s++) {
          this.particles.push({
            x: p.x + 12,
            y: p.y + 12,
            vx: (Math.random() - 0.5) * 6,
            vy: (Math.random() - 0.5) * 6,
            life: 0.45,
            color: p.type === 'shield' ? '#38bdf8' : '#fbbf24',
            size: 3.5 + Math.random() * 3
          });
        }
        this.pickups.splice(i, 1);
      }
    }

    return scoreGained;
  }

  rectsIntersect(r1, r2) {
    return (
      r1.x < r2.x + r2.width &&
      r1.x + r1.width > r2.x &&
      r1.y < r2.y + r2.height &&
      r1.y + r1.height > r2.y
    );
  }

  draw(ctx) {
    ctx.save();

    // Render particles
    for (const p of this.particles) {
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, p.life * 2);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1.0;

    // Render hazards
    for (const h of this.hazards) {
      if (h.type === 'oven') {
        // Industrial baking oven
        ctx.fillStyle = '#334155';
        ctx.fillRect(h.x, h.y, h.width, h.height);
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 3;
        ctx.strokeRect(h.x, h.y, h.width, h.height);

        // Open door interior glowing with 500°F heat
        const fireGrad = ctx.createLinearGradient(h.x, h.y + 15, h.x, h.y + h.height);
        fireGrad.addColorStop(0, '#fef08a');
        fireGrad.addColorStop(0.4, '#f97316');
        fireGrad.addColorStop(1, '#dc2626');

        ctx.fillStyle = fireGrad;
        ctx.fillRect(h.x + 8, h.y + 16, h.width - 16, h.height - 24);

        // Heating element coils
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(h.x + 12, h.y + 26);
        ctx.lineTo(h.x + h.width - 12, h.y + 26);
        ctx.moveTo(h.x + 12, h.y + 38);
        ctx.lineTo(h.x + h.width - 12, h.y + 38);
        ctx.stroke();

        // 500°F Warning decal on top
        ctx.fillStyle = '#f87171';
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('500°F ROAST', h.x + h.width / 2, h.y + 11);

      } else if (h.type === 'knife') {
        // Shadow warning decal on ground
        const groundY = CONFIG.canvas.groundY;
        ctx.fillStyle = 'rgba(239, 68, 68, 0.4)';
        ctx.beginPath();
        ctx.ellipse(h.x + h.width / 2, groundY - 4, 18, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Warning ray line
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.25)';
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(h.x + h.width / 2, h.y + h.height);
        ctx.lineTo(h.x + h.width / 2, groundY);
        ctx.stroke();
        ctx.setLineDash([]);

        // Giant carving knife blade
        ctx.save();
        ctx.translate(h.x, h.y);

        // Blade metallic gradient
        const knifeGrad = ctx.createLinearGradient(0, 0, h.width, 0);
        knifeGrad.addColorStop(0, '#94a3b8');
        knifeGrad.addColorStop(0.5, '#f8fafc');
        knifeGrad.addColorStop(1, '#64748b');

        ctx.fillStyle = knifeGrad;
        ctx.beginPath();
        ctx.moveTo(4, 30);
        ctx.lineTo(24, 30);
        ctx.lineTo(26, h.height - 15);
        ctx.lineTo(14, h.height);
        ctx.lineTo(4, h.height - 20);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Wooden Knife Handle
        ctx.fillStyle = '#78350f';
        ctx.fillRect(8, 0, 14, 30);
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(15, 8, 2, 0, Math.PI * 2);
        ctx.arc(15, 18, 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();

      } else if (h.type === 'pot') {
        // Boiling pot of cranberry broth
        ctx.fillStyle = '#475569';
        ctx.fillRect(h.x + 4, h.y + 12, h.width - 8, h.height - 12);
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(h.x + 4, h.y + 12, h.width - 8, h.height - 12);

        // Handles
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(h.x + 2, h.y + 20, 4, 0, Math.PI * 2);
        ctx.arc(h.x + h.width - 2, h.y + 20, 4, 0, Math.PI * 2);
        ctx.stroke();

        // Cranberry sauce boiling top
        ctx.fillStyle = '#991b1b';
        ctx.beginPath();
        ctx.ellipse(h.x + h.width / 2, h.y + 14, (h.width - 10) / 2, 6, 0, 0, Math.PI * 2);
        ctx.fill();

        // Broth bubbles
        ctx.fillStyle = '#f87171';
        ctx.beginPath();
        ctx.arc(h.x + 18, h.y + 12, 3, 0, Math.PI * 2);
        ctx.arc(h.x + 32, h.y + 13, 2.5, 0, Math.PI * 2);
        ctx.fill();

        // Spilled sauce slick on floor
        ctx.fillStyle = 'rgba(153, 27, 27, 0.7)';
        ctx.beginPath();
        ctx.ellipse(h.x + h.width + 12, CONFIG.canvas.groundY - 2, 22, 4, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Render pickups
    for (const p of this.pickups) {
      if (p.type === 'corn') {
        // Golden Thanksgiving corn
        ctx.save();
        ctx.translate(p.x + 13, p.y + 13);
        ctx.rotate(0.2);

        // Corn ear
        ctx.fillStyle = '#eab308';
        ctx.beginPath();
        ctx.ellipse(0, 0, 10, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ca8a04';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Corn kernels grid pattern
        ctx.fillStyle = '#fde047';
        for (let row = -10; row <= 10; row += 5) {
          for (let col = -5; col <= 5; col += 5) {
            ctx.beginPath();
            ctx.arc(col, row, 1.8, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Green husk
        ctx.fillStyle = '#65a30d';
        ctx.beginPath();
        ctx.moveTo(-8, 12);
        ctx.quadraticCurveTo(-14, 2, -7, -4);
        ctx.lineTo(-4, 14);
        ctx.fill();

        ctx.restore();

      } else if (p.type === 'shield') {
        // Golden turkey feather shield pickup
        ctx.save();
        ctx.translate(p.x + 13, p.y + 13);
        
        // Aura glow
        ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fill();

        // Golden feather
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.ellipse(0, 0, 6, 15, 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.restore();
      }
    }

    ctx.restore();
  }
}
