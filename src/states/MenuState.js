import { GAME_STATES, LOGICAL_WIDTH, LOGICAL_HEIGHT, THEME } from '../config.js';
import { Collision } from '../physics/Collision.js';
import { drawGear } from '../rendering/WorkshopTheme.js';

export class MenuState {
  constructor(app) {
    this.app = app;
    this.elapsed = 0;
    this.showInstructions = false;

    const centerX = LOGICAL_WIDTH / 2;
    this.buttons = [
      {
        id: 'play',
        label: 'PLAY',
        rect: { x: centerX - 150, y: 340, w: 300, h: 54 },
        action: () => {
          this.app.audio.playClick();
          this.app.stateManager.setState(GAME_STATES.PLAYING, { level: 1 });
        },
      },
      {
        id: 'levels',
        label: 'LEVEL SELECT',
        rect: { x: centerX - 150, y: 408, w: 300, h: 50 },
        action: () => {
          this.app.audio.playClick();
          this.app.stateManager.setState(GAME_STATES.LEVEL_SELECT);
        },
      },
      {
        id: 'instructions',
        label: 'INSTRUCTIONS',
        rect: { x: centerX - 150, y: 472, w: 300, h: 50 },
        action: () => {
          this.app.audio.playClick();
          this.showInstructions = true;
        },
      },
      {
        id: 'sound',
        label: () => `SOUND: ${this.app.audio.enabled ? 'ON' : 'OFF'}`,
        rect: { x: LOGICAL_WIDTH - 210, y: 36, w: 165, h: 42 },
        action: () => {
          this.app.audio.toggle();
        },
      },
    ];

    this.closeInstructionsRect = {
      x: centerX - 100,
      y: 525,
      w: 200,
      h: 46,
    };
  }

  enter() {
    this.elapsed = 0;
    this.showInstructions = false;
  }

  update(dt) {
    this.elapsed += dt;
    const { input, canvas } = this.app;

    if (this.showInstructions) {
      const hoveredClose = Collision.pointInRect(
        input.pointer.x,
        input.pointer.y,
        this.closeInstructionsRect
      );
      canvas.style.cursor = hoveredClose ? 'pointer' : 'default';

      if (
        input.wasKeyPressed('Escape') ||
        (input.pointer.justPressed && hoveredClose)
      ) {
        this.app.audio.playClick();
        this.showInstructions = false;
      }
      return;
    }

    if (input.wasKeyPressed('Enter') || input.wasKeyPressed('Space')) {
      this.app.audio.playClick();
      this.app.stateManager.setState(GAME_STATES.PLAYING, { level: 1 });
      return;
    }

    let anyHovered = false;
    for (const btn of this.buttons) {
      const hovered = Collision.pointInRect(input.pointer.x, input.pointer.y, btn.rect);
      if (hovered) {
        anyHovered = true;
        if (input.pointer.justPressed) {
          btn.action();
          return;
        }
      }
    }
    canvas.style.cursor = anyHovered ? 'pointer' : 'default';
  }

  render(ctx) {
    this._drawAtticScenery(ctx);
    this._drawPendulum(ctx);
    this._drawDecorativeGears(ctx);
    this._drawBlueprintElements(ctx);
    this._drawTitlePlate(ctx);
    this._drawButtons(ctx);

    if (this.showInstructions) {
      this._drawInstructionsModal(ctx);
    }
  }

  _drawAtticScenery(ctx) {
    // Warm attic wood gradient
    const bg = ctx.createLinearGradient(0, 0, 0, LOGICAL_HEIGHT);
    bg.addColorStop(0, '#160e09');
    bg.addColorStop(0.55, '#2b1a10');
    bg.addColorStop(1, '#1a0f08');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    // Attic pitched roof beams
    ctx.save();
    ctx.strokeStyle = '#3d2517';
    ctx.lineWidth = 28;
    ctx.beginPath();
    ctx.moveTo(-20, 220);
    ctx.lineTo(LOGICAL_WIDTH / 2, -20);
    ctx.lineTo(LOGICAL_WIDTH + 20, 220);
    ctx.stroke();

    // Horizontal cross-beam
    ctx.fillStyle = '#24150c';
    ctx.fillRect(0, 110, LOGICAL_WIDTH, 18);

    // Attic circular window + warm light shaft
    const winX = 180;
    const winY = 165;
    const lightGrad = ctx.createLinearGradient(winX, winY, winX + 360, LOGICAL_HEIGHT);
    lightGrad.addColorStop(0, 'rgba(240, 210, 145, 0.16)');
    lightGrad.addColorStop(1, 'rgba(240, 210, 145, 0.0)');
    ctx.fillStyle = lightGrad;
    ctx.beginPath();
    ctx.moveTo(winX - 45, winY + 20);
    ctx.lineTo(winX + 45, winY - 20);
    ctx.lineTo(winX + 420, LOGICAL_HEIGHT);
    ctx.lineTo(winX + 120, LOGICAL_HEIGHT);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.arc(winX, winY, 52, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(245, 220, 165, 0.22)';
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#3d2517';
    ctx.stroke();

    // Window mullions
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(winX - 52, winY);
    ctx.lineTo(winX + 52, winY);
    ctx.moveTo(winX, winY - 52);
    ctx.lineTo(winX, winY + 52);
    ctx.stroke();

    // Workbench surface at bottom
    ctx.fillStyle = '#22140c';
    ctx.fillRect(0, LOGICAL_HEIGHT - 84, LOGICAL_WIDTH, 84);
    ctx.fillStyle = THEME.brassDark;
    ctx.fillRect(0, LOGICAL_HEIGHT - 86, LOGICAL_WIDTH, 3);
    ctx.restore();
  }

  _drawPendulum(ctx) {
    const pivotX = LOGICAL_WIDTH / 2;
    const pivotY = 42;
    const length = 430;
    const swingAngle = Math.sin(this.elapsed * 1.6) * 0.22;
    const bobX = pivotX + Math.sin(swingAngle) * length;
    const bobY = pivotY + Math.cos(swingAngle) * length;

    ctx.save();
    // Rod
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.45)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(pivotX, pivotY);
    ctx.lineTo(bobX, bobY);
    ctx.stroke();

    // Brass bob
    const bobGrad = ctx.createRadialGradient(bobX - 10, bobY - 10, 6, bobX, bobY, 38);
    bobGrad.addColorStop(0, THEME.brassBright);
    bobGrad.addColorStop(1, THEME.brassDark);
    ctx.beginPath();
    ctx.arc(bobX, bobY, 36, 0, Math.PI * 2);
    ctx.fillStyle = bobGrad;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#3b2809';
    ctx.stroke();
    ctx.restore();
  }

  _drawDecorativeGears(ctx) {
    drawGear(ctx, 130, 520, 74, 14, this.elapsed * 0.35, 'rgba(181, 141, 51, 0.35)');
    drawGear(ctx, 224, 588, 46, 10, -this.elapsed * 0.49, 'rgba(184, 107, 58, 0.35)');
    drawGear(ctx, LOGICAL_WIDTH - 140, 510, 82, 16, -this.elapsed * 0.3, 'rgba(181, 141, 51, 0.32)');
    drawGear(ctx, LOGICAL_WIDTH - 242, 582, 48, 10, this.elapsed * 0.48, 'rgba(79, 127, 112, 0.32)');
  }

  _drawBlueprintElements(ctx) {
    // Subtle parchment blueprint sheet behind menu buttons
    const sheet = { x: LOGICAL_WIDTH / 2 - 260, y: 295, w: 520, h: 265 };
    ctx.save();
    ctx.fillStyle = 'rgba(239, 225, 196, 0.1)';
    ctx.fillRect(sheet.x, sheet.y, sheet.w, sheet.h);
    ctx.strokeStyle = 'rgba(224, 184, 76, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(sheet.x, sheet.y, sheet.w, sheet.h);

    // Corner drafting ticks
    ctx.strokeStyle = 'rgba(224, 184, 76, 0.5)';
    ctx.beginPath();
    ctx.moveTo(sheet.x - 12, sheet.y);
    ctx.lineTo(sheet.x + 12, sheet.y);
    ctx.moveTo(sheet.x, sheet.y - 12);
    ctx.lineTo(sheet.x, sheet.y + 12);
    ctx.stroke();
    ctx.restore();
  }

  _drawTitlePlate(ctx) {
    const cx = LOGICAL_WIDTH / 2;
    ctx.save();

    // Engraved brass plate behind title
    ctx.fillStyle = 'rgba(28, 18, 11, 0.85)';
    ctx.fillRect(cx - 390, 105, 780, 148);
    ctx.strokeStyle = THEME.brassMid;
    ctx.lineWidth = 3;
    ctx.strokeRect(cx - 390, 105, 780, 148);
    ctx.strokeStyle = THEME.brassDark;
    ctx.lineWidth = 1;
    ctx.strokeRect(cx - 382, 113, 764, 132);

    // Mechanical serial tag
    ctx.fillStyle = THEME.brassBright;
    ctx.font = 'bold 16px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('MODEL NO. G0665  •  HOROLOGICAL LINKAGE', cx, 138);

    // Main antique mechanical title
    ctx.fillStyle = '#0d0805';
    ctx.font = 'bold 52px Georgia, "Times New Roman", serif';
    ctx.fillText('CUCKOO PANTOGRAPH', cx + 3, 193);

    ctx.fillStyle = THEME.parchment;
    ctx.fillText('CUCKOO PANTOGRAPH', cx, 190);

    ctx.fillStyle = THEME.brassMid;
    ctx.font = 'italic 19px Georgia, serif';
    ctx.fillText('Precision Clockwork & Attic Workshop', cx, 228);
    ctx.restore();
  }

  _drawButtons(ctx) {
    const { pointer } = this.app.input;
    for (const btn of this.buttons) {
      const hovered =
        !this.showInstructions && Collision.pointInRect(pointer.x, pointer.y, btn.rect);
      const label = typeof btn.label === 'function' ? btn.label() : btn.label;

      ctx.save();
      ctx.fillStyle = hovered ? THEME.brassBright : THEME.brassMid;
      ctx.strokeStyle = hovered ? THEME.parchment : THEME.brassDark;
      ctx.lineWidth = 2.5;
      ctx.fillRect(btn.rect.x, btn.rect.y, btn.rect.w, btn.rect.h);
      ctx.strokeRect(btn.rect.x, btn.rect.y, btn.rect.w, btn.rect.h);

      ctx.fillStyle = THEME.ink;
      ctx.font = btn.id === 'sound' ? 'bold 15px Georgia, serif' : 'bold 19px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, btn.rect.x + btn.rect.w / 2, btn.rect.y + btn.rect.h / 2);
      ctx.restore();
    }
  }

  _drawInstructionsModal(ctx) {
    const cx = LOGICAL_WIDTH / 2;
    ctx.save();
    ctx.fillStyle = 'rgba(14, 9, 6, 0.8)';
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    const box = { x: cx - 320, y: 140, w: 640, h: 455 };
    ctx.fillStyle = THEME.parchment;
    ctx.fillRect(box.x, box.y, box.w, box.h);
    ctx.strokeStyle = THEME.brassDark;
    ctx.lineWidth = 4;
    ctx.strokeRect(box.x, box.y, box.w, box.h);

    ctx.fillStyle = THEME.ink;
    ctx.textAlign = 'center';
    ctx.font = 'bold 32px Georgia, serif';
    ctx.fillText('Workshop Instructions', cx, 198);

    ctx.font = '19px Georgia, serif';
    const lines = [
      '• Move the brass stylus with Arrow Keys or WASD.',
      '• Align the pantograph linkage with target chime gears.',
      '• Press Esc or P at any time to pause the escapement.',
      '• Use Level Select to inspect individual clockwork blueprints.',
    ];
    lines.forEach((line, i) => {
      ctx.fillText(line, cx, 275 + i * 48);
    });

    const hovered = Collision.pointInRect(
      this.app.input.pointer.x,
      this.app.input.pointer.y,
      this.closeInstructionsRect
    );
    ctx.fillStyle = hovered ? THEME.brassBright : THEME.brassMid;
    ctx.strokeStyle = THEME.brassDark;
    ctx.lineWidth = 2.5;
    ctx.fillRect(
      this.closeInstructionsRect.x,
      this.closeInstructionsRect.y,
      this.closeInstructionsRect.w,
      this.closeInstructionsRect.h
    );
    ctx.strokeRect(
      this.closeInstructionsRect.x,
      this.closeInstructionsRect.y,
      this.closeInstructionsRect.w,
      this.closeInstructionsRect.h
    );

    ctx.fillStyle = THEME.ink;
    ctx.font = 'bold 18px Georgia, serif';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      'CLOSE',
      this.closeInstructionsRect.x + this.closeInstructionsRect.w / 2,
      this.closeInstructionsRect.y + this.closeInstructionsRect.h / 2
    );
    ctx.restore();
  }
}
