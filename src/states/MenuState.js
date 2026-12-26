import { GAME_STATES, LOGICAL_WIDTH, THEME } from '../config.js';
import { Collision } from '../physics/Collision.js';
import { drawBrassButton, drawWorkshopBackdrop } from '../rendering/WorkshopTheme.js';

export class MenuState {
  constructor(app) {
    this.app = app;
    this.elapsed = 0;
    this.buttons = [
      {
        label: 'Enter Workshop (Level Select)',
        rect: { x: LOGICAL_WIDTH / 2 - 190, y: 360, w: 380, h: 56 },
        action: () => this.app.stateManager.setState(GAME_STATES.LEVEL_SELECT),
      },
      {
        label: 'Quick Calibrate (Play)',
        rect: { x: LOGICAL_WIDTH / 2 - 190, y: 436, w: 380, h: 56 },
        action: () => this.app.stateManager.setState(GAME_STATES.PLAYING, { level: 1 }),
      },
    ];
  }

  enter() {
    this.elapsed = 0;
  }

  update(dt) {
    this.elapsed += dt;
    const { input } = this.app;

    if (input.wasKeyPressed('Enter') || input.wasKeyPressed('Space')) {
      this.app.stateManager.setState(GAME_STATES.LEVEL_SELECT);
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
    drawWorkshopBackdrop(ctx, this.elapsed);

    ctx.save();
    ctx.fillStyle = THEME.ink;
    ctx.textAlign = 'center';

    ctx.font = 'bold 52px Georgia, serif';
    ctx.fillText('G0665: Cuckoo Pantograph', LOGICAL_WIDTH / 2, 195);

    ctx.font = 'italic 22px Georgia, serif';
    ctx.fillStyle = THEME.brassDark;
    ctx.fillText('Antique Horology & Linkage Workshop', LOGICAL_WIDTH / 2, 245);
    ctx.restore();

    const { pointer } = this.app.input;
    for (const btn of this.buttons) {
      const hovered = Collision.pointInRect(pointer.x, pointer.y, btn.rect);
      drawBrassButton(ctx, btn.rect, btn.label, hovered);
    }
  }
}
