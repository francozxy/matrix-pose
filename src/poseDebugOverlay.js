// src/poseDebugOverlay.js

export function drawTorsoFacingIndicator(ctx, screenLandmarks, torsoYaw = 0, options = {}) {
  if (!ctx || !Array.isArray(screenLandmarks) || screenLandmarks.length < 25) return;

  const lSh = screenLandmarks[11];
  const rSh = screenLandmarks[12];
  const lHip = screenLandmarks[23];
  const rHip = screenLandmarks[24];
  if (!lSh || !rSh || !lHip || !rHip) return;

  const w = ctx.canvas.width;
  const h = ctx.canvas.height;

  const mapX = (x) => x * w;
  const mapY = (y) => y * h;

  const midShX = (mapX(lSh.x) + mapX(rSh.x)) * 0.5;
  const midShY = (mapY(lSh.y) + mapY(rSh.y)) * 0.5;
  const midHipX = (mapX(lHip.x) + mapX(rHip.x)) * 0.5;
  const midHipY = (mapY(lHip.y) + mapY(rHip.y)) * 0.5;

  // Zona de la "panza" / centro del torso
  const bellyX = midShX * 0.42 + midHipX * 0.58;
  const bellyY = midShY * 0.42 + midHipY * 0.58;

  // Normalizamos a [-180°, 180°]
  let deg = Math.round((torsoYaw * 180) / Math.PI);
  while (deg > 180) deg -= 360;
  while (deg < -180) deg += 360;

  const absDeg = Math.abs(deg);
  const isBack = absDeg > 125;
  const isSide = !isBack && absDeg > 55;

  const badgeColor = isBack ? '#ff4d4f' : isSide ? '#faad14' : '#00e5a8';
  const label = isBack ? 'ESPALDA' : isSide ? 'PERFIL' : 'PANZA / FRENTE';

  ctx.save();

  ctx.beginPath();
  ctx.arc(bellyX, bellyY, 9, 0, Math.PI * 2);
  ctx.fillStyle = badgeColor;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#111111';
  ctx.stroke();

  // Flecha horizontal indicando hacia dónde gira el torso
  const arrowLen = 28;
  const dirX = Math.sin(torsoYaw);
  const arrowEndX = bellyX + dirX * arrowLen;
  const arrowEndY = bellyY - Math.cos(torsoYaw) * 6;

  ctx.beginPath();
  ctx.moveTo(bellyX, bellyY);
  ctx.lineTo(arrowEndX, arrowEndY);
  ctx.strokeStyle = badgeColor;
  ctx.lineWidth = 3;
  ctx.stroke();

  if (options.showAngle !== false) {
    const text = `${label} (${deg}°)`;
    ctx.font = 'bold 12px sans-serif';
    const textWidth = ctx.measureText(text).width;
    const boxX = Math.max(6, Math.min(w - textWidth - 16, bellyX - textWidth * 0.5 - 6));
    const boxY = Math.max(6, bellyY + 14);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
    ctx.fillRect(boxX, boxY, textWidth + 12, 20);

    ctx.fillStyle = badgeColor;
    ctx.fillText(text, boxX + 6, boxY + 14);
  }

  ctx.restore();
}
