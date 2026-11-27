import { PALETTE } from './config.js';

export function drawFarmer(ctx, x, y, scale = 1, animPhase = 0, dialogue = '') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const stride = Math.sin(animPhase * 2.8);
  const armSwing = Math.cos(animPhase * 2.8);

  // 1. Heavy stomping dust clouds under boots
  ctx.save();
  ctx.fillStyle = 'rgba(180, 150, 120, 0.5)';
  const dustLeft = (animPhase * 3) % 25;
  const dustRight = (animPhase * 3 + 12) % 25;
  ctx.beginPath();
  ctx.arc(-22 - dustLeft, 55, 8 + dustLeft * 0.4, 0, Math.PI * 2);
  ctx.arc(22 + dustRight, 55, 7 + dustRight * 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 2. Heavy work boots & legs with stride
  ctx.save();
  // Left boot & leg
  ctx.fillStyle = '#451a03';
  ctx.beginPath();
  ctx.roundRect(-24 + stride * 8, 32, 14, 25, 4);
  ctx.fill();
  // Left boot foot
  ctx.fillStyle = '#291002';
  ctx.beginPath();
  ctx.roundRect(-26 + stride * 8, 50, 20, 10, 4);
  ctx.fill();

  // Right boot & leg
  ctx.fillStyle = '#451a03';
  ctx.beginPath();
  ctx.roundRect(10 - stride * 8, 32, 14, 25, 4);
  ctx.fill();
  // Right boot foot
  ctx.fillStyle = '#291002';
  ctx.beginPath();
  ctx.roundRect(8 - stride * 8, 50, 20, 10, 4);
  ctx.fill();
  ctx.restore();

  // 3. Blue denim overalls & torso
  ctx.fillStyle = '#1e3a8a';
  ctx.beginPath();
  ctx.roundRect(-26, -5, 52, 42, 6);
  ctx.fill();

  // Overall suspender straps with brass buckles
  ctx.fillStyle = '#172554';
  ctx.fillRect(-22, -25, 10, 24);
  ctx.fillRect(12, -25, 10, 24);
  ctx.fillStyle = '#fbbf24'; // Brass buckles
  ctx.fillRect(-23, -6, 12, 6);
  ctx.fillRect(11, -6, 12, 6);

  // 4. Red checkered flannel shirt sleeves & collar
  ctx.fillStyle = PALETTE.FARMER_SHIRT;
  ctx.beginPath();
  ctx.arc(0, -22, 18, 0, Math.PI * 2);
  ctx.fill();

  // Flannel grid lines
  ctx.strokeStyle = '#7f1d1d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-16, -24); ctx.lineTo(16, -24);
  ctx.moveTo(-18, -18); ctx.lineTo(18, -18);
  ctx.stroke();

  // 5. White stained chef apron with grease/gravy stains
  ctx.fillStyle = PALETTE.FARMER_APRON;
  ctx.beginPath();
  ctx.moveTo(-20, -10);
  ctx.lineTo(20, -10);
  ctx.lineTo(24, 30);
  ctx.lineTo(-24, 30);
  ctx.closePath();
  ctx.fill();

  // Gravy & cranberry sauce grease stains on apron
  ctx.fillStyle = 'rgba(120, 53, 15, 0.4)';
  ctx.beginPath();
  ctx.ellipse(-6, 8, 7, 5, 0.2, 0, Math.PI * 2);
  ctx.ellipse(8, 16, 5, 8, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(185, 28, 28, 0.45)';
  ctx.beginPath();
  ctx.arc(2, 4, 4, 0, Math.PI * 2);
  ctx.fill();

  // Rolling pin tucked into apron pocket / belt on left
  ctx.save();
  ctx.translate(-26, 4);
  ctx.rotate(-0.35);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(0, -6, 8, 28);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(2, -12, 4, 6);
  ctx.fillRect(2, 22, 4, 6);
  ctx.restore();

  // 6. Right Arm & GIANT GLEAMING STEEL CARVING KNIFE / CLEAVER
  ctx.save();
  ctx.translate(22, -18);
  const knifeSwing = Math.sin(animPhase * 3) * 0.4;
  ctx.rotate(0.3 + armSwing * 0.35 + knifeSwing);

  // Arm sleeve
  ctx.fillStyle = PALETTE.FARMER_SHIRT;
  ctx.fillRect(0, -6, 26, 12);
  // Hand
  ctx.fillStyle = '#fca5a5';
  ctx.beginPath();
  ctx.arc(28, 0, 7, 0, Math.PI * 2);
  ctx.fill();

  // Knife handle
  ctx.fillStyle = '#78350f';
  ctx.fillRect(32, -4, 14, 8);
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(44, -5, 3, 10);

  // Large Gleaming Cleaver / Carving Blade
  ctx.fillStyle = PALETTE.BLADE_STEEL;
  ctx.beginPath();
  ctx.moveTo(46, -14);
  ctx.lineTo(82, -18);
  ctx.lineTo(84, 18);
  ctx.lineTo(46, 12);
  ctx.closePath();
  ctx.fill();

  // Sharp cutting edge bevel
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(80, -18);
  ctx.lineTo(84, 18);
  ctx.lineTo(82, 18);
  ctx.lineTo(78, -18);
  ctx.fill();

  // Glint shine on steel blade
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(54, -8);
  ctx.lineTo(74, 8);
  ctx.stroke();

  ctx.restore();

  // 7. Angry Farmer Face
  ctx.save();
  ctx.translate(0, -38);

  // Head base
  ctx.fillStyle = '#fca5a5';
  ctx.beginPath();
  ctx.arc(0, 0, 18, 0, Math.PI * 2);
  ctx.fill();

  // Red bulbous nose
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.ellipse(0, 2, 7, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Furrowed thick angry eyebrows
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-14, -8); ctx.lineTo(-2, -4);
  ctx.moveTo(14, -8); ctx.lineTo(2, -4);
  ctx.stroke();

  // Glaring beady angry eyes
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-7, -3, 4, 0, Math.PI * 2);
  ctx.arc(7, -3, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(-6, -3, 2, 0, Math.PI * 2);
  ctx.arc(6, -3, 2, 0, Math.PI * 2);
  ctx.fill();

  // Bushy brown mustache
  ctx.fillStyle = '#78350f';
  ctx.beginPath();
  ctx.moveTo(0, 5);
  ctx.quadraticCurveTo(-14, 4, -16, 13);
  ctx.quadraticCurveTo(-7, 12, 0, 8);
  ctx.quadraticCurveTo(7, 12, 16, 13);
  ctx.quadraticCurveTo(14, 4, 0, 5);
  ctx.closePath();
  ctx.fill();

  // Open yelling mouth under mustache
  ctx.fillStyle = '#450a0a';
  ctx.beginPath();
  ctx.arc(0, 11, 4, 0, Math.PI);
  ctx.fill();

  // 8. Tall White Chef Toque Hat
  ctx.fillStyle = PALETTE.FARMER_HAT;
  // Hat band
  ctx.beginPath();
  ctx.rect(-16, -18, 32, 8);
  ctx.fill();
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1;
  ctx.strokeRect(-16, -18, 32, 8);

  // Puffy pleated hat crown
  ctx.beginPath();
  ctx.moveTo(-16, -18);
  ctx.bezierCurveTo(-24, -42, -14, -54, -8, -48);
  ctx.bezierCurveTo(-4, -58, 4, -58, 8, -48);
  ctx.bezierCurveTo(14, -54, 24, -42, 16, -18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();

  // 9. Comic Dialogue Speech Bubble
  if (dialogue) {
    ctx.save();
    ctx.translate(65, -80);
    const bubbleText = dialogue.toUpperCase();
    ctx.font = 'bold 15px system-ui, sans-serif';
    const textWidth = ctx.measureText(bubbleText).width;
    const padding = 12;
    const boxW = Math.max(textWidth + padding * 2, 140);
    const boxH = 38;

    // Bubble shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.beginPath();
    ctx.roundRect(-boxW / 2 + 3, -boxH / 2 + 3, boxW, boxH, 8);
    ctx.fill();

    // Bubble box
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-boxW / 2, -boxH / 2, boxW, boxH, 8);
    ctx.fill();
    ctx.stroke();

    // Speech bubble pointer arrow pointing to Bob
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-20, boxH / 2);
    ctx.lineTo(-38, boxH / 2 + 16);
    ctx.lineTo(-8, boxH / 2);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-20, boxH / 2);
    ctx.lineTo(-38, boxH / 2 + 16);
    ctx.lineTo(-8, boxH / 2);
    ctx.stroke();

    // Dialogue text
    ctx.fillStyle = '#b91c1c';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(bubbleText, 0, 0);

    ctx.restore();
  }

  ctx.restore();
}
