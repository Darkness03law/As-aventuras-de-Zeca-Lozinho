// HUD — coração com número no centro (DOM overlay)

export class HUD {
  private _el: HTMLDivElement;
  private _heartImg: HTMLImageElement;
  private _numberSpan: HTMLSpanElement;

  constructor() {
    this._el = document.createElement("div");
    this._el.style.cssText = `
      position: fixed; top: 8px; left: 8px; z-index: 100;
      pointer-events: none; image-rendering: pixelated;
    `;

    // Heart image (single)
    this._heartImg = document.createElement("img");
    this._heartImg.src = "assets/sprites/heart_full.png";
    this._heartImg.style.cssText = `width: 24px; height: 24px; display: block;`;
    this._el.appendChild(this._heartImg);

    // Number overlay centered on heart
    this._numberSpan = document.createElement("span");
    this._numberSpan.style.cssText = `
      position: absolute; top: 0; left: 0; width: 24px; height: 24px;
      display: flex; align-items: center; justify-content: center;
      font-family: monospace; font-size: 12px; font-weight: bold;
      color: #3a1a0a; text-shadow: 0 0 2px rgba(255,200,0,0.5);
      pointer-events: none;
    `;
    this._numberSpan.textContent = "5";
    this._el.appendChild(this._numberSpan);

    const overlay = document.getElementById("ui-overlay");
    if (overlay) overlay.appendChild(this._el);
  }

  update(hearts: number): void {
    if (hearts > 0) {
      this._heartImg.src = "assets/sprites/heart_full.png";
      this._numberSpan.textContent = String(hearts);
      this._numberSpan.style.color = "#3a1a0a";
    } else {
      this._heartImg.src = "assets/sprites/heart_empty.png";
      this._numberSpan.textContent = "0";
      this._numberSpan.style.color = "#8a2a0a";
    }
  }

  destroy(): void {
    this._el.remove();
  }
}
