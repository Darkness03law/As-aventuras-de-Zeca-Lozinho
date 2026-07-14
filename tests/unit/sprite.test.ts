// Tests for the Sprite wrapper
import { describe, it, expect, vi } from "vitest";
import { Sprite } from "../../src/render/Sprite";

describe("Sprite", () => {
  it("destroy calls pixi.destroy", () => {
    const sprite = new Sprite();
    const destroySpy = vi.spyOn(sprite.pixi, "destroy");
    sprite.destroy();
    expect(destroySpy).toHaveBeenCalled();
  });

  it("updateAnimation returns early with zero interval", () => {
    const sprite = new Sprite();
    sprite.setAnimation(["assets/sprites/zeca_idle_0.png", "assets/sprites/zeca_idle_1.png"], 0);
    const textureBefore = sprite.pixi.texture;
    sprite.updateAnimation(1);
    expect(sprite.pixi.texture).toBe(textureBefore);
  });
});
