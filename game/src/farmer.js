import { CONFIG } from './config.js';

export class Farmer {
  constructor(x, y) {
    this.x = x || 60;
    this.y = y || CONFIG.canvas.groundY - 110;
    this.vx = 0;
    this.speed = 5.2;
    this.width = 80;
    this.height = 110;
    this.distanceToTurkey = CONFIG.gameplay.initialFarmerDistance;
    this.rageLevel = 1.0;
    this.swingTimer = 0;
    this.shoutTimer = 2.5;
    this.currentShout = "Come back here Thanksgiving dinner!";
    this.animFrame = 0;
    this.isSwinging = false;
    this.shouts = [
      "Come back here Thanksgiving dinner!",
      "Get in the roaster!",
      "Where is my gravy?!",
      "Stop flapping and start roasting!",
      "You're supposed to be stuffed!",
      "I've got the cranberry sauce ready!",
      "That's farm-fresh prize poultry right there!"
    ];
  }

  update(turkeyX, currentStage, sound, dt) {
    this.animFrame += dt * 10;
    this.speed = currentStage ? currentStage.farmerSpeed : 5.2;

    // Slowly close in or pull back based on turkey speed and stage
    this.distanceToTurkey = turkeyX - this.x;

    // Chase movement
    const desiredX = turkeyX - Math.max(50, this.distanceToTurkey);
    this.x += (turkeyX - this.distanceToTurkey - this.x) * 0.05;

    // Dynamic shouting logic
    this.shoutTimer -= dt;
    if (this.shoutTimer <= 0) {
      this.shoutTimer = 4.0 + Math.random() * 3.0;
      const nextIdx = Math.floor(Math.random() * this.shouts.length);
      this.currentShout = this.shouts[nextIdx];
    }

    // Swing net/fork when within striking range
    if (this.distanceToTurkey < 120) {
      this.swingTimer += dt * 4;
      this.isSwinging = true;
      if (Math.sin(this.swingTimer) > 0.8 && sound && Math.random() < 0.05) {
        sound.playClang();
      }
    } else {
      this.isSwinging = false;
      this.swingTimer = 0;
    }
  }

  draw(ctx) {
    ctx.save();

    const fx = this.x;
    const fy = this.y;
    const stride = Math.sin(this.animFrame * 1.8);

    // Dynamic cartoon speech bubble
    if (this.currentShout && this.shoutTimer > 0.5) {
      ctx.save();
      ctx.font = 'bold 15px "Comic Sans MS", "Bangers", cursive, sans-serif';
      const textWidth = ctx.measureText(this.currentShout).width;
      const bubbleW = textWidth + 24;
      const bubbleH = 34;
      const bubbleX = fx + 40;
      const bubbleY = fy - 50;

      // Bubble background
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#222222';
      ctx.lineWidth = 2.5;

      ctx.beginPath();
      ctx.roundRect(bubbleX, bubbleY, bubbleW, bubbleH, 12);
      ctx.fill();
      ctx.stroke();

      // Bubble pointer tail
      ctx.beginPath();
      ctx.moveTo(bubbleX + 15, bubbleY + bubbleH);
      ctx.lineTo(bubbleX + 5, bubbleY + bubbleH + 14);
      ctx.lineTo(bubbleX + 28, bubbleY + bubbleH);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Bubble text
      ctx.fillStyle = '#b91c1c';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.currentShout, bubbleX + 12, bubbleY + bubbleH / 2);
      ctx.restore();
    }

    // Legs animation (running with boots)
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#1e3a8a'; // denim overalls

    const legLeftAngle = stride * 0.45;
    const legRightAngle = -stride * 0.45;

    // Left leg
    ctx.save();
    ctx.translate(fx + 28, fy + 75);
    ctx.rotate(legLeftAngle);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 26);
    ctx.stroke();
    // Boot
    ctx.fillStyle = '#451a03';
    ctx.fillRect(-4, 23, 16, 9);
    ctx.restore();

    // Right leg
    ctx.save();
    ctx.translate(fx + 48, fy + 75);
    ctx.rotate(legRightAngle);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 26);
    ctx.stroke();
    // Boot
    ctx.fillStyle = '#451a03';
    ctx.fillRect(-4, 23, 16, 9);
    ctx.restore();

    // Plaid Red Shirt Torso
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(fx + 20, fy + 32, 40, 36);

    // Plaid pattern stripes
    ctx.strokeStyle = '#991b1b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(fx + 30, fy + 32); ctx.lineTo(fx + 30, fy + 68);
    ctx.moveTo(fx + 40, fy + 32); ctx.lineTo(fx + 40, fy + 68);
    ctx.moveTo(fx + 50, fy + 32); ctx.lineTo(fx + 50, fy + 68);
    ctx.moveTo(fx + 20, fy + 44); ctx.lineTo(fx + 60, fy + 44);
    ctx.moveTo(fx + 20, fy + 56); ctx.lineTo(fx + 60, fy + 56);
    ctx.stroke();

    // Denim Overalls Body
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(fx + 22, fy + 46, 36, 32);
    // Overalls straps
    ctx.fillStyle = '#1e40af';
    ctx.fillRect(fx + 24, fy + 32, 7, 24);
    ctx.fillRect(fx + 49, fy + 32, 7, 24);
    // Brass buttons
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(fx + 27.5, fy + 50, 3, 0, Math.PI * 2);
    ctx.arc(fx + 52.5, fy + 50, 3, 0, Math.PI * 2);
    ctx.fill();

    // Farmer Head
    ctx.fillStyle = '#fed7aa'; // skin tone
    ctx.beginPath();
    ctx.arc(fx + 40, fy + 22, 16, 0, Math.PI * 2);
    ctx.fill();

    // Glowing red angry eyes
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(fx + 43, fy + 18, 3.5, 0, Math.PI * 2);
    ctx.arc(fx + 51, fy + 18, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fee2e2';
    ctx.beginPath();
    ctx.arc(fx + 44, fy + 17.5, 1.2, 0, Math.PI * 2);
    ctx.arc(fx + 52, fy + 17.5, 1.2, 0, Math.PI * 2);
    ctx.fill();

    // Bushy Grey Eyebrows angled in fury
    ctx.strokeStyle = '#4b5563';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(fx + 38, fy + 13);
    ctx.lineTo(fx + 46, fy + 16);
    ctx.moveTo(fx + 55, fy + 13);
    ctx.lineTo(fx + 48, fy + 16);
    ctx.stroke();

    // Big Bushy Grey Mustache
    ctx.fillStyle = '#e5e7eb';
    ctx.beginPath();
    ctx.moveTo(fx + 47, fy + 24);
    ctx.bezierCurveTo(fx + 34, fy + 22, fx + 32, fy + 32, fx + 47, fy + 29);
    ctx.bezierCurveTo(fx + 62, fy + 32, fx + 60, fy + 22, fx + 47, fy + 24);
    ctx.fill();
    ctx.strokeStyle = '#9ca3af';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Wide Straw Hat
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.ellipse(fx + 40, fy + 10, 32, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Hat Crown
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.roundRect(fx + 24, fy - 6, 32, 16, 4);
    ctx.fill();
    ctx.strokeStyle = '#78350f';
    ctx.stroke();

    // Hat Band
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(fx + 24, fy + 6, 32, 4);

    // Brandished Pitchfork / Big Carving Net
    ctx.save();
    ctx.translate(fx + 52, fy + 42);
    const swingAngle = this.isSwinging ? Math.sin(this.swingTimer) * 0.7 - 0.2 : -0.15;
    ctx.rotate(swingAngle);

    // Wooden handle
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-10, 10);
    ctx.lineTo(46, -30);
    ctx.stroke();

    // Metallic Pitchfork head / net ring
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(46, -30);
    ctx.lineTo(62, -42);
    ctx.lineTo(60, -22);
    ctx.stroke();

    // Tines / Net basket
    ctx.fillStyle = 'rgba(203, 213, 225, 0.45)';
    ctx.beginPath();
    ctx.arc(58, -32, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.restore();

    ctx.restore();
  }
}
