(() => {
  'use strict';
  // --- src/config.js ---
const LOGICAL_WIDTH = 1280;
const LOGICAL_HEIGHT = 720;

const MAX_DELTA_TIME = 0.05; // Clamp dt to 50ms to prevent physics jumps

const GAME_STATES = Object.freeze({
  MENU: 'MENU',
  LEVEL_SELECT: 'LEVEL_SELECT',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  WIN: 'WIN',
  GAME_OVER: 'GAME_OVER',
});

const THEME = Object.freeze({
  walnutDark: '#19100a',
  walnutMid: '#2a1b12',
  mahogany: '#3d2416',
  parchment: '#efe1c4',
  parchmentShadow: '#d8c39b',
  brassBright: '#e0b84c',
  brassMid: '#b58d33',
  brassDark: '#6e521b',
  copper: '#b86b3a',
  verdigris: '#4f7f70',
  crimsonEnamel: '#9b2d27',
  ink: '#221710',
  gridLine: 'rgba(110, 82, 27, 0.16)',
});

  // --- src/core/AudioManager.js ---
class AudioManager {
  constructor() {
    this.enabled = true;
    this.ctx = null;
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.enabled) {
      this.playClick();
    }
    return this.enabled;
  }

  _ensureContext() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  playClick() {
    if (!this.enabled) return;
    this._ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.06);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.065);
  }

  playTick() {
    if (!this.enabled) return;
    this._ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(980, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.025);

    gain.gain.setValueAtTime(0.03, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.03);
  }

  playChime() {
    if (!this.enabled) return;
    this._ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const freqs = [523.25, 1046.5]; // C5 + C6 bell harmonic
    for (let i = 0; i < freqs.length; i++) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freqs[i], now);

      gain.gain.setValueAtTime(i === 0 ? 0.09 : 0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.46);
    }
  }

  playGearTurn() {
    if (!this.enabled) return;
    this._ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(90, now + 0.05);
    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  playCollision() {
    if (!this.enabled) return;
    this._ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.16);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  playVictory() {
    if (!this.enabled) return;
    this._ensureContext();
    if (!this.ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    const now = this.ctx.currentTime;
    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.09);
      gain.gain.setValueAtTime(0.08, now + idx * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.35);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 0.36);
    });
  }

  playFailure() {
    if (!this.enabled) return;
    this._ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(75, now + 0.4);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.42);
  }
}

  // --- src/core/GameLoop.js ---

class GameLoop {
  /**
   * @param {(dt: number) => void} updateFn
   * @param {() => void} renderFn
   */
  constructor(updateFn, renderFn) {
    this.updateFn = updateFn;
    this.renderFn = renderFn;
    this.rafId = null;
    this.lastTimestamp = 0;
    this.running = false;
    this.fps = 0;
    this._frameCount = 0;
    this._fpsTimer = 0;
    this._tick = this._tick.bind(this);
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.lastTimestamp = performance.now();
    this.rafId = requestAnimationFrame(this._tick);
  }

  stop() {
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  _tick(timestamp) {
    if (!this.running) return;

    const rawDt = (timestamp - this.lastTimestamp) / 1000;
    this.lastTimestamp = timestamp;
    const dt = Math.min(Math.max(rawDt, 0), MAX_DELTA_TIME);

    this._frameCount += 1;
    this._fpsTimer += rawDt;
    if (this._fpsTimer >= 0.5) {
      this.fps = Math.round(this._frameCount / this._fpsTimer);
      this._frameCount = 0;
      this._fpsTimer = 0;
    }

    this.updateFn(dt);
    this.renderFn();

    this.rafId = requestAnimationFrame(this._tick);
  }
}

  // --- src/core/InputManager.js ---

class InputManager {
  /**
   * @param {HTMLCanvasElement} canvas
   */
  constructor(canvas) {
    this.canvas = canvas;
    this.keysDown = new Set();
    this.keysPressed = new Set();
    this.pointer = {
      x: LOGICAL_WIDTH / 2,
      y: LOGICAL_HEIGHT / 2,
      down: false,
      justPressed: false,
    };

    this._onKeyDown = (e) => {
      if (!this.keysDown.has(e.code)) {
        this.keysPressed.add(e.code);
      }
      this.keysDown.add(e.code);
    };

    this._onKeyUp = (e) => {
      this.keysDown.delete(e.code);
    };

    this._onPointerMove = (e) => {
      this._updatePointerCoords(e);
    };

    this._onPointerDown = (e) => {
      this._updatePointerCoords(e);
      this.pointer.down = true;
      this.pointer.justPressed = true;
    };

    this._onPointerUp = (e) => {
      this._updatePointerCoords(e);
      this.pointer.down = false;
    };

    this._onBlur = () => {
      this.keysDown.clear();
      this.keysPressed.clear();
      this.pointer.down = false;
      this.pointer.justPressed = false;
    };

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('blur', this._onBlur);
    canvas.addEventListener('pointermove', this._onPointerMove);
    canvas.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointerup', this._onPointerUp);
  }

  _updatePointerCoords(e) {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * LOGICAL_WIDTH;
    this.pointer.y = ((e.clientY - rect.top) / rect.height) * LOGICAL_HEIGHT;
  }

  isKeyDown(code) {
    return this.keysDown.has(code);
  }

  wasKeyPressed(code) {
    return this.keysPressed.has(code);
  }

  endFrame() {
    this.keysPressed.clear();
    this.pointer.justPressed = false;
  }

  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    window.removeEventListener('blur', this._onBlur);
    this.canvas.removeEventListener('pointermove', this._onPointerMove);
    this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    window.removeEventListener('pointerup', this._onPointerUp);
  }
}

  // --- src/core/StateManager.js ---
class StateManager {
  constructor(context) {
    this.context = context;
    this.states = new Map();
    this.currentStateName = null;
    this.currentState = null;

    // Smooth fade transition state
    this.transitioning = false;
    this.transitionPhase = 'out'; // 'out' | 'in'
    this.transitionAlpha = 0;
    this.transitionSpeed = 4.5; // ~0.22s per half-fade
    this.pendingState = null;
    this.pendingPayload = {};
  }

  /**
   * Register a state handler under one of GAME_STATES.
   * @param {string} name
   * @param {object} stateInstance
   */
  register(name, stateInstance) {
    this.states.set(name, stateInstance);
  }

  /**
   * Transition to a registered state with a smooth fade.
   * @param {string} name
   * @param {object} [payload]
   */
  setState(name, payload = {}) {
    if (!this.states.has(name)) {
      throw new Error(`State "${name}" is not registered.`);
    }

    // Immediate switch on initial boot
    if (!this.currentState) {
      this._applyState(name, payload);
      return;
    }

    this.pendingState = name;
    this.pendingPayload = payload;
    this.transitioning = true;
    this.transitionPhase = 'out';
  }

  _applyState(name, payload) {
    if (this.currentState && typeof this.currentState.exit === 'function') {
      this.currentState.exit();
    }
    if (this.context && this.context.input) {
      this.context.input.endFrame();
    }
    this.currentStateName = name;
    this.currentState = this.states.get(name);
    if (typeof this.currentState.enter === 'function') {
      this.currentState.enter(payload);
    }
  }

  update(dt) {
    if (this.transitioning) {
      if (this.transitionPhase === 'out') {
        this.transitionAlpha += dt * this.transitionSpeed;
        if (this.transitionAlpha >= 1) {
          this.transitionAlpha = 1;
          this._applyState(this.pendingState, this.pendingPayload);
          this.pendingState = null;
          this.pendingPayload = {};
          this.transitionPhase = 'in';
        }
      } else {
        this.transitionAlpha -= dt * this.transitionSpeed;
        if (this.transitionAlpha <= 0) {
          this.transitionAlpha = 0;
          this.transitioning = false;
        }
      }
      return;
    }

    if (this.currentState && typeof this.currentState.update === 'function') {
      this.currentState.update(dt);
    }
  }

  render(ctx) {
    if (this.currentState && typeof this.currentState.render === 'function') {
      this.currentState.render(ctx);
    }

    if (this.transitioning && this.transitionAlpha > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(18, 11, 7, ${this.transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      ctx.restore();
    }
  }
}

  // --- src/physics/Collision.js ---
const Collision = {
  /**
   * Axis-aligned bounding box overlap test.
   */
  aabb(a, b) {
    const ba = a.getBounds ? a.getBounds() : a;
    const bb = b.getBounds ? b.getBounds() : b;
    return (
      ba.left < bb.right &&
      ba.right > bb.left &&
      ba.top < bb.bottom &&
      ba.bottom > bb.top
    );
  },

  /**
   * Circle-to-circle overlap test.
   */
  circleCircle(a, b) {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    const r = a.radius + b.radius;
    return dx * dx + dy * dy <= r * r;
  },

  /**
   * Circle-to-AABB overlap test.
   */
  circleAabb(circle, rect) {
    const b = rect.getBounds ? rect.getBounds() : rect;
    const closestX = Math.max(b.left, Math.min(circle.x, b.right));
    const closestY = Math.max(b.top, Math.min(circle.y, b.bottom));
    const dx = circle.x - closestX;
    const dy = circle.y - closestY;
    return dx * dx + dy * dy <= circle.radius * circle.radius;
  },

  /**
   * Point-in-rectangle test (for UI buttons / hitboxes).
   */
  pointInRect(px, py, rect) {
    return (
      px >= rect.x &&
      px <= rect.x + rect.w &&
      py >= rect.y &&
      py <= rect.y + rect.h
    );
  },
};

  // --- src/entities/Entity.js ---
class Entity {
  /**
   * @param {object} [options]
   */
  constructor({
    x = 0,
    y = 0,
    vx = 0,
    vy = 0,
    width = 32,
    height = 32,
    radius = 16,
    tag = 'entity',
  } = {}) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.width = width;
    this.height = height;
    this.radius = radius;
    this.tag = tag;
    this.active = true;
  }

  /**
   * Advance entity state using delta time (seconds).
   * @param {number} dt
   */
  update(dt) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
  }

  /**
   * @param {CanvasRenderingContext2D} _ctx
   */
  render(_ctx) {}

  /**
   * Axis-aligned bounding box centered on (x, y).
   */
  getBounds() {
    return {
      left: this.x - this.width / 2,
      right: this.x + this.width / 2,
      top: this.y - this.height / 2,
      bottom: this.y + this.height / 2,
      width: this.width,
      height: this.height,
    };
  }
}

  // --- src/entities/Player.js ---

const PLAYER_ANIM = Object.freeze({
  IDLE: 'IDLE',
  WALK: 'WALK',
  INTERACT: 'INTERACT',
});

class Player extends Entity {
  constructor(x, y) {
    super({
      x,
      y,
      width: 36,
      height: 54,
      radius: 22,
      tag: 'player',
    });
    this.speed = 260;
    this.facing = 1; // 1 = right, -1 = left
    this.animState = PLAYER_ANIM.IDLE;
    this.animTime = 0;
    this.interactTimer = 0;
    this.moveTargetX = null;
  }

  triggerInteract() {
    this.animState = PLAYER_ANIM.INTERACT;
    this.interactTimer = 0.35;
  }

  updateMovement(dt, input, solidRects, bounds) {
    this.animTime += dt;

    if (this.interactTimer > 0) {
      this.interactTimer -= dt;
      if (this.interactTimer <= 0) {
        this.animState = PLAYER_ANIM.IDLE;
      }
    }

    let dx = 0;
    if (input.isKeyDown('ArrowLeft') || input.isKeyDown('KeyA')) dx -= 1;
    if (input.isKeyDown('ArrowRight') || input.isKeyDown('KeyD')) dx += 1;

    // Manual keyboard input cancels click-to-move
    if (dx !== 0) {
      this.moveTargetX = null;
    } else if (this.moveTargetX !== null) {
      const diff = this.moveTargetX - this.x;
      if (Math.abs(diff) > 6) {
        dx = Math.sign(diff);
      } else {
        this.x = this.moveTargetX;
        this.moveTargetX = null;
      }
    }

    this.vx = dx * this.speed;
    if (dx !== 0) {
      this.facing = Math.sign(dx);
      if (this.interactTimer <= 0) {
        this.animState = PLAYER_ANIM.WALK;
      }
    } else if (this.interactTimer <= 0) {
      this.animState = PLAYER_ANIM.IDLE;
    }

    // Apply horizontal movement and resolve solid AABB collisions
    this.x += this.vx * dt;
    this.x = Math.max(bounds.left + this.width / 2, Math.min(bounds.right - this.width / 2, this.x));

    for (const solid of solidRects) {
      const b = this.getBounds();
      if (
        b.left < solid.x + solid.w &&
        b.right > solid.x &&
        b.top < solid.y + solid.h &&
        b.bottom > solid.y
      ) {
        if (this.vx > 0) {
          this.x = solid.x - this.width / 2;
        } else if (this.vx < 0) {
          this.x = solid.x + solid.w + this.width / 2;
        }
        this.moveTargetX = null;
      }
    }
  }

  render(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.scale(this.facing, 1);

    const bob =
      this.animState === PLAYER_ANIM.WALK
        ? Math.abs(Math.sin(this.animTime * 12)) * -4
        : Math.sin(this.animTime * 3) * 1.5;

    ctx.translate(0, bob);

    // Legs
    const stride = this.animState === PLAYER_ANIM.WALK ? Math.sin(this.animTime * 12) * 7 : 0;
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-6, 10);
    ctx.lineTo(-6 + stride, 26);
    ctx.moveTo(6, 10);
    ctx.lineTo(6 - stride, 26);
    ctx.stroke();

    // Coat / torso
    ctx.fillStyle = THEME.mahogany;
    ctx.strokeStyle = THEME.brassDark;
    ctx.lineWidth = 2;
    ctx.fillRect(-13, -14, 26, 26);
    ctx.strokeRect(-13, -14, 26, 26);

    // Brass apron buckle
    ctx.fillStyle = THEME.brassBright;
    ctx.fillRect(-4, -4, 8, 8);

    // Head
    ctx.beginPath();
    ctx.arc(0, -24, 11, 0, Math.PI * 2);
    ctx.fillStyle = THEME.parchment;
    ctx.fill();
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Clockmaker monocle / goggles
    ctx.beginPath();
    ctx.arc(4, -25, 4, 0, Math.PI * 2);
    ctx.fillStyle = THEME.brassBright;
    ctx.fill();

    // Arm (reaches out during INTERACT)
    ctx.strokeStyle = THEME.brassMid;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(4, -8);
    if (this.animState === PLAYER_ANIM.INTERACT) {
      ctx.lineTo(24, -14);
    } else {
      ctx.lineTo(12, 4);
    }
    ctx.stroke();

    ctx.restore();
  }
}

  // --- src/entities/CuckooWeight.js ---

class CuckooWeight extends Entity {
  /**
   * Unsynchronized hanging cuckoo weight that blocks routes on its cycle.
   */
  constructor({ x, topY = 106, bottomY = 588, speed = 1.35, phaseOffset = 0 }) {
    super({
      x,
      y: topY + 80,
      width: 34,
      height: 54,
      radius: 22,
      tag: 'cuckoo-weight',
    });
    this.topY = topY;
    this.bottomY = bottomY;
    this.speed = speed;
    this.phase = phaseOffset;
    this.isBlocking = false;
    this.isWarning = false;
    this.impactFlash = 0;
  }

  update(dt) {
    this.phase += dt * this.speed;
    // Smooth 0..1 vertical cycle
    const t = (Math.sin(this.phase) + 1) * 0.5;
    this.y = this.topY + 60 + t * (this.bottomY - (this.topY + 60));

    this.isBlocking = t > 0.72;
    this.isWarning = !this.isBlocking && Math.cos(this.phase) > 0 && t > 0.48;

    if (this.impactFlash > 0) {
      this.impactFlash = Math.max(0, this.impactFlash - dt * 3);
    }
  }

  triggerImpact() {
    this.impactFlash = 1.0;
  }

  render(ctx) {
    ctx.save();

    // Suspension chain
    ctx.strokeStyle = THEME.brassDark;
    ctx.lineWidth = 3;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(this.x, this.topY);
    ctx.lineTo(this.x, this.y - this.height / 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Warning indicator when descending toward floor
    if (this.isWarning) {
      ctx.fillStyle = THEME.crimsonEnamel;
      ctx.font = 'bold 16px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('â–¼', this.x, this.y - this.height / 2 - 12);
    }

    // Pine-cone / cast-brass cuckoo weight body
    const b = this.getBounds();
    ctx.fillStyle =
      this.impactFlash > 0
        ? THEME.crimsonEnamel
        : this.isBlocking
          ? '#4a3222'
          : '#2d1e14';
    ctx.strokeStyle = this.isBlocking ? THEME.brassBright : THEME.brassMid;
    ctx.lineWidth = 2.5;
    ctx.fillRect(b.left, b.top, b.width, b.height);
    ctx.strokeRect(b.left, b.top, b.width, b.height);

    // Synchronization status dot
    ctx.beginPath();
    ctx.arc(this.x, this.y, 6, 0, Math.PI * 2);
    ctx.fillStyle = this.isBlocking
      ? THEME.crimsonEnamel
      : this.isWarning
        ? THEME.brassBright
        : THEME.verdigris;
    ctx.fill();

    ctx.restore();
  }
}

  // --- src/rendering/WorkshopTheme.js ---

/**
 * Draw the antique clockmaker workshop backdrop:
 * aged parchment drafting surface, walnut border, brass rivets, and subtle gear motif.
 */
function drawWorkshopBackdrop(ctx, timeSeconds = 0) {
  // Outer walnut bench
  ctx.fillStyle = THEME.walnutDark;
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  // Inner parchment drafting sheet
  const margin = 28;
  const sheetW = LOGICAL_WIDTH - margin * 2;
  const sheetH = LOGICAL_HEIGHT - margin * 2;

  const grad = ctx.createRadialGradient(
    LOGICAL_WIDTH / 2,
    LOGICAL_HEIGHT / 2,
    80,
    LOGICAL_WIDTH / 2,
    LOGICAL_HEIGHT / 2,
    LOGICAL_WIDTH * 0.65
  );
  grad.addColorStop(0, THEME.parchment);
  grad.addColorStop(1, THEME.parchmentShadow);

  ctx.fillStyle = grad;
  ctx.fillRect(margin, margin, sheetW, sheetH);

  // Blueprint / horology grid
  ctx.save();
  ctx.strokeStyle = THEME.gridLine;
  ctx.lineWidth = 1;
  const step = 40;
  for (let x = margin + step; x < LOGICAL_WIDTH - margin; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, margin);
    ctx.lineTo(x, LOGICAL_HEIGHT - margin);
    ctx.stroke();
  }
  for (let y = margin + step; y < LOGICAL_HEIGHT - margin; y += step) {
    ctx.beginPath();
    ctx.moveTo(margin, y);
    ctx.lineTo(LOGICAL_WIDTH - margin, y);
    ctx.stroke();
  }
  ctx.restore();

  // Subtle rotating watermark gear in the corner
  drawGear(ctx, LOGICAL_WIDTH - 110, LOGICAL_HEIGHT - 110, 56, 12, timeSeconds * 0.25, 'rgba(110, 82, 27, 0.14)');
  drawGear(ctx, 110, 110, 42, 10, -timeSeconds * 0.35, 'rgba(110, 82, 27, 0.12)');

  // Brass frame & corner rivets
  ctx.strokeStyle = THEME.brassDark;
  ctx.lineWidth = 4;
  ctx.strokeRect(margin, margin, sheetW, sheetH);

  ctx.strokeStyle = THEME.brassBright;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(margin + 6, margin + 6, sheetW - 12, sheetH - 12);

  const rivetOffset = margin + 16;
  const rivets = [
    [rivetOffset, rivetOffset],
    [LOGICAL_WIDTH - rivetOffset, rivetOffset],
    [rivetOffset, LOGICAL_HEIGHT - rivetOffset],
    [LOGICAL_WIDTH - rivetOffset, LOGICAL_HEIGHT - rivetOffset],
  ];
  for (const [rx, ry] of rivets) {
    ctx.beginPath();
    ctx.arc(rx, ry, 5, 0, Math.PI * 2);
    ctx.fillStyle = THEME.brassMid;
    ctx.fill();
    ctx.strokeStyle = THEME.brassDark;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

function drawGear(ctx, cx, cy, radius, teeth, angle, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.fillStyle = color;

  const innerR = radius * 0.78;
  const outerR = radius;
  const step = (Math.PI * 2) / (teeth * 2);

  ctx.beginPath();
  for (let i = 0; i < teeth * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = i * step;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.28, 0, Math.PI * 2);
  ctx.fillStyle = THEME.parchment;
  ctx.fill();
  ctx.restore();
}

function drawBrassButton(ctx, rect, label, hovered = false) {
  ctx.save();
  ctx.fillStyle = hovered ? THEME.brassBright : THEME.brassMid;
  ctx.strokeStyle = THEME.brassDark;
  ctx.lineWidth = 2.5;

  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);

  ctx.fillStyle = THEME.ink;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2);
  ctx.restore();
}

  // --- src/rendering/AtticEnvironment.js ---

class AtticEnvironment {
  constructor() {
    this.elapsed = 0;
    this.dust = Array.from({ length: 38 }, () => this._spawnDust());
  }

  _spawnDust() {
    return {
      x: Math.random() * LOGICAL_WIDTH,
      y: Math.random() * LOGICAL_HEIGHT,
      r: 1 + Math.random() * 2.2,
      vx: 6 + Math.random() * 12,
      vy: -4 - Math.random() * 10,
      alpha: 0.15 + Math.random() * 0.35,
    };
  }

  update(dt) {
    this.elapsed += dt;
    for (const p of this.dust) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.x > LOGICAL_WIDTH + 10) p.x = -10;
      if (p.y < -10) p.y = LOGICAL_HEIGHT + 10;
    }
  }

  render(ctx) {
    this._drawWallsAndCeiling(ctx);
    this._drawGiantBlueprintWall(ctx);
    this._drawPendulumSuspensionPoints(ctx);
    this._drawAntiqueClockDecorations(ctx);
    this._drawWoodenFloorAndWorkbenches(ctx);
    this._drawPantographStations(ctx);
    this._drawWarmLightingAndShadows(ctx);
    this._drawAmbientDust(ctx);
  }

  _drawWallsAndCeiling(ctx) {
    // Attic timber back wall
    const wallGrad = ctx.createLinearGradient(0, 0, 0, LOGICAL_HEIGHT);
    wallGrad.addColorStop(0, '#1c110a');
    wallGrad.addColorStop(0.65, '#2b1a10');
    wallGrad.addColorStop(1, '#180e08');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    // Vertical wooden wall planks
    ctx.save();
    ctx.strokeStyle = 'rgba(12, 7, 4, 0.45)';
    ctx.lineWidth = 2;
    for (let x = 64; x < LOGICAL_WIDTH; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, LOGICAL_HEIGHT - 96);
      ctx.stroke();
    }

    // Carved attic pitched rafters
    ctx.strokeStyle = '#3c2415';
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.moveTo(-10, 165);
    ctx.lineTo(LOGICAL_WIDTH / 2, -15);
    ctx.lineTo(LOGICAL_WIDTH + 10, 165);
    ctx.stroke();

    // Upper horizontal tie-beam
    ctx.fillStyle = '#24150c';
    ctx.fillRect(0, 88, LOGICAL_WIDTH, 18);
    ctx.strokeStyle = '#4a2d1b';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 88, LOGICAL_WIDTH, 18);
    ctx.restore();
  }

  _drawGiantBlueprintWall(ctx) {
    const bx = 170;
    const by = 122;
    const bw = LOGICAL_WIDTH - 340;
    const bh = 445;

    ctx.save();
    // Wooden frame around blueprint tracing wall
    ctx.fillStyle = '#3a2214';
    ctx.fillRect(bx - 12, by - 12, bw + 24, bh + 24);
    ctx.strokeStyle = THEME.brassDark;
    ctx.lineWidth = 3;
    ctx.strokeRect(bx - 12, by - 12, bw + 24, bh + 24);

    // Aged parchment tracing surface
    const grad = ctx.createRadialGradient(
      LOGICAL_WIDTH / 2,
      by + bh / 2,
      60,
      LOGICAL_WIDTH / 2,
      by + bh / 2,
      bw * 0.65
    );
    grad.addColorStop(0, THEME.parchment);
    grad.addColorStop(1, THEME.parchmentShadow);
    ctx.fillStyle = grad;
    ctx.fillRect(bx, by, bw, bh);

    // Fine drafting grid
    ctx.strokeStyle = 'rgba(110, 82, 27, 0.16)';
    ctx.lineWidth = 1;
    for (let x = bx + 40; x < bx + bw; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, by);
      ctx.lineTo(x, by + bh);
      ctx.stroke();
    }
    for (let y = by + 40; y < by + bh; y += 40) {
      ctx.beginPath();
      ctx.moveTo(bx, y);
      ctx.lineTo(bx + bw, y);
      ctx.stroke();
    }

    // Giant blueprint compass arcs & linkage guide lines
    ctx.strokeStyle = 'rgba(79, 127, 112, 0.28)';
    ctx.setLineDash([8, 6]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(LOGICAL_WIDTH / 2, by + bh / 2, 150, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(LOGICAL_WIDTH / 2, by + bh / 2, 230, -0.5, Math.PI + 0.5);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  _drawPendulumSuspensionPoints(ctx) {
    const anchors = [280, LOGICAL_WIDTH / 2, LOGICAL_WIDTH - 280];
    ctx.save();
    for (let i = 0; i < anchors.length; i++) {
      const ax = anchors[i];
      const ay = 106;

      // Brass suspension bracket
      ctx.fillStyle = THEME.brassMid;
      ctx.strokeStyle = THEME.brassDark;
      ctx.lineWidth = 2;
      ctx.fillRect(ax - 12, ay - 8, 24, 14);
      ctx.strokeRect(ax - 12, ay - 8, 24, 14);

      // Subtle idle pendulum on side anchors
      if (i !== 1) {
        const angle = Math.sin(this.elapsed * 1.4 + i) * 0.12;
        const len = 62;
        const bx = ax + Math.sin(angle) * len;
        const by = ay + Math.cos(angle) * len;
        ctx.strokeStyle = 'rgba(212, 175, 55, 0.55)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(ax, ay + 6);
        ctx.lineTo(bx, by);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(bx, by, 8, 0, Math.PI * 2);
        ctx.fillStyle = THEME.brassBright;
        ctx.fill();
      }
    }
    ctx.restore();
  }

  _drawAntiqueClockDecorations(ctx) {
    ctx.save();
    // Left wall: antique regulator clock dial
    const lx = 86;
    const ly = 260;
    ctx.beginPath();
    ctx.arc(lx, ly, 44, 0, Math.PI * 2);
    ctx.fillStyle = THEME.parchment;
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = THEME.brassDark;
    ctx.stroke();

    // Clock hands
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(lx + Math.cos(this.elapsed * 0.2) * 24, ly + Math.sin(this.elapsed * 0.2) * 24);
    ctx.moveTo(lx, ly);
    ctx.lineTo(lx + Math.cos(this.elapsed * 1.2) * 32, ly + Math.sin(this.elapsed * 1.2) * 32);
    ctx.stroke();

    // Right wall: decorative interlocking gears
    drawGear(ctx, LOGICAL_WIDTH - 86, 240, 42, 10, this.elapsed * 0.4, 'rgba(181, 141, 51, 0.55)');
    drawGear(ctx, LOGICAL_WIDTH - 54, 302, 28, 8, -this.elapsed * 0.6, 'rgba(184, 107, 58, 0.55)');
    ctx.restore();
  }

  _drawWoodenFloorAndWorkbenches(ctx) {
    const floorY = LOGICAL_HEIGHT - 96;
    ctx.save();
    // Wooden plank floor
    ctx.fillStyle = '#1b1009';
    ctx.fillRect(0, floorY, LOGICAL_WIDTH, 96);

    ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.lineWidth = 2;
    for (let y = floorY + 24; y < LOGICAL_HEIGHT; y += 24) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(LOGICAL_WIDTH, y);
      ctx.stroke();
    }

    // Left & right mechanical workbenches
    const benches = [
      { x: 24, y: floorY - 36, w: 126, h: 48 },
      { x: LOGICAL_WIDTH - 150, y: floorY - 36, w: 126, h: 48 },
    ];
    for (const b of benches) {
      ctx.fillStyle = '#3b2314';
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.strokeStyle = '#140b06';
      ctx.lineWidth = 2;
      ctx.strokeRect(b.x, b.y, b.w, b.h);

      // Brass bench trim
      ctx.fillStyle = THEME.brassDark;
      ctx.fillRect(b.x, b.y, b.w, 5);
    }
    ctx.restore();
  }

  _drawPantographStations(ctx) {
    const stations = [
      { x: 220, y: 520 },
      { x: LOGICAL_WIDTH - 220, y: 520 },
    ];
    ctx.save();
    for (const s of stations) {
      ctx.beginPath();
      ctx.arc(s.x, s.y, 16, 0, Math.PI * 2);
      ctx.fillStyle = THEME.brassMid;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = THEME.brassDark;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(s.x, s.y, 6, 0, Math.PI * 2);
      ctx.fillStyle = THEME.ink;
      ctx.fill();
    }
    ctx.restore();
  }

  _drawWarmLightingAndShadows(ctx) {
    ctx.save();
    // Warm overhead lantern glow
    const glow = ctx.createRadialGradient(
      LOGICAL_WIDTH / 2,
      110,
      30,
      LOGICAL_WIDTH / 2,
      320,
      640
    );
    glow.addColorStop(0, 'rgba(255, 214, 130, 0.14)');
    glow.addColorStop(0.6, 'rgba(255, 190, 95, 0.04)');
    glow.addColorStop(1, 'rgba(10, 6, 3, 0.45)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    ctx.restore();
  }

  _drawAmbientDust(ctx) {
    ctx.save();
    for (const p of this.dust) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 232, 180, ${p.alpha})`;
      ctx.fill();
    }
    ctx.restore();
  }
}

  // --- src/rendering/VfxManager.js ---

class VfxManager {
  constructor() {
    this.particles = [];
    this.shakeTimer = 0;
    this.shakeIntensity = 0;
  }

  triggerShake(intensity = 6, duration = 0.2) {
    this.shakeIntensity = intensity;
    this.shakeTimer = duration;
  }

  spawnSparks(x, y, count = 12, color = THEME.brassBright) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 60 + Math.random() * 140;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.6,
        r: 2 + Math.random() * 2.5,
        color,
      });
    }
  }

  update(dt) {
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 180 * dt;
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  applyShake(ctx) {
    if (this.shakeTimer > 0) {
      const sx = (Math.random() - 0.5) * this.shakeIntensity * 2;
      const sy = (Math.random() - 0.5) * this.shakeIntensity * 2;
      ctx.translate(sx, sy);
    }
  }

  render(ctx) {
    ctx.save();
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
    }
    ctx.restore();
  }
}

  // --- src/mechanics/Pantograph.js ---

class Pantograph {
  /**
   * Two-node pantograph with fixed anchor, movable tracing node,
   * scale adjustment, and exact parallelogram linkage geometry.
   */
  constructor({
    anchorX,
    anchorY,
    scale = 1.8,
    armLength1 = 220,
    armLength2 = 220,
    multiNode = false,
  }) {
    this.anchor = { x: anchorX, y: anchorY };
    this.scale = scale;
    this.minScale = 1.2;
    this.maxScale = 2.6;
    this.armLength1 = armLength1;
    this.armLength2 = armLength2;
    this.multiNode = multiNode;

    this.tracer = { x: anchorX + 95, y: anchorY - 40 };
    this.output = { x: 0, y: 0 };
    this.elbow = { x: 0, y: 0 };
    this.innerJoint = { x: 0, y: 0 };
    this.parallelJoint = { x: 0, y: 0 };

    // Secondary linked node for multi-node pantograph (Level 2+)
    this.tracer2 = { x: anchorX + 60, y: anchorY + 35 };
    this.output2 = { x: 0, y: 0 };
    this.elbow2 = { x: 0, y: 0 };
    this.innerJoint2 = { x: 0, y: 0 };
    this.parallelJoint2 = { x: 0, y: 0 };
    this.activeDragNode = 1; // 1 or 2
    this.nodeCollision = false;

    this.dragging = false;
    this.trail = [];
    this.maxTrailPoints = 220;

    this._solveGeometry();
  }

  setScale(newScale) {
    this.scale = Math.max(this.minScale, Math.min(this.maxScale, newScale));
    this._solveGeometry();
  }

  adjustScale(delta) {
    this.setScale(this.scale + delta);
  }

  setTracerPosition(x, y, recordTrail = false, nodeIndex = 1) {
    const targetNode = nodeIndex === 2 && this.multiNode ? this.tracer2 : this.tracer;
    const otherNode = nodeIndex === 2 && this.multiNode ? this.tracer : this.tracer2;

    const prevX = targetNode.x;
    const prevY = targetNode.y;

    // Clamp tracer so output stays within max reach of the two arms
    const maxReach = (this.armLength1 + this.armLength2 - 6) / this.scale;
    const minReach = 24;
    let dx = x - this.anchor.x;
    let dy = y - this.anchor.y;
    const dist = Math.hypot(dx, dy);

    if (dist > maxReach && dist > 0) {
      dx = (dx / dist) * maxReach;
      dy = (dy / dist) * maxReach;
    } else if (dist < minReach && dist > 0) {
      dx = (dx / dist) * minReach;
      dy = (dy / dist) * minReach;
    }

    targetNode.x = this.anchor.x + dx;
    targetNode.y = this.anchor.y + dy;

    // Synchronized coupler propagation to secondary node
    if (this.multiNode) {
      const moveDx = targetNode.x - prevX;
      const moveDy = targetNode.y - prevY;
      otherNode.x += moveDx * 0.55;
      otherNode.y += moveDy * 0.55;
    }

    this._solveGeometry();

    if (recordTrail) {
      this.trail.push({ x: this.output.x, y: this.output.y });
      if (this.trail.length > this.maxTrailPoints) {
        this.trail.shift();
      }
    }
  }

  clearTrail() {
    this.trail.length = 0;
  }

  _solveLinkage(tracer, output, elbow, innerJoint, parallelJoint) {
    const dx = tracer.x - this.anchor.x;
    const dy = tracer.y - this.anchor.y;

    // Output drawing node: D = A + scale * (T - A)
    output.x = this.anchor.x + dx * this.scale;
    output.y = this.anchor.y + dy * this.scale;

    // Solve outer 2-link triangle A -> Elbow -> Output
    const vx = output.x - this.anchor.x;
    const vy = output.y - this.anchor.y;
    const d = Math.max(1, Math.min(this.armLength1 + this.armLength2 - 2, Math.hypot(vx, vy)));
    const baseAngle = Math.atan2(vy, vx);

    const cosA =
      (this.armLength1 * this.armLength1 + d * d - this.armLength2 * this.armLength2) /
      (2 * this.armLength1 * d);
    const clampedCos = Math.max(-1, Math.min(1, cosA));
    const alpha = Math.acos(clampedCos);

    const elbowAngle = baseAngle - alpha;
    elbow.x = this.anchor.x + Math.cos(elbowAngle) * this.armLength1;
    elbow.y = this.anchor.y + Math.sin(elbowAngle) * this.armLength1;

    // Parallelogram linkage joints scaled by 1 / scale
    const invS = 1 / this.scale;
    innerJoint.x = this.anchor.x + (elbow.x - this.anchor.x) * invS;
    innerJoint.y = this.anchor.y + (elbow.y - this.anchor.y) * invS;

    parallelJoint.x = this.anchor.x + (tracer.x - innerJoint.x);
    parallelJoint.y = this.anchor.y + (tracer.y - innerJoint.y);
  }

  _solveGeometry() {
    this._solveLinkage(this.tracer, this.output, this.elbow, this.innerJoint, this.parallelJoint);
    if (this.multiNode) {
      this._solveLinkage(
        this.tracer2,
        this.output2,
        this.elbow2,
        this.innerJoint2,
        this.parallelJoint2
      );
      const distNodes = Math.hypot(this.tracer.x - this.tracer2.x, this.tracer.y - this.tracer2.y);
      this.nodeCollision = distNodes < 26;
    }
  }

  render(ctx) {
    ctx.save();

    // Output drawing trail
    if (this.trail.length > 1) {
      ctx.strokeStyle = 'rgba(155, 45, 39, 0.72)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(this.trail[0].x, this.trail[0].y);
      for (let i = 1; i < this.trail.length; i++) {
        ctx.lineTo(this.trail[i].x, this.trail[i].y);
      }
      ctx.stroke();
    }

    // Linked mechanical arms
    this._drawArm(ctx, this.anchor, this.elbow, THEME.brassMid, 7);
    this._drawArm(ctx, this.elbow, this.output, THEME.brassMid, 7);
    this._drawArm(ctx, this.innerJoint, this.tracer, THEME.copper, 5);
    this._drawArm(ctx, this.anchor, this.parallelJoint, THEME.copper, 5);
    this._drawArm(ctx, this.parallelJoint, this.tracer, THEME.copper, 5);

    // Pivot joints
    this._drawJoint(ctx, this.anchor.x, this.anchor.y, 10, THEME.ink, 'A');
    this._drawJoint(ctx, this.elbow.x, this.elbow.y, 7, THEME.brassDark);
    this._drawJoint(ctx, this.innerJoint.x, this.innerJoint.y, 6, THEME.brassDark);
    this._drawJoint(ctx, this.parallelJoint.x, this.parallelJoint.y, 6, THEME.brassDark);

    // Secondary multi-node linkage (Level 2+)
    if (this.multiNode) {
      this._drawArm(ctx, this.anchor, this.elbow2, THEME.brassDark, 5);
      this._drawArm(ctx, this.elbow2, this.output2, THEME.brassDark, 5);
      this._drawArm(ctx, this.tracer, this.tracer2, this.nodeCollision ? THEME.crimsonEnamel : THEME.verdigris, 4);
      this._drawJoint(ctx, this.elbow2.x, this.elbow2.y, 6, THEME.brassDark);
      this._drawJoint(
        ctx,
        this.tracer2.x,
        this.tracer2.y,
        10,
        this.nodeCollision ? THEME.crimsonEnamel : THEME.verdigris,
        'T2'
      );
      this._drawJoint(ctx, this.output2.x, this.output2.y, 8, THEME.crimsonEnamel, 'D2');
    }

    // Movable tracing node
    this._drawJoint(
      ctx,
      this.tracer.x,
      this.tracer.y,
      11,
      this.nodeCollision ? THEME.crimsonEnamel : this.dragging ? THEME.verdigris : THEME.brassBright,
      this.multiNode ? 'T1' : 'T'
    );

    // Output drawing node
    this._drawJoint(ctx, this.output.x, this.output.y, 9, THEME.crimsonEnamel, this.multiNode ? 'D1' : 'D');

    ctx.restore();
  }

  _drawArm(ctx, a, b, color, width) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }

  _drawJoint(ctx, x, y, r, fill, label = '') {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = THEME.ink;
    ctx.stroke();

    if (label) {
      ctx.fillStyle = THEME.parchment;
      ctx.font = 'bold 11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, x, y + 0.5);
    }
  }
}

  // --- src/mechanics/PendulumChime.js ---

class PendulumChime {
  /**
   * Animated pendulum-chime mechanism with periodic chime events,
   * adjustable swing speed, visual timing indicator, and sync feedback.
   */
  constructor({ pivotX, pivotY, length = 155, maxAngle = 0.48, speed = 1.8 }) {
    this.pivotX = pivotX;
    this.pivotY = pivotY;
    this.length = length;
    this.maxAngle = maxAngle;
    this.speed = speed;

    this.phase = 0;
    this.angle = 0;
    this.prevAngle = 0;
    this.prevVelSign = 1;

    this.syncPulse = 0; // 0..1 visual feedback on chime
    this.inChimeWindow = false;
    this.chimeWindowAngle = 0.11;
  }

  setSpeed(newSpeed) {
    this.speed = Math.max(0.6, Math.min(4.0, newSpeed));
  }

  adjustSpeed(delta) {
    this.setSpeed(this.speed + delta);
  }

  update(dt, audio) {
    this.prevAngle = this.angle;
    this.phase += dt * this.speed;
    this.angle = Math.sin(this.phase) * this.maxAngle;

    const velSign = Math.cos(this.phase) >= 0 ? 1 : -1;

    // Peak (escapement tick) when velocity reverses
    if (velSign !== this.prevVelSign) {
      this.prevVelSign = velSign;
      if (audio) audio.playTick();
    }

    // Center crossing (chime event)
    if ((this.prevAngle < 0 && this.angle >= 0) || (this.prevAngle > 0 && this.angle <= 0)) {
      this.syncPulse = 1.0;
      if (audio) audio.playChime();
    }

    this.inChimeWindow = Math.abs(this.angle) <= this.chimeWindowAngle;

    if (this.syncPulse > 0) {
      this.syncPulse = Math.max(0, this.syncPulse - dt * 2.4);
    }
  }

  render(ctx) {
    const bobX = this.pivotX + Math.sin(this.angle) * this.length;
    const bobY = this.pivotY + Math.cos(this.angle) * this.length;

    ctx.save();

    // Timing arc & sweet-spot window
    ctx.strokeStyle = 'rgba(110, 82, 27, 0.35)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(
      this.pivotX,
      this.pivotY,
      this.length,
      Math.PI / 2 - this.maxAngle,
      Math.PI / 2 + this.maxAngle
    );
    ctx.stroke();

    // Chime window highlight
    ctx.strokeStyle = this.inChimeWindow ? THEME.verdigris : THEME.brassBright;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(
      this.pivotX,
      this.pivotY,
      this.length,
      Math.PI / 2 - this.chimeWindowAngle,
      Math.PI / 2 + this.chimeWindowAngle
    );
    ctx.stroke();

    // Synchronization pulse ring at center chime point
    if (this.syncPulse > 0) {
      const chimeX = this.pivotX;
      const chimeY = this.pivotY + this.length;
      ctx.beginPath();
      ctx.arc(chimeX, chimeY, 16 + (1 - this.syncPulse) * 26, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(79, 127, 112, ${this.syncPulse.toFixed(2)})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // Pendulum rod
    ctx.strokeStyle = THEME.brassMid;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(this.pivotX, this.pivotY);
    ctx.lineTo(bobX, bobY);
    ctx.stroke();

    // Pendulum bob
    ctx.beginPath();
    ctx.arc(bobX, bobY, 14, 0, Math.PI * 2);
    ctx.fillStyle = this.inChimeWindow ? THEME.verdigris : THEME.brassBright;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = THEME.ink;
    ctx.stroke();

    // Sync status label
    ctx.fillStyle = this.inChimeWindow ? THEME.verdigris : THEME.brassDark;
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      this.inChimeWindow ? 'CHIME SYNC' : `Speed ${this.speed.toFixed(1)}x`,
      this.pivotX,
      this.pivotY + this.length + 30
    );

    ctx.restore();
  }
}

  // --- src/mechanics/BlueprintTracer.js ---

function distToSegment(px, py, ax, ay, bx, by) {
  const vx = bx - ax;
  const vy = by - ay;
  const wx = px - ax;
  const wy = py - ay;
  const lenSq = vx * vx + vy * vy;
  const t = lenSq > 0 ? Math.max(0, Math.min(1, (wx * vx + wy * vy) / lenSq)) : 0;
  const projX = ax + t * vx;
  const projY = ay + t * vy;
  return {
    dist: Math.hypot(px - projX, py - projY),
    t,
  };
}

class BlueprintTracer {
  /**
   * Miniature blueprint made of connected line segments near the pantograph input node.
   */
  constructor(level = 1, originX = 485, originY = 390, tolerance = 16) {
    this.level = level;
    this.originX = originX;
    this.originY = originY;
    this.tolerance = tolerance;

    this.points = this._buildShape(level, originX, originY);
    this.segments = [];
    for (let i = 0; i < this.points.length - 1; i++) {
      this.segments.push({
        a: this.points[i],
        b: this.points[i + 1],
        samples: new Array(6).fill(false),
      });
    }

    this.totalSamples = this.segments.length * 6;
    this.coveredSamples = 0;
    this.progress = 0;
    this.accuracy = 100;
    this.onTrackCount = 0;
    this.totalTraceTicks = 0;
    this.isOffTrack = false;
    this.completed = false;
  }

  _buildShape(level, ox, oy) {
    if (level === 2) {
      // Escapement Crown
      return [
        { x: ox - 45, y: oy + 25 },
        { x: ox - 30, y: oy - 30 },
        { x: ox, y: oy - 5 },
        { x: ox + 30, y: oy - 30 },
        { x: ox + 45, y: oy + 25 },
        { x: ox - 45, y: oy + 25 },
      ];
    }
    if (level === 3) {
      // Cuckoo House
      return [
        { x: ox - 38, y: oy + 32 },
        { x: ox - 38, y: oy - 12 },
        { x: ox, y: oy - 44 },
        { x: ox + 38, y: oy - 12 },
        { x: ox + 38, y: oy + 32 },
        { x: ox - 38, y: oy + 32 },
      ];
    }
    // Level 1: Clockwork Diamond
    return [
      { x: ox, y: oy - 42 },
      { x: ox + 46, y: oy },
      { x: ox, y: oy + 42 },
      { x: ox - 46, y: oy },
      { x: ox, y: oy - 42 },
    ];
  }

  updateTrace(tracerX, tracerY, isDragging) {
    if (!isDragging || this.completed) {
      this.isOffTrack = false;
      return;
    }

    let bestDist = Infinity;
    let bestSeg = null;
    let bestT = 0;

    for (const seg of this.segments) {
      const res = distToSegment(tracerX, tracerY, seg.a.x, seg.a.y, seg.b.x, seg.b.y);
      if (res.dist < bestDist) {
        bestDist = res.dist;
        bestSeg = seg;
        bestT = res.t;
      }
    }

    this.totalTraceTicks += 1;
    if (bestDist <= this.tolerance && bestSeg) {
      this.isOffTrack = false;
      this.onTrackCount += 1;
      const idx = Math.min(bestSeg.samples.length - 1, Math.floor(bestT * bestSeg.samples.length));
      if (!bestSeg.samples[idx]) {
        bestSeg.samples[idx] = true;
        this.coveredSamples += 1;
      }
    } else {
      this.isOffTrack = true;
    }

    this.progress = Math.round((this.coveredSamples / this.totalSamples) * 100);
    this.accuracy = Math.round((this.onTrackCount / this.totalTraceTicks) * 100);

    if (this.coveredSamples >= this.totalSamples) {
      this.completed = true;
    }
  }

  render(ctx, pantograph) {
    ctx.save();

    // Miniature blueprint card near the pantograph input node
    const card = {
      x: this.originX - 68,
      y: this.originY - 64,
      w: 136,
      h: 128,
    };
    ctx.fillStyle = 'rgba(239, 225, 196, 0.9)';
    ctx.fillRect(card.x, card.y, card.w, card.h);
    ctx.strokeStyle = this.isOffTrack ? THEME.crimsonEnamel : THEME.brassDark;
    ctx.lineWidth = this.isOffTrack ? 3 : 2;
    ctx.strokeRect(card.x, card.y, card.w, card.h);

    // Miniature target segments
    this._drawSegments(ctx, this.segments, 1, pantograph.anchor, 1, false);

    // Scaled target guide on the giant blueprint wall
    this._drawSegments(ctx, this.segments, pantograph.scale, pantograph.anchor, 0.35, true);

    ctx.restore();
  }

  _drawSegments(ctx, segments, scale, anchor, alpha, dashed) {
    ctx.save();
    if (dashed) ctx.setLineDash([6, 5]);

    for (const seg of segments) {
      const ax = anchor.x + (seg.a.x - anchor.x) * scale;
      const ay = anchor.y + (seg.a.y - anchor.y) * scale;
      const bx = anchor.x + (seg.b.x - anchor.x) * scale;
      const by = anchor.y + (seg.b.y - anchor.y) * scale;

      const done = seg.samples.every(Boolean);
      ctx.strokeStyle = done
        ? `rgba(79, 127, 112, ${alpha})`
        : `rgba(110, 82, 27, ${alpha})`;
      ctx.lineWidth = dashed ? 2 : 3;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();
    }

    ctx.restore();
  }
}

  // --- src/mechanics/TemperatureCycle.js ---

const THERMAL_PHASE = Object.freeze({
  EXPANSION: 'EXPANSION',
  CONTRACTION: 'CONTRACTION',
});

class TemperatureCycle {
  constructor(cycleSpeed = 0.4) {
    this.elapsed = 0;
    this.cycleSpeed = cycleSpeed;
    this.temperature = 0; // -1 (Contraction) to +1 (Expansion)
    this.phase = THERMAL_PHASE.EXPANSION;
    this.driftOffset = 0;
    this.needsRecalibration = false;
  }

  recalibrate() {
    this.driftOffset = 0;
    this.needsRecalibration = false;
  }

  update(dt) {
    this.elapsed += dt;
    // Smooth thermal oscillation
    this.temperature = Math.sin(this.elapsed * this.cycleSpeed);
    this.phase =
      this.temperature >= 0 ? THERMAL_PHASE.EXPANSION : THERMAL_PHASE.CONTRACTION;

    this.driftOffset = this.temperature * 0.16;
    this.needsRecalibration = Math.abs(this.driftOffset) > 0.12;
  }

  /**
   * Apply thermal expansion/contraction to pantograph arm lengths and scale.
   */
  applyToPantograph(pantograph, baseArmLength = 230) {
    const lengthDelta = this.temperature * 16;
    pantograph.armLength1 = baseArmLength + lengthDelta;
    pantograph.armLength2 = baseArmLength + lengthDelta;
    pantograph.thermalScaleOffset = this.driftOffset;
    pantograph._solveGeometry();
  }

  renderEnvironmentTint(ctx) {
    ctx.save();
    if (this.temperature > 0) {
      ctx.fillStyle = `rgba(212, 120, 40, ${(this.temperature * 0.08).toFixed(3)})`;
    } else {
      ctx.fillStyle = `rgba(79, 127, 145, ${(Math.abs(this.temperature) * 0.09).toFixed(3)})`;
    }
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    ctx.restore();
  }

  renderGauge(ctx) {
    const gx = 42;
    const gy = 140;
    const gw = 26;
    const gh = 170;

    ctx.save();
    // Brass gauge housing
    ctx.fillStyle = '#24150c';
    ctx.fillRect(gx, gy, gw, gh);
    ctx.strokeStyle = THEME.brassMid;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(gx, gy, gw, gh);

    // Center nominal tick
    const midY = gy + gh / 2;
    ctx.strokeStyle = THEME.parchment;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(gx - 4, midY);
    ctx.lineTo(gx + gw + 4, midY);
    ctx.stroke();

    // Animated temperature mercury/enamel bar
    const fillH = (this.temperature * (gh / 2 - 8));
    ctx.fillStyle =
      this.phase === THERMAL_PHASE.EXPANSION ? THEME.crimsonEnamel : THEME.verdigris;
    if (fillH >= 0) {
      ctx.fillRect(gx + 5, midY - fillH, gw - 10, fillH);
    } else {
      ctx.fillRect(gx + 5, midY, gw - 10, -fillH);
    }

    // Phase label & recalibration prompt
    ctx.fillStyle = THEME.parchment;
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(this.phase, gx - 4, gy + gh + 18);

    if (this.needsRecalibration) {
      ctx.fillStyle = THEME.brassBright;
      ctx.fillText('[R] Recalibrate', gx - 4, gy + gh + 36);
    }
    ctx.restore();
  }
}

  // --- src/ui/GameplayHUD.js ---

class GameplayHUD {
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

  // --- src/ui/TutorialManager.js ---

const STEPS = [
  '1/6: Use A/D or Arrow Keys to walk toward a Pantograph station.',
  '2/6: Press E (or click the station) to activate the pantograph.',
  '3/6: Drag brass node T with your mouse to see node D mirror it.',
  '4/6: Adjust pantograph scale using the + / - buttons or keys.',
  '5/6: Follow the miniature blueprint lines with node T.',
  '6/6: Complete the giant wall drawing (100% with >= 70% accuracy).',
];

class TutorialManager {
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

  // --- src/states/MenuState.js ---

class MenuState {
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
    ctx.fillText('MODEL NO. G0665  â€¢  HOROLOGICAL LINKAGE', cx, 138);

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
      'â€¢ Move the brass stylus with Arrow Keys or WASD.',
      'â€¢ Align the pantograph linkage with target chime gears.',
      'â€¢ Press Esc or P at any time to pause the escapement.',
      'â€¢ Use Level Select to inspect individual clockwork blueprints.',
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

  // --- src/states/LevelSelectState.js ---

class LevelSelectState {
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

  // --- src/states/PlayingState.js ---

class PlayingState {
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

  // --- src/states/PausedState.js ---

class PausedState {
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

  // --- src/states/WinState.js ---

class WinState {
  constructor(app) {
    this.app = app;
    this.elapsed = 0;
    this.level = 1;
    this.accuracy = 100;
    this.clearTime = 0;
    this.score = 0;

    const cx = LOGICAL_WIDTH / 2;
    this.nextButton = {
      label: 'Continue to Level 2',
      rect: { x: cx - 150, y: 375, w: 300, h: 52 },
    };
    this.restartButton = {
      label: 'Restart Level 1',
      rect: { x: cx - 150, y: 440, w: 300, h: 48 },
    };
    this.menuButton = {
      label: 'Return to Menu',
      rect: { x: cx - 150, y: 500, w: 300, h: 46 },
    };
  }

  enter(payload = {}) {
    this.elapsed = 0;
    this.level = payload.level ?? 1;
    this.accuracy = payload.accuracy ?? 100;
    this.clearTime = payload.elapsed ?? 0;
    this.score = payload.score ?? 1000;
    this.nextButton.label = `Continue to Level ${this.level + 1}`;
    this.restartButton.label = `Restart Level ${this.level}`;
  }

  update(dt) {
    this.elapsed += dt;
    const { input, stateManager, canvas } = this.app;

    if (input.wasKeyPressed('Enter')) {
      stateManager.setState(GAME_STATES.PLAYING, { level: this.level + 1 });
      return;
    }
    if (input.wasKeyPressed('Escape')) {
      stateManager.setState(GAME_STATES.MENU);
      return;
    }

    const buttons = [
      { rect: this.nextButton.rect, action: () => stateManager.setState(GAME_STATES.PLAYING, { level: this.level + 1 }) },
      { rect: this.restartButton.rect, action: () => stateManager.setState(GAME_STATES.PLAYING, { level: this.level }) },
      { rect: this.menuButton.rect, action: () => stateManager.setState(GAME_STATES.MENU) },
    ];

    let hoveredAny = false;
    for (const btn of buttons) {
      if (Collision.pointInRect(input.pointer.x, input.pointer.y, btn.rect)) {
        hoveredAny = true;
        if (input.pointer.justPressed) {
          this.app.audio.playClick();
          btn.action();
          return;
        }
      }
    }
    canvas.style.cursor = hoveredAny ? 'pointer' : 'default';
  }

  render(ctx) {
    drawWorkshopBackdrop(ctx, this.elapsed);

    const cx = LOGICAL_WIDTH / 2;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = THEME.verdigris;
    ctx.font = 'bold 46px Georgia, serif';
    ctx.fillText('Mechanism Calibrated!', cx, 185);

    ctx.fillStyle = THEME.ink;
    ctx.font = '20px Georgia, serif';
    ctx.fillText(`Blueprint 0${this.level} Chimes on the Hour`, cx, 232);

    // Score & stats plaque
    ctx.fillStyle = 'rgba(24, 14, 8, 0.85)';
    ctx.fillRect(cx - 210, 260, 420, 90);
    ctx.strokeStyle = THEME.brassMid;
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - 210, 260, 420, 90);

    ctx.fillStyle = THEME.brassBright;
    ctx.font = 'bold 26px Georgia, serif';
    ctx.fillText(`SCORE: ${this.score}`, cx, 296);

    ctx.fillStyle = THEME.parchment;
    ctx.font = '16px Georgia, serif';
    ctx.fillText(
      `Accuracy: ${this.accuracy}%   |   Time: ${this.clearTime.toFixed(1)}s`,
      cx,
      330
    );
    ctx.restore();

    const { pointer } = this.app.input;
    drawBrassButton(ctx, this.nextButton.rect, this.nextButton.label, Collision.pointInRect(pointer.x, pointer.y, this.nextButton.rect));
    drawBrassButton(ctx, this.restartButton.rect, this.restartButton.label, Collision.pointInRect(pointer.x, pointer.y, this.restartButton.rect));
    drawBrassButton(ctx, this.menuButton.rect, this.menuButton.label, Collision.pointInRect(pointer.x, pointer.y, this.menuButton.rect));
  }
}

  // --- src/states/GameOverState.js ---

class GameOverState {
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

  // --- src/main.js ---

function initGame() {
  try {
    const canvas = document.getElementById('game-canvas');
    if (!canvas) {
      throw new Error('Canvas element #game-canvas not found.');
    }

    canvas.width = LOGICAL_WIDTH;
    canvas.height = LOGICAL_HEIGHT;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('2D rendering context unavailable.');
    }

    const input = new InputManager(canvas);

    const app = {
      canvas,
      ctx,
      input,
      audio: new AudioManager(),
      stateManager: null,
      loop: null,
    };

    const stateManager = new StateManager(app);
    app.stateManager = stateManager;

    stateManager.register(GAME_STATES.MENU, new MenuState(app));
    stateManager.register(GAME_STATES.LEVEL_SELECT, new LevelSelectState(app));
    stateManager.register(GAME_STATES.PLAYING, new PlayingState(app));
    stateManager.register(GAME_STATES.PAUSED, new PausedState(app));
    stateManager.register(GAME_STATES.WIN, new WinState(app));
    stateManager.register(GAME_STATES.GAME_OVER, new GameOverState(app));

    const loop = new GameLoop(
      (dt) => {
        stateManager.update(dt);
        input.endFrame();
      },
      () => {
        ctx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
        stateManager.render(ctx);
      }
    );
    app.loop = loop;

    stateManager.setState(GAME_STATES.MENU);
    loop.start();
  } catch (err) {
    console.error('Failed to initialize G0665: Cuckoo Pantograph:', err);
  }
}

window.addEventListener('DOMContentLoaded', initGame);

})();
