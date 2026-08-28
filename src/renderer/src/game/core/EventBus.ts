type Listener<T> = (payload: T) => void

export type GameEvents = {
  'score-changed': { score: number }
  'pause-requested': undefined
  'achievement-unlocked': { id: string }
}

export class TypedEventBus<Events extends Record<string, unknown>> {
  private listeners = new Map<keyof Events, Set<Listener<never>>>()

  on<K extends keyof Events>(event: K, listener: Listener<Events[K]>): () => void {
    const set = this.listeners.get(event) ?? new Set()
    set.add(listener as Listener<never>)
    this.listeners.set(event, set)
    return () => this.off(event, listener)
  }

  off<K extends keyof Events>(event: K, listener: Listener<Events[K]>): void {
    this.listeners.get(event)?.delete(listener as Listener<never>)
  }

  emit<K extends keyof Events>(event: K, payload: Events[K]): void {
    for (const listener of this.listeners.get(event) ?? []) {
      ;(listener as Listener<Events[K]>)(payload)
    }
  }

  clear(): void {
    this.listeners.clear()
  }
}

/** Shared singleton — one bus per game instance is created in Game.ts instead
 * of this module-level one when you need multiple isolated games (e.g. tests). */
export const gameEvents = new TypedEventBus<GameEvents>()
