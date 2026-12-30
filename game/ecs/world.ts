/**
 * ECS World and entity factories
 */

import { createWorld, IWorld, addEntity, addComponent } from 'bitecs';
import seedrandom from 'seedrandom';
import {
  Position,
  Velocity,
  Hitbox,
  Health,
  Sprite,
  WeaponCooldown,
  Experience,
  Lifetime,
  Damage,
  Speed,
  Tag,
  EnemyAI,
  Magnetic,
  Particle,
} from './components';
import { GAME_CONFIG } from '../constants/config';

export interface GameWorld {
  ecs: IWorld;
  rng: seedrandom.PRNG;
  seed: string;
  time: number;
  score: number;
  level: number;
  experience: number;
  experienceToNextLevel: number;
  enemiesKilled: number;
  damageDealt: number;
  damageTaken: number;
  spawnTimer: number;
  waveTimer: number;
  difficultyMultiplier: number;
  player: number; // player entity ID
  pendingLevelUp: boolean;
}

export function createGameWorld(seed: string): GameWorld {
  const world = createWorld();
  const rng = seedrandom(seed);

  return {
    ecs: world,
    rng,
    seed,
    time: 0,
    score: 0,
    level: 1,
    experience: 0,
    experienceToNextLevel: GAME_CONFIG.LEVEL_UP_BASE_XP,
    enemiesKilled: 0,
    damageDealt: 0,
    damageTaken: 0,
    spawnTimer: 0,
    waveTimer: 0,
    difficultyMultiplier: 1,
    player: -1,
    pendingLevelUp: false,
  };
}

// Entity factories

export function createPlayer(world: GameWorld): number {
  const eid = addEntity(world.ecs);

  addComponent(world.ecs, Position, eid);
  Position.x[eid] = GAME_CONFIG.PLAYER_START_X;
  Position.y[eid] = GAME_CONFIG.PLAYER_START_Y;

  addComponent(world.ecs, Velocity, eid);
  Velocity.vx[eid] = 0;
  Velocity.vy[eid] = 0;

  addComponent(world.ecs, Speed, eid);
  Speed.value[eid] = GAME_CONFIG.PLAYER_SPEED;

  addComponent(world.ecs, Hitbox, eid);
  Hitbox.radius[eid] = GAME_CONFIG.PLAYER_RADIUS;

  addComponent(world.ecs, Health, eid);
  Health.current[eid] = GAME_CONFIG.PLAYER_MAX_HEALTH;
  Health.max[eid] = GAME_CONFIG.PLAYER_MAX_HEALTH;

  addComponent(world.ecs, Sprite, eid);
  const playerColor = hexToRgb(GAME_CONFIG.COLOR.PLAYER);
  Sprite.colorR[eid] = playerColor.r;
  Sprite.colorG[eid] = playerColor.g;
  Sprite.colorB[eid] = playerColor.b;
  Sprite.radius[eid] = GAME_CONFIG.PLAYER_RADIUS;

  addComponent(world.ecs, WeaponCooldown, eid);
  WeaponCooldown.current[eid] = 0;
  WeaponCooldown.max[eid] = GAME_CONFIG.WEAPON_COOLDOWN;

  addComponent(world.ecs, Tag, eid);
  Tag.isPlayer[eid] = 1;

  world.player = eid;
  return eid;
}

export function createEnemy(world: GameWorld, x: number, y: number, isElite = false): number {
  const eid = addEntity(world.ecs);

  addComponent(world.ecs, Position, eid);
  Position.x[eid] = x;
  Position.y[eid] = y;

  addComponent(world.ecs, Velocity, eid);
  Velocity.vx[eid] = 0;
  Velocity.vy[eid] = 0;

  addComponent(world.ecs, Speed, eid);
  Speed.value[eid] = GAME_CONFIG.ENEMY_SPEED;

  addComponent(world.ecs, Hitbox, eid);
  Hitbox.radius[eid] = GAME_CONFIG.ENEMY_RADIUS * (isElite ? 1.5 : 1);

  addComponent(world.ecs, Health, eid);
  const health = GAME_CONFIG.ENEMY_HEALTH * (isElite ? GAME_CONFIG.ELITE_MULTIPLIER : 1) * world.difficultyMultiplier;
  Health.current[eid] = health;
  Health.max[eid] = health;

  addComponent(world.ecs, Sprite, eid);
  const color = hexToRgb(isElite ? GAME_CONFIG.COLOR.ELITE : GAME_CONFIG.COLOR.ENEMY);
  Sprite.colorR[eid] = color.r;
  Sprite.colorG[eid] = color.g;
  Sprite.colorB[eid] = color.b;
  Sprite.radius[eid] = GAME_CONFIG.ENEMY_RADIUS * (isElite ? 1.5 : 1);

  addComponent(world.ecs, Tag, eid);
  Tag.isEnemy[eid] = 1;
  Tag.isElite[eid] = isElite ? 1 : 0;

  addComponent(world.ecs, EnemyAI, eid);

  return eid;
}

export function createProjectile(world: GameWorld, x: number, y: number, vx: number, vy: number): number {
  const eid = addEntity(world.ecs);

  addComponent(world.ecs, Position, eid);
  Position.x[eid] = x;
  Position.y[eid] = y;

  addComponent(world.ecs, Velocity, eid);
  Velocity.vx[eid] = vx;
  Velocity.vy[eid] = vy;

  addComponent(world.ecs, Hitbox, eid);
  Hitbox.radius[eid] = GAME_CONFIG.PROJECTILE_RADIUS;

  addComponent(world.ecs, Sprite, eid);
  const color = hexToRgb(GAME_CONFIG.COLOR.PROJECTILE);
  Sprite.colorR[eid] = color.r;
  Sprite.colorG[eid] = color.g;
  Sprite.colorB[eid] = color.b;
  Sprite.radius[eid] = GAME_CONFIG.PROJECTILE_RADIUS;

  addComponent(world.ecs, Damage, eid);
  Damage.value[eid] = GAME_CONFIG.PROJECTILE_DAMAGE;

  addComponent(world.ecs, Lifetime, eid);
  Lifetime.current[eid] = 0;
  Lifetime.max[eid] = GAME_CONFIG.PROJECTILE_LIFETIME;

  addComponent(world.ecs, Tag, eid);
  Tag.isProjectile[eid] = 1;

  return eid;
}

export function createXPPickup(world: GameWorld, x: number, y: number, value: number): number {
  const eid = addEntity(world.ecs);

  addComponent(world.ecs, Position, eid);
  Position.x[eid] = x;
  Position.y[eid] = y;

  addComponent(world.ecs, Velocity, eid);
  Velocity.vx[eid] = 0;
  Velocity.vy[eid] = 0;

  addComponent(world.ecs, Hitbox, eid);
  Hitbox.radius[eid] = GAME_CONFIG.PICKUP_RADIUS;

  addComponent(world.ecs, Sprite, eid);
  const color = hexToRgb(GAME_CONFIG.COLOR.XP);
  Sprite.colorR[eid] = color.r;
  Sprite.colorG[eid] = color.g;
  Sprite.colorB[eid] = color.b;
  Sprite.radius[eid] = GAME_CONFIG.PICKUP_RADIUS;

  addComponent(world.ecs, Experience, eid);
  Experience.value[eid] = value;

  addComponent(world.ecs, Lifetime, eid);
  Lifetime.current[eid] = 0;
  Lifetime.max[eid] = GAME_CONFIG.PICKUP_LIFETIME;

  addComponent(world.ecs, Tag, eid);
  Tag.isPickup[eid] = 1;

  addComponent(world.ecs, Magnetic, eid);
  Magnetic.pullStrength[eid] = GAME_CONFIG.XP_MOVE_SPEED;

  return eid;
}

export function createParticle(
  world: GameWorld,
  x: number,
  y: number,
  vx: number,
  vy: number,
  color: string,
  lifetime: number
): number {
  const eid = addEntity(world.ecs);

  addComponent(world.ecs, Position, eid);
  Position.x[eid] = x;
  Position.y[eid] = y;

  addComponent(world.ecs, Velocity, eid);
  Velocity.vx[eid] = vx;
  Velocity.vy[eid] = vy;

  addComponent(world.ecs, Sprite, eid);
  const rgb = hexToRgb(color);
  Sprite.colorR[eid] = rgb.r;
  Sprite.colorG[eid] = rgb.g;
  Sprite.colorB[eid] = rgb.b;
  Sprite.radius[eid] = 3;

  addComponent(world.ecs, Lifetime, eid);
  Lifetime.current[eid] = 0;
  Lifetime.max[eid] = lifetime;

  addComponent(world.ecs, Particle, eid);
  Particle.velocityX[eid] = vx;
  Particle.velocityY[eid] = vy;
  Particle.fadeSpeed[eid] = 1 / lifetime;
  Particle.opacity[eid] = 1;

  return eid;
}

// Utility functions

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : { r: 255, g: 255, b: 255 };
}

export function spawnEnemyWave(world: GameWorld, count: number): void {
  const playerX = Position.x[world.player];
  const playerY = Position.y[world.player];

  for (let i = 0; i < count; i++) {
    // Spawn enemies around the player in a circle
    const angle = (i / count) * Math.PI * 2;
    const distance = GAME_CONFIG.ENEMY_SPAWN_RADIUS;
    const x = playerX + Math.cos(angle) * distance;
    const y = playerY + Math.sin(angle) * distance;

    const isElite = world.rng() < GAME_CONFIG.ELITE_CHANCE;
    createEnemy(world, x, y, isElite);
  }
}

