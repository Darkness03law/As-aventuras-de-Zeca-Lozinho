# 09 — Tela de Créditos (Obrigado por Jogar)

**What to build:** Após completar a Fábrica Congelada, aparece uma tela de "OBRIGADO POR JOGAR!" com Zeca, fogueira e título do jogo.

**Blocked by:** #06b — Botões de Navegação no Level Complete

**Status:** ready-for-agent

- [ ] Criar `src/ui/Credits.ts` como DOM overlay
- [ ] Fundo: céu azul com degradê vertical (`#4A78C2` → `#7BA0D8` → `#B8C8E8`)
- [ ] Nuvens: 2–3 silhuetas lavanda-claro (`#C8D4EC`) atrás do texto
- [ ] Estrelas/faíscas: ~6–8 estrelas 4 pontas amarelas (`#FFE34D`) espalhadas
- [ ] Base inferior: barreira contínua de chamas (amarelo→laranja→vermelho, ~25–40px altura)
- [ ] Zeca Lozinho: canto esquerdo (~30% largura), meio corpo, boca aberta (feliz), contorno marrom-avermelhado (`#5C1407`)
- [ ] Fogueira: canto inferior direito (~20% altura), tripé de troncos (`#8B4A1F`), chama acesa
- [ ] Texto "OBRIGADO" — fonte arcade bold, gradiente `#FFE34D` → `#FF9A2E` → `#FF6A1F`, contorno `#7A1F08`, sombra `#3A0F05`
- [ ] Texto "POR JOGAR!" — abaixo, mesmo estilo
- [ ] Texto "AS AVENTURAS DE" — menor, gradiente `#FF7A2A` → `#D9461A`
- [ ] Texto "ZECA LOZINHO" — abaixo, mesmo estilo da linha anterior
- [ ] Gradientes em faixas discretas (3–4 bandas, não suave)
- [ ] Enter → volta ao menu principal
- [ ] Integrar no Game.ts: quando Fábrica Congelada completa + botão seta → Credits (não próxima fase)
- [ ] Adicionar `canGoCredits()` no GameState
- [ ] Testes: verificar que completar Fábrica Congelada oferece créditos
- [ ] Testes: verificar que Enter nos créditos volta ao menu
