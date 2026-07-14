# 03 — Tela de Game Over

**What to build:** Quando a vida de Zeca chega a zero, aparece uma tela de "ZECA FOI ABSORVIDO" com design de estandarte, botão de reiniciar e botão de menu.

**Blocked by:** #02c — Linhas de Fumaça Pós-Morte

**Status:** ready-for-agent

- [ ] Criar `src/ui/GameOver.ts` como DOM overlay
- [ ] Design de estandarte: bege com bordas marrons e faixa azul decorativa no topo
- [ ] Texto "ZECA FOI ABSORVIDO" em duas linhas, letras maiúsculas marrons
- [ ] Elemento gráfico central: base escura (cinzas) com 3 linhas onduladas de fumaça azul-cinza
- [ ] Botão reiniciar: retangular amarelo com seta preta para esquerda (←)
- [ ] Botão menu: retangular amarelo com "MENU" em marrom
- [ ] API: `GameOver.show(onRestart, onMenu)` — exibe overlay, chama callbacks
- [ ] Integrar no PhaseScene: quando player.died → aguardar animação de morte → mostrar GameOver
- [ ] GameOver bloqueia updates do jogo (freeze)
- [ ] Testes: verificar que GameOver aparece após morte completa
- [ ] Testes: verificar que onRestart chama reloadPhase
- [ ] Testes: verificar que onMenu chama goToMainMenu
