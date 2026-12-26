import { THEME } from '../config.js';
import { Entity } from './Entity.js';

export class CuckooWeight extends Entity {
  /**
   * Unsynchronized hanging cuckoo weight that blocks routes on its cycle.
   */
  constructor({ x, topY = 106, bottomY = 588, speed = 1.35, phaseOffset = 0 }) {
    super({
      x,
      y: topY + 80,
      width: 34,
      height: 54,
      radius: 22,
      tag: 'cuckoo-weight',
    });
    this.topY = topY;
    this.bottomY = bottomY;
    this.speed = speed;
    this.phase = phaseOffset;
    this.isBlocking = false;
    this.isWarning = false;
    this.impactFlash = 0;
  }

  update(dt) {
    this.phase += dt * this.speed;
    // Smooth 0..1 vertical cycle
    const t = (Math.sin(this.phase) + 1) * 0.5;
    this.y = this.topY + 60 + t * (this.bottomY - (this.topY + 60));

    this.isBlocking = t > 0.72;
    this.isWarning = !this.isBlocking && Math.cos(this.phase) > 0 && t > 0.48;

    if (this.impactFlash > 0) {
      this.impactFlash = Math.max(0, this.impactFlash - dt * 3);
    }
  }

  triggerImpact() {
    this.impactFlash = 1.0;
  }

  render(ctx) {
    ctx.save();

    // Suspension chain
    ctx.strokeStyle = THEME.brassDark;
    ctx.lineWidth = 3;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(this.x, this.topY);
    ctx.lineTo(this.x, this.y - this.height / 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Warning indicator when descending toward floor
    if (this.isWarning) {
      ctx.fillStyle = THEME.crimsonEnamel;
      ctx.font = 'bold 16px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('▼', this.x, this.y - this.height / 2 - 12);
    }

    // Pine-cone / cast-brass cuckoo weight body
    const b = this.getBounds();
    ctx.fillStyle =
      this.impactFlash > 0
        ? THEME.crimsonEnamel
        : this.isBlocking
          ? '#4a3222'
          : '#2d1e14';
    ctx.strokeStyle = this.isBlocking ? THEME.brassBright : THEME.brassMid;
    ctx.lineWidth = 2.5;
    ctx.fillRect(b.left, b.top, b.width, b.height);
    ctx.strokeRect(b.left, b.top, b.width, b.height);

    // Synchronization status dot
    ctx.beginPath();
    ctx.arc(this.x, this.y, 6, 0, Math.PI * 2);
    ctx.fillStyle = this.isBlocking
      ? THEME.crimsonEnamel
      : this.isWarning
        ? THEME.brassBright
        : THEME.verdigris;
    ctx.fill();

    ctx.restore();
  }
}
