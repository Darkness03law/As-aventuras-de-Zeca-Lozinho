// HUD — coração com número (usa sprites heart_1..5 + heart_empty)

const HEART_SPRITES: Record<number, string> = {
  0: "assets/sprites/heart_empty.png",
  1: "assets/sprites/heart_1.png",
  2: "assets/sprites/heart_2.png",
  3: "assets/sprites/heart_3.png",
  4: "assets/sprites/heart_4.png",
  5: "assets/sprites/heart_full.png",
};

export class HUD {
  private _el: HTMLDivElement;
  private _heartImg: HTMLImageElement;
  private _onResize: () => void;

  constructor() {
    this._el = document.createElement("div");
    this._el.style.cssText = `
      position: absolute; z-index: 100;
      pointer-events: none; image-rendering: pixelated;
    `;

    this._heartImg = document.createElement("img");
    this._heartImg.src = HEART_SPRITES[5];
    this._heartImg.style.cssText = `width: 24px; height: 24px; display: block;`;
    this._el.appendChild(this._heartImg);

    const overlay = document.getElementById("ui-overlay");
    if (overlay) overlay.appendChild(this._el);

    this._onResize = () => this._syncToCanvas();
    this._syncToCanvas();
    window.addEventListener("resize", this._onResize);
  }

  private _syncToCanvas(): void {
    const canvas = document.querySelector("canvas");
    const overlay = document.getElementById("ui-overlay");
    if (!canvas || !overlay) return;
    const c = canvas.getBoundingClientRect();
    const o = overlay.getBoundingClientRect();
    const scale = Math.max(1, Math.floor(c.width / 320));
    this._el.style.left = `${c.left - o.left + 4 * scale}px`;
    this._el.style.top = `${c.top - o.top + 4 * scale}px`;
    this._heartImg.style.width = `${12 * scale}px`;
    this._heartImg.style.height = `${12 * scale}px`;
  }

  update(hearts: number): void {
    const clamped = Math.max(0, Math.min(5, hearts));
    this._heartImg.src = HEART_SPRITES[clamped];
  }

  destroy(): void {
    window.removeEventListener("resize", this._onResize);
    this._el.remove();
  }
}
