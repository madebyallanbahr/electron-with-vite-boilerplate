export class Time {
  deltaSeconds = 0
  elapsedSeconds = 0
  fps = 0

  private static readonly MAX_DELTA_SECONDS = 0.25

  tick(deltaFrames: number, fps: number): void {
    const rawSeconds = deltaFrames / 60
    this.deltaSeconds = Math.min(rawSeconds, Time.MAX_DELTA_SECONDS)
    this.elapsedSeconds += this.deltaSeconds
    this.fps = fps
  }
}
