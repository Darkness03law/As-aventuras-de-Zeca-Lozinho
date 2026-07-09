// Interface de cena — enter/update/exit lifecycle

import { Container } from "pixi.js";

export interface Scene {
  readonly container: Container;
  enter(): void;
  update(dt: number): void;
  exit(): void;
}
