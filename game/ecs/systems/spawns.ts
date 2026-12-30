/**
 * Spawn system - manages enemy waves and difficulty scaling
 */

import { GameWorld, spawnEnemyWave } from '../world';
import { GAME_CONFIG } from '../../constants/config';

export function spawnSystem(world: GameWorld, dt: number): void {
  world.spawnTimer += dt;
  world.waveTimer += dt;

  // Difficulty scales over time (5% per minute)
  world.difficultyMultiplier = 1 + (world.time / 60) * GAME_CONFIG.DIFFICULTY_RAMP;

  // Spawn regular enemies
  if (world.spawnTimer >= GAME_CONFIG.ENEMY_SPAWN_INTERVAL) {
    world.spawnTimer = 0;
    const baseCount = 3;
    const scaledCount = Math.floor(baseCount * world.difficultyMultiplier);
    spawnEnemyWave(world, scaledCount);
  }

  // Spawn waves
  if (world.waveTimer >= GAME_CONFIG.WAVE_INTERVAL) {
    world.waveTimer = 0;
    const waveSize = Math.floor(10 * world.difficultyMultiplier);
    spawnEnemyWave(world, waveSize);
  }
}

