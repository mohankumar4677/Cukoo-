import { GAME_STATES, LOGICAL_WIDTH, LOGICAL_HEIGHT, THEME } from '../config.js';
import { CuckooWeight } from '../entities/CuckooWeight.js';
import { Player } from '../entities/Player.js';
import { BlueprintTracer } from '../mechanics/BlueprintTracer.js';
import { Pantograph } from '../mechanics/Pantograph.js';
import { PendulumChime } from '../mechanics/PendulumChime.js';
import { TemperatureCycle } from '../mechanics/TemperatureCycle.js';
import { Collision } from '../physics/Collision.js';
import { AtticEnvironment } from '../rendering/AtticEnvironment.js';
import { VfxManager } from '../rendering/VfxManager.js';
import { GameplayHUD } from '../ui/GameplayHUD.js';
import { TutorialManager } from '../ui/TutorialManager.js';

export class PlayingState {
  constructor(app) {
    this.app = app;
    this.level = 1;
    this.elapsed = 0;
    this.environment = new AtticEnvironment();
    this.player = null;
    this.stations = [];
    this.solidObjects = [];
    this.weights = [];
    this.nearbyStation = null;
    this.activePantograph = null;
    this.pantograph = null;
    this.pendulumChime = null;
    this.blueprintTracer = null;
    this.temperatureCycle = null;
    this.hud = new GameplayHUD();
    this.tutorial = new TutorialManager();
    this.vfx = new VfxManager();
    this.timeLimit = 90;
    this.requiredAccuracy = 70;
    this.successTimer = 0;
    this.scaleMinusRect = { x: LOGICAL_WIDTH - 240, y: 24, w: 36, h: 32 };
    this.scalePlusRect = { x: LOGICAL_WIDTH - 104, y: 24, w: 36, h: 32 };
  }

  enter(payload = {}) {
    if (payload.resume) return;

    this.level = payload.level ?? 1;
    this.elapsed = 0;
    this.timeLimit = this.level === 1 ? 120 : 75;
    this.requiredAccuracy = this.level === 1 ? 70 : 80;
    this.successTimer = 0;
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
      multiNode: this.level >= 2,
    });

    this.pendulumChime = new PendulumChime({
      pivotX: LOGICAL_WIDTH / 2,
      pivotY: 106,
      length: 145,
      speed: this.level >= 2 ? 2.3 : 1.4,
    });

    this.blueprintTracer = new BlueprintTracer(
      this.level,
      485,
      390,
      this.level === 1 ? 20 : 14
    );
    this.temperatureCycle = new TemperatureCycle(this.level === 1 ? 0.15 : 0.55);
    this.tutorial.reset(this.pantograph.scale);

    // Solid environmental objects (left & right mechanical workbenches)
    this.solidObjects = [
      { x: 24, y: floorY - 36, w: 126, h: 48 },
      { x: LOGICAL_WIDTH - 150, y: floorY - 36, w: 126, h: 48 },
    ];

    // Active unsynchronized cuckoo weights for Level 2+
    this.weights =
      this.level >= 2
        ? [
            new CuckooWeight({ x: 330, speed: 1.45, phaseOffset: 0.4 }),
            new CuckooWeight({ x: LOGICAL_WIDTH - 330, speed: 1.85, phaseOffset: 2.3 }),
          ]
        : [];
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

    if (this.level >= 2) {
      this.stations.push({
        id: 'center-station',
        label: 'Center Escapement',
        x: LOGICAL_WIDTH / 2,
        y: floorY - 26,
        radius: 68,
        active: false,
        armAngle: 0,
      });
    }
  }

  update(dt) {
    if (this.successTimer > 0) {
      this.successTimer -= dt;
      this.environment.update(dt);
      this.pendulumChime.update(dt, null);
      if (this.successTimer <= 0) {
        const timeBonus = Math.max(0, Math.round((this.timeLimit - this.elapsed) * 15));
        const score = Math.round(this.blueprintTracer.accuracy * 10 + timeBonus);
        this.app.stateManager.setState(GAME_STATES.WIN, {
          level: this.level,
          accuracy: this.blueprintTracer.accuracy,
          elapsed: this.elapsed,
          score,
        });
      }
      return;
    }

    this.elapsed += dt;
    this.environment.update(dt);
    this.vfx.update(dt);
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

    // Update unsynchronized cuckoo weights & route-blocking collisions
    const activeSolids = [...this.solidObjects];
    for (const w of this.weights) {
      w.update(dt);
      if (w.isBlocking) {
        const wb = w.getBounds();
        activeSolids.push({ x: wb.left, y: wb.top, w: wb.width, h: wb.height });
        if (Collision.aabb(this.player, w)) {
          w.triggerImpact();
          this.app.audio.playCollision();
          this.vfx.triggerShake(7, 0.22);
          this.vfx.spawnSparks(this.player.x, this.player.y, 14, THEME.crimsonEnamel);
          // Knockback & minor time pressure instead of instant failure
          this.player.x += this.player.x < w.x ? -28 : 28;
          this.elapsed += 1.5;
        }
      }
    }

    // Update player movement & solid workbench/weight collisions
    const bounds = { left: 24, right: LOGICAL_WIDTH - 24 };
    this.player.updateMovement(dt, input, activeSolids, bounds);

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
    const distToTracer2 = this.pantograph.multiNode
      ? Math.hypot(
          input.pointer.x - this.pantograph.tracer2.x,
          input.pointer.y - this.pantograph.tracer2.y
        )
      : Infinity;

    if (input.pointer.justPressed) {
      if (Collision.pointInRect(input.pointer.x, input.pointer.y, this.scaleMinusRect)) {
        this.pantograph.adjustScale(-0.15);
        this.app.audio.playClick();
      } else if (Collision.pointInRect(input.pointer.x, input.pointer.y, this.scalePlusRect)) {
        this.pantograph.adjustScale(0.15);
        this.app.audio.playClick();
      } else if (distToTracer <= 22) {
        this.pantograph.dragging = true;
        this.pantograph.activeDragNode = 1;
      } else if (distToTracer2 <= 22) {
        this.pantograph.dragging = true;
        this.pantograph.activeDragNode = 2;
      }
    }

    if (this.pantograph.dragging) {
      if (input.pointer.down) {
        this.pantograph.setTracerPosition(
          input.pointer.x,
          input.pointer.y,
          true,
          this.pantograph.activeDragNode
        );
        this.blueprintTracer.updateTrace(this.pantograph.tracer.x, this.pantograph.tracer.y, true);
        hoveringInteractive = true;
      } else {
        this.pantograph.dragging = false;
        this.blueprintTracer.updateTrace(this.pantograph.tracer.x, this.pantograph.tracer.y, false);
      }
    } else if (distToTracer <= 22 || distToTracer2 <= 22) {
      hoveringInteractive = true;
    }

    if (this.elapsed >= this.timeLimit) {
      stateManager.setState(GAME_STATES.GAME_OVER, { level: this.level });
      return;
    }

    if (
      this.blueprintTracer.totalTraceTicks > 40 &&
      this.blueprintTracer.accuracy < 40
    ) {
      stateManager.setState(GAME_STATES.GAME_OVER, { level: this.level });
      return;
    }

    if (this.blueprintTracer.completed) {
      if (this.blueprintTracer.accuracy >= this.requiredAccuracy) {
        this.app.audio.playVictory();
        this.vfx.spawnSparks(LOGICAL_WIDTH / 2, 340, 28, THEME.verdigris);
        this.successTimer = 1.4;
      } else {
        this.app.audio.playFailure();
        stateManager.setState(GAME_STATES.GAME_OVER, { level: this.level });
      }
      return;
    }

    this.tutorial.update(this);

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

    // Time-sensitive chime-window bonus: recover 2s on synchronized activation
    if (station.active && this.pendulumChime.inChimeWindow) {
      this.elapsed = Math.max(0, this.elapsed - 2);
      this.app.audio.playChime();
    } else {
      this.app.audio.playClick();
    }
  }

  render(ctx) {
    ctx.save();
    this.vfx.applyShake(ctx);
    this.environment.render(ctx);
    this.temperatureCycle.renderEnvironmentTint(ctx);

    // Central two-node pantograph & miniature blueprint on the wall
    this.blueprintTracer.render(ctx, this.pantograph);
    this.pantograph.render(ctx);
    this.pendulumChime.render(ctx);

    for (const w of this.weights) {
      w.render(ctx);
      if (w.isWarning && Math.abs(this.player.x - w.x) < 75) {
        ctx.save();
        ctx.fillStyle = THEME.crimsonEnamel;
        ctx.font = 'bold 14px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('REPOSITION!', this.player.x, this.player.y - 46);
        ctx.restore();
      }
    }

    this.player.render(ctx);
    this.vfx.render(ctx);
    ctx.restore();

    this.hud.render(ctx, this);
    this.tutorial.render(ctx, this.level);

    // Completed blueprint illumination & success animation
    if (this.successTimer > 0) {
      const pulse = Math.sin((1.4 - this.successTimer) * Math.PI);
      ctx.save();
      ctx.fillStyle = `rgba(224, 184, 76, ${(pulse * 0.22).toFixed(3)})`;
      ctx.fillRect(170, 122, LOGICAL_WIDTH - 340, 445);
      ctx.fillStyle = THEME.verdigris;
      ctx.font = 'bold 34px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('BLUEPRINT ILLUMINATED!', LOGICAL_WIDTH / 2, 340);
      ctx.restore();
    }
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
