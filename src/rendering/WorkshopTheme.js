import { LOGICAL_WIDTH, LOGICAL_HEIGHT, THEME } from '../config.js';

/**
 * Draw the antique clockmaker workshop backdrop:
 * aged parchment drafting surface, walnut border, brass rivets, and subtle gear motif.
 */
export function drawWorkshopBackdrop(ctx, timeSeconds = 0) {
  // Outer walnut bench
  ctx.fillStyle = THEME.walnutDark;
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  // Inner parchment drafting sheet
  const margin = 28;
  const sheetW = LOGICAL_WIDTH - margin * 2;
  const sheetH = LOGICAL_HEIGHT - margin * 2;

  const grad = ctx.createRadialGradient(
    LOGICAL_WIDTH / 2,
    LOGICAL_HEIGHT / 2,
    80,
    LOGICAL_WIDTH / 2,
    LOGICAL_HEIGHT / 2,
    LOGICAL_WIDTH * 0.65
  );
  grad.addColorStop(0, THEME.parchment);
  grad.addColorStop(1, THEME.parchmentShadow);

  ctx.fillStyle = grad;
  ctx.fillRect(margin, margin, sheetW, sheetH);

  // Blueprint / horology grid
  ctx.save();
  ctx.strokeStyle = THEME.gridLine;
  ctx.lineWidth = 1;
  const step = 40;
  for (let x = margin + step; x < LOGICAL_WIDTH - margin; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, margin);
    ctx.lineTo(x, LOGICAL_HEIGHT - margin);
    ctx.stroke();
  }
  for (let y = margin + step; y < LOGICAL_HEIGHT - margin; y += step) {
    ctx.beginPath();
    ctx.moveTo(margin, y);
    ctx.lineTo(LOGICAL_WIDTH - margin, y);
    ctx.stroke();
  }
  ctx.restore();

  // Subtle rotating watermark gear in the corner
  drawGear(ctx, LOGICAL_WIDTH - 110, LOGICAL_HEIGHT - 110, 56, 12, timeSeconds * 0.25, 'rgba(110, 82, 27, 0.14)');
  drawGear(ctx, 110, 110, 42, 10, -timeSeconds * 0.35, 'rgba(110, 82, 27, 0.12)');

  // Brass frame & corner rivets
  ctx.strokeStyle = THEME.brassDark;
  ctx.lineWidth = 4;
  ctx.strokeRect(margin, margin, sheetW, sheetH);

  ctx.strokeStyle = THEME.brassBright;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(margin + 6, margin + 6, sheetW - 12, sheetH - 12);

  const rivetOffset = margin + 16;
  const rivets = [
    [rivetOffset, rivetOffset],
    [LOGICAL_WIDTH - rivetOffset, rivetOffset],
    [rivetOffset, LOGICAL_HEIGHT - rivetOffset],
    [LOGICAL_WIDTH - rivetOffset, LOGICAL_HEIGHT - rivetOffset],
  ];
  for (const [rx, ry] of rivets) {
    ctx.beginPath();
    ctx.arc(rx, ry, 5, 0, Math.PI * 2);
    ctx.fillStyle = THEME.brassMid;
    ctx.fill();
    ctx.strokeStyle = THEME.brassDark;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

export function drawGear(ctx, cx, cy, radius, teeth, angle, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.fillStyle = color;

  const innerR = radius * 0.78;
  const outerR = radius;
  const step = (Math.PI * 2) / (teeth * 2);

  ctx.beginPath();
  for (let i = 0; i < teeth * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = i * step;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.28, 0, Math.PI * 2);
  ctx.fillStyle = THEME.parchment;
  ctx.fill();
  ctx.restore();
}

export function drawBrassButton(ctx, rect, label, hovered = false) {
  ctx.save();
  ctx.fillStyle = hovered ? THEME.brassBright : THEME.brassMid;
  ctx.strokeStyle = THEME.brassDark;
  ctx.lineWidth = 2.5;

  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);

  ctx.fillStyle = THEME.ink;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2);
  ctx.restore();
}
