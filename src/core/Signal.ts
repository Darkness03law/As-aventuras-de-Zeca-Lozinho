// Emitter simples tipado — substituto do `signal` do GDScript

type Listener<T extends unknown[]> = (...args: T) => void;

export class Signal<T extends unknown[] = []> {
  private _listeners: Listener<T>[] = [];

  on(cb: Listener<T>): void {
    this._listeners.push(cb);
  }

  off(cb: Listener<T>): void {
    const idx = this._listeners.indexOf(cb);
    if (idx >= 0) this._listeners.splice(idx, 1);
  }

  emit(...args: T): void {
    for (const cb of this._listeners) cb(...args);
  }

  clear(): void {
    this._listeners = [];
  }
}
