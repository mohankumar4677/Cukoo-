export const Collision = {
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
