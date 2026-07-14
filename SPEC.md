# Spec: As Aventuras de Zeca Lozinho — Game Polish & Missing Features

## Problem Statement

The game "As Aventuras de Zeca Lozinho" has a solid functional core (physics, rendering, 2 phases, 68 tests) but is missing several features described in the LORE.md bible and expected by players. Key gaps include: no variable jump height, no death animation (sprites exist but aren't used), no Game Over screen, no final credits screen, no visual feedback in phase selection, no mouse support in menus, and minimal HUD (only hearts, no bonfire count). These missing pieces prevent the game from delivering the full experience described in the design document.

## Solution

Implement all missing features and polish items to bring the game to parity with the LORE.md specification. The work is organized into logical groups: core mechanics, UI screens, menu polish, and HUD improvements.

## User Stories

### Core Mechanics

1. As a player, I want to hold the jump button for a higher jump so that I can reach distant platforms
2. As a player, I want to tap the jump button for a short hop so that I can make precise movements
3. As a player, I want to see Zeca's death animation (two fire pieces spiraling and falling) when I die so that the death feels impactful
4. As a player, I want to see three wavy smoke lines rise from the ground after Zeca is absorbed so that the death animation feels complete

### Game Over Screen

5. As a player, I want to see a "ZECA FOI ABSORVIDO" screen when I die so that I know the game is paused
6. As a player, I want to see a restart button (arrow icon) on the Game Over screen so that I can retry the level
7. As a player, I want to see a "MENU" button on the Game Over screen so that I can return to the main menu
8. As a player, I want the Game Over screen to use the scroll/banner design (bege with brown borders and blue decorative top) so that it matches the visual style
9. As a player, I want the Game Over screen to show a visual of extinguished embers with three wavy smoke lines so that it reinforces the death theme

### Final Credits Screen

10. As a player, I want to see an "OBRIGADO POR JOGAR!" screen after completing the Fábrica Congelada so that I feel rewarded
11. As a player, I want the credits screen to show Zeca and a lit bonfire so that the visual ties back to the game
12. As a player, I want the credits screen to display "AS AVENTURAS DE ZECA LOZINHO" so that the game title is reinforced
13. As a player, I want to press Enter on the credits screen to return to the main menu so that I can play again

### Level Complete Screen

14. As a player, I want the Level Complete screen to use the scroll/banner design (bege with brown borders and blue decorative top) so that it matches the visual style
15. As a player, I want the Level Complete screen to show a lit bonfire illustration so that it symbolizes the objective completed
16. As a player, I want a "next phase" button (right arrow) on the Level Complete screen so that I can advance
17. As a player, I want a "MENU" button on the Level Complete screen so that I can return to the main menu
18. As a player, I want the "next phase" button on the Fábrica Congelada completion to go to the credits screen instead of another level

### Phase Select Screen

19. As a player, I want to see a visual highlight on the currently selected phase card so that I know which phase I'm about to enter
20. As a player, I want to see locked phases visually dimmed or marked so that I know which phases are not yet available
21. As a player, I want to click on a phase card with the mouse so that I can select phases without the keyboard
22. As a player, I want keyboard navigation (up/down arrows) to move between phase cards so that I can use the keyboard exclusively

### Main Menu

23. As a player, I want to click the "JOGAR" button with the mouse so that I can start the game without the keyboard
24. As a player, I want to press Enter or Space on the main menu so that I can start the game with the keyboard

### HUD Improvements

25. As a player, I want to see the HP heart icon in the top-left corner during gameplay so that I know my current health
26. As a player, I want the heart to show a number (0-5) in the center so that I can read my exact HP
27. As a player, I want the heart to have a laranja (orange) border and amarelo (yellow) fill so that it matches the fire theme

### Pause Screen

28. As a player, I want to press Escape during gameplay to pause the game so that I can take a break
29. As a player, I want to see a "PAUSA" screen with the scroll/banner design when paused so that the visual style is consistent
30. As a player, I want a restart button on the pause screen so that I can restart the current level
31. As a player, I want a "MENU" button on the pause screen so that I can return to the main menu
32. As a player, I want to press Escape again to unpause and resume gameplay

### Animation Polish

33. As a player, I want Zeca's idle animation to show his topete (flame hair) swaying from side to side so that the character feels alive
34. As a player, I want Zeca's walk animation to show leg movement and topete leaning opposite to the direction so that movement feels dynamic
35. As a player, I want Zeca's run animation to show faster leg movement and more violent topete sway so that running feels faster than walking
36. As a player, I want Zeca's jump animation to show his eyes splitting into squares and topete going down so that jumping feels expressive
37. As a player, I want Zeca's fall animation to mirror the jump preparation pose so that falling feels natural

### Bonfire Animation

38. As a player, I want the bonfire ignition animation to show flames growing from a spark with a particle burst at the peak so that lighting feels satisfying
39. As a player, I want the lit bonfire to have a looping animation with subtle flame flicker so that it feels alive
40. As a player, I want the bonfire to have an orbiting particle aura so that it conveys mystical energy

### Visual Consistency

41. As a player, I want all UI screens (Game Over, Pause, Level Complete, Credits) to use the same scroll/banner design so that the visual language is consistent
42. As a player, I want the color palette across all screens to use fire tones (yellow, orange, red) against dark backgrounds so that the theme is reinforced
43. As a player, I want all text to use the pixel art font style so that the retro aesthetic is maintained

## Implementation Decisions

### Modules to Build/Modify

- **`src/entities/Player.ts`** — Add variable jump height (hold = higher jump), implement death animation using `zeca_death_0..3.png` sprites
- **`src/ui/GameOver.ts`** — New DOM overlay screen with scroll/banner design, restart and menu buttons
- **`src/ui/Credits.ts`** — New DOM overlay screen for final "OBRIGADO POR JOGAR!" with Zeca and bonfire visuals
- **`src/ui/LevelComplete.ts`** — Redesign to use scroll/banner layout with next-arrow and menu buttons
- **`src/ui/PauseScreen.ts`** — New DOM overlay screen with scroll/banner design, restart and menu buttons
- **`src/ui/HUD.ts`** — Redesign to show heart with number (0-5) instead of 5 separate heart images
- **`src/scenes/PhaseSelect.ts`** — Add visual selection highlight, locked phase indicator, mouse click support
- **`src/scenes/MainMenu.ts`** — Add mouse click support for the JOGAR button
- **`src/scenes/PhaseScene.ts`** — Add pause trigger (Escape key), integrate GameOver screen on death
- **`src/core/Game.ts`** — Add credits screen navigation after Fábrica Congelada completion
- **`src/state/GameState.ts`** — Add `canGoCredits()` method for post-Fábrica Congelada navigation

### Key Technical Decisions

- **Variable jump height:** Implement via a `_jumpHeld` flag. When jump is first pressed, set `vy = JUMP_VEL`. While held and `vy < 0`, apply reduced gravity (or cap upward velocity). On release, if `vy < 0`, set `vy = 0` (cut short). This gives tap=short, hold=tall.
- **Death animation:** Use frame-based animation on `zeca_death_0..3.png` sprites. Play during the death timer (0.6s) before respawn. The spiraling motion can be simulated with sin/cos offset on x/y position.
- **UI screens as DOM overlays:** Consistent with existing pattern (HUD, LevelComplete, Fader all use DOM). New screens follow the same `pointer-events: none` container pattern.
- **Scroll/banner design:** All overlay screens (Game Over, Pause, Level Complete, Credits) use a shared CSS class for the bege/brown/blue banner visual.
- **Heart with number:** Replace 5 `<img>` elements with a single `<img>` (heart_full.png) + a `<span>` overlay for the number text. Simpler DOM, easier to update.
- **Mouse support:** Add PixiJS `eventMode = 'static'` + `click` listeners on interactive elements (PhaseSelect cards, MainMenu button). Maintain keyboard as primary input.
- **Pause system:** Add `_paused` flag to PhaseScene. On Escape toggle, freeze all updates (player, physics, steam, ice) and show/hide PauseScreen overlay.
- **Credits trigger:** In Game.ts, when `goToPhase(FABRICA_CONGELADA)` completes and user presses next, check if `currentPhase === FABRICA_CONGELADA && isPhaseCompleted(FABRICA_CONGELADA)` → show Credits instead of next phase.

### Schema Changes

None. GameState schema remains the same (localStorage save data). No new persistence needed.

### API Contracts

- `GameOver.show(onRestart: () => void, onMenu: () => void): void` — displays overlay, calls callbacks
- `Credits.show(onMenu: () => void): void` — displays overlay, calls callback on Enter
- `PauseScreen.show(onRestart: () => void, onMenu: () => void, onResume: () => void): void`
- `HUD.update(hearts: number): void` — same interface, different internal rendering
- `Player.setVariableJump(enabled: boolean): void` — toggle variable jump behavior

## Testing Decisions

### What Makes a Good Test

- Test external behavior (state transitions, signal emissions, AABB overlaps) not internal implementation
- Use `forceKey()` for input simulation in tests
- Test pure logic without DOM/PixiJS dependencies where possible
- Focus on the new mechanics (variable jump, death animation state machine) and state transitions (pause, game over, credits navigation)

### Modules to Test

- **`Player.ts`** — Variable jump height: test that short tap gives lower jump than long hold
- **`Player.ts`** — Death animation: test that `zeca_death_*` sprites cycle during death timer
- **`PhaseScene.ts`** — Pause: test that `_paused` flag freezes updates
- **`PhaseScene.ts`** — Game Over: test that death shows GameOver screen before respawn
- **`GameState.ts`** — Credits navigation: test that completing Fábrica Congelada enables credits path
- **`Bonfire.ts`** — No changes needed, existing tests cover state machine

### Prior Art

Existing test suites in `tests/unit/` provide patterns:
- `player_health.test.ts` — damage, i-frames, death, respawn (pattern for death animation tests)
- `bonfire.test.ts` — state machine transitions (pattern for UI state tests)
- `death_respawn.test.ts` — death signal, timer, respawn (pattern for pause/game over tests)
- `game_state.test.ts` — phase completion, unlock (pattern for credits navigation tests)

## Out of Scope

- **New sprites or audio assets** — All required assets already exist in `public/assets/`
- **Level design changes** — Platform layouts, bonfire positions, and steam machine positions are final
- **Physics changes** — AABB collision, gravity, and movement constants remain as-is
- **New phases** — Only Montes Gelados and Fábrica Congelada exist
- **Save/load system** — localStorage persistence already works, no changes needed
- **Mobile touch controls** — Desktop-only (keyboard + mouse)
- **Performance optimization** — Current PixiJS rendering is adequate for 320×180 pixel art
- **Localization** — All text remains in Portuguese (BR)
- **Sound design** — 6 SFX + 1 music loop already exist and work

## Further Notes

### Asset Reference

All 33 sprites and 7 WAV audio files are already loaded and present:
- Sprites: `zeca_idle`, `zeca_run_0/1`, `zeca_jump`, `zeca_fall`, `zeca_death_0..3`, `bonfire_unlit`, `bonfire_lit_0/1`, `heart_full`, `heart_empty`, `bg_menu`, `bg_phase_select`, `bg_mountain`, `bg_factory`, `play_button`, `card_montes`, `card_fabrica`, `tile_*`, `steam_machine_*`, `ice_cursor`, `icon`, `arrow_right`
- Audio: `sfx_jump`, `sfx_damage`, `sfx_bonfire`, `sfx_death`, `sfx_menu_select`, `sfx_level_complete`, `music_phase`

### Visual Design Reference

The LORE.md file contains pixel-perfect descriptions of every screen, animation, and UI element with hex color codes. Use it as the single source of truth for visual implementation.

### Priority Order

1. **Variable jump height** — Core mechanic, affects all platforming
2. **Death animation** — Uses existing sprites, high visual impact
3. **Game Over screen** — Required for death flow completeness
4. **Pause screen** — Quality-of-life, frequently requested
5. **Level Complete redesign** — Visual polish
6. **Phase Select mouse support** — Accessibility
7. **HUD redesign** — Better HP feedback
8. **Credits screen** — Endgame reward
9. **Main Menu mouse support** — Convenience
10. **Animation polish** (idle, walk, run, jump, fall) — Last, as existing animations are functional
