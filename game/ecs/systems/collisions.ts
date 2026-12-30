/**
 * Collision system - handles all entity collisions using spatial hash
 */

import { defineQuery, removeEntity } from 'bitecs';
import { Position, Hitbox, Tag, Health, Damage, Experience } from '../components';
import { GameWorld, createXPPickup, createParticle } from '../world';
import { SpatialHash, checkCircleCollision } from '../../math/spatialHash';
import { GAME_CONFIG } from '../../constants/config';

const spatialHash = new SpatialHash();

const collisionQuery = defineQuery([Position, Hitbox]);
const projectileQuery = defineQuery([Position, Hitbox, Tag, Damage]);
const enemyQuery = defineQuery([Position, Hitbox, Tag, Health]);
const pickupQuery = defineQuery([Position, Hitbox, Tag, Experience]);

export function collisionSystem(world: GameWorld, dt: number): void {
  // Rebuild spatial hash
  spatialHash.clear();
  const entities = collisionQuery(world.ecs);

  for (let i = 0; i < entities.length; i++) {
    const eid = entities[i];
    spatialHash.insert(eid, Position.x[eid], Position.y[eid]);
  }

  // Check projectile vs enemy collisions
  checkProjectileEnemyCollisions(world);

  // Check player vs enemy collisions
  checkPlayerEnemyCollisions(world, dt);

  // Check player vs pickup collisions
  checkPlayerPickupCollisions(world);
}

function checkProjectileEnemyCollisions(world: GameWorld): void {
  const projectiles = projectileQuery(world.ecs);

  for (let i = 0; i < projectiles.length; i++) {
    const projEid = projectiles[i];
    if (!Tag.isProjectile[projEid]) continue;

    const px = Position.x[projEid];
    const py = Position.y[projEid];
    const pr = Hitbox.radius[projEid];

    // Query nearby entities
    const nearby = spatialHash.queryNearby(px, py);

    for (let j = 0; j < nearby.length; j++) {
      const enemyEid = nearby[j];
      if (!Tag.isEnemy[enemyEid]) continue;

      const ex = Position.x[enemyEid];
      const ey = Position.y[enemyEid];
      const er = Hitbox.radius[enemyEid];

      if (checkCircleCollision(px, py, pr, ex, ey, er)) {
        // Apply damage
        const damage = Damage.value[projEid];
        Health.current[enemyEid] -= damage;
        world.damageDealt += damage;

        // Create impact particles
        for (let k = 0; k < 3; k++) {
          const angle = (k / 3) * Math.PI * 2;
          const speed = 100 + world.rng() * 50;
          createParticle(
            world,
            ex,
            ey,
            Math.cos(angle) * speed,
            Math.sin(angle) * speed,
            GAME_CONFIG.COLOR.PROJECTILE,
            0.3
          );
        }

        // Check if enemy died
        if (Health.current[enemyEid] <= 0) {
          world.enemiesKilled++;
          world.score += Tag.isElite[enemyEid] ? 50 : 10;

          // Drop XP
          const xpValue = Tag.isElite[enemyEid] ? GAME_CONFIG.XP_VALUE * 3 : GAME_CONFIG.XP_VALUE;
          createXPPickup(world, ex, ey, xpValue);

          // Create death particles
          for (let k = 0; k < 8; k++) {
            const angle = (k / 8) * Math.PI * 2;
            const speed = 150 + world.rng() * 100;
            createParticle(
              world,
              ex,
              ey,
              Math.cos(angle) * speed,
              Math.sin(angle) * speed,
              Tag.isElite[enemyEid] ? GAME_CONFIG.COLOR.ELITE : GAME_CONFIG.COLOR.ENEMY,
              0.5
            );
          }

          removeEntity(world.ecs, enemyEid);
        }

        // Remove projectile
        removeEntity(world.ecs, projEid);
        break;
      }
    }
  }
}

function checkPlayerEnemyCollisions(world: GameWorld, dt: number): void {
  const player = world.player;
  if (player === -1) return;

  const px = Position.x[player];
  const py = Position.y[player];
  const pr = Hitbox.radius[player];

  const nearby = spatialHash.queryNearby(px, py);

  for (let i = 0; i < nearby.length; i++) {
    const enemyEid = nearby[i];
    if (!Tag.isEnemy[enemyEid]) continue;

    const ex = Position.x[enemyEid];
    const ey = Position.y[enemyEid];
    const er = Hitbox.radius[enemyEid];

    if (checkCircleCollision(px, py, pr, ex, ey, er)) {
      // Player takes damage over time
      const damage = GAME_CONFIG.ENEMY_DAMAGE * dt;
      Health.current[player] -= damage;
      world.damageTaken += damage;

      // Check if player died
      if (Health.current[player] <= 0) {
        Health.current[player] = 0;
        // Game over will be handled in main game loop
      }
    }
  }
}

function checkPlayerPickupCollisions(world: GameWorld): void {
  const player = world.player;
  if (player === -1) return;

  const px = Position.x[player];
  const py = Position.y[player];
  const pr = Hitbox.radius[player];

  const pickups = pickupQuery(world.ecs);

  for (let i = 0; i < pickups.length; i++) {
    const pickupEid = pickups[i];
    if (!Tag.isPickup[pickupEid]) continue;

    const pickupX = Position.x[pickupEid];
    const pickupY = Position.y[pickupEid];
    const pickupR = Hitbox.radius[pickupEid];

    if (checkCircleCollision(px, py, pr, pickupX, pickupY, pickupR)) {
      // Collect XP
      const xpValue = Experience.value[pickupEid];
      world.experience += xpValue;

      // Check for level up
      if (world.experience >= world.experienceToNextLevel) {
        world.level++;
        world.experience -= world.experienceToNextLevel;
        world.experienceToNextLevel = Math.floor(
          GAME_CONFIG.LEVEL_UP_BASE_XP * Math.pow(GAME_CONFIG.LEVEL_UP_SCALING, world.level - 1)
        );
        world.pendingLevelUp = true;
      }

      // Create collect particles
      for (let k = 0; k < 5; k++) {
        const angle = (k / 5) * Math.PI * 2;
        const speed = 100;
        createParticle(
          world,
          pickupX,
          pickupY,
          Math.cos(angle) * speed,
          Math.sin(angle) * speed,
          GAME_CONFIG.COLOR.XP,
          0.3
        );
      }

      removeEntity(world.ecs, pickupEid);
    }
  }
}

