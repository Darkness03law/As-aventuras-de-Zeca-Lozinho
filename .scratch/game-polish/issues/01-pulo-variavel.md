# 01 — Pulo Variável

**What to build:** O jogador pode fazer pulo baixo (tap rápido) ou pulo alto (segurar o botão). O comportamento atual é pulo único — este ticket adiciona a mecânica de pulo variável.

**Blocked by:** None — can start immediately.

**Status:** ready-for-agent

- [ ] Adicionar flag `_jumpHeld` no Player.ts
- [ ] Quando jump é pressionado: setar `vy = JUMP_VEL` (comportamento atual)
- [ ] Enquanto held e `vy < 0`: aplicar gravidade reduzida (ou cap na velocidade upward)
- [ ] Na release do botão: se `vy < 0`, setar `vy = 0` (cortar pulo)
- [ ] Tap rápido = pulo baixo (~50% da altura), hold = pulo alto (100%)
- [ ] Atualizar Input.ts para rastrear `jumpJustReleased` (para detectar tap vs hold)
- [ ] Testes: verificar que tap dá vy menor que hold
- [ ] Testes: verificar que release corta vy para 0 quando ainda subindo
