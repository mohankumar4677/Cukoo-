import { THEME } from '../config.js';

export class Pantograph {
  /**
   * Two-node pantograph with fixed anchor, movable tracing node,
   * scale adjustment, and exact parallelogram linkage geometry.
   */
  constructor({ anchorX, anchorY, scale = 1.8, armLength1 = 220, armLength2 = 220 }) {
    this.anchor = { x: anchorX, y: anchorY };
    this.scale = scale;
    this.minScale = 1.2;
    this.maxScale = 2.6;
    this.armLength1 = armLength1;
    this.armLength2 = armLength2;

    this.tracer = { x: anchorX + 95, y: anchorY - 40 };
    this.output = { x: 0, y: 0 };
    this.elbow = { x: 0, y: 0 };
    this.innerJoint = { x: 0, y: 0 };
    this.parallelJoint = { x: 0, y: 0 };

    this.dragging = false;
    this.trail = [];
    this.maxTrailPoints = 220;

    this._solveGeometry();
  }

  setScale(newScale) {
    this.scale = Math.max(this.minScale, Math.min(this.maxScale, newScale));
    this._solveGeometry();
  }

  adjustScale(delta) {
    this.setScale(this.scale + delta);
  }

  setTracerPosition(x, y, recordTrail = false) {
    // Clamp tracer so output stays within max reach of the two arms
    const maxReach = (this.armLength1 + this.armLength2 - 6) / this.scale;
    const minReach = 24;
    let dx = x - this.anchor.x;
    let dy = y - this.anchor.y;
    const dist = Math.hypot(dx, dy);

    if (dist > maxReach && dist > 0) {
      dx = (dx / dist) * maxReach;
      dy = (dy / dist) * maxReach;
    } else if (dist < minReach && dist > 0) {
      dx = (dx / dist) * minReach;
      dy = (dy / dist) * minReach;
    }

    this.tracer.x = this.anchor.x + dx;
    this.tracer.y = this.anchor.y + dy;
    this._solveGeometry();

    if (recordTrail) {
      this.trail.push({ x: this.output.x, y: this.output.y });
      if (this.trail.length > this.maxTrailPoints) {
        this.trail.shift();
      }
    }
  }

  clearTrail() {
    this.trail.length = 0;
  }

  _solveGeometry() {
    const dx = this.tracer.x - this.anchor.x;
    const dy = this.tracer.y - this.anchor.y;

    // Output drawing node: D = A + scale * (T - A)
    this.output.x = this.anchor.x + dx * this.scale;
    this.output.y = this.anchor.y + dy * this.scale;

    // Solve outer 2-link triangle A -> Elbow -> Output
    const vx = this.output.x - this.anchor.x;
    const vy = this.output.y - this.anchor.y;
    const d = Math.max(1, Math.min(this.armLength1 + this.armLength2 - 2, Math.hypot(vx, vy)));
    const baseAngle = Math.atan2(vy, vx);

    const cosA =
      (this.armLength1 * this.armLength1 + d * d - this.armLength2 * this.armLength2) /
      (2 * this.armLength1 * d);
    const clampedCos = Math.max(-1, Math.min(1, cosA));
    const alpha = Math.acos(clampedCos);

    const elbowAngle = baseAngle - alpha;
    this.elbow.x = this.anchor.x + Math.cos(elbowAngle) * this.armLength1;
    this.elbow.y = this.anchor.y + Math.sin(elbowAngle) * this.armLength1;

    // Parallelogram linkage joints scaled by 1 / scale
    const invS = 1 / this.scale;
    this.innerJoint.x = this.anchor.x + (this.elbow.x - this.anchor.x) * invS;
    this.innerJoint.y = this.anchor.y + (this.elbow.y - this.anchor.y) * invS;

    this.parallelJoint.x = this.anchor.x + (this.tracer.x - this.innerJoint.x);
    this.parallelJoint.y = this.anchor.y + (this.tracer.y - this.innerJoint.y);
  }

  render(ctx) {
    ctx.save();

    // Output drawing trail
    if (this.trail.length > 1) {
      ctx.strokeStyle = 'rgba(155, 45, 39, 0.72)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(this.trail[0].x, this.trail[0].y);
      for (let i = 1; i < this.trail.length; i++) {
        ctx.lineTo(this.trail[i].x, this.trail[i].y);
      }
      ctx.stroke();
    }

    // Linked mechanical arms
    this._drawArm(ctx, this.anchor, this.elbow, THEME.brassMid, 7);
    this._drawArm(ctx, this.elbow, this.output, THEME.brassMid, 7);
    this._drawArm(ctx, this.innerJoint, this.tracer, THEME.copper, 5);
    this._drawArm(ctx, this.anchor, this.parallelJoint, THEME.copper, 5);
    this._drawArm(ctx, this.parallelJoint, this.tracer, THEME.copper, 5);

    // Pivot joints
    this._drawJoint(ctx, this.anchor.x, this.anchor.y, 10, THEME.ink, 'A');
    this._drawJoint(ctx, this.elbow.x, this.elbow.y, 7, THEME.brassDark);
    this._drawJoint(ctx, this.innerJoint.x, this.innerJoint.y, 6, THEME.brassDark);
    this._drawJoint(ctx, this.parallelJoint.x, this.parallelJoint.y, 6, THEME.brassDark);

    // Movable tracing node
    this._drawJoint(
      ctx,
      this.tracer.x,
      this.tracer.y,
      11,
      this.dragging ? THEME.verdigris : THEME.brassBright,
      'T'
    );

    // Output drawing node
    this._drawJoint(ctx, this.output.x, this.output.y, 9, THEME.crimsonEnamel, 'D');

    ctx.restore();
  }

  _drawArm(ctx, a, b, color, width) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }

  _drawJoint(ctx, x, y, r, fill, label = '') {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = THEME.ink;
    ctx.stroke();

    if (label) {
      ctx.fillStyle = THEME.parchment;
      ctx.font = 'bold 11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, x, y + 0.5);
    }
  }
}
