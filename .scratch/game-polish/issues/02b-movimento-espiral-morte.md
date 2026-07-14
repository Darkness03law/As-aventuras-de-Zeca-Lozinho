# 02b — Movimento Espiral na Morte

**What to build:** Durante a animação de morte, o sprite de Zeca se move em trajetória espiral (dois pedaços de fogo se separando e girando) antes de cair verticalmente.

**Blocked by:** #02a — Ciclo de Sprites de Morte

**Status:** ready-for-agent

- [ ] Durante o ciclo de morte, aplicar offset sin/cos na posição X e Y do sprite
- [ ] Simular separação: sprite se divide visualmente (pode ser 2 sprites ou offset de posição)
- [ ] Pedaco esquerdo gira no sentido horário, pedaco direito no anti-horário
- [ ] Ambos convergem para baixo e caem verticalmente
- [ ] A posição final deve ser a mesma posição onde o sprite started (para respawn)
- [ ] Usar uma posição "salva" no início da morte para garantir que o respawn seja no mesmo local
- [ ] Testes: verificar que posição X/Y muda durante morte
- [ ] Testes: verificar que posição final = posição inicial (respawn coerente)
