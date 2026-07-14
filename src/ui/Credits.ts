// Credits overlay — agradecimento final

import "./scroll-banner.css";

export class Credits {
  private _el: HTMLDivElement;
  private _onMenu: () => void;
  private _keyHandler: (e: KeyboardEvent) => void;

  constructor(onMenu: () => void) {
    this._onMenu = onMenu;

    this._el = document.createElement("div");
    this._el.className = "scroll-banner-overlay";

    const banner = document.createElement("div");
    banner.className = "scroll-banner";
    banner.style.minWidth = "280px";

    // Blue strip
    const strip = document.createElement("div");
    strip.className = "scroll-banner-strip";
    banner.appendChild(strip);

    // Main title
    const title = document.createElement("div");
    title.className = "scroll-banner-title";
    title.textContent = "OBRIGADO POR JOGAR!";
    title.style.fontSize = "22px";
    banner.appendChild(title);

    // Bonfire icon
    const bonfire = document.createElement("img");
    bonfire.src = "assets/sprites/bonfire_lit_0.png";
    bonfire.style.cssText = "width: 32px; height: 32px; margin: 8px auto; display: block; image-rendering: pixelated;";
    banner.appendChild(bonfire);

    // Subtitle
    const subtitle = document.createElement("div");
    subtitle.style.cssText = "font-size: 14px; color: #8a4a1e; margin: 8px 0 12px 0;";
    subtitle.textContent = "AS AVENTURAS DE ZECA LOZINHO";
    banner.appendChild(subtitle);

    // Menu button
    const menuBtn = document.createElement("button");
    menuBtn.className = "scroll-banner-btn";
    menuBtn.textContent = "MENU";
    menuBtn.addEventListener("click", () => onMenu());
    banner.appendChild(menuBtn);

    // Enter hint
    const hint = document.createElement("div");
    hint.style.cssText = "font-size: 10px; color: #8a6a3e; margin-top: 8px;";
    hint.textContent = "Pressione ENTER para voltar";
    banner.appendChild(hint);

    this._el.appendChild(banner);
    document.body.appendChild(this._el);

    // Keyboard handler
    this._keyHandler = (e: KeyboardEvent) => {
      if (e.code === "Enter" || e.code === "Space") {
        onMenu();
      }
    };
    window.addEventListener("keydown", this._keyHandler);
  }

  destroy(): void {
    window.removeEventListener("keydown", this._keyHandler);
    this._el.remove();
  }
}
