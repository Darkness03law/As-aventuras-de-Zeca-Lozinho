// Axis-Aligned Bounding Box p/ colisão 2D

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function overlap(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function overlapAmount(a: Rect, b: Rect): { dx: number; dy: number } {
  const left = a.x + a.w - b.x;   // a right → b left
  const right = b.x + b.w - a.x;  // b right → a left
  const top = a.y + a.h - b.y;     // a bottom → b top
  const bottom = b.y + b.h - a.y;  // b bottom → a top

  // Menor overlap decide o eixo
  let dx = left < right ? left : -right;
  let dy = top < bottom ? top : -bottom;

  if (Math.abs(dx) < Math.abs(dy)) dy = 0;
  else dx = 0;

  return { dx, dy };
}
