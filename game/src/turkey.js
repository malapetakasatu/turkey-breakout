import { CONFIG } from './config.js';

export class Turkey {
  constructor(x, y) {
    this.x = x || 420;
    this.y = y || CONFIG.canvas.groundY - 60;
    this.vx = 0;
    this.vy = 0;
    this.width = 64;
    this.height = 60;
    this.isGrounded = true;
    this.isFlapping = false;
    this.isDashing = false;
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.lives = CONFIG.gameplay.lives;
    this.stamina = 100;
    this.feathers = 5;
    this.animFrame = 0;
    this.state = 'idle'; // 'idle', 'run', 'jump', 'flutter', 'hit', 'escaped'
    this.invulnerableTimer = 0;
    this.hitStunTimer = 0;
    this.particles = [];
  }

  update(input, sound, dt) {
    if (this.invulnerableTimer > 0) {
      this.invulnerableTimer -= dt;
    }
    if (this.hitStunTimer > 0) {
      this.hitStunTimer -= dt;
    }
    if (this.dashCooldown > 0) {
      this.dashCooldown -= dt;
    }

    // Stamina regen
    if (!this.isDashing && this.stamina < 100) {
      this.stamina = Math.min(100, this.stamina + dt * 25);
    }

    // Horizontal movement handling
    let targetVx = 0;
    if (input.isDown('ArrowRight') || input.isDown('KeyD')) {
      targetVx += CONFIG.physics.turkeySpeed;
    }
    if (input.isDown('ArrowLeft') || input.isDown('KeyA')) {
      targetVx -= CONFIG.physics.turkeySpeed;
    }

    // Dash handling
    if (input.consumeDash() && this.dashCooldown <= 0 && this.stamina >= 30) {
      this.isDashing = true;
      this.dashTimer = 0.28;
      this.dashCooldown = 1.0;
      this.stamina = Math.max(0, this.stamina - 30);
      if (sound) sound.playDash();

      // Emit burst feather trail
      for (let i = 0; i < 8; i++) {
        this.particles.push({
          x: this.x + Math.random() * 20,
          y: this.y + 20 + Math.random() * 25,
          vx: -4 - Math.random() * 4,
          vy: (Math.random() - 0.5) * 3,
          life: 0.5,
          color: ['#d35400', '#f39c12', '#78350f', '#fff'][Math.floor(Math.random() * 4)],
          size: 4 + Math.random() * 4
        });
      }
    }

    if (this.isDashing) {
      this.dashTimer -= dt;
      targetVx = CONFIG.physics.dashSpeed;
      if (this.dashTimer <= 0) {
        this.isDashing = false;
      }
    }

    // Smooth horizontal speed blending
    this.vx = targetVx;
    this.x += this.vx;

    // Ground check & vertical physics
    const groundLevel = CONFIG.canvas.groundY - this.height;

    // Jump trigger
    if (input.consumeJump() && this.isGrounded) {
      this.vy = CONFIG.physics.jumpForce;
      this.isGrounded = false;
      if (sound) sound.playJump();
    }

    // Wing flutter (holding Space / Up in midair) - tuned for aerodynamic lift
    if (!this.isGrounded && input.isDown('Space') && this.vy > -2.2) {
      this.isFlapping = true;
      this.vy += CONFIG.physics.flutterForce * 1.05;
      if (this.vy < -3.2) this.vy = -3.2; // refined upward drift ceiling
      if (Math.random() < 0.2 && sound) {
        sound.playFlap();
      }
      // Flutter feather particle
      if (Math.random() < 0.3) {
        this.particles.push({
          x: this.x + 10,
          y: this.y + 35,
          vx: -2 - Math.random() * 2,
          vy: 1 + Math.random() * 2,
          life: 0.4,
          color: '#e67e22',
          size: 3
        });
      }
    } else {
      this.isFlapping = false;
      this.vy += CONFIG.physics.gravity;
    }

    this.y += this.vy;

    // Check landing
    if (this.y >= groundLevel) {
      this.y = groundLevel;
      this.vy = 0;
      this.isGrounded = true;
      this.isFlapping = false;
    }

    // Boundary constraints
    if (this.x < 140) this.x = 140;
    if (this.x > CONFIG.canvas.width - 100) this.x = CONFIG.canvas.width - 100;

    // Determine state
    if (this.hitStunTimer > 0) {
      this.state = 'hit';
    } else if (!this.isGrounded) {
      this.state = this.isFlapping ? 'flutter' : 'jump';
    } else if (Math.abs(this.vx) > 0.5) {
      this.state = 'run';
    } else {
      this.state = 'idle';
    }

    // Running animation counter
    this.animFrame += dt * (this.isDashing ? 18 : 10);

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  takeDamage(sound) {
    if (this.invulnerableTimer > 0) return false;
    this.lives -= 1;
    this.invulnerableTimer = 1.6;
    this.hitStunTimer = 0.4;
    if (sound) sound.playGobble();
    return true;
  }

  draw(ctx, farmerClose = false) {
    ctx.save();

    // Render feather trail particles
    for (const p of this.particles) {
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, p.life * 2);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1.0;

    // Flashing when invulnerable
    if (this.invulnerableTimer > 0 && Math.floor(Date.now() / 80) % 2 === 0) {
      ctx.globalAlpha = 0.45;
    }

    const cx = this.x + this.width / 2;
    const cy = this.y + this.height / 2;

    // Running bobbing
    const runBob = (this.state === 'run' || this.state === 'idle') ? Math.sin(this.animFrame * 2) * 3 : 0;
    const drawY = this.y + runBob;

    // Draw Tail Feathers Fan (rust, bronze, gold)
    const featherSpread = this.state === 'flutter' ? 1.4 : (this.state === 'run' ? 1.0 : 0.8);
    const featherAngles = [-0.65, -0.4, -0.15, 0.1, 0.35, 0.6];
    const featherColors = ['#7c2d12', '#b45309', '#d97706', '#9a3412', '#b45309', '#78350f'];

    featherAngles.forEach((angle, idx) => {
      ctx.save();
      ctx.translate(this.x + 16, drawY + 28);
      ctx.rotate(angle * featherSpread + Math.sin(this.animFrame) * 0.08);
      
      const grad = ctx.createLinearGradient(0, 0, -38, 0);
      grad.addColorStop(0, '#f59e0b');
      grad.addColorStop(0.5, featherColors[idx % featherColors.length]);
      grad.addColorStop(1, '#451a03');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(-20, 0, 22, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    });

    // Draw Feet (running stride)
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    const legPhase = Math.sin(this.animFrame * 2);
    const legLeftY = this.isGrounded ? Math.max(0, legPhase * 8) : 5;
    const legRightY = this.isGrounded ? Math.max(0, -legPhase * 8) : 2;

    // Back leg
    ctx.beginPath();
    ctx.moveTo(cx - 5, drawY + 44);
    ctx.lineTo(cx - 10 + legLeftY, drawY + 58 - legLeftY * 0.4);
    ctx.lineTo(cx - 2 + legLeftY, drawY + 59);
    ctx.stroke();

    // Turkey Body (plump brown/amber)
    const bodyGrad = ctx.createRadialGradient(cx + 4, drawY + 30, 8, cx, drawY + 32, 28);
    bodyGrad.addColorStop(0, '#d97706');
    bodyGrad.addColorStop(0.6, '#92400e');
    bodyGrad.addColorStop(1, '#451a03');

    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.ellipse(cx, drawY + 32, 26, 20, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Wing
    ctx.save();
    ctx.translate(cx - 2, drawY + 30);
    const wingAngle = this.isFlapping ? Math.sin(this.animFrame * 6) * 0.6 : (this.state === 'run' ? Math.sin(this.animFrame * 2) * 0.2 : 0);
    ctx.rotate(wingAngle);
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.ellipse(-2, 2, 16, 10, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();

    // Front leg
    ctx.beginPath();
    ctx.moveTo(cx + 8, drawY + 44);
    ctx.lineTo(cx + 4 + legRightY, drawY + 58 - legRightY * 0.4);
    ctx.lineTo(cx + 12 + legRightY, drawY + 59);
    ctx.stroke();

    // Neck & Head
    ctx.fillStyle = '#991b1b'; // rich turkey wattle red
    ctx.beginPath();
    ctx.ellipse(cx + 22, drawY + 18, 10, 16, 0.3, 0, Math.PI * 2);
    ctx.fill();

    // Red fleshy snood / wattle dangling down
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(cx + 28, drawY + 16);
    ctx.quadraticCurveTo(cx + 34, drawY + 28 + Math.sin(this.animFrame * 2) * 2, cx + 29, drawY + 34);
    ctx.quadraticCurveTo(cx + 24, drawY + 28, cx + 26, drawY + 18);
    ctx.fill();

    // Head
    ctx.fillStyle = '#b91c1c';
    ctx.beginPath();
    ctx.arc(cx + 24, drawY + 14, 11, 0, Math.PI * 2);
    ctx.fill();

    // Beak (yellow conical)
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(cx + 32, drawY + 11);
    ctx.lineTo(cx + 44, drawY + 15);
    ctx.lineTo(cx + 31, drawY + 19);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ca8a04';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Expressive Cartoon Eye
    const eyeRadius = farmerClose ? 6.5 : 5;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx + 25, drawY + 12, eyeRadius, 0, Math.PI * 2);
    ctx.fill();

    // Pupil (wide frightened when farmer is close)
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    const pupilSize = farmerClose ? 2.0 : 3.0;
    const pupilOffsetX = farmerClose ? -1.0 : 1.5;
    ctx.arc(cx + 25 + pupilOffsetX, drawY + 12, pupilSize, 0, Math.PI * 2);
    ctx.fill();

    // Eye catchlight
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx + 24 + pupilOffsetX, drawY + 10.5, 1.2, 0, Math.PI * 2);
    ctx.fill();

    // Stamina bar above head when dashing or stamina < 100
    if (this.stamina < 100 || this.isDashing) {
      const barW = 44;
      const barH = 5;
      const barX = cx - barW / 2;
      const barY = drawY - 14;

      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(barX - 1, barY - 1, barW + 2, barH + 2);

      ctx.fillStyle = this.stamina > 30 ? '#10b981' : '#ef4444';
      ctx.fillRect(barX, barY, (this.stamina / 100) * barW, barH);
    }

    ctx.restore();
  }
}
