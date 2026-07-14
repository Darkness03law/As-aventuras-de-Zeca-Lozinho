# 07 — Phase Select: Mouse + Highlight Visual

**What to build:** A tela de seleção de fases suporta clique do mouse e mostra qual fase está selecionada (highlight) e quais estão bloqueadas.

**Blocked by:** None — can start immediately.

**Status:** ready-for-agent

- [ ] Adicionar `eventMode = 'static'` + listener de `click` nos cards PixiJS
- [ ] Highlight visual: borda brilhante ou opacidade aumentada no card selecionado
- [ ] Fases bloqueadas: visualmente dimmadas (opacidade reduzida ou overlay escuro)
- [ ] Manter navegação por teclado (setas cima/baixo) funcionando
- [ ] Click no card = selecionar e entrar na fase (mesmo que teclado)
- [ ] Verificar `gameState.isUnlocked()` antes de permitir entrada
- [ ] Testes: verificar que click no card desbloqueado entra na fase
- [ ] Testes: verificar que click no card bloqueado não faz nada
