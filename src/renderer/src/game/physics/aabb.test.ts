import { describe, expect, it } from 'vitest'
import { intersects, resolveCollision, type AABB } from './aabb'

const box = (x: number, y: number, width: number, height: number): AABB => ({
  x,
  y,
  width,
  height
})

describe('intersects', () => {
  it('is true when two boxes overlap', () => {
    expect(intersects(box(0, 0, 10, 10), box(5, 5, 10, 10))).toBe(true)
  })

  it('is false when two boxes are separate', () => {
    expect(intersects(box(0, 0, 10, 10), box(20, 20, 10, 10))).toBe(false)
  })

  it('is false when boxes only touch at an edge', () => {
    expect(intersects(box(0, 0, 10, 10), box(10, 0, 10, 10))).toBe(false)
  })
})

describe('resolveCollision', () => {
  it('returns a zero vector when the boxes do not overlap', () => {
    expect(resolveCollision(box(0, 0, 10, 10), box(50, 50, 10, 10))).toEqual({ dx: 0, dy: 0 })
  })

  it('resolves along the smaller-overlap axis (x) when it is the shallower penetration', () => {
    // box overlaps `other` by 2 on x, 8 on y -> push out on x.
    const result = resolveCollision(box(8, 0, 10, 10), box(0, 0, 10, 10))
    expect(result).toEqual({ dx: 2, dy: 0 })
  })

  it('resolves along the smaller-overlap axis (y) when it is the shallower penetration', () => {
    // box overlaps `other` by 8 on x, 2 on y -> push out on y.
    const result = resolveCollision(box(0, 8, 10, 10), box(0, 0, 10, 10))
    expect(result).toEqual({ dx: 0, dy: 2 })
  })

  it('pushes the box out toward the side it is already leaning on', () => {
    // box is to the left of other's center -> negative dx.
    const result = resolveCollision(box(-2, 0, 10, 10), box(0, 0, 10, 10))
    expect(result.dx).toBeLessThan(0)
  })
})
