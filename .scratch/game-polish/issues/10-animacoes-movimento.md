# 10 — Animações de Movimento do Zeca

**What to build:** As animações idle, walk, run, jump e fall do Zeca usam o topete (cabelo de fogo) como indicador visual de movimento, conforme descrito no LORE.md.

**Blocked by:** None — can start immediately.

**Status:** ready-for-agent

- [ ] **Idle:** Topete balança de um lado para o outro (2-3 frames de oscillation)
- [ ] **Walk:** Pernas se movem, topete inclina para trás da direção do movimento
- [ ] **Run:** Pernas se movem mais rápido, corpo levemente inclinado, topete oscila violentamente
- [ ] **Jump:** Olhos se dividem em quadrados, topete vai para baixo durante o salto
- [ ] **Fall:** Mesmo pose de jump preparation (topete para baixo, olhos quadrados)
- [ ] Verificar se sprites necessários existem no zip de assets (`/home/rodrigo/Downloads/Sprites de Aventuras de Zeca Lozinho.zip`)
- [ ] Se faltam sprites, extrair do zip e adicionar ao preload em main.ts
- [ ] Implementar frame-based animation no Sprite.ts (já tem `setAnimation`)
- [ ] Testes: verificar que idle animação alterna frames
- [ ] Testes: verificar que walk/run escolhe sprite correto baseado em velocidade
