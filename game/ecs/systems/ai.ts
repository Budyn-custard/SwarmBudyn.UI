/**
 * AI system - enemy movement and behavior
 */

import { defineQuery } from 'bitecs';
import { Position, Velocity, Tag, EnemyAI, Speed } from '../components';
import { GameWorld } from '../world';
import { normalize } from '../../math/spatialHash';

const enemyQuery = defineQuery([Position, Velocity, Tag, EnemyAI, Speed]);

export function aiSystem(world: GameWorld, dt: number): void {
  const player = world.player;
  if (player === -1) return;

  const playerX = Position.x[player];
  const playerY = Position.y[player];

  const enemies = enemyQuery(world.ecs);

  for (let i = 0; i < enemies.length; i++) {
    const eid = enemies[i];
    if (!Tag.isEnemy[eid]) continue;

    const ex = Position.x[eid];
    const ey = Position.y[eid];

    // Move towards player
    const dx = playerX - ex;
    const dy = playerY - ey;
    const dir = normalize(dx, dy);

    const speed = Speed.value[eid];
    Velocity.vx[eid] = dir.x * speed;
    Velocity.vy[eid] = dir.y * speed;

    // Update AI target
    EnemyAI.targetX[eid] = playerX;
    EnemyAI.targetY[eid] = playerY;
  }
}

