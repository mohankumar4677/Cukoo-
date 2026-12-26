export class StateManager {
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
