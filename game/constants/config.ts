/**
 * Game configuration and balance values
 */

export const GAME_CONFIG = {
  // Canvas
  CANVAS_WIDTH: 800,
  CANVAS_HEIGHT: 600,
  
  // Performance
  TARGET_FPS: 60,
  MAX_DELTA_TIME: 0.1, // Clamp dt to prevent physics explosions
  
  // Player
  PLAYER_RADIUS: 16,
  PLAYER_SPEED: 200,
  PLAYER_MAX_HEALTH: 100,
  PLAYER_START_X: 400,
  PLAYER_START_Y: 300,
  
  // Weapons
  WEAPON_COOLDOWN: 0.3, // seconds
  PROJECTILE_SPEED: 400,
  PROJECTILE_RADIUS: 6,
  PROJECTILE_DAMAGE: 10,
  PROJECTILE_LIFETIME: 2, // seconds
  WEAPON_RANGE: 300,
  
  // Enemies
  ENEMY_RADIUS: 14,
  ENEMY_SPEED: 80,
  ENEMY_HEALTH: 30,
  ENEMY_DAMAGE: 10,
  ENEMY_SPAWN_INTERVAL: 2, // seconds
  ENEMY_SPAWN_RADIUS: 400, // spawn outside view
  
  // Elite enemies (spawned less frequently, more HP)
  ELITE_MULTIPLIER: 3,
  ELITE_CHANCE: 0.1,
  
  // XP & Progression
  XP_MAGNET_RADIUS: 80,
  XP_MOVE_SPEED: 200,
  XP_VALUE: 10,
  LEVEL_UP_BASE_XP: 100,
  LEVEL_UP_SCALING: 1.3, // Each level requires 30% more XP
  
  // Pickups
  PICKUP_RADIUS: 8,
  PICKUP_LIFETIME: 30, // seconds before despawn
  
  // Collision
  SPATIAL_HASH_CELL_SIZE: 64,
  
  // Difficulty scaling
  DIFFICULTY_RAMP: 0.05, // 5% increase per minute
  WAVE_INTERVAL: 30, // seconds
  
  // UI
  HUD_PADDING: 20,
  HEALTH_BAR_WIDTH: 200,
  HEALTH_BAR_HEIGHT: 20,
  
  // Colors
  COLOR: {
    PLAYER: '#4CAF50',
    ENEMY: '#F44336',
    ELITE: '#9C27B0',
    PROJECTILE: '#FFEB3B',
    XP: '#00BCD4',
    BACKGROUND: '#1a1a1a',
    UI_TEXT: '#FFFFFF',
    HEALTH_BAR: '#4CAF50',
    HEALTH_BAR_BG: '#333333',
    XP_BAR: '#00BCD4',
  },
} as const;

// Helper to generate daily seed
export function getDailySeed(): string {
  const date = new Date();
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

// Helper to generate random seed
export function getRandomSeed(): string {
  return Math.random().toString(36).substring(2, 15);
}

