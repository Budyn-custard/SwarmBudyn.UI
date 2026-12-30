/**
 * Weapon system - handles auto-firing from player
 */

import { defineQuery } from 'bitecs';
import { Position, WeaponCooldown, Tag, Hitbox } from '../components';
import { GameWorld, createProjectile } from '../world';
import { GAME_CONFIG } from '../../constants/config';
import { normalize } from '../../math/spatialHash';

const weaponQuery = defineQuery([Position, WeaponCooldown, Tag]);
const enemyQuery = defineQuery([Position, Tag]);

export function weaponSystem(world: GameWorld, dt: number): void {
  const entities = weaponQuery(world.ecs);

  for (let i = 0; i < entities.length; i++) {
    const eid = entities[i];

    // Only process player entities with weapons
    if (!Tag.isPlayer[eid]) continue;

    // Update cooldown
    WeaponCooldown.current[eid] = Math.max(0, WeaponCooldown.current[eid] - dt);

    // Check if can fire
    if (WeaponCooldown.current[eid] === 0) {
      // Find nearest enemy
      const nearest = findNearestEnemy(world, eid);

      if (nearest !== -1) {
        const px = Position.x[eid];
        const py = Position.y[eid];
        const ex = Position.x[nearest];
        const ey = Position.y[nearest];

        // Check if in range
        const dx = ex - px;
        const dy = ey - py;
        const distSq = dx * dx + dy * dy;
        const rangeSq = GAME_CONFIG.WEAPON_RANGE * GAME_CONFIG.WEAPON_RANGE;

        if (distSq < rangeSq) {
          // Fire projectile towards enemy
          const dir = normalize(dx, dy);
          const vx = dir.x * GAME_CONFIG.PROJECTILE_SPEED;
          const vy = dir.y * GAME_CONFIG.PROJECTILE_SPEED;

          createProjectile(world, px, py, vx, vy);

          // Reset cooldown
          WeaponCooldown.current[eid] = WeaponCooldown.max[eid];
        }
      }
    }
  }
}

function findNearestEnemy(world: GameWorld, playerEid: number): number {
  const enemies = enemyQuery(world.ecs);
  let nearest = -1;
  let minDistSq = Infinity;

  const px = Position.x[playerEid];
  const py = Position.y[playerEid];

  for (let i = 0; i < enemies.length; i++) {
    const eid = enemies[i];
    if (!Tag.isEnemy[eid]) continue;

    const ex = Position.x[eid];
    const ey = Position.y[eid];
    const dx = ex - px;
    const dy = ey - py;
    const distSq = dx * dx + dy * dy;

    if (distSq < minDistSq) {
      minDistSq = distSq;
      nearest = eid;
    }
  }

  return nearest;
}

