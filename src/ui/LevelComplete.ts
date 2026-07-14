// Level Complete overlay — scroll/banner com botões

import "./scroll-banner.css";

export class LevelComplete {
  private _el: HTMLDivElement;

  constructor(
    canGoNext: boolean,
    onNext: () => void,
    onMenu: () => void,
  ) {
    this._el = document.createElement("div");
    this._el.className = "scroll-banner-overlay";

    const banner = document.createElement("div");
    banner.className = "scroll-banner";

    // Blue strip
    const strip = document.createElement("div");
    strip.className = "scroll-banner-strip";
    banner.appendChild(strip);

    // Title
    const title = document.createElement("div");
    title.className = "scroll-banner-title";
    title.textContent = "LEVEL CONCLUÍDO";
    banner.appendChild(title);

    // Bonfire icon
    const bonfire = document.createElement("img");
    bonfire.src = "assets/sprites/bonfire_lit_0.png";
    bonfire.style.cssText = "width: 32px; height: 32px; margin: 8px auto; display: block; image-rendering: pixelated;";
    banner.appendChild(bonfire);

    // Next button (only if can go next)
    if (canGoNext) {
      const nextBtn = document.createElement("button");
      nextBtn.className = "scroll-banner-btn";
      nextBtn.textContent = "→ PRÓXIMA FASE";
      nextBtn.addEventListener("click", onNext);
      banner.appendChild(nextBtn);
    } else {
      const complete = document.createElement("div");
      complete.style.cssText = "font-size: 14px; color: #5bc0de; margin: 8px 0;";
      complete.textContent = "Jogo completo!";
      banner.appendChild(complete);
    }

    // Menu button
    const menuBtn = document.createElement("button");
    menuBtn.className = "scroll-banner-btn";
    menuBtn.textContent = "MENU";
    menuBtn.addEventListener("click", onMenu);
    banner.appendChild(menuBtn);

    this._el.appendChild(banner);
    document.body.appendChild(this._el);
  }

  destroy(): void {
    this._el.remove();
  }
}
