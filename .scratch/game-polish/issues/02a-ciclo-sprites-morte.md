# 02a — Ciclo de Sprites de Morte

**What to build:** Quando Zeca morre, seus sprites alternam entre `zeca_death_0.png` e `zeca_death_3.png` durante o timer de morte (0.6s), em vez de simplesmente desaparecer (opacity 0).

**Blocked by:** None — can start immediately.

**Status:** ready-for-agent

- [ ] No método `die()` do Player.ts, em vez de setar `opacity = 0`, iniciar ciclo de sprites de morte
- [ ] Usar `setAnimation()` com os 4 sprites `zeca_death_0..3` em sequência
- [ ] Velocidade de ciclo: ~0.15s por frame (total ~0.6s para 4 frames)
- [ ] Manter o sprite de morte visível durante todo o `RESPAWN_DELAY` (0.6s)
- [ ] No `respawn()`, resetar para `zeca_idle`
- [ ] Testes: verificar que `die()` inicia ciclo de sprites
- [ ] Testes: verificar que `respawn()` reseta textura para idle
