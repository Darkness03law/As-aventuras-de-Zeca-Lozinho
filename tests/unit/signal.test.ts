// Tests for typed Signal emitter
import { describe, it, expect, vi } from "vitest";
import { Signal } from "../../src/core/Signal";

describe("Signal", () => {
  it("emits to a single listener", () => {
    const signal = new Signal<[number]>();
    const listener = vi.fn();
    signal.on(listener);
    signal.emit(42);
    expect(listener).toHaveBeenCalledWith(42);
  });

  it("emits to multiple listeners", () => {
    const signal = new Signal<[string]>();
    const a = vi.fn();
    const b = vi.fn();
    signal.on(a);
    signal.on(b);
    signal.emit("hello");
    expect(a).toHaveBeenCalledWith("hello");
    expect(b).toHaveBeenCalledWith("hello");
  });

  it("removes a listener via off", () => {
    const signal = new Signal<[]>();
    const listener = vi.fn();
    signal.on(listener);
    signal.off(listener);
    signal.emit();
    expect(listener).not.toHaveBeenCalled();
  });

  it("off does nothing for an unregistered listener", () => {
    const signal = new Signal<[]>();
    const listener = vi.fn();
    expect(() => signal.off(listener)).not.toThrow();
  });

  it("clears all listeners", () => {
    const signal = new Signal<[boolean]>();
    const a = vi.fn();
    const b = vi.fn();
    signal.on(a);
    signal.on(b);
    signal.clear();
    signal.emit(true);
    expect(a).not.toHaveBeenCalled();
    expect(b).not.toHaveBeenCalled();
  });

  it("emits no arguments for void signals", () => {
    const signal = new Signal<[]>();
    const listener = vi.fn();
    signal.on(listener);
    signal.emit();
    expect(listener).toHaveBeenCalledWith();
  });
});
