import { GAME_STATES, LOGICAL_WIDTH, THEME } from '../config.js';
import { Collision } from '../physics/Collision.js';
import { drawBrassButton, drawWorkshopBackdrop } from '../rendering/WorkshopTheme.js';

export class WinState {
  constructor(app) {
    this.app = app;
    this.elapsed = 0;
    this.level = 1;
    this.menuButton = {
      label: 'Return to Menu',
      rect: { x: LOGICAL_WIDTH / 2 - 140, y: 400, w: 280, h: 54 },
    };
  }

  enter(payload = {}) {
    this.elapsed = 0;
    this.level = payload.level ?? 1;
  }

  update(dt) {
    this.elapsed += dt;
    const { input, stateManager } = this.app;

    if (input.wasKeyPressed('Enter') || input.wasKeyPressed('Escape')) {
      stateManager.setState(GAME_STATES.MENU);
      return;
    }

    if (
      input.pointer.justPressed &&
      Collision.pointInRect(input.pointer.x, input.pointer.y, this.menuButton.rect)
    ) {
      stateManager.setState(GAME_STATES.MENU);
    }
  }

  render(ctx) {
    drawWorkshopBackdrop(ctx, this.elapsed);

    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = THEME.verdigris;
    ctx.font = 'bold 48px Georgia, serif';
    ctx.fillText('Mechanism Calibrated!', LOGICAL_WIDTH / 2, 230);

    ctx.fillStyle = THEME.ink;
    ctx.font = '22px Georgia, serif';
    ctx.fillText(`Blueprint 0${this.level} chimes on the hour.`, LOGICAL_WIDTH / 2, 290);
    ctx.restore();

    const hovered = Collision.pointInRect(
      this.app.input.pointer.x,
      this.app.input.pointer.y,
      this.menuButton.rect
    );
    drawBrassButton(ctx, this.menuButton.rect, this.menuButton.label, hovered);
  }
}
