import { CANVAS_WIDTH, CANVAS_HEIGHT, ESCAPE_DISTANCE, PALETTE } from './config.js';

export class GameHUD {
  constructor() {
    this.highScore = 0;
  }

  draw(state, world, ctx) {
    if (state === 'title') {
      this.drawTitleScreen(ctx);
    } else if (state === 'playing') {
      this.drawInGameHUD(ctx, world);
    } else if (state === 'victory') {
      this.drawVictoryScreen(ctx, world.stats || world);
    } else if (state === 'gameover') {
      this.drawGameOverScreen(ctx, world.stats || world);
    }
  }

  drawInGameHUD(ctx, world) {
    ctx.save();

    // 1. TOP STATUS BAR (Distance, Score, Progress)
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, 70);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, CANVAS_WIDTH, 70);

    // Distance progress bar (Sanctuary Escape: 0-1000m)
    const barX = 260;
    const barY = 22;
    const barW = 560;
    const barH = 24;
    const progress = Math.min(Math.max(world.distance / ESCAPE_DISTANCE, 0), 1);

    // Bar background
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW, barH, 12);
    ctx.fill();
    ctx.strokeStyle = '#475569';
    ctx.stroke();

    // Progress fill gradient
    const fillGrad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
    fillGrad.addColorStop(0, '#f59e0b');
    fillGrad.addColorStop(1, '#22c55e');
    ctx.fillStyle = fillGrad;
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW * progress, barH, 12);
    ctx.fill();

    // Distance text over bar
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`SANCTUARY ESCAPE: ${Math.floor(world.distance)}m / ${ESCAPE_DISTANCE}m`, barX + barW / 2, barY + barH / 2);

    // Turkey pin on progress bar
    const pinX = barX + barW * progress;
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(pinX, barY + barH / 2, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Sanctuary gate icon at end of bar
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(barX + barW + 8, barY + 2, 20, 20);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px system-ui';
    ctx.fillText('HAVEN', barX + barW + 18, barY + 34);

    // Score & Best Score (Top Left)
    ctx.textAlign = 'left';
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 12px system-ui';
    ctx.fillText('SCORE', 30, 26);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '900 24px system-ui';
    ctx.fillText(`${world.score}`, 30, 52);

    // Corn Counter (Beside Score)
    ctx.fillStyle = PALETTE.CORN_GOLD;
    ctx.font = 'bold 16px system-ui';
    ctx.fillText(`CORN: ${world.cornCount}`, 145, 50);

    // Speed display (Top Right)
    ctx.textAlign = 'right';
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 12px system-ui';
    ctx.fillText('SPEED', CANVAS_WIDTH - 30, 26);
    ctx.fillStyle = world.player.isTurbo ? '#f59e0b' : '#38bdf8';
    ctx.font = '900 24px system-ui';
    ctx.fillText(`${Math.round(world.currentSpeed)} MPH`, CANVAS_WIDTH - 30, 52);

    // 2. BOTTOM DASHBOARD (Lives, Turbo, Threat Radar)
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(0, CANVAS_HEIGHT - 64, CANVAS_WIDTH, 64);
    ctx.strokeStyle = '#334155';
    ctx.strokeRect(0, CANVAS_HEIGHT - 64, CANVAS_WIDTH, 64);

    // Bottom-Left: Feather Lives (3 Feather Icons)
    ctx.textAlign = 'left';
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 12px system-ui';
    ctx.fillText('FEATHER LIVES', 30, CANVAS_HEIGHT - 44);

    for (let i = 0; i < 3; i++) {
      const active = i < world.player.lives;
      ctx.fillStyle = active ? '#f59e0b' : '#475569';
      ctx.beginPath();
      ctx.ellipse(40 + i * 32, CANVAS_HEIGHT - 22, 11, 6, -0.4, 0, Math.PI * 2);
      ctx.fill();
      if (active) {
        ctx.strokeStyle = '#fde68a';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }

    // Bottom-Center: Turbo Boost Meter
    const turboBarW = 340;
    const turboBarH = 18;
    const turboBarX = CANVAS_WIDTH / 2 - turboBarW / 2;
    const turboBarY = CANVAS_HEIGHT - 35;
    const turboRatio = world.player.turboMeter / 100;

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 12px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText(
      world.player.isTurbo ? 'TURBO ACTIVE!' : 'TURBO BOOST [HOLD SHIFT]',
      CANVAS_WIDTH / 2,
      CANVAS_HEIGHT - 44
    );

    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(turboBarX, turboBarY, turboBarW, turboBarH, 9);
    ctx.fill();

    const turboGrad = ctx.createLinearGradient(turboBarX, 0, turboBarX + turboBarW, 0);
    turboGrad.addColorStop(0, '#f97316');
    turboGrad.addColorStop(1, '#ef4444');
    ctx.fillStyle = turboGrad;
    ctx.beginPath();
    ctx.roundRect(turboBarX, turboBarY, turboBarW * turboRatio, turboBarH, 9);
    ctx.fill();

    // Bottom-Right: Threat Radar (Farmer Bob Proximity Meter)
    const distBehind = Math.round(world.farmer.distanceBehind);
    const isCritical = distBehind <= 16;

    ctx.textAlign = 'right';
    ctx.fillStyle = isCritical ? '#ef4444' : '#94a3b8';
    ctx.font = 'bold 12px system-ui';
    ctx.fillText(isCritical ? 'ALERT: BOB IN RANGE!' : 'THREAT RADAR', CANVAS_WIDTH - 30, CANVAS_HEIGHT - 44);

    ctx.fillStyle = isCritical ? '#dc2626' : '#22c55e';
    ctx.font = '900 22px system-ui';
    ctx.fillText(`FARMER BOB: ${distBehind}m`, CANVAS_WIDTH - 30, CANVAS_HEIGHT - 18);

    ctx.restore();
  }

  drawTitleScreen(ctx) {
    ctx.save();

    // Dark vignette
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Title banner box
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.7)';
    ctx.shadowBlur = 16;

    // Main Title
    ctx.fillStyle = '#f59e0b';
    ctx.font = '900 56px system-ui, sans-serif';
    ctx.fillText('GOBBLE ESCAPE', CANVAS_WIDTH / 2, 170);

    // Subtitle
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText('The Great Thanksgiving Kitchen Breakout', CANVAS_WIDTH / 2, 218);
    ctx.shadowBlur = 0;

    // Story box
    const boxW = 820;
    const boxH = 140;
    const boxX = CANVAS_WIDTH / 2 - boxW / 2;
    const boxY = 260;

    ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxW, boxH, 12);
    ctx.fill();
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillText(
      'Thanksgiving is here, and Farmer Bob has preheated his roaster oven to 450°F!',
      CANVAS_WIDTH / 2,
      295
    );
    ctx.fillText(
      'Help Barnaby the Turkey dodge deadly ovens, jump over pumpkins, collect golden corn,',
      CANVAS_WIDTH / 2,
      325
    );
    ctx.fillText(
      'and sprint 1000 meters to freedom at the Wild Turkey Sanctuary!',
      CANVAS_WIDTH / 2,
      355
    );

    // Controls guide
    const ctlY = 440;
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 20px system-ui';
    ctx.fillText('HOW TO PLAY', CANVAS_WIDTH / 2, ctlY);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '16px system-ui';
    ctx.fillText('[A] / [D] or [LEFT] / [RIGHT] : Change Lanes', CANVAS_WIDTH / 2, ctlY + 36);
    ctx.fillText('[SPACE] or [W] / [UP] : Jump Hazards', CANVAS_WIDTH / 2, ctlY + 66);
    ctx.fillText('[SHIFT] : Turbo Sprint Boost', CANVAS_WIDTH / 2, ctlY + 96);

    // Start prompt button
    const btnY = 590;
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.roundRect(CANVAS_WIDTH / 2 - 200, btnY, 400, 54, 27);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 20px system-ui';
    ctx.fillText('PRESS SPACE OR CLICK TO ESCAPE', CANVAS_WIDTH / 2, btnY + 34);

    ctx.restore();
  }

  drawVictoryScreen(ctx, stats) {
    ctx.save();

    // Golden victory wash
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.textAlign = 'center';
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 24;

    ctx.fillStyle = '#fde68a';
    ctx.font = '900 58px system-ui, sans-serif';
    ctx.fillText('FREEDOM ACHIEVED!', CANVAS_WIDTH / 2, 170);

    ctx.fillStyle = '#22c55e';
    ctx.font = 'bold 26px system-ui';
    ctx.fillText('Barnaby Has Safely Reached The Wild Turkey Sanctuary!', CANVAS_WIDTH / 2, 222);
    ctx.shadowBlur = 0;

    // Stats Box
    const boxW = 540;
    const boxH = 220;
    const boxX = CANVAS_WIDTH / 2 - boxW / 2;
    const boxY = 270;

    ctx.fillStyle = 'rgba(30, 41, 59, 0.95)';
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxW, boxH, 12);
    ctx.fill();
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.font = 'bold 18px system-ui';
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText('FINAL SCORE:', boxX + 60, boxY + 50);
    ctx.fillText('GOLDEN CORN COLLECTED:', boxX + 60, boxY + 90);
    ctx.fillText('FEATHER LIVES REMAINING:', boxX + 60, boxY + 130);
    ctx.fillText('FARMER BOB LEFT BEHIND:', boxX + 60, boxY + 170);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#fde68a';
    ctx.font = '900 22px system-ui';
    ctx.fillText(`${stats.score}`, boxX + boxW - 60, boxY + 50);
    ctx.fillText(`${stats.corn || stats.cornCount || 0}`, boxX + boxW - 60, boxY + 90);
    ctx.fillText(`${stats.lives || 3} / 3`, boxX + boxW - 60, boxY + 130);
    ctx.fillText(`${stats.bobDistance || 85}m behind!`, boxX + boxW - 60, boxY + 170);

    // Restart prompt
    ctx.textAlign = 'center';
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 22px system-ui';
    ctx.fillText('PRESS SPACE OR ENTER TO CELEBRATE AGAIN', CANVAS_WIDTH / 2, 550);

    ctx.restore();
  }

  drawGameOverScreen(ctx, stats) {
    ctx.save();

    // Dark red wash
    ctx.fillStyle = 'rgba(30, 10, 10, 0.88)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.textAlign = 'center';
    ctx.shadowColor = '#dc2626';
    ctx.shadowBlur = 20;

    ctx.fillStyle = '#ef4444';
    ctx.font = '900 52px system-ui';
    ctx.fillText('CAPTURED FOR THANKSGIVING!', CANVAS_WIDTH / 2, 190);
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#fca5a5';
    ctx.font = 'bold 22px system-ui';
    ctx.fillText(`Farmer Bob caught Barnaby at ${Math.floor(stats.distance || 0)}m...`, CANVAS_WIDTH / 2, 246);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '18px system-ui';
    ctx.fillText(`Score: ${stats.score || 0}  |  Corn: ${stats.corn || stats.cornCount || 0}`, CANVAS_WIDTH / 2, 320);

    // Retry button
    const btnY = 460;
    ctx.fillStyle = '#ea580c';
    ctx.beginPath();
    ctx.roundRect(CANVAS_WIDTH / 2 - 180, btnY, 360, 54, 27);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 20px system-ui';
    ctx.fillText('PRESS SPACE TO TRY AGAIN', CANVAS_WIDTH / 2, btnY + 34);

    ctx.restore();
  }
}
