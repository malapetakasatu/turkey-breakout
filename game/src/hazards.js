import { CANVAS_WIDTH, CANVAS_HEIGHT, HORIZON_Y, TRACK_BOTTOM_Y, LANES, PALETTE } from './config.js';

// 1. Roaring Brick Oven
export function drawOven(ctx, x, y, scale = 1, animPhase = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const w = 110;
  const h = 120;

  // Ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.beginPath();
  ctx.ellipse(0, 2, w * 0.6, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Oven outer brick body
  ctx.fillStyle = PALETTE.OVEN_BRICK;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h, w, h, 8);
  ctx.fill();

  // Mortar grid lines
  ctx.strokeStyle = '#7f1d1d';
  ctx.lineWidth = 2;
  for (let row = -h + 16; row < 0; row += 16) {
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 4, row);
    ctx.lineTo(w / 2 - 4, row);
    ctx.stroke();
  }

  // Cast-iron oven arch door frame
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(0, -h * 0.45, w * 0.35, Math.PI, 0);
  ctx.rect(-w * 0.35, -h * 0.45, w * 0.7, h * 0.42);
  ctx.fill();
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Roaring fire interior
  ctx.save();
  ctx.clip();

  // Glowing coals gradient
  const coalGrad = ctx.createLinearGradient(0, -h * 0.5, 0, 0);
  coalGrad.addColorStop(0, '#7c2d12');
  coalGrad.addColorStop(0.5, PALETTE.OVEN_FIRE);
  coalGrad.addColorStop(1, '#fef08a');
  ctx.fillStyle = coalGrad;
  ctx.fillRect(-w * 0.35, -h * 0.8, w * 0.7, h * 0.8);

  // Leaping flame tongues
  ctx.fillStyle = '#fef08a';
  for (let f = 0; f < 5; f++) {
    const flameH = 20 + Math.sin(animPhase * 6 + f * 1.5) * 12;
    const fx = -w * 0.25 + f * (w * 0.12);
    ctx.beginPath();
    ctx.moveTo(fx - 6, -6);
    ctx.quadraticCurveTo(fx, -10 - flameH, fx + 6, -6);
    ctx.fill();
  }

  // Flying hot sparks popping out
  ctx.fillStyle = '#fed7aa';
  for (let s = 0; s < 4; s++) {
    const sparkY = -15 - ((animPhase * 25 + s * 18) % 35);
    const sparkX = Math.sin(animPhase * 4 + s) * 16;
    ctx.fillRect(sparkX, sparkY, 2.5, 2.5);
  }
  ctx.restore();

  // 450°F Gauge on top right
  ctx.save();
  ctx.translate(w * 0.35, -h + 16);
  // Gauge outer rim
  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.arc(0, 0, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Red needle pointing to 450°F
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(8, -5);
  ctx.stroke();

  // "450°F" label
  ctx.fillStyle = '#b91c1c';
  ctx.font = 'bold 8px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText('450°F', 0, 7);
  ctx.restore();

  // Danger warning plate
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(-22, -h + 8, 44, 12);
  ctx.fillStyle = '#78350f';
  ctx.font = 'bold 9px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText('ROASTER', 0, -h + 17);

  ctx.restore();
}

// 2. Butcher Carving Block
export function drawCarvingBlock(ctx, x, y, scale = 1, animPhase = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const w = 90;
  const h = 60;

  // Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
  ctx.beginPath();
  ctx.ellipse(0, 4, w * 0.55, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Heavy timber block
  ctx.fillStyle = '#78350f';
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h, w, h, 6);
  ctx.fill();
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 3;
  ctx.stroke();

  // End-grain chopping surface
  ctx.fillStyle = '#92400e';
  ctx.beginPath();
  ctx.roundRect(-w / 2 + 4, -h + 3, w - 8, 16, 3);
  ctx.fill();

  // Cleaver knife marks and cuts
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-20, -h + 6); ctx.lineTo(-10, -h + 14);
  ctx.moveTo(5, -h + 5); ctx.lineTo(18, -h + 15);
  ctx.stroke();

  // Dripping Cranberry Sauce Splash
  ctx.fillStyle = '#991b1b';
  ctx.beginPath();
  ctx.arc(-8, -h + 10, 8, 0, Math.PI * 2);
  ctx.arc(4, -h + 8, 6, 0, Math.PI * 2);
  ctx.fill();
  // Drips running down the front
  ctx.beginPath();
  ctx.moveTo(-10, -h + 14);
  ctx.lineTo(-8, -h + 30);
  ctx.lineTo(-6, -h + 14);
  ctx.fill();

  // Cleaver stuck upright in butcher block
  ctx.save();
  ctx.translate(14, -h + 4);
  ctx.rotate(0.12);
  // Steel blade sunk in
  ctx.fillStyle = PALETTE.BLADE_STEEL;
  ctx.fillRect(-3, -26, 22, 26);
  // Wooden handle
  ctx.fillStyle = '#451a03';
  ctx.fillRect(-2, -38, 8, 12);
  ctx.restore();

  ctx.restore();
}

// 3. Plump Ribbed Pumpkin
export function drawPumpkin(ctx, x, y, scale = 1, animPhase = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const r = 28;

  // Ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
  ctx.beginPath();
  ctx.ellipse(0, 2, r * 1.2, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Ribbed pumpkin segments
  // Back lobes
  ctx.fillStyle = '#c2410c';
  ctx.beginPath();
  ctx.ellipse(-14, -r, 12, r, -0.2, 0, Math.PI * 2);
  ctx.ellipse(14, -r, 12, r, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Center-side lobes
  ctx.fillStyle = '#ea580c';
  ctx.beginPath();
  ctx.ellipse(-8, -r, 13, r * 1.05, -0.1, 0, Math.PI * 2);
  ctx.ellipse(8, -r, 13, r * 1.05, 0.1, 0, Math.PI * 2);
  ctx.fill();

  // Main center lobe
  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.ellipse(0, -r, 14, r * 1.08, 0, 0, Math.PI * 2);
  ctx.fill();

  // Highlight shine
  ctx.fillStyle = '#fdba74';
  ctx.beginPath();
  ctx.ellipse(-4, -r * 1.3, 5, 8, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Curly green vine stem
  ctx.strokeStyle = '#15803d';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -r * 2);
  ctx.quadraticCurveTo(4, -r * 2 - 12, 12, -r * 2 - 14);
  ctx.quadraticCurveTo(18, -r * 2 - 10, 14, -r * 2 - 6);
  ctx.stroke();

  ctx.restore();
}

// 4. Golden Glowing Corn Cob (Collectible)
export function drawCorn(ctx, x, y, scale = 1, animPhase = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const bob = Math.sin(animPhase * 3.5) * 6;
  ctx.translate(0, bob);

  // Radial gold glow aura
  const glow = ctx.createRadialGradient(0, -18, 5, 0, -18, 38);
  glow.addColorStop(0, 'rgba(251, 191, 36, 0.6)');
  glow.addColorStop(0.5, 'rgba(245, 158, 11, 0.25)');
  glow.addColorStop(1, 'rgba(245, 158, 11, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, -18, 38, 0, Math.PI * 2);
  ctx.fill();

  // Green husk leaves wrapping bottom
  ctx.fillStyle = '#16a34a';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-16, -10, -12, -26);
  ctx.quadraticCurveTo(-6, -16, 0, 0);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(16, -10, 12, -26);
  ctx.quadraticCurveTo(6, -16, 0, 0);
  ctx.fill();

  // Golden corn ear body
  ctx.fillStyle = PALETTE.CORN_GOLD;
  ctx.beginPath();
  ctx.ellipse(0, -20, 11, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  // Individual kernel texture grid
  ctx.fillStyle = '#fef08a';
  for (let row = -36; row < -4; row += 6) {
    for (let col = -6; col <= 6; col += 6) {
      ctx.beginPath();
      ctx.arc(col, row, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Floating sparkle stars
  ctx.fillStyle = '#ffffff';
  for (let s = 0; s < 3; s++) {
    const spPhase = animPhase * 3 + s * 2;
    const sx = Math.sin(spPhase) * 22;
    const sy = -20 + Math.cos(spPhase) * 18;
    ctx.beginPath();
    ctx.arc(sx, sy, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

// 5. Grand Timber Sanctuary Gate at 1000m
export function drawSanctuaryGate(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const span = 460;
  const height = 240;

  // Sunlight god rays beaming down
  ctx.save();
  for (let i = -3; i <= 3; i++) {
    const rayAngle = (i * Math.PI) / 16;
    ctx.fillStyle = 'rgba(254, 240, 138, 0.15)';
    ctx.beginPath();
    ctx.moveTo(0, -height - 40);
    ctx.lineTo(Math.sin(rayAngle - 0.08) * 600, 200);
    ctx.lineTo(Math.sin(rayAngle + 0.08) * 600, 200);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Stone pedestals
  ctx.fillStyle = '#64748b';
  ctx.beginPath();
  ctx.roundRect(-span / 2 - 25, -30, 50, 32, 4);
  ctx.roundRect(span / 2 - 25, -30, 50, 32, 4);
  ctx.fill();

  // Grand timber upright posts
  ctx.fillStyle = PALETTE.BARN_WOOD;
  ctx.beginPath();
  ctx.roundRect(-span / 2 - 18, -height, 36, height - 20, 6);
  ctx.roundRect(span / 2 - 18, -height, 36, height - 20, 6);
  ctx.fill();
  ctx.strokeStyle = '#291002';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Cross beam arch
  ctx.fillStyle = '#78350f';
  ctx.beginPath();
  ctx.roundRect(-span / 2 - 30, -height - 24, span + 60, 48, 8);
  ctx.fill();
  ctx.stroke();

  // Autumn leaf wreaths on both posts
  [-span / 2, span / 2].forEach((px) => {
    ctx.fillStyle = '#ea580c';
    ctx.beginPath();
    ctx.arc(px, -height + 40, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(px, -height + 40, 14, 0, Math.PI * 2);
    ctx.fill();
  });

  // Fluttering bunting pennant flags across arch
  const flagCount = 11;
  const flagColors = ['#dc2626', '#f59e0b', '#16a34a', '#0284c7'];
  for (let f = 0; f < flagCount; f++) {
    const fx = -span / 2 + (f + 0.5) * (span / flagCount);
    ctx.fillStyle = flagColors[f % flagColors.length];
    ctx.beginPath();
    ctx.moveTo(fx - 14, -height + 24);
    ctx.lineTo(fx + 14, -height + 24);
    ctx.lineTo(fx, -height + 54);
    ctx.closePath();
    ctx.fill();
  }

  // Gold Arch Banner: "WILD TURKEY SANCTUARY & FREEDOM HAVEN"
  ctx.fillStyle = '#fef08a';
  ctx.font = '900 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = '#000000';
  ctx.shadowBlur = 4;
  ctx.fillText('WILD TURKEY SANCTUARY & FREEDOM HAVEN', 0, -height);
  ctx.shadowBlur = 0;

  ctx.restore();
}

// 6. Track and Environment
export function drawTrackAndEnvironment(ctx, scrollOffset, distance) {
  // Sunset Sky Gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, HORIZON_Y);
  skyGrad.addColorStop(0, PALETTE.BG_TOP);
  skyGrad.addColorStop(0.5, '#431407');
  skyGrad.addColorStop(0.85, '#ea580c');
  skyGrad.addColorStop(1, '#fde047');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, CANVAS_WIDTH, HORIZON_Y);

  // Distant mountain silhouettes
  ctx.fillStyle = '#1e1b4b';
  ctx.beginPath();
  ctx.moveTo(0, HORIZON_Y);
  ctx.lineTo(120, HORIZON_Y - 70);
  ctx.lineTo(340, HORIZON_Y - 30);
  ctx.lineTo(580, HORIZON_Y - 95);
  ctx.lineTo(840, HORIZON_Y - 45);
  ctx.lineTo(1080, HORIZON_Y - 80);
  ctx.lineTo(CANVAS_WIDTH, HORIZON_Y - 20);
  ctx.lineTo(CANVAS_WIDTH, HORIZON_Y);
  ctx.closePath();
  ctx.fill();

  // Autumn rolling hills
  ctx.fillStyle = '#78350f';
  ctx.beginPath();
  ctx.moveTo(0, HORIZON_Y);
  ctx.quadraticCurveTo(300, HORIZON_Y - 35, 640, HORIZON_Y);
  ctx.quadraticCurveTo(960, HORIZON_Y - 25, CANVAS_WIDTH, HORIZON_Y);
  ctx.fill();

  // Red barn and metal silo on left horizon
  ctx.save();
  ctx.translate(140, HORIZON_Y - 50);
  // Red barn
  ctx.fillStyle = '#b91c1c';
  ctx.beginPath();
  ctx.rect(0, 10, 60, 40);
  ctx.fill();
  // Barn roof
  ctx.fillStyle = '#450a0a';
  ctx.beginPath();
  ctx.moveTo(-6, 10);
  ctx.lineTo(30, -10);
  ctx.lineTo(66, 10);
  ctx.closePath();
  ctx.fill();
  // White cross doors
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.strokeRect(18, 25, 24, 25);
  ctx.beginPath();
  ctx.moveTo(18, 25); ctx.lineTo(42, 50);
  ctx.moveTo(42, 25); ctx.lineTo(18, 50);
  ctx.stroke();
  // Silo
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(68, -4, 18, 54);
  ctx.beginPath();
  ctx.arc(77, -4, 9, Math.PI, 0);
  ctx.fill();
  ctx.restore();

  // Ground fields on sides
  const groundGrad = ctx.createLinearGradient(0, HORIZON_Y, 0, CANVAS_HEIGHT);
  groundGrad.addColorStop(0, '#713f12');
  groundGrad.addColorStop(1, '#1c1917');
  ctx.fillStyle = groundGrad;
  ctx.fillRect(0, HORIZON_Y, CANVAS_WIDTH, CANVAS_HEIGHT - HORIZON_Y);

  // 3-Lane Perspective Track
  const trackTopLeft = 480;
  const trackTopRight = 800;
  const trackBottomLeft = 140;
  const trackBottomRight = 1140;

  // Track surface
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.moveTo(trackTopLeft, HORIZON_Y);
  ctx.lineTo(trackTopRight, HORIZON_Y);
  ctx.lineTo(trackBottomRight, TRACK_BOTTOM_Y);
  ctx.lineTo(trackBottomLeft, TRACK_BOTTOM_Y);
  ctx.closePath();
  ctx.fill();

  // Track borders (dirt shoulder)
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(trackTopLeft, HORIZON_Y);
  ctx.lineTo(trackBottomLeft, TRACK_BOTTOM_Y);
  ctx.moveTo(trackTopRight, HORIZON_Y);
  ctx.lineTo(trackBottomRight, TRACK_BOTTOM_Y);
  ctx.stroke();

  // Lane dividers (dashed animated lines)
  ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)';
  ctx.lineWidth = 4;
  ctx.setLineDash([24, 18]);
  ctx.lineDashOffset = -scrollOffset % 42;

  // Lane 1 divider (between lane 0 and 1)
  const d1Top = trackTopLeft + (trackTopRight - trackTopLeft) * (1 / 3);
  const d1Bottom = trackBottomLeft + (trackBottomRight - trackBottomLeft) * (1 / 3);
  ctx.beginPath();
  ctx.moveTo(d1Top, HORIZON_Y);
  ctx.lineTo(d1Bottom, TRACK_BOTTOM_Y);
  ctx.stroke();

  // Lane 2 divider (between lane 1 and 2)
  const d2Top = trackTopLeft + (trackTopRight - trackTopLeft) * (2 / 3);
  const d2Bottom = trackBottomLeft + (trackBottomRight - trackBottomLeft) * (2 / 3);
  ctx.beginPath();
  ctx.moveTo(d2Top, HORIZON_Y);
  ctx.lineTo(d2Bottom, TRACK_BOTTOM_Y);
  ctx.stroke();

  ctx.setLineDash([]);

  // Split-rail wooden fence posts scrolling along track edges
  const postCount = 7;
  for (let p = 0; p < postCount; p++) {
    const postProgress = ((scrollOffset * 0.005 + p / postCount) % 1);
    const postY = HORIZON_Y + postProgress * (TRACK_BOTTOM_Y - HORIZON_Y);
    const postScale = 0.2 + postProgress * 0.9;
    const postH = 40 * postScale;

    // Left fence post
    const leftX = trackTopLeft + (trackBottomLeft - trackTopLeft) * postProgress - 25 * postScale;
    ctx.fillStyle = PALETTE.BARN_WOOD;
    ctx.fillRect(leftX, postY - postH, 8 * postScale, postH);

    // Right fence post
    const rightX = trackTopRight + (trackBottomRight - trackTopRight) * postProgress + 20 * postScale;
    ctx.fillRect(rightX, postY - postH, 8 * postScale, postH);
  }
}
