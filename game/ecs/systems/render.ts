/**
 * Render system - draws all entities using Skia
 */

import { Canvas, Circle, Paint, Skia, useValue } from '@shopify/react-native-skia';
import { defineQuery } from 'bitecs';
import { Position, Sprite, Health } from '../components';
import { GameWorld } from '../world';

const renderQuery = defineQuery([Position, Sprite]);
const healthQuery = defineQuery([Position, Health, Sprite]);

// Reuse paint objects for performance
const paints = {
  fill: Skia.Paint(),
  stroke: Skia.Paint(),
};

paints.stroke.setStyle(1); // Stroke
paints.stroke.setStrokeWidth(2);

export interface RenderData {
  entities: Array<{
    x: number;
    y: number;
    radius: number;
    r: number;
    g: number;
    b: number;
  }>;
  healthBars: Array<{
    x: number;
    y: number;
    radius: number;
    healthPercent: number;
  }>;
}

export function prepareRenderData(world: GameWorld): RenderData {
  const entities = renderQuery(world.ecs);
  const healthEntities = healthQuery(world.ecs);

  const renderData: RenderData = {
    entities: [],
    healthBars: [],
  };

  // Collect entity render data
  for (let i = 0; i < entities.length; i++) {
    const eid = entities[i];
    renderData.entities.push({
      x: Position.x[eid],
      y: Position.y[eid],
      radius: Sprite.radius[eid],
      r: Sprite.colorR[eid],
      g: Sprite.colorG[eid],
      b: Sprite.colorB[eid],
    });
  }

  // Collect health bar data for enemies
  for (let i = 0; i < healthEntities.length; i++) {
    const eid = healthEntities[i];
    // Only show health bars for damaged entities
    if (Health.current[eid] < Health.max[eid]) {
      renderData.healthBars.push({
        x: Position.x[eid],
        y: Position.y[eid],
        radius: Sprite.radius[eid],
        healthPercent: Health.current[eid] / Health.max[eid],
      });
    }
  }

  return renderData;
}

