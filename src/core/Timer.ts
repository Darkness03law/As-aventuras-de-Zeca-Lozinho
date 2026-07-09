// Timer simples (wrapper de setTimeout + signal)
import { Signal } from "./Signal";

export class Timer {
  private _id: ReturnType<typeof setTimeout> | null = null;
  readonly timeout = new Signal<[]>();
  private _elapsed = 0;
  private _duration = 0;

  start(durationSec: number): void {
    this.stop();
    this._duration = durationSec;
    this._elapsed = 0;
    this._id = setTimeout(() => {
      this._id = null;
      this.timeout.emit();
    }, durationSec * 1000);
  }

  stop(): void {
    if (this._id !== null) {
      clearTimeout(this._id);
      this._id = null;
    }
    this._elapsed = 0;
  }

  get isRunning(): boolean {
    return this._id !== null;
  }
}
