# Zecalozinho Web

Pixel art 2D platformer — PixiJS 8 + TypeScript + Vite.
320×180, nearest-neighbor filtering, 2 fases, 68 testes.

> **Lore completa:** Veja [LORE.md](./LORE.md) para a bíblia da lore do jogo — design do personagem, animações, telas, controles, fases e mecânicas.

## Dev setup

| Comando | O que faz |
|---|---|
| `devbox run dev` | Dev server (localhost:5173) com HMR |
| `devbox run build` | Build produção → `dist/` |
| `devbox run test` | Rodar 68 testes Vitest (headless, sem browser) |

Assets: 33 sprites + 7 WAV em `public/assets/`. Gerados por `tools/generate_sprites.py` e `tools/generate_audio.py` no projeto Godot original.

## Testes

68 testes em 9 suites. Rodam em Node (sem browser), testam lógica pura:
`devbox run test`

| Suite | Tests | O que cobre |
|---|---|---|
| `game_state` | 12 | Progressão, unlock, reset |
| `aabb` | 7 | overlap, overlapAmount (direção) |
| `physics` | 8 | Gravidade, colisão, movimento, pulo, terminal vel |
| `bonfire` | 7 | UNLIT→LIGHTING→LIT, signal, range |
| `player_health` | 14 | Dano, i-frames, morte, cura, respawn |
| `ice` | 3 | Trigger de dano via overlap |
| `steam` | 3 | HOT push -214, COLD accel +600, zone |
| `phase_completion` | 8 | Fases completas → GameState |
| `death_respawn` | 6 | Death signal, timer, respawn |

## Game Design Resumo

- **Objetivo:** Acender todas as fogueiras de cada fase se aproximando delas
- **Vida:** 5 HP, perde 1/seg em plataformas de gelo (azul), cura ao acender fogueira
- **Morte:** Volta ao início da fase (canto inferior esquerdo)
- **Fases:** Montes Gelados (2 fogueiras, gelo/metal/neve) e Fábrica Congelada (3 fogueiras, vapor quente/frio)
- **Telas:** Menu Principal → Seleção de Fases → Gameplay → Level Concluído / Pause / Game Over → Tela Final (após Fábrica Congelada)
- **Sem salvamento:** Ordem das fases é livre

## Arquitetura

```
src/
├── main.ts              # Bootstrap: init PixiJS, preload 33 texturas, game loop
├── core/
│   ├── Constants.ts     # WALK=60, JUMP=-306, GRAVITY=980, TILE=16...
│   ├── AABB.ts          # Rect + overlap + overlapAmount
│   ├── Signal.ts        # Emitter tipado
│   ├── Input.ts         # Singleton teclado (window keydown/keyup)
│   ├── Physics.ts       # moveAndSlide custom AABB (sub-stepping anti-tunnelling)
│   └── Game.ts          # Orquestrador: swap cena com fade, localStorage
├── render/
│   ├── Renderer.ts      # PixiJS 320×180 + nearest-neighbor upscale
│   ├── Camera.ts        # Container offset com clamp+round (pixel snap)
│   └── Sprite.ts        # Wrapper: setTexture, setAnimation, setFlip, setOpacity
├── entities/
│   ├── Player.ts        # update(dt, statics, triggers) → lógica pura
│   ├── Bonfire.ts       # State machine + sprite + signal lit
│   ├── SteamMachine.ts  # HOT push up / COLD push down
│   └── IceArea.ts       # Trigger overlap
├── scenes/
│   ├── Scene.ts         # Interface { enter, update, exit }
│   ├── MainMenu.ts      # bg_menu + play_button overlay
│   ├── PhaseSelect.ts   # bg_phase_select + zonas de clique invisíveis
│   ├── PhaseScene.ts    # Base: build, camera, parallax, ice, steam, death
│   ├── MontesGelados.ts # 2 bonfires, 7 ice rects, stair, snow
│   └── FabricaCongelada.ts # 3 bonfires, 3 ice, 5 steam machines
├── ui/                  # DOM overlay
│   ├── HUD.ts           # 5 mini-Zeca flame faces
│   ├── Fader.ts         # GSAP fade in/out
│   └── LevelComplete.ts # Overlay completo
├── state/
│   ├── GameState.ts     # Progressão (localStorage persist)
│   └── AudioManager.ts  # Howler.js: 6 SFX + music loop
└── data/
    └── phases.ts        # Arrays de rects (port do Godot _build_level)
```

## Física

- **moveAndSlide custom AABB** (~50 linhas), não usa Rapier/planck
- Gravidade condicional (só quando `!onFloor`), vy zerado no chão
- Sub-stepping Y anti-tunnelling (passos ≤ TILE = 16px)
- `MAX_FALL_SPEED=480` (TILE × 30)

## Render

- PixiJS 8, `SCALE_MODES.NEAREST` (pixel art)
- Viewport virtual 320×180, upscale por `Math.floor()` (escala inteira)
- Camera ortho y-down: container offset = screen_center - camera_position

## Input

- `window` keydown/keyup, não canvas (evita foco)
- Ações: move_left (A/←), move_right (D/→), jump (W/↑), run (Shift+A/D ou Shift+←/→)
- Pulo variável: tap = pulo baixo, hold = pulo alto
- `forceKey()` para testes
