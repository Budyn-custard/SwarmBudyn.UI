/**
 * XP system - magnet effect to pull pickups towards player
 */

import { defineQuery } from 'bitecs';
import { Position, Tag, Velocity, Magnetic } from '../components';
import { GameWorld } from '../world';
import { GAME_CONFIG } from '../../constants/config';
import { normalize, distance } from '../../math/spatialHash';

const pickupQuery = defineQuery([Position, Velocity, Tag, Magnetic]);

export function xpSystem(world: GameWorld, dt: number): void {
  const player = world.player;
  if (player === -1) return;

  const px = Position.x[player];
  const py = Position.y[player];

  const pickups = pickupQuery(world.ecs);

  for (let i = 0; i < pickups.length; i++) {
    const eid = pickups[i];
    if (!Tag.isPickup[eid]) continue;

    const pickupX = Position.x[eid];
    const pickupY = Position.y[eid];

    // Check if within magnet radius
    const dist = distance(px, py, pickupX, pickupY);

    if (dist < GAME_CONFIG.XP_MAGNET_RADIUS) {
      // Pull towards player
      const dx = px - pickupX;
      const dy = py - pickupY;
      const dir = normalize(dx, dy);

      const pullSpeed = Magnetic.pullStrength[eid];
      Velocity.vx[eid] = dir.x * pullSpeed;
      Velocity.vy[eid] = dir.y * pullSpeed;
    } else {
      // Slow down if outside magnet range
      Velocity.vx[eid] *= 0.95;
      Velocity.vy[eid] *= 0.95;
    }
  }
}

