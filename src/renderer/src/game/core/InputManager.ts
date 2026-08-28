/**
 * Polling-based input abstraction over keyboard (+ a hook point for
 * gamepad). Scenes/entities ask "is this action held right now" rather
 * than attaching their own key listeners, so remapping is one table and
 * cleanup on scene teardown can't be forgotten per-entity.
 */
export type InputAction = 'move-left' | 'move-right' | 'jump' | 'pause'

const DEFAULT_BINDINGS: Record<InputAction, string[]> = {
  'move-left': ['ArrowLeft', 'KeyA'],
  'move-right': ['ArrowRight', 'KeyD'],
  jump: ['Space', 'ArrowUp', 'KeyW'],
  pause: ['Escape']
}

export class InputManager {
  private held = new Set<string>()
  private pressedThisFrame = new Set<string>()
  private bindings: Record<InputAction, string[]>

  constructor(
    private readonly target: HTMLElement | Window = window,
    bindings: Record<InputAction, string[]> = DEFAULT_BINDINGS
  ) {
    this.bindings = bindings
    this.onKeyDown = this.onKeyDown.bind(this)
    this.onKeyUp = this.onKeyUp.bind(this)
  }

  attach(): void {
    this.target.addEventListener('keydown', this.onKeyDown as EventListener)
    this.target.addEventListener('keyup', this.onKeyUp as EventListener)
  }

  detach(): void {
    this.target.removeEventListener('keydown', this.onKeyDown as EventListener)
    this.target.removeEventListener('keyup', this.onKeyUp as EventListener)
    this.held.clear()
    this.pressedThisFrame.clear()
  }

  /** True every frame the key is held. */
  isActionHeld(action: InputAction): boolean {
    return this.bindings[action].some((code) => this.held.has(code))
  }

  /** True only on the frame the key transitioned from up to down. */
  isActionPressed(action: InputAction): boolean {
    return this.bindings[action].some((code) => this.pressedThisFrame.has(code))
  }

  /** Call once per frame after systems have read isActionPressed(). */
  endFrame(): void {
    this.pressedThisFrame.clear()
  }

  private onKeyDown(event: KeyboardEvent): void {
    if (!this.held.has(event.code)) this.pressedThisFrame.add(event.code)
    this.held.add(event.code)
  }

  private onKeyUp(event: KeyboardEvent): void {
    this.held.delete(event.code)
  }
}
