import { GAME_STATES, LOGICAL_WIDTH, LOGICAL_HEIGHT, THEME } from '../config.js';
import { Entity } from '../entities/Entity.js';
import { Collision } from '../physics/Collision.js';
import { AtticEnvironment } from '../rendering/AtticEnvironment.js';
import { drawGear } from '../rendering/WorkshopTheme.js';

export class PlayingState {
  constructor(app) {
    this.app = app;
    this.level = 1;
    this.elapsed = 0;
    this.player = null;
    this.target = null;
    this.colliding = false;
    this.environment = new AtticEnvironment();
  }

  enter(payload = {}) {
    if (payload.resume) return;

    this.level = payload.level ?? 1;
    this.elapsed = 0;
    this.colliding = false;

    this.player = new Entity({
      x: LOGICAL_WIDTH * 0.3,
      y: LOGICAL_HEIGHT * 0.5,
      radius: 22,
      width: 44,
      height: 44,
      tag: 'stylus',
    });

    this.target = new Entity({
      x: LOGICAL_WIDTH * 0.7,
      y: LOGICAL_HEIGHT * 0.5,
      radius: 34,
      width: 68,
      height: 68,
      tag: 'chime-gear',
    });
  }

  update(dt) {
    this.elapsed += dt;
    this.environment.update(dt);
    const { input, stateManager } = this.app;

    if (input.wasKeyPressed('Escape') || input.wasKeyPressed('KeyP')) {
      stateManager.setState(GAME_STATES.PAUSED);
      return;
    }

    // Quick state-machine test hotkeys for foundation verification
    if (input.wasKeyPressed('KeyW')) {
      stateManager.setState(GAME_STATES.WIN, { level: this.level });
      return;
    }
    if (input.wasKeyPressed('KeyG')) {
      stateManager.setState(GAME_STATES.GAME_OVER, { level: this.level });
      return;
    }

    // Delta-time movement
    const speed = 280;
    let dx = 0;
    let dy = 0;
    if (input.isKeyDown('ArrowLeft') || input.isKeyDown('KeyA')) dx -= 1;
    if (input.isKeyDown('ArrowRight') || input.isKeyDown('KeyD')) dx += 1;
    if (input.isKeyDown('ArrowUp') || input.isKeyDown('KeyW')) dy -= 1;
    if (input.isKeyDown('ArrowDown') || input.isKeyDown('KeyS')) dy += 1;

    if (dx !== 0 && dy !== 0) {
      const inv = 1 / Math.SQRT2;
      dx *= inv;
      dy *= inv;
    }

    this.player.vx = dx * speed;
    this.player.vy = dy * speed;
    this.player.update(dt);

    // Keep player inside workshop drafting sheet
    const margin = 56;
    this.player.x = Math.max(margin, Math.min(LOGICAL_WIDTH - margin, this.player.x));
    this.player.y = Math.max(margin, Math.min(LOGICAL_HEIGHT - margin, this.player.y));

    this.colliding = Collision.circleCircle(this.player, this.target);
  }

  render(ctx) {
    this.environment.render(ctx);

    // Target chime gear
    drawGear(
      ctx,
      this.target.x,
      this.target.y,
      this.target.radius,
      10,
      this.elapsed * 0.8,
      this.colliding ? THEME.crimsonEnamel : THEME.brassMid
    );

    // Player brass stylus
    ctx.save();
    ctx.beginPath();
    ctx.arc(this.player.x, this.player.y, this.player.radius, 0, Math.PI * 2);
    ctx.fillStyle = this.colliding ? THEME.verdigris : THEME.brassBright;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = THEME.ink;
    ctx.stroke();
    ctx.restore();

    // Workshop HUD
    ctx.save();
    ctx.fillStyle = THEME.ink;
    ctx.font = 'bold 18px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(`Blueprint 0${this.level}  |  FPS: ${this.app.loop.fps}`, 48, 60);

    ctx.font = '15px Georgia, serif';
    ctx.fillStyle = THEME.brassDark;
    ctx.fillText('Move: Arrow Keys / WASD  |  Pause: Esc / P  |  Collision: ' + (this.colliding ? 'ENGAGED' : 'CLEAR'), 48, 86);
    ctx.restore();
  }
}
