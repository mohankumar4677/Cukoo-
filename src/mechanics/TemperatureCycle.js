import { LOGICAL_WIDTH, LOGICAL_HEIGHT, THEME } from '../config.js';

export const THERMAL_PHASE = Object.freeze({
  EXPANSION: 'EXPANSION',
  CONTRACTION: 'CONTRACTION',
});

export class TemperatureCycle {
  constructor(cycleSpeed = 0.4) {
    this.elapsed = 0;
    this.cycleSpeed = cycleSpeed;
    this.temperature = 0; // -1 (Contraction) to +1 (Expansion)
    this.phase = THERMAL_PHASE.EXPANSION;
    this.driftOffset = 0;
    this.needsRecalibration = false;
  }

  recalibrate() {
    this.driftOffset = 0;
    this.needsRecalibration = false;
  }

  update(dt) {
    this.elapsed += dt;
    // Smooth thermal oscillation
    this.temperature = Math.sin(this.elapsed * this.cycleSpeed);
    this.phase =
      this.temperature >= 0 ? THERMAL_PHASE.EXPANSION : THERMAL_PHASE.CONTRACTION;

    this.driftOffset = this.temperature * 0.16;
    this.needsRecalibration = Math.abs(this.driftOffset) > 0.12;
  }

  /**
   * Apply thermal expansion/contraction to pantograph arm lengths and scale.
   */
  applyToPantograph(pantograph, baseArmLength = 230) {
    const lengthDelta = this.temperature * 16;
    pantograph.armLength1 = baseArmLength + lengthDelta;
    pantograph.armLength2 = baseArmLength + lengthDelta;
    pantograph.thermalScaleOffset = this.driftOffset;
    pantograph._solveGeometry();
  }

  renderEnvironmentTint(ctx) {
    ctx.save();
    if (this.temperature > 0) {
      ctx.fillStyle = `rgba(212, 120, 40, ${(this.temperature * 0.08).toFixed(3)})`;
    } else {
      ctx.fillStyle = `rgba(79, 127, 145, ${(Math.abs(this.temperature) * 0.09).toFixed(3)})`;
    }
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    ctx.restore();
  }

  renderGauge(ctx) {
    const gx = 42;
    const gy = 140;
    const gw = 26;
    const gh = 170;

    ctx.save();
    // Brass gauge housing
    ctx.fillStyle = '#24150c';
    ctx.fillRect(gx, gy, gw, gh);
    ctx.strokeStyle = THEME.brassMid;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(gx, gy, gw, gh);

    // Center nominal tick
    const midY = gy + gh / 2;
    ctx.strokeStyle = THEME.parchment;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(gx - 4, midY);
    ctx.lineTo(gx + gw + 4, midY);
    ctx.stroke();

    // Animated temperature mercury/enamel bar
    const fillH = (this.temperature * (gh / 2 - 8));
    ctx.fillStyle =
      this.phase === THERMAL_PHASE.EXPANSION ? THEME.crimsonEnamel : THEME.verdigris;
    if (fillH >= 0) {
      ctx.fillRect(gx + 5, midY - fillH, gw - 10, fillH);
    } else {
      ctx.fillRect(gx + 5, midY, gw - 10, -fillH);
    }

    // Phase label & recalibration prompt
    ctx.fillStyle = THEME.parchment;
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(this.phase, gx - 4, gy + gh + 18);

    if (this.needsRecalibration) {
      ctx.fillStyle = THEME.brassBright;
      ctx.fillText('[R] Recalibrate', gx - 4, gy + gh + 36);
    }
    ctx.restore();
  }
}
