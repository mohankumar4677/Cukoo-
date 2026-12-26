import { GAME_STATES, LOGICAL_WIDTH, THEME } from '../config.js';
import { Collision } from '../physics/Collision.js';
import { drawBrassButton, drawWorkshopBackdrop } from '../rendering/WorkshopTheme.js';

export class WinState {
  constructor(app) {
    this.app = app;
    this.elapsed = 0;
    this.level = 1;
    this.accuracy = 100;
    this.clearTime = 0;
    this.score = 0;

    const cx = LOGICAL_WIDTH / 2;
    this.nextButton = {
      label: 'Continue to Level 2',
      rect: { x: cx - 150, y: 375, w: 300, h: 52 },
    };
    this.restartButton = {
      label: 'Restart Level 1',
      rect: { x: cx - 150, y: 440, w: 300, h: 48 },
    };
    this.menuButton = {
      label: 'Return to Menu',
      rect: { x: cx - 150, y: 500, w: 300, h: 46 },
    };
  }

  enter(payload = {}) {
    this.elapsed = 0;
    this.level = payload.level ?? 1;
    this.accuracy = payload.accuracy ?? 100;
    this.clearTime = payload.elapsed ?? 0;
    this.score = payload.score ?? 1000;
    this.nextButton.label = `Continue to Level ${this.level + 1}`;
    this.restartButton.label = `Restart Level ${this.level}`;
  }

  update(dt) {
    this.elapsed += dt;
    const { input, stateManager, canvas } = this.app;

    if (input.wasKeyPressed('Enter')) {
      stateManager.setState(GAME_STATES.PLAYING, { level: this.level + 1 });
      return;
    }
    if (input.wasKeyPressed('Escape')) {
      stateManager.setState(GAME_STATES.MENU);
      return;
    }

    const buttons = [
      { rect: this.nextButton.rect, action: () => stateManager.setState(GAME_STATES.PLAYING, { level: this.level + 1 }) },
      { rect: this.restartButton.rect, action: () => stateManager.setState(GAME_STATES.PLAYING, { level: this.level }) },
      { rect: this.menuButton.rect, action: () => stateManager.setState(GAME_STATES.MENU) },
    ];

    let hoveredAny = false;
    for (const btn of buttons) {
      if (Collision.pointInRect(input.pointer.x, input.pointer.y, btn.rect)) {
        hoveredAny = true;
        if (input.pointer.justPressed) {
          this.app.audio.playClick();
          btn.action();
          return;
        }
      }
    }
    canvas.style.cursor = hoveredAny ? 'pointer' : 'default';
  }

  render(ctx) {
    drawWorkshopBackdrop(ctx, this.elapsed);

    const cx = LOGICAL_WIDTH / 2;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = THEME.verdigris;
    ctx.font = 'bold 46px Georgia, serif';
    ctx.fillText('Mechanism Calibrated!', cx, 185);

    ctx.fillStyle = THEME.ink;
    ctx.font = '20px Georgia, serif';
    ctx.fillText(`Blueprint 0${this.level} Chimes on the Hour`, cx, 232);

    // Score & stats plaque
    ctx.fillStyle = 'rgba(24, 14, 8, 0.85)';
    ctx.fillRect(cx - 210, 260, 420, 90);
    ctx.strokeStyle = THEME.brassMid;
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - 210, 260, 420, 90);

    ctx.fillStyle = THEME.brassBright;
    ctx.font = 'bold 26px Georgia, serif';
    ctx.fillText(`SCORE: ${this.score}`, cx, 296);

    ctx.fillStyle = THEME.parchment;
    ctx.font = '16px Georgia, serif';
    ctx.fillText(
      `Accuracy: ${this.accuracy}%   |   Time: ${this.clearTime.toFixed(1)}s`,
      cx,
      330
    );
    ctx.restore();

    const { pointer } = this.app.input;
    drawBrassButton(ctx, this.nextButton.rect, this.nextButton.label, Collision.pointInRect(pointer.x, pointer.y, this.nextButton.rect));
    drawBrassButton(ctx, this.restartButton.rect, this.restartButton.label, Collision.pointInRect(pointer.x, pointer.y, this.restartButton.rect));
    drawBrassButton(ctx, this.menuButton.rect, this.menuButton.label, Collision.pointInRect(pointer.x, pointer.y, this.menuButton.rect));
  }
}
