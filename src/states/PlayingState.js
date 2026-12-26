import { GAME_STATES, LOGICAL_WIDTH, LOGICAL_HEIGHT, THEME } from '../config.js';
import { Player } from '../entities/Player.js';
import { BlueprintTracer } from '../mechanics/BlueprintTracer.js';
import { Pantograph } from '../mechanics/Pantograph.js';
import { PendulumChime } from '../mechanics/PendulumChime.js';
import { TemperatureCycle } from '../mechanics/TemperatureCycle.js';
import { Collision } from '../physics/Collision.js';
import { AtticEnvironment } from '../rendering/AtticEnvironment.js';
import { drawBrassButton } from '../rendering/WorkshopTheme.js';

export class PlayingState {
  constructor(app) {
    this.app = app;
    this.level = 1;
    this.elapsed = 0;
    this.environment = new AtticEnvironment();
    this.player = null;
    this.stations = [];
    this.solidObjects = [];
    this.nearbyStation = null;
    this.activePantograph = null;
    this.pantograph = null;
    this.pendulumChime = null;
    this.blueprintTracer = null;
    this.temperatureCycle = null;
    this.scaleMinusRect = { x: LOGICAL_WIDTH - 240, y: 24, w: 36, h: 32 };
    this.scalePlusRect = { x: LOGICAL_WIDTH - 104, y: 24, w: 36, h: 32 };
  }

  enter(payload = {}) {
    if (payload.resume) return;

    this.level = payload.level ?? 1;
    this.elapsed = 0;
    this.nearbyStation = null;
    this.activePantograph = null;

    const floorY = LOGICAL_HEIGHT - 96;
    this.player = new Player(LOGICAL_WIDTH / 2, floorY - 26);

    this.pantograph = new Pantograph({
      anchorX: 390,
      anchorY: 430,
      scale: 1.8,
      armLength1: 230,
      armLength2: 230,
    });

    this.pendulumChime = new PendulumChime({
      pivotX: LOGICAL_WIDTH / 2,
      pivotY: 106,
      length: 145,
      speed: 1.8,
    });

    this.blueprintTracer = new BlueprintTracer(this.level, 485, 390);
    this.temperatureCycle = new TemperatureCycle();

    // Solid environmental objects (left & right mechanical workbenches)
    this.solidObjects = [
      { x: 24, y: floorY - 36, w: 126, h: 48 },
      { x: LOGICAL_WIDTH - 150, y: floorY - 36, w: 126, h: 48 },
    ];

    // Pantograph operating stations
    this.stations = [
      {
        id: 'west-station',
        label: 'West Pantograph',
        x: 220,
        y: floorY - 26,
        radius: 68,
        active: false,
        armAngle: 0,
      },
      {
        id: 'east-station',
        label: 'East Pantograph',
        x: LOGICAL_WIDTH - 220,
        y: floorY - 26,
        radius: 68,
        active: false,
        armAngle: 0,
      },
    ];
  }

  update(dt) {
    this.elapsed += dt;
    this.environment.update(dt);
    this.pendulumChime.update(dt, this.app.audio);
    this.temperatureCycle.update(dt);
    this.temperatureCycle.applyToPantograph(this.pantograph, 230);
    const { input, stateManager, canvas } = this.app;

    if (input.wasKeyPressed('KeyR') && this.temperatureCycle.needsRecalibration) {
      this.temperatureCycle.recalibrate();
      this.app.audio.playClick();
    }

    if (input.wasKeyPressed('Escape') || input.wasKeyPressed('KeyP')) {
      stateManager.setState(GAME_STATES.PAUSED);
      return;
    }

    // Update player movement & solid workbench collisions
    const bounds = { left: 24, right: LOGICAL_WIDTH - 24 };
    this.player.updateMovement(dt, input, this.solidObjects, bounds);

    // Interaction range detection
    this.nearbyStation = null;
    for (const st of this.stations) {
      const dx = Math.abs(this.player.x - st.x);
      if (dx <= st.radius) {
        this.nearbyStation = st;
        break;
      }
    }

    // Keyboard interact (E)
    if (input.wasKeyPressed('KeyE') && this.nearbyStation) {
      this._activateStation(this.nearbyStation);
    }

    // Keyboard scale adjustment (+/-)
    if (input.wasKeyPressed('Equal') || input.wasKeyPressed('NumpadAdd')) {
      this.pantograph.adjustScale(0.15);
    }
    if (input.wasKeyPressed('Minus') || input.wasKeyPressed('NumpadSubtract')) {
      this.pantograph.adjustScale(-0.15);
    }

    // Mouse interaction: drag tracing node, adjust scale, or click stations
    let hoveringInteractive = false;
    const distToTracer = Math.hypot(
      input.pointer.x - this.pantograph.tracer.x,
      input.pointer.y - this.pantograph.tracer.y
    );

    if (input.pointer.justPressed) {
      if (Collision.pointInRect(input.pointer.x, input.pointer.y, this.scaleMinusRect)) {
        this.pantograph.adjustScale(-0.15);
        this.app.audio.playClick();
      } else if (Collision.pointInRect(input.pointer.x, input.pointer.y, this.scalePlusRect)) {
        this.pantograph.adjustScale(0.15);
        this.app.audio.playClick();
      } else if (distToTracer <= 22) {
        this.pantograph.dragging = true;
      }
    }

    if (this.pantograph.dragging) {
      if (input.pointer.down) {
        this.pantograph.setTracerPosition(input.pointer.x, input.pointer.y, true);
        this.blueprintTracer.updateTrace(this.pantograph.tracer.x, this.pantograph.tracer.y, true);
        hoveringInteractive = true;
      } else {
        this.pantograph.dragging = false;
        this.blueprintTracer.updateTrace(this.pantograph.tracer.x, this.pantograph.tracer.y, false);
      }
    } else if (distToTracer <= 22) {
      hoveringInteractive = true;
    }

    if (this.blueprintTracer.completed) {
      this.app.audio.playChime();
      stateManager.setState(GAME_STATES.WIN, { level: this.level });
      return;
    }

    for (const st of this.stations) {
      const hitRect = { x: st.x - 32, y: st.y - 75, w: 64, h: 80 };
      if (Collision.pointInRect(input.pointer.x, input.pointer.y, hitRect)) {
        hoveringInteractive = true;
        if (input.pointer.justPressed && !this.pantograph.dragging) {
          if (Math.abs(this.player.x - st.x) <= st.radius) {
            this._activateStation(st);
          } else {
            this.player.moveTargetX = st.x;
          }
        }
      }
    }
    canvas.style.cursor = hoveringInteractive ? 'pointer' : 'default';

    // Animate active pantograph linkages
    for (const st of this.stations) {
      if (st.active) {
        st.armAngle += dt * 1.8;
      }
    }
  }

  _activateStation(station) {
    station.active = !station.active;
    this.activePantograph = station.active ? station : null;
    this.player.triggerInteract();
    this.app.audio.playClick();
  }

  render(ctx) {
    this.environment.render(ctx);
    this.temperatureCycle.renderEnvironmentTint(ctx);

    // Central two-node pantograph & miniature blueprint on the wall
    this.blueprintTracer.render(ctx, this.pantograph);
    this.pantograph.render(ctx);
    this.pendulumChime.render(ctx);
    this.temperatureCycle.renderGauge(ctx);

    // Render pantograph station indicators & active linkage arms
    for (const st of this.stations) {
      const isNear = this.nearbyStation === st;

      if (isNear) {
        ctx.save();
        ctx.fillStyle = THEME.ink;
        ctx.font = 'bold 15px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText(
          `[E] or Click: ${st.active ? 'Disengage' : 'Activate'} ${st.label}`,
          st.x,
          st.y - 70
        );
        ctx.restore();
      }
    }

    this.player.render(ctx);

    // Scale adjustment HUD
    drawBrassButton(ctx, this.scaleMinusRect, '-', false);
    drawBrassButton(ctx, this.scalePlusRect, '+', false);
    ctx.save();
    ctx.fillStyle = THEME.parchment;
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Scale ${this.pantograph.scale.toFixed(2)}x`, LOGICAL_WIDTH - 154, 45);
    ctx.restore();

    // Workshop HUD
    ctx.save();
    ctx.fillStyle = THEME.parchment;
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'left';
    const status = this.blueprintTracer.isOffTrack ? '  |  OFF TRACK!' : '';
    ctx.fillText(
      `Blueprint 0${this.level}  |  Progress: ${this.blueprintTracer.progress}%  |  Accuracy: ${this.blueprintTracer.accuracy}%${status}`,
      32,
      34
    );
    ctx.font = '14px Georgia, serif';
    ctx.fillStyle = THEME.brassBright;
    ctx.fillText('A/D or Arrows: Move  |  E / Mouse: Operate Pantograph  |  ESC: Pause', 32, 58);
    ctx.restore();
  }

  _drawPantographLinkage(ctx, st) {
    ctx.save();
    const ox = st.x;
    const oy = st.y - 74;
    const x1 = ox + Math.cos(st.armAngle) * 58;
    const y1 = oy - 48 + Math.sin(st.armAngle) * 28;
    const x2 = x1 + 64;
    const y2 = y1 - 36;

    ctx.strokeStyle = THEME.brassBright;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    drawGear(ctx, x1, y1, 14, 8, st.armAngle * 2, THEME.copper);
    ctx.restore();
  }
}
