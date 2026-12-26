import { GAME_STATES, LOGICAL_WIDTH, THEME } from '../config.js';
import { Collision } from '../physics/Collision.js';
import { drawBrassButton, drawWorkshopBackdrop } from '../rendering/WorkshopTheme.js';

export class GameOverState {
  constructor(app) {
    this.app = app;
    this.elapsed = 0;
    this.level = 1;
    this.retryButton = {
      label: 'Retry Blueprint',
      rect: { x: LOGICAL_WIDTH / 2 - 140, y: 370, w: 280, h: 54 },
    };
    this.menuButton = {
      label: 'Return to Menu',
      rect: { x: LOGICAL_WIDTH / 2 - 140, y: 444, w: 280, h: 54 },
    };
  }

  enter(payload = {}) {
    this.elapsed = 0;
    this.level = payload.level ?? 1;
  }

  update(dt) {
    this.elapsed += dt;
    const { input, stateManager } = this.app;

    if (input.wasKeyPressed('Enter')) {
      stateManager.setState(GAME_STATES.PLAYING, { level: this.level });
      return;
    }
    if (input.wasKeyPressed('Escape')) {
      stateManager.setState(GAME_STATES.MENU);
      return;
    }

    if (input.pointer.justPressed) {
      if (Collision.pointInRect(input.pointer.x, input.pointer.y, this.retryButton.rect)) {
        stateManager.setState(GAME_STATES.PLAYING, { level: this.level });
      } else if (Collision.pointInRect(input.pointer.x, input.pointer.y, this.menuButton.rect)) {
        stateManager.setState(GAME_STATES.MENU);
      }
    }
  }

  render(ctx) {
    drawWorkshopBackdrop(ctx, this.elapsed);

    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = THEME.crimsonEnamel;
    ctx.font = 'bold 48px Georgia, serif';
    ctx.fillText('Mainspring Snapped', LOGICAL_WIDTH / 2, 230);

    ctx.fillStyle = THEME.ink;
    ctx.font = '22px Georgia, serif';
    ctx.fillText(`Blueprint 0${this.level} requires recalibration.`, LOGICAL_WIDTH / 2, 290);
    ctx.restore();

    const { pointer } = this.app.input;
    drawBrassButton(
      ctx,
      this.retryButton.rect,
      this.retryButton.label,
      Collision.pointInRect(pointer.x, pointer.y, this.retryButton.rect)
    );
    drawBrassButton(
      ctx,
      this.menuButton.rect,
      this.menuButton.label,
      Collision.pointInRect(pointer.x, pointer.y, this.menuButton.rect)
    );
  }
}
