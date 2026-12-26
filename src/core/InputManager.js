import { LOGICAL_WIDTH, LOGICAL_HEIGHT } from '../config.js';

export class InputManager {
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
