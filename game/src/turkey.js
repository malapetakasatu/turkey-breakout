import { PALETTE } from './config.js';

export function drawTurkey(ctx, x, y, scale = 1, animPhase = 0, isJumping = false, isTurbo = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const bob = isJumping ? 0 : Math.sin(animPhase * 2) * 5;
  const wingFlap = Math.sin(animPhase * 3) * 0.25;
  const legCycle = Math.sin(animPhase * 2.5);

  // 1. Dust puffs behind feet when running on ground
  if (!isJumping) {
    ctx.save();
    ctx.fillStyle = 'rgba(210, 180, 140, 0.4)';
    const p1 = (animPhase * 3) % 20;
    const p2 = (animPhase * 3 + 10) % 20;
    ctx.beginPath();
    ctx.arc(-35 - p1, 45, 6 + p1 * 0.4, 0, Math.PI * 2);
    ctx.arc(-40 - p2, 42, 5 + p2 * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 2. Turbo fire trail & speed lines
  if (isTurbo) {
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const flameLen = 40 + Math.random() * 30;
      const flameY = -10 + i * 12 + Math.sin(animPhase * 5 + i) * 6;
      const grad = ctx.createLinearGradient(-30, flameY, -30 - flameLen, flameY);
      grad.addColorStop(0, '#fef08a');
      grad.addColorStop(0.4, PALETTE.OVEN_FIRE);
      grad.addColorStop(1, 'rgba(220, 38, 38, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-25, flameY - 7);
      ctx.lineTo(-30 - flameLen, flameY);
      ctx.lineTo(-25, flameY + 7);
      ctx.closePath();
      ctx.fill();
    }
    // Speed streaks
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-50, -20); ctx.lineTo(-90, -20);
    ctx.moveTo(-45, 10); ctx.lineTo(-80, 10);
    ctx.moveTo(-60, 30); ctx.lineTo(-100, 30);
    ctx.stroke();
    ctx.restore();
  }

  // 3. Legs and feet
  ctx.save();
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';

  // Left leg
  const leftLegAngle = isJumping ? 0.3 : legCycle * 0.4;
  ctx.save();
  ctx.translate(-10, 25 + bob);
  ctx.rotate(leftLegAngle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-5, 18);
  ctx.lineTo(8, 22);
  ctx.stroke();
  ctx.restore();

  // Right leg
  const rightLegAngle = isJumping ? -0.2 : -legCycle * 0.4;
  ctx.save();
  ctx.translate(10, 25 + bob);
  ctx.rotate(rightLegAngle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(2, 18);
  ctx.lineTo(15, 22);
  ctx.stroke();
  ctx.restore();
  ctx.restore();

  // 4. 7 Fanned Tail Feathers with golden tips
  ctx.save();
  ctx.translate(-22, -2 + bob);
  const featherCount = 7;
  const startAngle = -Math.PI * 0.75;
  const endAngle = -Math.PI * 0.15;
  const angleStep = (endAngle - startAngle) / (featherCount - 1);

  for (let i = 0; i < featherCount; i++) {
    const angle = startAngle + i * angleStep + Math.sin(animPhase + i) * 0.05;
    ctx.save();
    ctx.rotate(angle);

    // Main tail quill/body
    ctx.fillStyle = PALETTE.TURKEY_TAIL;
    ctx.beginPath();
    ctx.ellipse(32, 0, 30, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dark feather band
    ctx.fillStyle = PALETTE.TURKEY_BODY;
    ctx.beginPath();
    ctx.ellipse(44, 0, 8, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Golden tip
    ctx.fillStyle = PALETTE.TURKEY_TIP;
    ctx.beginPath();
    ctx.ellipse(56, 0, 6, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
  ctx.restore();

  // 5. Plump Turkey Body
  ctx.save();
  ctx.translate(0, bob);

  // Body gradient
  const bodyGrad = ctx.createRadialGradient(-5, 0, 10, 0, 0, 36);
  bodyGrad.addColorStop(0, '#92400e');
  bodyGrad.addColorStop(0.7, PALETTE.TURKEY_BODY);
  bodyGrad.addColorStop(1, '#451a03');

  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(0, 5, 34, 28, 0.1, 0, Math.PI * 2);
  ctx.fill();

  // Layered feather scallops on breast
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(8, 0, 12, 0.2, Math.PI * 0.6);
  ctx.arc(14, 8, 10, 0.2, Math.PI * 0.6);
  ctx.arc(0, 12, 11, 0.2, Math.PI * 0.6);
  ctx.stroke();

  // 6. Wing with flapping animation
  ctx.save();
  ctx.translate(-5, 2);
  ctx.rotate(wingFlap + (isTurbo ? 0.3 : 0));
  ctx.fillStyle = '#9a3412';
  ctx.beginPath();
  ctx.ellipse(0, 0, 22, 14, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.TURKEY_TIP;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(-4, 0, 14, -0.4, 0.5);
  ctx.stroke();
  ctx.restore();

  // 7. Blue Head and S-curved Neck
  ctx.fillStyle = PALETTE.TURKEY_HEAD;
  ctx.beginPath();
  ctx.moveTo(18, 5);
  ctx.quadraticCurveTo(28, -12, 24, -30);
  ctx.quadraticCurveTo(28, -42, 38, -42);
  ctx.quadraticCurveTo(46, -34, 40, -22);
  ctx.quadraticCurveTo(34, -8, 26, 12);
  ctx.closePath();
  ctx.fill();

  // Turkey Head
  ctx.beginPath();
  ctx.arc(36, -35, 12, 0, Math.PI * 2);
  ctx.fill();

  // 8. Red Snood & Wattle (wobbly dangling flesh)
  const snoodSwing = Math.sin(animPhase * 3.5) * 4;
  ctx.fillStyle = PALETTE.TURKEY_SNOOD;
  ctx.beginPath();
  ctx.moveTo(42, -34);
  ctx.quadraticCurveTo(46 + snoodSwing, -26, 43 + snoodSwing, -16);
  ctx.quadraticCurveTo(40, -10, 36, -16);
  ctx.quadraticCurveTo(38, -26, 38, -32);
  ctx.closePath();
  ctx.fill();

  // Forehead bump of snood
  ctx.beginPath();
  ctx.arc(41, -37, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // 9. Yellow Beak
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.moveTo(44, -38);
  ctx.lineTo(56, -34);
  ctx.lineTo(44, -30);
  ctx.closePath();
  ctx.fill();

  // 10. Panicked cartoon eyes looking BACK towards Bob
  // Eye white
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(33, -38, 5.5, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Dark outline
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Panicked pupil looking backwards (to the left)
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(30.5, -38, 2.8, 0, Math.PI * 2);
  ctx.fill();

  // Tiny white shine in pupil
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(29.5, -39.5, 1.2, 0, Math.PI * 2);
  ctx.fill();

  // Anxious sweat drop when turbo or threat is high
  if (isTurbo) {
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(25, -45);
    ctx.quadraticCurveTo(29, -48, 28, -52);
    ctx.quadraticCurveTo(24, -50, 25, -45);
    ctx.fill();
  }

  ctx.restore();
  ctx.restore();
}
