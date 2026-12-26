import { THEME } from '../config.js';
import { Entity } from './Entity.js';

export const PLAYER_ANIM = Object.freeze({
  IDLE: 'IDLE',
  WALK: 'WALK',
  INTERACT: 'INTERACT',
});

export class Player extends Entity {
  constructor(x, y) {
    super({
      x,
      y,
      width: 36,
      height: 54,
      radius: 22,
      tag: 'player',
    });
    this.speed = 260;
    this.facing = 1; // 1 = right, -1 = left
    this.animState = PLAYER_ANIM.IDLE;
    this.animTime = 0;
    this.interactTimer = 0;
    this.moveTargetX = null;
  }

  triggerInteract() {
    this.animState = PLAYER_ANIM.INTERACT;
    this.interactTimer = 0.35;
  }

  updateMovement(dt, input, solidRects, bounds) {
    this.animTime += dt;

    if (this.interactTimer > 0) {
      this.interactTimer -= dt;
      if (this.interactTimer <= 0) {
        this.animState = PLAYER_ANIM.IDLE;
      }
    }

    let dx = 0;
    if (input.isKeyDown('ArrowLeft') || input.isKeyDown('KeyA')) dx -= 1;
    if (input.isKeyDown('ArrowRight') || input.isKeyDown('KeyD')) dx += 1;

    // Manual keyboard input cancels click-to-move
    if (dx !== 0) {
      this.moveTargetX = null;
    } else if (this.moveTargetX !== null) {
      const diff = this.moveTargetX - this.x;
      if (Math.abs(diff) > 6) {
        dx = Math.sign(diff);
      } else {
        this.x = this.moveTargetX;
        this.moveTargetX = null;
      }
    }

    this.vx = dx * this.speed;
    if (dx !== 0) {
      this.facing = Math.sign(dx);
      if (this.interactTimer <= 0) {
        this.animState = PLAYER_ANIM.WALK;
      }
    } else if (this.interactTimer <= 0) {
      this.animState = PLAYER_ANIM.IDLE;
    }

    // Apply horizontal movement and resolve solid AABB collisions
    this.x += this.vx * dt;
    this.x = Math.max(bounds.left + this.width / 2, Math.min(bounds.right - this.width / 2, this.x));

    for (const solid of solidRects) {
      const b = this.getBounds();
      if (
        b.left < solid.x + solid.w &&
        b.right > solid.x &&
        b.top < solid.y + solid.h &&
        b.bottom > solid.y
      ) {
        if (this.vx > 0) {
          this.x = solid.x - this.width / 2;
        } else if (this.vx < 0) {
          this.x = solid.x + solid.w + this.width / 2;
        }
        this.moveTargetX = null;
      }
    }
  }

  render(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.scale(this.facing, 1);

    const bob =
      this.animState === PLAYER_ANIM.WALK
        ? Math.abs(Math.sin(this.animTime * 12)) * -4
        : Math.sin(this.animTime * 3) * 1.5;

    ctx.translate(0, bob);

    // Legs
    const stride = this.animState === PLAYER_ANIM.WALK ? Math.sin(this.animTime * 12) * 7 : 0;
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-6, 10);
    ctx.lineTo(-6 + stride, 26);
    ctx.moveTo(6, 10);
    ctx.lineTo(6 - stride, 26);
    ctx.stroke();

    // Coat / torso
    ctx.fillStyle = THEME.mahogany;
    ctx.strokeStyle = THEME.brassDark;
    ctx.lineWidth = 2;
    ctx.fillRect(-13, -14, 26, 26);
    ctx.strokeRect(-13, -14, 26, 26);

    // Brass apron buckle
    ctx.fillStyle = THEME.brassBright;
    ctx.fillRect(-4, -4, 8, 8);

    // Head
    ctx.beginPath();
    ctx.arc(0, -24, 11, 0, Math.PI * 2);
    ctx.fillStyle = THEME.parchment;
    ctx.fill();
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Clockmaker monocle / goggles
    ctx.beginPath();
    ctx.arc(4, -25, 4, 0, Math.PI * 2);
    ctx.fillStyle = THEME.brassBright;
    ctx.fill();

    // Arm (reaches out during INTERACT)
    ctx.strokeStyle = THEME.brassMid;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(4, -8);
    if (this.animState === PLAYER_ANIM.INTERACT) {
      ctx.lineTo(24, -14);
    } else {
      ctx.lineTo(12, 4);
    }
    ctx.stroke();

    ctx.restore();
  }
}
