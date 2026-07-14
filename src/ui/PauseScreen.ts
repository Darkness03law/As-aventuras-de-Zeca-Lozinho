// Pause overlay — estandarte bege com bordas marrons

export class PauseScreen {
  private _el: HTMLDivElement;

  constructor(onRestart: () => void, onMenu: () => void, onResume: () => void) {
    this._el = document.createElement("div");
    this._el.style.cssText = `
      position: fixed; inset: 0; z-index: 200;
      display: flex; align-items: center; justify-content: center;
      background: rgba(0,0,0,0.6); pointer-events: auto;
    `;

    const banner = document.createElement("div");
    banner.style.cssText = `
      background: #f5e6c8; border: 3px solid #5c3a1e; border-radius: 4px;
      padding: 16px 24px; text-align: center; min-width: 200px;
      image-rendering: pixelated; font-family: monospace;
    `;

    // Blue decorative top strip
    const strip = document.createElement("div");
    strip.style.cssText = `height: 6px; background: #5bc0de; margin: -16px -24px 12px -24px; border-bottom: 2px solid #3a8a9e;`;
    banner.appendChild(strip);

    // Title
    const title = document.createElement("div");
    title.textContent = "PAUSA";
    title.style.cssText = `font-size: 20px; font-weight: bold; color: #5c3a1e; margin-bottom: 16px; letter-spacing: 2px;`;
    banner.appendChild(title);

    // Restart button
    const restartBtn = document.createElement("div");
    restartBtn.textContent = "← REINICIAR";
    restartBtn.style.cssText = `
      background: #f5c842; border: 2px solid #5c3a1e; border-radius: 3px;
      padding: 6px 16px; margin: 6px auto; cursor: pointer;
      font-size: 14px; color: #5c3a1e; font-family: monospace;
      max-width: 180px; pointer-events: auto;
    `;
    restartBtn.addEventListener("click", onRestart);
    banner.appendChild(restartBtn);

    // Menu button
    const menuBtn = document.createElement("div");
    menuBtn.textContent = "MENU";
    menuBtn.style.cssText = `
      background: #f5c842; border: 2px solid #5c3a1e; border-radius: 3px;
      padding: 6px 16px; margin: 6px auto; cursor: pointer;
      font-size: 14px; color: #5c3a1e; font-family: monospace;
      max-width: 180px; pointer-events: auto;
    `;
    menuBtn.addEventListener("click", onMenu);
    banner.appendChild(menuBtn);

    // Resume button
    const resumeBtn = document.createElement("div");
    resumeBtn.textContent = "▶ CONTINUAR";
    resumeBtn.style.cssText = `
      background: #f5c842; border: 2px solid #5c3a1e; border-radius: 3px;
      padding: 6px 16px; margin: 6px auto; cursor: pointer;
      font-size: 14px; color: #5c3a1e; font-family: monospace;
      max-width: 180px; pointer-events: auto;
    `;
    resumeBtn.addEventListener("click", onResume);
    banner.appendChild(resumeBtn);

    this._el.appendChild(banner);
    document.body.appendChild(this._el);
  }

  destroy(): void {
    this._el.remove();
  }
}
