// Singleton de input — espelha Input.is_key_pressed do Godot

type ActionMap = Record<string, string[]>; // action name → key codes

const ACTIONS: ActionMap = {
  move_left: ["ArrowLeft", "KeyA"],
  move_right: ["ArrowRight", "KeyD"],
  move_up: ["ArrowUp", "KeyW"],
  move_down: ["ArrowDown", "KeyS"],
  jump: ["Space", "ArrowUp", "KeyW"],
  run: ["ShiftLeft", "ShiftRight"],
  ui_accept: ["Space", "Enter"],
  ui_cancel: ["Escape"],
  restart: ["KeyR"],
};

export class Input {
  private _held = new Set<string>();
  private _justPressed = new Set<string>();
  private _justReleased = new Set<string>();

  constructor() {
    if (typeof window !== "undefined") {
      window.addEventListener("keydown", (e) => {
        if (!this._held.has(e.code)) this._justPressed.add(e.code);
        this._held.add(e.code);
      });
      window.addEventListener("keyup", (e) => {
        if (this._held.has(e.code)) this._justReleased.add(e.code);
        this._held.delete(e.code);
      });
      window.addEventListener("blur", () => {
        this._held.clear();
      });
    }
  }

  /** Limpa o buffer de justPressed/justReleased — chamado no fim de cada frame */
  endFrame(): void {
    this._justPressed.clear();
    this._justReleased.clear();
  }

  isKeyDown(code: string): boolean {
    return this._held.has(code);
  }

  isActionPressed(action: string): boolean {
    return (ACTIONS[action] ?? []).some((c) => this._held.has(c));
  }

  isActionJustPressed(action: string): boolean {
    return (ACTIONS[action] ?? []).some((c) => this._justPressed.has(c));
  }

  isActionJustReleased(action: string): boolean {
    return (ACTIONS[action] ?? []).some((c) => this._justReleased.has(c));
  }

  // ===== Helpers para testes =====

  /** Simula pressionar/segurar uma tecla. Usado em Vitest. */
  forceKey(code: string, pressed: boolean): void {
    if (pressed) {
      if (!this._held.has(code)) this._justPressed.add(code);
      this._held.add(code);
    } else {
      if (this._held.has(code)) this._justReleased.add(code);
      this._held.delete(code);
    }
  }

  /** Reseta todo o estado (entre testes). */
  reset(): void {
    this._held.clear();
    this._justPressed.clear();
    this._justReleased.clear();
  }
}

export const input = new Input();
