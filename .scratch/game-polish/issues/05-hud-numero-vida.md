# 05 — HUD com Número de Vida

**What to build:** O HUD mostra um único coração com o número da vida (0-5) no centro, em vez de 5 corações separados.

**Blocked by:** None — can start immediately.

**Status:** ready-for-agent

- [ ] Redesignar `src/ui/HUD.ts`: substituir 5 `<img>` por 1 `<img>` (heart_full) + `<span>` para número
- [ ] Coração com contorno laranja e área amarela (usar heart_full.png como base)
- [ ] Número centralizado no coração, fonte pixelada, cor escura
- [ ] Quando vida = 0: mostrar heart_empty.png ou coração vazio
- [ ] Manter `update(count)` interface — mesmo contrato, implementação diferente
- [ ] Posição: canto superior esquerdo (top:8, left:8)
- [ ] `pointer-events: none` para não bloquear clique
- [ ] Testes: verificar que update(5) mostra número 5
- [ ] Testes: verificar que update(0) mostra coração vazio
