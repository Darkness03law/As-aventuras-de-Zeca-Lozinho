// Área de gelo — dano só quando o player está EM CIMA da plataforma.
// Esbarrar de lado ou por baixo não causa dano (LORE).

import { Rect } from "../core/AABB";

export class IceArea {
  readonly zone: Rect;

  constructor(x: number, y: number, w: number, h: number) {
    this.zone = { x, y, w, h };
  }

  /**
   * True se o player está de pé sobre o topo do gelo.
   * px/py = canto superior esquerdo do AABB; pw/ph = tamanho.
   */
  isPlayerOn(px: number, py: number, pw: number, ph: number): boolean {
    // Overlap horizontal com a plataforma
    if (px + pw <= this.zone.x || px >= this.zone.x + this.zone.w) {
      return false;
    }

    const feet = py + ph;
    const top = this.zone.y;

    // Pés no topo (tolerância p/ snap de física) e corpo acima da superfície
    return feet >= top - 1 && feet <= top + 3 && py < top;
  }
}
