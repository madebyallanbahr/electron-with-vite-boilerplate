export interface AABB {
  x: number
  y: number
  width: number
  height: number
}

export function intersects(a: AABB, b: AABB): boolean {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y
}

/**
 * Minimum-translation-vector style resolution: pushes `box` out of `other`
 * along whichever axis needs the smaller correction. Good enough for
 * platformer-style tile/box collision; swap for a real physics engine
 * (matter-js, planck) if you need rotation, restitution, or many dynamic
 * bodies interacting with each other.
 */
export function resolveCollision(box: AABB, other: AABB): { dx: number; dy: number } {
  if (!intersects(box, other)) return { dx: 0, dy: 0 }

  const overlapX = Math.min(box.x + box.width - other.x, other.x + other.width - box.x)
  const overlapY = Math.min(box.y + box.height - other.y, other.y + other.height - box.y)

  if (overlapX < overlapY) {
    const dx = box.x < other.x ? -overlapX : overlapX
    return { dx, dy: 0 }
  }
  const dy = box.y < other.y ? -overlapY : overlapY
  return { dx: 0, dy }
}
