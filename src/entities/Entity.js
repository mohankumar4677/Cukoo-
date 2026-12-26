export class Entity {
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
