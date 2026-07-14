# 06b — Botões de Navegação no Level Complete

**What to build:** O Level Complete mostra botão de seta (próxima fase) e botão "MENU", usando o estilo scroll/banner.

**Blocked by:** #06a — Scroll/Banner Visual

**Status:** ready-for-agent

- [ ] Usar estilo `.scroll-banner` do #06a
- [ ] Texto "LEVEL CONCLUÍDO" no banner
- [ ] Elemento gráfico: fogueira mística acesa (usar bonfire_lit sprites)
- [ ] Botão seta direita (→): retangular amarelo com seta preta — avança para próxima fase
- [ ] Botão "MENU": retangular amarelo com texto marrom — volta ao menu principal
- [ ] Se `canGoNext()`: mostrar botão seta
- [ ] Se `!canGoNext()` (última fase): esconder botão seta, mostrar texto "Jogo completo!"
- [ ] Testes: verificar que botão seta chama nextPhase
- [ ] Testes: verificar que botão menu chama goToMainMenu
