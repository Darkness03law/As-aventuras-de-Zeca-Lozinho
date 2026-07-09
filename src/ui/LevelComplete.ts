// Level complete overlay (DOM) — freeze + message

export class LevelComplete {
  readonly container = document.createElement("div");

  constructor(canGoNext: boolean) {
    this.container.style.cssText = `
      position:fixed;top:0;left:0;width:100%;height:100%;
      display:flex;flex-direction:column;align-items:center;justify-content:center;
      background:rgba(0,0,0,0.6);
      z-index:200;
      font-family:monospace;
      image-rendering:pixelated;
    `;
    this.container.innerHTML = `
      <div style="font-size:32px;color:#feea00;text-shadow:2px 2px #fd5b00;margin-bottom:16px;">
        FASE COMPLETA!
      </div>
      ${
        canGoNext
          ? '<div style="font-size:16px;color:#fff;">Pressione ESPAÇO para continuar</div>'
          : '<div style="font-size:16px;color:#abe0ee;">Jogo completo! Parabéns!</div>'
      }
      <div style="font-size:12px;color:#888;margin-top:24px;">
        Pressione R para reiniciar
      </div>
    `;
    document.getElementById("ui-overlay")!.appendChild(this.container);
  }

  destroy(): void {
    this.container.remove();
  }
}
