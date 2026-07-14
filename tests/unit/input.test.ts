// Tests for Input singleton and constructor event handling
import { describe, it, expect, vi, beforeEach } from "vitest";
import { input, Input } from "../../src/core/Input";

describe("Input", () => {
  beforeEach(() => {
    input.reset();
    delete (globalThis as any).window;
  });

  it("tracks key press/release via forceKey", () => {
    expect(input.isKeyDown("KeyA")).toBe(false);

    input.forceKey("KeyA", true);
    expect(input.isKeyDown("KeyA")).toBe(true);
    expect(input.isActionJustPressed("move_left")).toBe(true);
    expect(input.isActionJustReleased("move_left")).toBe(false);

    input.endFrame();
    expect(input.isActionJustPressed("move_left")).toBe(false);

    input.forceKey("KeyA", false);
    expect(input.isKeyDown("KeyA")).toBe(false);
    expect(input.isActionJustReleased("move_left")).toBe(true);
  });

  it("detects action pressed from multiple keys", () => {
    input.forceKey("ArrowRight", true);
    expect(input.isActionPressed("move_right")).toBe(true);
    expect(input.isActionJustPressed("move_right")).toBe(true);

    input.endFrame();
    input.forceKey("KeyD", true);
    expect(input.isActionPressed("move_right")).toBe(true);
    expect(input.isActionJustPressed("move_right")).toBe(true);
  });

  it("returns false for unknown actions", () => {
    expect(input.isActionPressed("unknown_action" as any)).toBe(false);
    expect(input.isActionJustPressed("unknown_action" as any)).toBe(false);
    expect(input.isActionJustReleased("unknown_action" as any)).toBe(false);
  });

  it("does not add duplicate justPressed when key repeats", () => {
    input.forceKey("Space", true);
    input.endFrame();
    input.forceKey("Space", true);
    expect(input.isActionJustPressed("jump")).toBe(false);
  });

  it("registers window event listeners and handles keyboard/blur", () => {
    const listeners: Record<string, Array<(e: { code: string }) => void>> = {};
    const addEventListener = vi.fn((event: string, cb: (e: { code: string }) => void) => {
      listeners[event] = listeners[event] || [];
      listeners[event].push(cb);
    });

    const originalWindow = (globalThis as any).window;
    (globalThis as any).window = { addEventListener };

    const testInput = new Input();

    expect(addEventListener).toHaveBeenCalledWith("keydown", expect.any(Function));
    expect(addEventListener).toHaveBeenCalledWith("keyup", expect.any(Function));
    expect(addEventListener).toHaveBeenCalledWith("blur", expect.any(Function));

    listeners.keydown[0]({ code: "ArrowLeft" });
    expect(testInput.isActionPressed("move_left")).toBe(true);
    expect(testInput.isActionJustPressed("move_left")).toBe(true);

    listeners.keyup[0]({ code: "ArrowLeft" });
    expect(testInput.isActionPressed("move_left")).toBe(false);
    expect(testInput.isActionJustReleased("move_left")).toBe(true);

    listeners.keydown[0]({ code: "ShiftLeft" });
    listeners.blur[0]({ code: "" });
    expect(testInput.isActionPressed("run")).toBe(false);

    (globalThis as any).window = originalWindow;
  });
});
