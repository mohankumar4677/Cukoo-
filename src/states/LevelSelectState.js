import { GAME_STATES, LOGICAL_WIDTH, THEME } from '../config.js';
import { Collision } from '../physics/Collision.js';
import { drawBrassButton, drawWorkshopBackdrop } from '../rendering/WorkshopTheme.js';

export class LevelSelectState {
  constructor(app) {
    this.app = app;
    this.elapsed = 0;
    this.levels = [1, 2, 3].map((num, idx) => ({
      level: num,
      label: `Blueprint 0${num}`,
      rect: { x: LOGICAL_WIDTH / 2 - 330 + idx * 230, y: 320, w: 200, h: 64 },
    }));
    this.backButton = {
      label: 'Back to Menu',
      rect: { x: LOGICAL_WIDTH / 2 - 120, y: 470, w: 240, h: 50 },
    };
  }

  enter() {
    this.elapsed = 0;
  }

  update(dt) {
    this.elapsed += dt;
    const { input, stateManager } = this.app;

    if (input.wasKeyPressed('Escape')) {
      stateManager.setState(GAME_STATES.MENU);
      return;
    }

    if (input.pointer.justPressed) {
      for (const item of this.levels) {
        if (Collision.pointInRect(input.pointer.x, input.pointer.y, item.rect)) {
          stateManager.setState(GAME_STATES.PLAYING, { level: item.level });
          return;
        }
      }
      if (Collision.pointInRect(input.pointer.x, input.pointer.y, this.backButton.rect)) {
        stateManager.setState(GAME_STATES.MENU);
      }
    }
  }

  render(ctx) {
    drawWorkshopBackdrop(ctx, this.elapsed);

    ctx.save();
    ctx.fillStyle = THEME.ink;
    ctx.textAlign = 'center';
    ctx.font = 'bold 40px Georgia, serif';
    ctx.fillText('Select Clockwork Blueprint', LOGICAL_WIDTH / 2, 200);
    ctx.restore();

    const { pointer } = this.app.input;
    for (const item of this.levels) {
      const hovered = Collision.pointInRect(pointer.x, pointer.y, item.rect);
      drawBrassButton(ctx, item.rect, item.label, hovered);
    }

    const backHovered = Collision.pointInRect(pointer.x, pointer.y, this.backButton.rect);
    drawBrassButton(ctx, this.backButton.rect, this.backButton.label, backHovered);
  }
}
