/**
 * Cleanup system - removes entities by lifetime or off-screen
 */

import { defineQuery, removeEntity } from 'bitecs';
import { Position, Lifetime } from '../components';
import { GameWorld } from '../world';
import { GAME_CONFIG } from '../../constants/config';

const lifetimeQuery = defineQuery([Lifetime]);
const positionQuery = defineQuery([Position]);

export function cleanupSystem(world: GameWorld, dt: number): void {
  // Remove entities that exceeded their lifetime
  const entities = lifetimeQuery(world.ecs);

  for (let i = 0; i < entities.length; i++) {
    const eid = entities[i];
    Lifetime.current[eid] += dt;

    if (Lifetime.current[eid] >= Lifetime.max[eid]) {
      removeEntity(world.ecs, eid);
    }
  }

  // Remove entities that are far off-screen
  const allEntities = positionQuery(world.ecs);
  const margin = 200;

  for (let i = 0; i < allEntities.length; i++) {
    const eid = allEntities[i];
    const x = Position.x[eid];
    const y = Position.y[eid];

    if (
      x < -margin ||
      x > GAME_CONFIG.CANVAS_WIDTH + margin ||
      y < -margin ||
      y > GAME_CONFIG.CANVAS_HEIGHT + margin
    ) {
      // Don't remove player
      if (eid !== world.player) {
        removeEntity(world.ecs, eid);
      }
    }
  }
}

