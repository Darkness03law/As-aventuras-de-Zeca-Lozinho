# 04 — Sistema de Pause (Escape)

**What to build:** O jogador pode pausar o jogo com Escape, vendo uma tela de "PAUSA" com opções de reiniciar ou voltar ao menu.

**Blocked by:** None — can start immediately.

**Status:** ready-for-agent

- [ ] Adicionar `_paused` flag no PhaseScene
- [ ] Toggle Escape: se não pausado → pausa, se pausado → resume
- [ ] Quando pausado: congelar updates (player, physics, steam, ice, camera)
- [ ] Criar `src/ui/PauseScreen.ts` como DOM overlay
- [ ] Design de estandarte: mesmo padrão do GameOver (bege, bordas marrons, faixa azul)
- [ ] Texto "PAUSA" em letras maiúsculas marrons
- [ ] Botão reiniciar: seta para esquerda (←) em amarelo
- [ ] Botão menu: "MENU" em marrom
- [ ] API: `PauseScreen.show(onRestart, onMenu, onResume)`
- [ ] Adicionar botão circular de pausa (laranja/amarelo) no topo-central da tela de gameplay
- [ ] Testes: verificar que Escape alterna estado paused
- [ ] Testes: verificar que updates são congelados quando paused
- [ ] Testes: verificar que PauseScreen aparece quando paused
