export class HUD {
  constructor() {
    this.blinkTimer = 0;
  }

  update(dt) {
    this.blinkTimer += dt * 3.5;
  }

  drawStartScreen(ctx, width, height) {
    ctx.save();

    // Dark semi-transparent autumn overlay
    ctx.fillStyle = 'rgba(15, 8, 5, 0.82)';
    ctx.fillRect(0, 0, width, height);

    // Decorative golden border frame
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 4;
    ctx.strokeRect(60, 50, width - 120, height - 100);
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 2;
    ctx.strokeRect(68, 58, width - 136, height - 116);

    // Title banner
    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 52px "Arial Black", Gadget, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = '#000000';
    ctx.shadowBlur = 12;
    ctx.fillText('GOBBLE ESCAPE', width / 2, 160);

    ctx.font = 'bold 26px "Georgia", serif';
    ctx.fillStyle = '#fbbf24';
    ctx.fillText('The Great Thanksgiving Kitchen Breakout', width / 2, 215);

    // Subtitle description
    ctx.font = '18px "Segoe UI", sans-serif';
    ctx.fillStyle = '#fde68a';
    ctx.fillText('Flee Farmer Bob! Dodge the 500°F Roaster & Carving Knives to Win Freedom!', width / 2, 275);

    // Controls display box
    const boxW = 760;
    const boxH = 140;
    const boxX = width / 2 - boxW / 2;
    const boxY = 325;

    ctx.fillStyle = 'rgba(30, 20, 15, 0.85)';
    ctx.fillRect(boxX, boxY, boxW, boxH);
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 2;
    ctx.strokeRect(boxX, boxY, boxW, boxH);

    ctx.font = 'bold 18px "Courier New", monospace';
    ctx.fillStyle = '#38bdf8';
    ctx.fillText('FLIGHT CONTROLS', width / 2, boxY + 30);

    ctx.font = '16px "Courier New", monospace';
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText('[SPACE / UP]    Jump & Hold in Midair to WING FLUTTER GLIDE', width / 2, boxY + 62);
    ctx.fillText('[SHIFT / D]     Feather Dash Burst (Consumes Stamina)', width / 2, boxY + 90);
    ctx.fillText('[A / D / ARROW] Run Forward / Backward', width / 2, boxY + 118);

    // Blinking prompt
    const blink = Math.sin(this.blinkTimer) > 0;
    if (blink) {
      ctx.font = 'bold 24px "Arial Black", sans-serif';
      ctx.fillStyle = '#22c55e';
      ctx.fillText('PRESS SPACE OR CLICK TO BREAK OUT!', width / 2, 530);
    }

    ctx.restore();
  }

  drawGameHUD(ctx, turkey, farmer, score, distance, stage) {
    ctx.save();

    // Top HUD Bar background
    ctx.fillStyle = 'rgba(15, 10, 8, 0.85)';
    ctx.fillRect(20, 70, 1240, 52);
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 70, 1240, 52);

    // Stage Name Badge
    ctx.font = 'bold 16px "Segoe UI", sans-serif';
    ctx.fillStyle = '#fbbf24';
    ctx.textAlign = 'left';
    ctx.fillText(`STAGE: ${stage.name.toUpperCase()}`, 40, 102);

    // Distance Traveled
    ctx.font = '16px "Courier New", monospace';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`DIST: ${Math.floor(distance)}M / 4500M`, 380, 102);

    // Golden Corn Score
    ctx.fillStyle = '#fde047';
    ctx.fillText(`SCORE: ${score}`, 660, 102);

    // Lives Display (Drumsticks / Feathers)
    ctx.textAlign = 'right';
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 16px "Segoe UI", sans-serif';
    ctx.fillText('LIVES:', 980, 102);

    for (let i = 0; i < 3; i++) {
      const iconX = 1000 + i * 28;
      const iconY = 100;
      if (i < turkey.lives) {
        // Red heart / drumstick icon
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(iconX, iconY - 5, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f87171';
        ctx.beginPath();
        ctx.arc(iconX, iconY - 7, 3, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.arc(iconX, iconY - 5, 8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Farmer Proximity Alert Gauge
    const gaugeX = 20;
    const gaugeY = 130;
    const gaugeW = 280;
    const gaugeH = 22;

    ctx.fillStyle = 'rgba(10, 8, 5, 0.8)';
    ctx.fillRect(gaugeX, gaugeY, gaugeW, gaugeH);
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(gaugeX, gaugeY, gaugeW, gaugeH);

    const distPct = Math.min(1.0, Math.max(0, farmer.distanceToTurkey / 400));
    // Color gradient Green -> Yellow -> Red
    let barColor = '#22c55e';
    if (distPct < 0.3) {
      barColor = (Math.sin(this.blinkTimer * 3) > 0) ? '#dc2626' : '#f87171';
    } else if (distPct < 0.6) {
      barColor = '#eab308';
    }

    ctx.fillStyle = barColor;
    ctx.fillRect(gaugeX + 2, gaugeY + 2, distPct * (gaugeW - 4), gaugeH - 4);

    ctx.font = 'bold 12px "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    const alertLabel = distPct < 0.3 ? 'DANGER: NET SWING!' : 'FARMER PURSUIT DIST';
    ctx.fillText(`${alertLabel} (${Math.round(farmer.distanceToTurkey)}px)`, gaugeX + 8, gaugeY + 16);

    // Stamina Bar
    const stamX = 20;
    const stamY = 158;
    const stamW = 280;
    const stamH = 14;

    ctx.fillStyle = 'rgba(10, 8, 5, 0.8)';
    ctx.fillRect(stamX, stamY, stamW, stamH);
    ctx.strokeStyle = '#1e3a8a';
    ctx.lineWidth = 1;
    ctx.strokeRect(stamX, stamY, stamW, stamH);

    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(stamX + 1, stamY + 1, (turkey.stamina / 100) * (stamW - 2), stamH - 2);

    ctx.font = 'bold 10px monospace';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`FEATHER DASH ENERGY: ${Math.round(turkey.stamina)}%`, stamX + 6, stamY + 11);

    ctx.restore();
  }

  drawGameOver(ctx, width, height, finalScore, finalDist, cause) {
    ctx.save();

    // Dark smoke overlay
    ctx.fillStyle = 'rgba(20, 5, 5, 0.9)';
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 4;
    ctx.strokeRect(100, 80, width - 200, height - 160);

    ctx.font = 'bold 58px "Arial Black", Gadget, sans-serif';
    ctx.fillStyle = '#ef4444';
    ctx.textAlign = 'center';
    ctx.fillText('ROASTED!', width / 2, 170);

    ctx.font = 'bold 24px "Georgia", serif';
    ctx.fillStyle = '#fca5a5';
    ctx.fillText('CAUGHT FOR THANKSGIVING DINNER!', width / 2, 220);

    // Humorous cause of death
    ctx.font = 'italic 18px "Segoe UI", sans-serif';
    ctx.fillStyle = '#fecaca';
    const reason = cause || 'Served with mashed potatoes and cranberry sauce at 500°F';
    ctx.fillText(reason, width / 2, 280);

    // Stats card
    const cardW = 500;
    const cardH = 150;
    const cardX = width / 2 - cardW / 2;
    const cardY = 320;

    ctx.fillStyle = 'rgba(40, 10, 10, 0.7)';
    ctx.fillRect(cardX, cardY, cardW, cardH);
    ctx.strokeStyle = '#b91c1c';
    ctx.lineWidth = 2;
    ctx.strokeRect(cardX, cardY, cardW, cardH);

    ctx.font = '18px "Courier New", monospace';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`FINAL ESCAPE DISTANCE : ${Math.floor(finalDist)} METERS`, cardX + 30, cardY + 45);
    ctx.fillText(`GOLDEN CORN COLLECTED: ${finalScore} PTS`, cardX + 30, cardY + 80);

    const rank = finalDist > 3000 ? 'GRADE: A (Masterful Dodger)' : (finalDist > 1500 ? 'GRADE: B (Seasoned Flyer)' : 'GRADE: C (Crispy Oven Bait)');
    ctx.fillStyle = '#fbbf24';
    ctx.fillText(rank, cardX + 30, cardY + 115);

    // Restart prompt
    if (Math.sin(this.blinkTimer) > 0) {
      ctx.font = 'bold 22px "Arial Black", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#f59e0b';
      ctx.fillText('PRESS [R] OR CLICK TO TRY ANOTHER BREAKOUT', width / 2, 530);
    }

    ctx.restore();
  }

  drawVictory(ctx, width, height, finalScore, finalDist) {
    ctx.save();

    // Golden celebratory overlay
    ctx.fillStyle = 'rgba(20, 25, 10, 0.88)';
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 5;
    ctx.strokeRect(100, 70, width - 200, height - 140);

    ctx.font = 'bold 54px "Arial Black", Gadget, sans-serif';
    ctx.fillStyle = '#4ade80';
    ctx.textAlign = 'center';
    ctx.fillText('THANKSGIVING MIRACLE!', width / 2, 160);

    ctx.font = 'bold 30px "Georgia", serif';
    ctx.fillStyle = '#fef08a';
    ctx.fillText('YOU ARE FREE!', width / 2, 215);

    ctx.font = '20px "Segoe UI", sans-serif';
    ctx.fillStyle = '#bbf7d0';
    ctx.fillText('Farmer Bob gave up and ordered pizza instead!', width / 2, 270);

    // Champion card
    const cardW = 560;
    const cardH = 160;
    const cardX = width / 2 - cardW / 2;
    const cardY = 310;

    ctx.fillStyle = 'rgba(20, 60, 20, 0.7)';
    ctx.fillRect(cardX, cardY, cardW, cardH);
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 2;
    ctx.strokeRect(cardX, cardY, cardW, cardH);

    ctx.font = 'bold 20px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#facc15';
    ctx.fillText('AWARD: TOP GOBBLER CHAMPION', width / 2, cardY + 45);

    ctx.font = '18px "Courier New", monospace';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`FULL DISTANCE CLEARED: ${Math.floor(finalDist)} METERS`, width / 2, cardY + 85);
    ctx.fillText(`TOTAL SCORE: ${finalScore} PTS`, width / 2, cardY + 120);

    // Restart prompt
    if (Math.sin(this.blinkTimer) > 0) {
      ctx.font = 'bold 22px "Arial Black", sans-serif';
      ctx.fillStyle = '#f59e0b';
      ctx.fillText('PRESS [R] OR CLICK TO CELEBRATE AGAIN', width / 2, 535);
    }

    ctx.restore();
  }
}
