export class StateManager {
  constructor(context) {
    this.context = context;
    this.states = new Map();
    this.currentStateName = null;
    this.currentState = null;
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
   * Transition to a registered state.
   * @param {string} name
   * @param {object} [payload]
   */
  setState(name, payload = {}) {
    if (!this.states.has(name)) {
      throw new Error(`State "${name}" is not registered.`);
    }

    if (this.currentState && typeof this.currentState.exit === 'function') {
      this.currentState.exit();
    }

    this.currentStateName = name;
    this.currentState = this.states.get(name);

    if (typeof this.currentState.enter === 'function') {
      this.currentState.enter(payload);
    }
  }

  update(dt) {
    if (this.currentState && typeof this.currentState.update === 'function') {
      this.currentState.update(dt);
    }
  }

  render(ctx) {
    if (this.currentState && typeof this.currentState.render === 'function') {
      this.currentState.render(ctx);
    }
  }
}
