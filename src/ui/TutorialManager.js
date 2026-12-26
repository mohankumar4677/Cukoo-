import { LOGICAL_WIDTH, LOGICAL_HEIGHT, THEME } from '../config.js';

const STEPS = [
  '1/6: Use A/D or Arrow Keys to walk toward a Pantograph station.',
  '2/6: Press E (or click the station) to activate the pantograph.',
  '3/6: Drag brass node T with your mouse to see node D mirror it.',
  '4/6: Adjust pantograph scale using the + / - buttons or keys.',
  '5/6: Follow the miniature blueprint lines with node T.',
  '6/6: Complete the giant wall drawing (100% with >= 70% accuracy).',
];

export class TutorialManager {
  constructor() {
    this.step = 0;
    this.initialScale = null;
  }

  reset(initialScale) {
    this.step = 0;
    this.initialScale = initialScale;
  }

  update(state) {
    if (state.level !== 1) return;

    if (this.step === 0 && state.nearbyStation !== null) {
      this.step = 1;
    } else if (this.step === 1 && state.stations.some((s) => s.active)) {
      this.step = 2;
    } else if (this.step === 2 && state.pantograph.dragging) {
      this.step = 3;
    } else if (
      this.step === 3 &&
      this.initialScale !== null &&
      Math.abs(state.pantograph.scale - this.initialScale) > 0.05
    ) {
      this.step = 4;
    } else if (this.step === 4 && state.blueprintTracer.progress >= 25) {
      this.step = 5;
    }
  }

  render(ctx, level) {
    if (level !== 1) return;

    const text = STEPS[Math.min(this.step, STEPS.length - 1)];
    ctx.save();
    ctx.fillStyle = 'rgba(24, 14, 8, 0.86)';
    ctx.fillRect(LOGICAL_WIDTH / 2 - 290, LOGICAL_HEIGHT - 54, 580, 34);
    ctx.strokeStyle = THEME.brassMid;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(LOGICAL_WIDTH / 2 - 290, LOGICAL_HEIGHT - 54, 580, 34);

    ctx.fillStyle = THEME.parchment;
    ctx.font = '14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(text, LOGICAL_WIDTH / 2, LOGICAL_HEIGHT - 32);
    ctx.restore();
  }
}
