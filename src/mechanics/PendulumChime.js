import { THEME } from '../config.js';

export class PendulumChime {
  /**
   * Animated pendulum-chime mechanism with periodic chime events,
   * adjustable swing speed, visual timing indicator, and sync feedback.
   */
  constructor({ pivotX, pivotY, length = 155, maxAngle = 0.48, speed = 1.8 }) {
    this.pivotX = pivotX;
    this.pivotY = pivotY;
    this.length = length;
    this.maxAngle = maxAngle;
    this.speed = speed;

    this.phase = 0;
    this.angle = 0;
    this.prevAngle = 0;
    this.prevVelSign = 1;

    this.syncPulse = 0; // 0..1 visual feedback on chime
    this.inChimeWindow = false;
    this.chimeWindowAngle = 0.11;
  }

  setSpeed(newSpeed) {
    this.speed = Math.max(0.6, Math.min(4.0, newSpeed));
  }

  adjustSpeed(delta) {
    this.setSpeed(this.speed + delta);
  }

  update(dt, audio) {
    this.prevAngle = this.angle;
    this.phase += dt * this.speed;
    this.angle = Math.sin(this.phase) * this.maxAngle;

    const velSign = Math.cos(this.phase) >= 0 ? 1 : -1;

    // Peak (escapement tick) when velocity reverses
    if (velSign !== this.prevVelSign) {
      this.prevVelSign = velSign;
      if (audio) audio.playTick();
    }

    // Center crossing (chime event)
    if ((this.prevAngle < 0 && this.angle >= 0) || (this.prevAngle > 0 && this.angle <= 0)) {
      this.syncPulse = 1.0;
      if (audio) audio.playChime();
    }

    this.inChimeWindow = Math.abs(this.angle) <= this.chimeWindowAngle;

    if (this.syncPulse > 0) {
      this.syncPulse = Math.max(0, this.syncPulse - dt * 2.4);
    }
  }

  render(ctx) {
    const bobX = this.pivotX + Math.sin(this.angle) * this.length;
    const bobY = this.pivotY + Math.cos(this.angle) * this.length;

    ctx.save();

    // Timing arc & sweet-spot window
    ctx.strokeStyle = 'rgba(110, 82, 27, 0.35)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(
      this.pivotX,
      this.pivotY,
      this.length,
      Math.PI / 2 - this.maxAngle,
      Math.PI / 2 + this.maxAngle
    );
    ctx.stroke();

    // Chime window highlight
    ctx.strokeStyle = this.inChimeWindow ? THEME.verdigris : THEME.brassBright;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(
      this.pivotX,
      this.pivotY,
      this.length,
      Math.PI / 2 - this.chimeWindowAngle,
      Math.PI / 2 + this.chimeWindowAngle
    );
    ctx.stroke();

    // Synchronization pulse ring at center chime point
    if (this.syncPulse > 0) {
      const chimeX = this.pivotX;
      const chimeY = this.pivotY + this.length;
      ctx.beginPath();
      ctx.arc(chimeX, chimeY, 16 + (1 - this.syncPulse) * 26, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(79, 127, 112, ${this.syncPulse.toFixed(2)})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // Pendulum rod
    ctx.strokeStyle = THEME.brassMid;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(this.pivotX, this.pivotY);
    ctx.lineTo(bobX, bobY);
    ctx.stroke();

    // Pendulum bob
    ctx.beginPath();
    ctx.arc(bobX, bobY, 14, 0, Math.PI * 2);
    ctx.fillStyle = this.inChimeWindow ? THEME.verdigris : THEME.brassBright;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = THEME.ink;
    ctx.stroke();

    // Sync status label
    ctx.fillStyle = this.inChimeWindow ? THEME.verdigris : THEME.brassDark;
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      this.inChimeWindow ? 'CHIME SYNC' : `Speed ${this.speed.toFixed(1)}x`,
      this.pivotX,
      this.pivotY + this.length + 30
    );

    ctx.restore();
  }
}
