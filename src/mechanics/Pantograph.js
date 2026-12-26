import { THEME } from '../config.js';

export class Pantograph {
  /**
   * Two-node pantograph with fixed anchor, movable tracing node,
   * scale adjustment, and exact parallelogram linkage geometry.
   */
  constructor({
    anchorX,
    anchorY,
    scale = 1.8,
    armLength1 = 220,
    armLength2 = 220,
    multiNode = false,
  }) {
    this.anchor = { x: anchorX, y: anchorY };
    this.scale = scale;
    this.minScale = 1.2;
    this.maxScale = 2.6;
    this.armLength1 = armLength1;
    this.armLength2 = armLength2;
    this.multiNode = multiNode;

    this.tracer = { x: anchorX + 95, y: anchorY - 40 };
    this.output = { x: 0, y: 0 };
    this.elbow = { x: 0, y: 0 };
    this.innerJoint = { x: 0, y: 0 };
    this.parallelJoint = { x: 0, y: 0 };

    // Secondary linked node for multi-node pantograph (Level 2+)
    this.tracer2 = { x: anchorX + 60, y: anchorY + 35 };
    this.output2 = { x: 0, y: 0 };
    this.elbow2 = { x: 0, y: 0 };
    this.innerJoint2 = { x: 0, y: 0 };
    this.parallelJoint2 = { x: 0, y: 0 };
    this.activeDragNode = 1; // 1 or 2
    this.nodeCollision = false;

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

  setTracerPosition(x, y, recordTrail = false, nodeIndex = 1) {
    const targetNode = nodeIndex === 2 && this.multiNode ? this.tracer2 : this.tracer;
    const otherNode = nodeIndex === 2 && this.multiNode ? this.tracer : this.tracer2;

    const prevX = targetNode.x;
    const prevY = targetNode.y;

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

    targetNode.x = this.anchor.x + dx;
    targetNode.y = this.anchor.y + dy;

    // Synchronized coupler propagation to secondary node
    if (this.multiNode) {
      const moveDx = targetNode.x - prevX;
      const moveDy = targetNode.y - prevY;
      otherNode.x += moveDx * 0.55;
      otherNode.y += moveDy * 0.55;
    }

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

  _solveLinkage(tracer, output, elbow, innerJoint, parallelJoint) {
    const dx = tracer.x - this.anchor.x;
    const dy = tracer.y - this.anchor.y;

    // Output drawing node: D = A + scale * (T - A)
    output.x = this.anchor.x + dx * this.scale;
    output.y = this.anchor.y + dy * this.scale;

    // Solve outer 2-link triangle A -> Elbow -> Output
    const vx = output.x - this.anchor.x;
    const vy = output.y - this.anchor.y;
    const d = Math.max(1, Math.min(this.armLength1 + this.armLength2 - 2, Math.hypot(vx, vy)));
    const baseAngle = Math.atan2(vy, vx);

    const cosA =
      (this.armLength1 * this.armLength1 + d * d - this.armLength2 * this.armLength2) /
      (2 * this.armLength1 * d);
    const clampedCos = Math.max(-1, Math.min(1, cosA));
    const alpha = Math.acos(clampedCos);

    const elbowAngle = baseAngle - alpha;
    elbow.x = this.anchor.x + Math.cos(elbowAngle) * this.armLength1;
    elbow.y = this.anchor.y + Math.sin(elbowAngle) * this.armLength1;

    // Parallelogram linkage joints scaled by 1 / scale
    const invS = 1 / this.scale;
    innerJoint.x = this.anchor.x + (elbow.x - this.anchor.x) * invS;
    innerJoint.y = this.anchor.y + (elbow.y - this.anchor.y) * invS;

    parallelJoint.x = this.anchor.x + (tracer.x - innerJoint.x);
    parallelJoint.y = this.anchor.y + (tracer.y - innerJoint.y);
  }

  _solveGeometry() {
    this._solveLinkage(this.tracer, this.output, this.elbow, this.innerJoint, this.parallelJoint);
    if (this.multiNode) {
      this._solveLinkage(
        this.tracer2,
        this.output2,
        this.elbow2,
        this.innerJoint2,
        this.parallelJoint2
      );
      const distNodes = Math.hypot(this.tracer.x - this.tracer2.x, this.tracer.y - this.tracer2.y);
      this.nodeCollision = distNodes < 26;
    }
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

    // Secondary multi-node linkage (Level 2+)
    if (this.multiNode) {
      this._drawArm(ctx, this.anchor, this.elbow2, THEME.brassDark, 5);
      this._drawArm(ctx, this.elbow2, this.output2, THEME.brassDark, 5);
      this._drawArm(ctx, this.tracer, this.tracer2, this.nodeCollision ? THEME.crimsonEnamel : THEME.verdigris, 4);
      this._drawJoint(ctx, this.elbow2.x, this.elbow2.y, 6, THEME.brassDark);
      this._drawJoint(
        ctx,
        this.tracer2.x,
        this.tracer2.y,
        10,
        this.nodeCollision ? THEME.crimsonEnamel : THEME.verdigris,
        'T2'
      );
      this._drawJoint(ctx, this.output2.x, this.output2.y, 8, THEME.crimsonEnamel, 'D2');
    }

    // Movable tracing node
    this._drawJoint(
      ctx,
      this.tracer.x,
      this.tracer.y,
      11,
      this.nodeCollision ? THEME.crimsonEnamel : this.dragging ? THEME.verdigris : THEME.brassBright,
      this.multiNode ? 'T1' : 'T'
    );

    // Output drawing node
    this._drawJoint(ctx, this.output.x, this.output.y, 9, THEME.crimsonEnamel, this.multiNode ? 'D1' : 'D');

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
