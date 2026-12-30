/**
 * bitECS component definitions
 * Each component is a typed array for maximum performance
 */

import { defineComponent, Types } from 'bitecs';

// Position in world space
export const Position = defineComponent({
  x: Types.f32,
  y: Types.f32,
});

// Velocity vector
export const Velocity = defineComponent({
  vx: Types.f32,
  vy: Types.f32,
});

// Circular hitbox (radius)
export const Hitbox = defineComponent({
  radius: Types.f32,
});

// Health tracking
export const Health = defineComponent({
  current: Types.f32,
  max: Types.f32,
});

// Visual sprite data (using RGB color + radius for simple rendering)
export const Sprite = defineComponent({
  colorR: Types.ui8,
  colorG: Types.ui8,
  colorB: Types.ui8,
  radius: Types.f32,
});

// Weapon cooldown timer
export const WeaponCooldown = defineComponent({
  current: Types.f32,
  max: Types.f32,
});

// Experience value (for pickups)
export const Experience = defineComponent({
  value: Types.ui16,
});

// Entity lifetime (auto-destroy)
export const Lifetime = defineComponent({
  current: Types.f32,
  max: Types.f32,
});

// Damage value (for projectiles)
export const Damage = defineComponent({
  value: Types.f32,
});

// Speed for movement
export const Speed = defineComponent({
  value: Types.f32,
});

// Tag components (boolean flags)
export const Tag = defineComponent({
  isPlayer: Types.ui8,
  isEnemy: Types.ui8,
  isProjectile: Types.ui8,
  isPickup: Types.ui8,
  isElite: Types.ui8,
});

// Enemy AI state
export const EnemyAI = defineComponent({
  targetX: Types.f32,
  targetY: Types.f32,
});

// Magnet effect (for XP pickups)
export const Magnetic = defineComponent({
  pullStrength: Types.f32,
});

// Screen shake effect
export const ScreenShake = defineComponent({
  intensity: Types.f32,
  duration: Types.f32,
});

// Particle effect
export const Particle = defineComponent({
  velocityX: Types.f32,
  velocityY: Types.f32,
  fadeSpeed: Types.f32,
  opacity: Types.f32,
});

