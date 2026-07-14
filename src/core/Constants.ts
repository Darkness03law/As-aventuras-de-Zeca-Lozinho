// Constantes do jogo — parity exata com o Godot original
export const TILE = 16;
export const VIRT_W = 320;
export const VIRT_H = 180;
export const HALF_W = VIRT_W / 2;
export const PHASE_W = 960;
export const PHASE_H = 176;
export const CAM_Y = TILE * 5; // 80

// Player
export const WALK_SPEED = 60;
export const RUN_SPEED = 120;
export const JUMP_VEL = -306;
export const GRAVITY = 980;
export const MAX_FALL_SPEED = 480; // TILE * 30 — evita tunnelling em plataformas de 16px
export const PLAYER_W = 12; // collision
export const PLAYER_H = 20; // collision
export const PLAYER_SPRITE_W = 24; // visual
export const PLAYER_SPRITE_H = 40; // visual
export const INVINCIBILITY_TIME = 1.0;
export const RUN_FRAME_TIME = 0.15;
export const BLINK_MIN_A = 0.3;
export const BLINK_MAX_A = 1.0;
export const BLINK_INTERVAL = 0.08;

// Bonfire
export const BONFIRE_LIGHTING_TIME = 0.3;
export const BONFIRE_ANIM_TIME = 0.2;
export const BONFIRE_W = 20;
export const BONFIRE_H = 32;
export const BONFIRE_HEAL_AMOUNT = 5;

// Steam machine
export const STEAM_HOT_PUSH = -214; // vel.y
export const STEAM_COLD_ACCEL = 600; // +/s²

// Jump physics — derived from JUMP_VEL + GRAVITY
export const MAX_JUMP_HEIGHT_PX = (JUMP_VEL * JUMP_VEL) / (2 * GRAVITY); // ~47.8px
export const MAX_JUMP_HEIGHT_TILES = Math.floor(MAX_JUMP_HEIGHT_PX / TILE); // 2
export const MAX_JUMP_TIME = (2 * Math.abs(JUMP_VEL)) / GRAVITY; // ~0.624s total flight
export const MAX_JUMP_DIST_WALK_PX = WALK_SPEED * MAX_JUMP_TIME; // ~37.5px (flat ground)
export const MAX_JUMP_DIST_RUN_PX = RUN_SPEED * MAX_JUMP_TIME; // ~74.9px (flat ground)

// Fade
export const FADE_DURATION = 0.3;
export const RESPAWN_DELAY = 0.6;

// Audio
export const SFX = {
  JUMP: "sfx_jump",
  DAMAGE: "sfx_damage",
  BONFIRE: "sfx_bonfire",
  DEATH: "sfx_death",
  SELECT: "sfx_menu_select",
  LEVEL_COMPLETE: "sfx_level_complete",
} as const;

// Cores (referência visual)
export const COLORS = {
  BLACK: 0x000000,
  WHITE: 0xffffff,
  FIRE_DARK: 0xfd5b00,
  FIRE_MED: 0xfe7e00,
  FIRE_AMBER: 0xfeb700,
  FIRE_PURE: 0xfeea00,
  ICE_TOP: 0xd7f0f7,
  ICE_MID: 0xabe0ee,
  ICE_BOT: 0x74b8cb,
  METAL_BRIGHT: 0xbcb5c7,
  METAL_LIGHT: 0xa596bf,
  METAL_MID: 0x8b79a9,
  METAL_DARK: 0x736589,
  METAL_BASE: 0x4b476c,
};
