import { CONFIG } from './config.js';

export class World {
  constructor() {
    this.scrollX = 0;
    this.clouds = [
      { x: 100, y: 80, speed: 0.15, size: 60 },
      { x: 450, y: 120, speed: 0.22, size: 90 },
      { x: 850, y: 65, speed: 0.18, size: 75 },
      { x: 1150, y: 140, speed: 0.25, size: 85 }
    ];
    this.fallingLeaves = [];
    for (let i = 0; i < 25; i++) {
      this.fallingLeaves.push({
        x: Math.random() * CONFIG.canvas.width,
        y: Math.random() * CONFIG.canvas.groundY,
        vx: 0.5 + Math.random() * 1.5,
        vy: 0.8 + Math.random() * 1.2,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 2,
        color: ['#dc2626', '#d97706', '#b45309', '#f59e0b'][Math.floor(Math.random() * 4)],
        size: 4 + Math.random() * 5
      });
    }
  }

  update(worldSpeed, dt) {
    this.scrollX += worldSpeed * dt * 60;

    // Update distant clouds
    for (const c of this.clouds) {
      c.x -= c.speed * dt * 60;
      if (c.x < -150) c.x = CONFIG.canvas.width + 100;
    }

    // Update autumn leaves
    for (const leaf of this.fallingLeaves) {
      leaf.x -= (worldSpeed * 0.5 + leaf.vx) * dt * 60;
      leaf.y += leaf.vy * dt * 60;
      leaf.rot += leaf.rotSpeed * dt;
      if (leaf.x < -30) leaf.x = CONFIG.canvas.width + 30;
      if (leaf.y > CONFIG.canvas.groundY - 10) leaf.y = 20;
    }
  }

  draw(ctx, stage) {
    const w = CONFIG.canvas.width;
    const h = CONFIG.canvas.height;
    const groundY = CONFIG.canvas.groundY;
    const stageIdx = CONFIG.stages.findIndex(s => s.name === stage.name);

    ctx.save();

    // Layer 0: Distant Sky (Warm autumn twilight gradient: sunset orange to deep indigo)
    const skyGrad = ctx.createLinearGradient(0, 0, 0, groundY);
    if (stageIdx === 0) {
      // Kitchen interior twilight through high windows
      skyGrad.addColorStop(0, '#1c1917');
      skyGrad.addColorStop(0.5, '#451a03');
      skyGrad.addColorStop(1, '#78350f');
    } else if (stageIdx === 1) {
      // Roaster corridor fiery glow
      skyGrad.addColorStop(0, '#261010');
      skyGrad.addColorStop(0.5, '#5c1b12');
      skyGrad.addColorStop(1, '#991b1b');
    } else {
      // Farmyard freedom sunset sky
      skyGrad.addColorStop(0, '#1e1b4b');
      skyGrad.addColorStop(0.35, '#581c87');
      skyGrad.addColorStop(0.7, '#c2410c');
      skyGrad.addColorStop(1, '#fbbf24');
    }

    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, groundY);

    // Crescent Thanksgiving moon
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(w - 180, 110, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = stageIdx === 2 ? '#3b0764' : '#2d1810';
    ctx.beginPath();
    ctx.arc(w - 165, 105, 32, 0, Math.PI * 2);
    ctx.fill();

    // Silhouettes in distant horizon
    if (stageIdx === 2) {
      // Outdoor windmill and pine trees silhouette
      ctx.fillStyle = '#0f172a';
      // Rustic windmill
      const wmX = (w * 0.75 - this.scrollX * 0.08) % (w + 400);
      ctx.fillRect(wmX, groundY - 140, 32, 140);
      // Windmill blades
      ctx.beginPath();
      ctx.arc(wmX + 16, groundY - 140, 48, 0, Math.PI * 2);
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Pine trees
      for (let tx = 0; tx < w + 200; tx += 120) {
        const treeX = (tx - this.scrollX * 0.12) % (w + 200);
        ctx.fillStyle = '#111827';
        ctx.beginPath();
        ctx.moveTo(treeX, groundY);
        ctx.lineTo(treeX + 25, groundY - 90);
        ctx.lineTo(treeX + 50, groundY);
        ctx.fill();
      }
    }

    // Layer 1: Midground Architecture (Parallax 0.3x)
    const midScroll = (this.scrollX * 0.35) % 300;
    ctx.save();
    if (stageIdx === 0) {
      // Kitchen shelves, hanging copper pans, spice jars
      for (let sx = -midScroll; sx < w + 300; sx += 280) {
        // Wooden kitchen shelves
        ctx.fillStyle = '#54301a';
        ctx.fillRect(sx, 240, 240, 16);
        ctx.fillRect(sx + 30, 256, 12, 100);
        ctx.fillRect(sx + 190, 256, 12, 100);

        // Hanging copper pans
        ctx.fillStyle = '#b45309';
        ctx.beginPath();
        ctx.arc(sx + 70, 300, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(sx + 70, 256);
        ctx.lineTo(sx + 70, 280);
        ctx.stroke();

        // Garlic and spice jars
        ctx.fillStyle = '#fde68a';
        ctx.fillRect(sx + 120, 215, 20, 25);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(sx + 150, 218, 16, 22);
        ctx.fillStyle = '#10b981';
        ctx.fillRect(sx + 172, 222, 14, 18);
      }
    } else if (stageIdx === 1) {
      // Industrial brick bakeries, glowing furnace chimneys, conveyor belts
      for (let bx = -midScroll; bx < w + 350; bx += 320) {
        // Brick chimney towers
        ctx.fillStyle = '#450a0a';
        ctx.fillRect(bx, 150, 90, groundY - 150);
        ctx.strokeStyle = '#7f1d1d';
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, 150, 90, groundY - 150);

        // Glowing chimney top smoke
        ctx.fillStyle = 'rgba(239, 68, 68, 0.4)';
        ctx.beginPath();
        ctx.arc(bx + 45, 135, 25, 0, Math.PI * 2);
        ctx.fill();

        // Conveyor gears
        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.arc(bx + 180, 360, 28, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Farm fences, autumn red maple trees dropping leaves, hay bales
      for (let fx = -midScroll; fx < w + 300; fx += 260) {
        // Red maple tree
        ctx.fillStyle = '#78350f';
        ctx.fillRect(fx + 30, groundY - 180, 24, 180);
        ctx.fillStyle = '#b91c1c';
        ctx.beginPath();
        ctx.arc(fx + 42, groundY - 210, 65, 0, Math.PI * 2);
        ctx.arc(fx + 10, groundY - 190, 45, 0, Math.PI * 2);
        ctx.arc(fx + 75, groundY - 190, 50, 0, Math.PI * 2);
        ctx.fill();

        // Hay bales
        ctx.fillStyle = '#eab308';
        ctx.fillRect(fx + 130, groundY - 50, 60, 50);
        ctx.strokeStyle = '#ca8a04';
        ctx.lineWidth = 3;
        ctx.strokeRect(fx + 130, groundY - 50, 60, 50);

        // Wooden farm fence
        ctx.strokeStyle = '#854d0e';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(fx, groundY - 45);
        ctx.lineTo(fx + 260, groundY - 45);
        ctx.moveTo(fx, groundY - 22);
        ctx.lineTo(fx + 260, groundY - 22);
        ctx.stroke();
      }
    }
    ctx.restore();

    // Render falling autumn leaves in air
    for (const leaf of this.fallingLeaves) {
      ctx.save();
      ctx.translate(leaf.x, leaf.y);
      ctx.rotate(leaf.rot);
      ctx.fillStyle = leaf.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, leaf.size, leaf.size * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Layer 2: Foreground Floor (Ground level and flooring tiles)
    const floorScroll = (this.scrollX) % 80;
    const floorH = h - groundY;

    if (stageIdx === 0) {
      // Checkered Kitchen Tiles
      for (let tx = -floorScroll - 80; tx < w + 80; tx += 80) {
        for (let ty = groundY; ty < h; ty += 40) {
          const isWhite = (Math.floor(tx / 80) + Math.floor(ty / 40)) % 2 === 0;
          ctx.fillStyle = isWhite ? '#f8fafc' : '#334155';
          ctx.fillRect(tx, ty, 80, 40);
          ctx.strokeStyle = '#1e293b';
          ctx.lineWidth = 1;
          ctx.strokeRect(tx, ty, 80, 40);
        }
      }
    } else if (stageIdx === 1) {
      // Cobblestone / Industrial Steel Grate Floor
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, groundY, w, floorH);
      for (let cx = -floorScroll - 60; cx < w + 60; cx += 60) {
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 2;
        ctx.strokeRect(cx, groundY, 60, floorH);
        // Orange heat vent glow between grates
        ctx.fillStyle = 'rgba(239, 68, 68, 0.25)';
        ctx.fillRect(cx + 4, groundY + 8, 52, floorH - 16);
      }
    } else {
      // Farmyard Dirt & Lush Autumn Grass
      const grassGrad = ctx.createLinearGradient(0, groundY, 0, h);
      grassGrad.addColorStop(0, '#365314');
      grassGrad.addColorStop(0.3, '#1e3a12');
      grassGrad.addColorStop(1, '#29180c');
      ctx.fillStyle = grassGrad;
      ctx.fillRect(0, groundY, w, floorH);

      // Grass tufts on top edge
      ctx.fillStyle = '#65a30d';
      for (let gx = -floorScroll - 20; gx < w + 20; gx += 20) {
        ctx.beginPath();
        ctx.moveTo(gx, groundY);
        ctx.lineTo(gx + 6, groundY - 9);
        ctx.lineTo(gx + 12, groundY);
        ctx.fill();
      }
    }

    // Top border trim on floor
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(w, groundY);
    ctx.stroke();

    ctx.restore();
  }
}
