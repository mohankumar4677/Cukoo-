import { GAME_STATES, LOGICAL_WIDTH, LOGICAL_HEIGHT, THEME } from '../config.js';
import { Collision } from '../physics/Collision.js';
import { drawBrassButton } from '../rendering/WorkshopTheme.js';

export class PausedState {
  constructor(app) {
    this.app = app;
    this.buttons = [
      {
        label: 'Resume',
        rect: { x: LOGICAL_WIDTH / 2 - 140, y: 320, w: 280, h: 52 },
        action: () => this.app.stateManager.setState(GAME_STATES.PLAYING, { resume: true }),
      },
      {
        label: 'Return to Menu',
        rect: { x: LOGICAL_WIDTH / 2 - 140, y: 392, w: 280, h: 52 },
        action: () => this.app.stateManager.setState(GAME_STATES.MENU),
      },
    ];
  }

  update() {
    const { input, stateManager } = this.app;

    if (input.wasKeyPressed('Escape') || input.wasKeyPressed('KeyP')) {
      stateManager.setState(GAME_STATES.PLAYING, { resume: true });
      return;
    }

    if (input.pointer.justPressed) {
      for (const btn of this.buttons) {
        if (Collision.pointInRect(input.pointer.x, input.pointer.y, btn.rect)) {
          btn.action();
          return;
        }
      }
    }
  }

  render(ctx) {
    // Render underlying playing scene, then dim with parchment/walnut veil
    this.app.stateManager.states.get(GAME_STATES.PLAYING).render(ctx);

    ctx.save();
    ctx.fillStyle = 'rgba(25, 16, 10, 0.68)';
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    ctx.fillStyle = THEME.parchment;
    ctx.textAlign = 'center';
    ctx.font = 'bold 44px Georgia, serif';
    ctx.fillText('Escapement Paused', LOGICAL_WIDTH / 2, 240);
    ctx.restore();

    const { pointer } = this.app.input;
    for (const btn of this.buttons) {
      const hovered = Collision.pointInRect(pointer.x, pointer.y, btn.rect);
      drawBrassButton(ctx, btn.rect, btn.label, hovered);
    }
  }
}
