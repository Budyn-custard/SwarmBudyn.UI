/**
 * Movement system - integrates velocity into position
 */

import { defineQuery } from 'bitecs';
import { Position, Velocity, Speed } from '../components';
import { GameWorld } from '../world';
import { GAME_CONFIG } from '../../constants/config';

const movementQuery = defineQuery([Position, Velocity]);

export function movementSystem(world: GameWorld, dt: number): void {
  const entities = movementQuery(world.ecs);

  for (let i = 0; i < entities.length; i++) {
    const eid = entities[i];

    // Integrate velocity
    Position.x[eid] += Velocity.vx[eid] * dt;
    Position.y[eid] += Velocity.vy[eid] * dt;

    // Clamp to world bounds (simple boundary)
    const margin = 50;
    Position.x[eid] = Math.max(margin, Math.min(GAME_CONFIG.CANVAS_WIDTH - margin, Position.x[eid]));
    Position.y[eid] = Math.max(margin, Math.min(GAME_CONFIG.CANVAS_HEIGHT - margin, Position.y[eid]));
  }
}

// Apply friction/damping to velocity
export function applyFriction(world: GameWorld, dt: number, friction = 0.9): void {
  const entities = movementQuery(world.ecs);

  for (let i = 0; i < entities.length; i++) {
    const eid = entities[i];
    Velocity.vx[eid] *= friction;
    Velocity.vy[eid] *= friction;

    // Stop very small velocities
    if (Math.abs(Velocity.vx[eid]) < 0.1) Velocity.vx[eid] = 0;
    if (Math.abs(Velocity.vy[eid]) < 0.1) Velocity.vy[eid] = 0;
  }
}

