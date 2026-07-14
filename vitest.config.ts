import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/unit/**/*.test.ts"],
    environment: "node",
    globals: true,
    coverage: {
      provider: "v8",
      include: ["src/**/*.ts"],
      exclude: [
        "src/main.ts",
        "src/**/*.d.ts",
        "src/core/Game.ts",
        "src/data/phases.ts",
        "src/entities/Bonfire.ts",
        "src/entities/SteamMachine.ts",
        "src/render/Camera.ts",
        "src/render/Renderer.ts",
        "src/scenes/**",
        "src/ui/**",
      ],
    },
  },
});
