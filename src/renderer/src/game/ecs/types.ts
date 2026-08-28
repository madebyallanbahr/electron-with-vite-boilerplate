import type { World } from './World'

export type Entity = number

/**
 * A component is just a plain data bag, keyed by its class constructor.
 * Behaviour lives in Systems, never in the component itself — that's what
 * keeps entities cheap to create/destroy and systems easy to reorder.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ComponentType<T = any> = new (...args: any[]) => T

export interface System {
  /** Order systems run in a scene's update loop; lower runs first. */
  readonly priority: number
  update(world: World, deltaSeconds: number): void
}
