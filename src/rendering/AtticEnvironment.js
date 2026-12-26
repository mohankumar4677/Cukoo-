import { LOGICAL_WIDTH, LOGICAL_HEIGHT, THEME } from '../config.js';
import { drawGear } from './WorkshopTheme.js';

export class AtticEnvironment {
  constructor() {
    this.elapsed = 0;
    this.dust = Array.from({ length: 38 }, () => this._spawnDust());
  }

  _spawnDust() {
    return {
      x: Math.random() * LOGICAL_WIDTH,
      y: Math.random() * LOGICAL_HEIGHT,
      r: 1 + Math.random() * 2.2,
      vx: 6 + Math.random() * 12,
      vy: -4 - Math.random() * 10,
      alpha: 0.15 + Math.random() * 0.35,
    };
  }

  update(dt) {
    this.elapsed += dt;
    for (const p of this.dust) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.x > LOGICAL_WIDTH + 10) p.x = -10;
      if (p.y < -10) p.y = LOGICAL_HEIGHT + 10;
    }
  }

  render(ctx) {
    this._drawWallsAndCeiling(ctx);
    this._drawGiantBlueprintWall(ctx);
    this._drawPendulumSuspensionPoints(ctx);
    this._drawAntiqueClockDecorations(ctx);
    this._drawWoodenFloorAndWorkbenches(ctx);
    this._drawPantographStations(ctx);
    this._drawWarmLightingAndShadows(ctx);
    this._drawAmbientDust(ctx);
  }

  _drawWallsAndCeiling(ctx) {
    // Attic timber back wall
    const wallGrad = ctx.createLinearGradient(0, 0, 0, LOGICAL_HEIGHT);
    wallGrad.addColorStop(0, '#1c110a');
    wallGrad.addColorStop(0.65, '#2b1a10');
    wallGrad.addColorStop(1, '#180e08');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    // Vertical wooden wall planks
    ctx.save();
    ctx.strokeStyle = 'rgba(12, 7, 4, 0.45)';
    ctx.lineWidth = 2;
    for (let x = 64; x < LOGICAL_WIDTH; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, LOGICAL_HEIGHT - 96);
      ctx.stroke();
    }

    // Carved attic pitched rafters
    ctx.strokeStyle = '#3c2415';
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.moveTo(-10, 165);
    ctx.lineTo(LOGICAL_WIDTH / 2, -15);
    ctx.lineTo(LOGICAL_WIDTH + 10, 165);
    ctx.stroke();

    // Upper horizontal tie-beam
    ctx.fillStyle = '#24150c';
    ctx.fillRect(0, 88, LOGICAL_WIDTH, 18);
    ctx.strokeStyle = '#4a2d1b';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 88, LOGICAL_WIDTH, 18);
    ctx.restore();
  }

  _drawGiantBlueprintWall(ctx) {
    const bx = 170;
    const by = 122;
    const bw = LOGICAL_WIDTH - 340;
    const bh = 445;

    ctx.save();
    // Wooden frame around blueprint tracing wall
    ctx.fillStyle = '#3a2214';
    ctx.fillRect(bx - 12, by - 12, bw + 24, bh + 24);
    ctx.strokeStyle = THEME.brassDark;
    ctx.lineWidth = 3;
    ctx.strokeRect(bx - 12, by - 12, bw + 24, bh + 24);

    // Aged parchment tracing surface
    const grad = ctx.createRadialGradient(
      LOGICAL_WIDTH / 2,
      by + bh / 2,
      60,
      LOGICAL_WIDTH / 2,
      by + bh / 2,
      bw * 0.65
    );
    grad.addColorStop(0, THEME.parchment);
    grad.addColorStop(1, THEME.parchmentShadow);
    ctx.fillStyle = grad;
    ctx.fillRect(bx, by, bw, bh);

    // Fine drafting grid
    ctx.strokeStyle = 'rgba(110, 82, 27, 0.16)';
    ctx.lineWidth = 1;
    for (let x = bx + 40; x < bx + bw; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, by);
      ctx.lineTo(x, by + bh);
      ctx.stroke();
    }
    for (let y = by + 40; y < by + bh; y += 40) {
      ctx.beginPath();
      ctx.moveTo(bx, y);
      ctx.lineTo(bx + bw, y);
      ctx.stroke();
    }

    // Giant blueprint compass arcs & linkage guide lines
    ctx.strokeStyle = 'rgba(79, 127, 112, 0.28)';
    ctx.setLineDash([8, 6]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(LOGICAL_WIDTH / 2, by + bh / 2, 150, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(LOGICAL_WIDTH / 2, by + bh / 2, 230, -0.5, Math.PI + 0.5);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  _drawPendulumSuspensionPoints(ctx) {
    const anchors = [280, LOGICAL_WIDTH / 2, LOGICAL_WIDTH - 280];
    ctx.save();
    for (let i = 0; i < anchors.length; i++) {
      const ax = anchors[i];
      const ay = 106;

      // Brass suspension bracket
      ctx.fillStyle = THEME.brassMid;
      ctx.strokeStyle = THEME.brassDark;
      ctx.lineWidth = 2;
      ctx.fillRect(ax - 12, ay - 8, 24, 14);
      ctx.strokeRect(ax - 12, ay - 8, 24, 14);

      // Subtle idle pendulum on side anchors
      if (i !== 1) {
        const angle = Math.sin(this.elapsed * 1.4 + i) * 0.12;
        const len = 62;
        const bx = ax + Math.sin(angle) * len;
        const by = ay + Math.cos(angle) * len;
        ctx.strokeStyle = 'rgba(212, 175, 55, 0.55)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(ax, ay + 6);
        ctx.lineTo(bx, by);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(bx, by, 8, 0, Math.PI * 2);
        ctx.fillStyle = THEME.brassBright;
        ctx.fill();
      }
    }
    ctx.restore();
  }

  _drawAntiqueClockDecorations(ctx) {
    ctx.save();
    // Left wall: antique regulator clock dial
    const lx = 86;
    const ly = 260;
    ctx.beginPath();
    ctx.arc(lx, ly, 44, 0, Math.PI * 2);
    ctx.fillStyle = THEME.parchment;
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = THEME.brassDark;
    ctx.stroke();

    // Clock hands
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(lx + Math.cos(this.elapsed * 0.2) * 24, ly + Math.sin(this.elapsed * 0.2) * 24);
    ctx.moveTo(lx, ly);
    ctx.lineTo(lx + Math.cos(this.elapsed * 1.2) * 32, ly + Math.sin(this.elapsed * 1.2) * 32);
    ctx.stroke();

    // Right wall: decorative interlocking gears
    drawGear(ctx, LOGICAL_WIDTH - 86, 240, 42, 10, this.elapsed * 0.4, 'rgba(181, 141, 51, 0.55)');
    drawGear(ctx, LOGICAL_WIDTH - 54, 302, 28, 8, -this.elapsed * 0.6, 'rgba(184, 107, 58, 0.55)');
    ctx.restore();
  }

  _drawWoodenFloorAndWorkbenches(ctx) {
    const floorY = LOGICAL_HEIGHT - 96;
    ctx.save();
    // Wooden plank floor
    ctx.fillStyle = '#1b1009';
    ctx.fillRect(0, floorY, LOGICAL_WIDTH, 96);

    ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.lineWidth = 2;
    for (let y = floorY + 24; y < LOGICAL_HEIGHT; y += 24) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(LOGICAL_WIDTH, y);
      ctx.stroke();
    }

    // Left & right mechanical workbenches
    const benches = [
      { x: 24, y: floorY - 36, w: 126, h: 48 },
      { x: LOGICAL_WIDTH - 150, y: floorY - 36, w: 126, h: 48 },
    ];
    for (const b of benches) {
      ctx.fillStyle = '#3b2314';
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.strokeStyle = '#140b06';
      ctx.lineWidth = 2;
      ctx.strokeRect(b.x, b.y, b.w, b.h);

      // Brass bench trim
      ctx.fillStyle = THEME.brassDark;
      ctx.fillRect(b.x, b.y, b.w, 5);
    }
    ctx.restore();
  }

  _drawPantographStations(ctx) {
    const stations = [
      { x: 220, y: 520 },
      { x: LOGICAL_WIDTH - 220, y: 520 },
    ];
    ctx.save();
    for (const s of stations) {
      ctx.beginPath();
      ctx.arc(s.x, s.y, 16, 0, Math.PI * 2);
      ctx.fillStyle = THEME.brassMid;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = THEME.brassDark;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(s.x, s.y, 6, 0, Math.PI * 2);
      ctx.fillStyle = THEME.ink;
      ctx.fill();
    }
    ctx.restore();
  }

  _drawWarmLightingAndShadows(ctx) {
    ctx.save();
    // Warm overhead lantern glow
    const glow = ctx.createRadialGradient(
      LOGICAL_WIDTH / 2,
      110,
      30,
      LOGICAL_WIDTH / 2,
      320,
      640
    );
    glow.addColorStop(0, 'rgba(255, 214, 130, 0.14)');
    glow.addColorStop(0.6, 'rgba(255, 190, 95, 0.04)');
    glow.addColorStop(1, 'rgba(10, 6, 3, 0.45)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    ctx.restore();
  }

  _drawAmbientDust(ctx) {
    ctx.save();
    for (const p of this.dust) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 232, 180, ${p.alpha})`;
      ctx.fill();
    }
    ctx.restore();
  }
}
