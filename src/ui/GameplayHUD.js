import { LOGICAL_WIDTH, THEME } from '../config.js';
import { drawBrassButton } from '../rendering/WorkshopTheme.js';

export class GameplayHUD {
  render(ctx, state) {
    const {
      level,
      elapsed,
      blueprintTracer,
      pendulumChime,
      pantograph,
      temperatureCycle,
      nearbyStation,
      scaleMinusRect,
      scalePlusRect,
    } = state;

    ctx.save();

    // Top brass-framed HUD bar
    ctx.fillStyle = 'rgba(24, 14, 8, 0.88)';
    ctx.fillRect(16, 12, LOGICAL_WIDTH - 32, 68);
    ctx.strokeStyle = THEME.brassMid;
    ctx.lineWidth = 2;
    ctx.strokeRect(16, 12, LOGICAL_WIDTH - 32, 68);

    // 1. Current Level & Objective
    ctx.fillStyle = THEME.brassBright;
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(`BLUEPRINT 0${level}`, 32, 36);

    ctx.fillStyle = THEME.parchment;
    ctx.font = '13px Georgia, serif';
    ctx.fillText('Objective: Trace miniature blueprint with node T', 32, 60);

    // 2. Blueprint Completion Percentage + Progress Bar
    const barX = 360;
    const barY = 44;
    const barW = 190;
    const barH = 14;
    ctx.fillStyle = THEME.parchment;
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText(
      `Completion: ${blueprintTracer.progress}%  (Acc: ${blueprintTracer.accuracy}%)`,
      barX,
      34
    );

    ctx.fillStyle = '#140c07';
    ctx.fillRect(barX, barY, barW, barH);
    ctx.fillStyle = blueprintTracer.isOffTrack ? THEME.crimsonEnamel : THEME.verdigris;
    ctx.fillRect(barX, barY, (barW * blueprintTracer.progress) / 100, barH);
    ctx.strokeStyle = THEME.brassDark;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(barX, barY, barW, barH);

    // 3. Survival Timer (MM:SS)
    const mins = String(Math.floor(elapsed / 60)).padStart(2, '0');
    const secs = String(Math.floor(elapsed % 60)).padStart(2, '0');
    ctx.textAlign = 'center';
    ctx.fillStyle = THEME.brassBright;
    ctx.font = 'bold 13px "Courier New", monospace';
    ctx.fillText('WORKSHOP TIMER', 660, 32);
    ctx.fillStyle = THEME.parchment;
    ctx.font = 'bold 20px "Courier New", monospace';
    ctx.fillText(`${mins}:${secs}`, 660, 58);

    // 4. Pendulum Synchronization Status
    const synced = pendulumChime.inChimeWindow;
    ctx.fillStyle = synced ? THEME.verdigris : THEME.brassMid;
    ctx.fillRect(755, 24, 155, 42);
    ctx.strokeStyle = THEME.brassDark;
    ctx.strokeRect(755, 24, 155, 42);
    ctx.fillStyle = THEME.ink;
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText(synced ? 'CHIME SYNC' : 'PENDULUM', 832, 49);

    // 5. Pantograph Scale Indicator & Controls
    drawBrassButton(ctx, scaleMinusRect, '-', false);
    drawBrassButton(ctx, scalePlusRect, '+', false);
    ctx.fillStyle = THEME.parchment;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(`Scale ${pantograph.scale.toFixed(2)}x`, LOGICAL_WIDTH - 154, 45);

    // 6. Temperature Gauge
    temperatureCycle.renderGauge(ctx);

    // 7. Contextual Interaction Prompts
    const prompts = [];
    if (nearbyStation) {
      prompts.push(`[E] or Click: ${nearbyStation.active ? 'Disengage' : 'Activate'} ${nearbyStation.label}`);
    }
    if (temperatureCycle.needsRecalibration) {
      prompts.push('[R] Recalibrate Thermal Drift');
    }
    if (blueprintTracer.isOffTrack) {
      prompts.push('OFF TRACK: Return node T to blueprint line');
    }

    if (prompts.length > 0) {
      ctx.fillStyle = 'rgba(24, 14, 8, 0.85)';
      ctx.fillRect(LOGICAL_WIDTH / 2 - 220, 92, 440, 30);
      ctx.strokeStyle = THEME.brassMid;
      ctx.strokeRect(LOGICAL_WIDTH / 2 - 220, 92, 440, 30);
      ctx.fillStyle = blueprintTracer.isOffTrack ? THEME.crimsonEnamel : THEME.brassBright;
      ctx.font = 'bold 14px Georgia, serif';
      ctx.fillText(prompts[0], LOGICAL_WIDTH / 2, 112);
    }

    ctx.restore();
  }
}
