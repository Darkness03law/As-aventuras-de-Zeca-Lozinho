// Bootstrap — init renderer, game loop, audio

import { initRenderer, getTicker } from "./render/Renderer";
import { game } from "./core/Game";
import { audioManager } from "./state/AudioManager";

async function main() {
  const container = document.getElementById("game-container")!;

  // Init PixiJS
  await initRenderer(container);

  // Init audio
  audioManager.init();

  // Iniciar gestão de áudio no primeiro clique
  const resumeAudio = () => {
    audioManager.resume();
    document.removeEventListener("click", resumeAudio);
    document.removeEventListener("keydown", resumeAudio);
  };
  document.addEventListener("click", resumeAudio);
  document.addEventListener("keydown", resumeAudio);

  // Game loop via PixiJS ticker
  const ticker = getTicker();
  ticker.maxFPS = 60;

  // Iniciar jogo
  await game.start();

  // Loop principal
  ticker.add(() => {
    const dt = ticker.deltaMS / 1000;
    // Cap delta para evitar grandes saltos
    const cappedDt = Math.min(dt, 1 / 30);
    game.update(cappedDt);
  });
}

main().catch(console.error);
