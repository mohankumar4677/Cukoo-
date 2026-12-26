import { THEME } from '../config.js';

function distToSegment(px, py, ax, ay, bx, by) {
  const vx = bx - ax;
  const vy = by - ay;
  const wx = px - ax;
  const wy = py - ay;
  const lenSq = vx * vx + vy * vy;
  const t = lenSq > 0 ? Math.max(0, Math.min(1, (wx * vx + wy * vy) / lenSq)) : 0;
  const projX = ax + t * vx;
  const projY = ay + t * vy;
  return {
    dist: Math.hypot(px - projX, py - projY),
    t,
  };
}

export class BlueprintTracer {
  /**
   * Miniature blueprint made of connected line segments near the pantograph input node.
   */
  constructor(level = 1, originX = 485, originY = 390, tolerance = 16) {
    this.level = level;
    this.originX = originX;
    this.originY = originY;
    this.tolerance = tolerance;

    this.points = this._buildShape(level, originX, originY);
    this.segments = [];
    for (let i = 0; i < this.points.length - 1; i++) {
      this.segments.push({
        a: this.points[i],
        b: this.points[i + 1],
        samples: new Array(6).fill(false),
      });
    }

    this.totalSamples = this.segments.length * 6;
    this.coveredSamples = 0;
    this.progress = 0;
    this.accuracy = 100;
    this.onTrackCount = 0;
    this.totalTraceTicks = 0;
    this.isOffTrack = false;
    this.completed = false;
  }

  _buildShape(level, ox, oy) {
    if (level === 2) {
      // Escapement Crown
      return [
        { x: ox - 45, y: oy + 25 },
        { x: ox - 30, y: oy - 30 },
        { x: ox, y: oy - 5 },
        { x: ox + 30, y: oy - 30 },
        { x: ox + 45, y: oy + 25 },
        { x: ox - 45, y: oy + 25 },
      ];
    }
    if (level === 3) {
      // Cuckoo House
      return [
        { x: ox - 38, y: oy + 32 },
        { x: ox - 38, y: oy - 12 },
        { x: ox, y: oy - 44 },
        { x: ox + 38, y: oy - 12 },
        { x: ox + 38, y: oy + 32 },
        { x: ox - 38, y: oy + 32 },
      ];
    }
    // Level 1: Clockwork Diamond
    return [
      { x: ox, y: oy - 42 },
      { x: ox + 46, y: oy },
      { x: ox, y: oy + 42 },
      { x: ox - 46, y: oy },
      { x: ox, y: oy - 42 },
    ];
  }

  updateTrace(tracerX, tracerY, isDragging) {
    if (!isDragging || this.completed) {
      this.isOffTrack = false;
      return;
    }

    let bestDist = Infinity;
    let bestSeg = null;
    let bestT = 0;

    for (const seg of this.segments) {
      const res = distToSegment(tracerX, tracerY, seg.a.x, seg.a.y, seg.b.x, seg.b.y);
      if (res.dist < bestDist) {
        bestDist = res.dist;
        bestSeg = seg;
        bestT = res.t;
      }
    }

    this.totalTraceTicks += 1;
    if (bestDist <= this.tolerance && bestSeg) {
      this.isOffTrack = false;
      this.onTrackCount += 1;
      const idx = Math.min(bestSeg.samples.length - 1, Math.floor(bestT * bestSeg.samples.length));
      if (!bestSeg.samples[idx]) {
        bestSeg.samples[idx] = true;
        this.coveredSamples += 1;
      }
    } else {
      this.isOffTrack = true;
    }

    this.progress = Math.round((this.coveredSamples / this.totalSamples) * 100);
    this.accuracy = Math.round((this.onTrackCount / this.totalTraceTicks) * 100);

    if (this.coveredSamples >= this.totalSamples) {
      this.completed = true;
    }
  }

  render(ctx, pantograph) {
    ctx.save();

    // Miniature blueprint card near the pantograph input node
    const card = {
      x: this.originX - 68,
      y: this.originY - 64,
      w: 136,
      h: 128,
    };
    ctx.fillStyle = 'rgba(239, 225, 196, 0.9)';
    ctx.fillRect(card.x, card.y, card.w, card.h);
    ctx.strokeStyle = this.isOffTrack ? THEME.crimsonEnamel : THEME.brassDark;
    ctx.lineWidth = this.isOffTrack ? 3 : 2;
    ctx.strokeRect(card.x, card.y, card.w, card.h);

    // Miniature target segments
    this._drawSegments(ctx, this.segments, 1, pantograph.anchor, 1, false);

    // Scaled target guide on the giant blueprint wall
    this._drawSegments(ctx, this.segments, pantograph.scale, pantograph.anchor, 0.35, true);

    ctx.restore();
  }

  _drawSegments(ctx, segments, scale, anchor, alpha, dashed) {
    ctx.save();
    if (dashed) ctx.setLineDash([6, 5]);

    for (const seg of segments) {
      const ax = anchor.x + (seg.a.x - anchor.x) * scale;
      const ay = anchor.y + (seg.a.y - anchor.y) * scale;
      const bx = anchor.x + (seg.b.x - anchor.x) * scale;
      const by = anchor.y + (seg.b.y - anchor.y) * scale;

      const done = seg.samples.every(Boolean);
      ctx.strokeStyle = done
        ? `rgba(79, 127, 112, ${alpha})`
        : `rgba(110, 82, 27, ${alpha})`;
      ctx.lineWidth = dashed ? 2 : 3;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();
    }

    ctx.restore();
  }
}
