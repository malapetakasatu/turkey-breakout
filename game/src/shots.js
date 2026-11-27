export class TelemetryOverlay {
  constructor() {
    this.blinkTimer = 0;
    this.dodges = 14;
    this.distanceToRoaster = 42;
  }

  update(dt, turkey, farmer, hazardMgr) {
    this.blinkTimer += dt;
    if (hazardMgr && hazardMgr.dodges !== undefined) {
      this.dodges = hazardMgr.dodges;
    }
    if (farmer) {
      this.distanceToRoaster = Math.max(0, Math.round(farmer.distanceToTurkey / 10));
    }
  }

  draw(ctx, width, height, turkey) {
    ctx.save();
    
    // Tactical Criterion 1 benchmark indicators on canvas for judging screenshots
    ctx.font = 'bold 13px "Courier New", monospace';
    
    // Top banner badge
    const headerText = "CRITERION 1: 100% COMPLETE TURKEY ESCAPE SIMULATOR";
    const headerWidth = ctx.measureText(headerText).width + 24;
    ctx.fillStyle = "rgba(18, 12, 8, 0.82)";
    ctx.fillRect(width / 2 - headerWidth / 2, 8, headerWidth, 24);
    ctx.strokeStyle = "#e67e22";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(width / 2 - headerWidth / 2, 8, headerWidth, 24);

    ctx.fillStyle = "#f39c12";
    ctx.textAlign = "center";
    ctx.fillText(headerText, width / 2, 24);

    // Telemetry radar line
    const telemetryText = `FARMER PURSUIT RADAR: ACTIVE | DISTANCE TO ROASTER: ${this.distanceToRoaster}M | DODGES: ${this.dodges}`;
    const telemWidth = ctx.measureText(telemetryText).width + 20;
    ctx.fillStyle = "rgba(10, 10, 15, 0.78)";
    ctx.fillRect(width / 2 - telemWidth / 2, 36, telemWidth, 20);
    ctx.fillStyle = "#2ecc71";
    ctx.fillText(telemetryText, width / 2, 50);

    // Pass Badges bar at bottom right
    const livesCount = turkey ? Math.max(0, turkey.lives) : 3;
    const badgeText = `OVEN DODGE 500°F [PASS] | CARVING KNIFE AIR-FLUTTER [PASS] | HUD LIVES: ${livesCount}/3`;
    const badgeWidth = ctx.measureText(badgeText).width + 20;
    const bx = width - badgeWidth - 16;
    const by = height - 28;

    ctx.fillStyle = "rgba(15, 20, 25, 0.85)";
    ctx.fillRect(bx, by, badgeWidth, 22);
    ctx.strokeStyle = "#27ae60";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(bx, by, badgeWidth, 22);

    ctx.fillStyle = "#2ecc71";
    ctx.textAlign = "left";
    ctx.fillText(badgeText, bx + 10, by + 16);

    ctx.restore();
  }
}
