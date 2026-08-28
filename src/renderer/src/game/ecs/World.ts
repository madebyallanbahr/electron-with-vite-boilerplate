import type { ComponentType, Entity, System } from './types'

/**
 * Lightweight ECS store: entities are just numeric ids, components are
 * plain class instances stored per-type, systems run in priority order
 * each tick. This is intentionally small (no archetypes/chunking) — a 2D
 * game with a few hundred entities doesn't need that, and a hand-rolled
 * store keeps the whole thing readable in one file. Swap in a library
 * (bitecs, miniplex...) later if you outgrow it; the Scene/System contract
 * above this layer won't need to change.
 */
export class World {
  private nextEntityId: Entity = 1
  private readonly alive = new Set<Entity>()
  private readonly components = new Map<ComponentType, Map<Entity, unknown>>()
  private readonly systems: System[] = []

  createEntity(): Entity {
    const entity = this.nextEntityId++
    this.alive.add(entity)
    return entity
  }

  destroyEntity(entity: Entity): void {
    this.alive.delete(entity)
    for (const store of this.components.values()) store.delete(entity)
  }

  isAlive(entity: Entity): boolean {
    return this.alive.has(entity)
  }

  addComponent<T>(entity: Entity, type: ComponentType<T>, instance: T): T {
    let store = this.components.get(type)
    if (!store) {
      store = new Map()
      this.components.set(type, store)
    }
    store.set(entity, instance)
    return instance
  }

  getComponent<T>(entity: Entity, type: ComponentType<T>): T | undefined {
    return this.components.get(type)?.get(entity) as T | undefined
  }

  hasComponent<T>(entity: Entity, type: ComponentType<T>): boolean {
    return this.components.get(type)?.has(entity) ?? false
  }

  removeComponent<T>(entity: Entity, type: ComponentType<T>): void {
    this.components.get(type)?.delete(entity)
  }

  /** Entities that have every one of the given component types. */
  *query(...types: ComponentType[]): Generator<Entity> {
    if (types.length === 0) return
    const [first, ...rest] = types as [ComponentType, ...ComponentType[]]
    const firstStore = this.components.get(first)
    if (!firstStore) return
    for (const entity of firstStore.keys()) {
      if (rest.every((type) => this.components.get(type)?.has(entity))) yield entity
    }
  }

  addSystem(system: System): void {
    this.systems.push(system)
    this.systems.sort((a, b) => a.priority - b.priority)
  }

  update(deltaSeconds: number): void {
    for (const system of this.systems) system.update(this, deltaSeconds)
  }

  clear(): void {
    this.alive.clear()
    this.components.clear()
    this.systems.length = 0
  }
}
