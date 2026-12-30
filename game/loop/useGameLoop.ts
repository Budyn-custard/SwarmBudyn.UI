/**
 * Game loop hook - requestAnimationFrame-based loop
 */

import { useEffect, useRef, useState } from 'react';
import { GAME_CONFIG } from '../constants/config';

export interface GameLoopCallbacks {
  onUpdate: (deltaTime: number) => void;
  onRender?: () => void;
}

export function useGameLoop(callbacks: GameLoopCallbacks, isPaused: boolean = false) {
  const [fps, setFps] = useState(60);
  const frameIdRef = useRef<number>();
  const lastTimeRef = useRef<number>(0);
  const fpsTimerRef = useRef<number>(0);
  const fpsCounterRef = useRef<number>(0);

  useEffect(() => {
    if (isPaused) {
      if (frameIdRef.current) {
        cancelAnimationFrame(frameIdRef.current);
      }
      return;
    }

    let animationFrameId: number;

    const loop = (currentTime: number) => {
      // Calculate delta time in seconds
      const deltaTime = lastTimeRef.current === 0 ? 0 : (currentTime - lastTimeRef.current) / 1000;
      lastTimeRef.current = currentTime;

      // Clamp delta time to prevent physics explosions
      const clampedDt = Math.min(deltaTime, GAME_CONFIG.MAX_DELTA_TIME);

      // Update game logic
      if (clampedDt > 0) {
        callbacks.onUpdate(clampedDt);
      }

      // Render
      if (callbacks.onRender) {
        callbacks.onRender();
      }

      // FPS counter
      fpsCounterRef.current++;
      fpsTimerRef.current += deltaTime;
      if (fpsTimerRef.current >= 1.0) {
        setFps(fpsCounterRef.current);
        fpsCounterRef.current = 0;
        fpsTimerRef.current = 0;
      }

      // Continue loop
      animationFrameId = requestAnimationFrame(loop);
    };

    // Start loop
    animationFrameId = requestAnimationFrame(loop);
    frameIdRef.current = animationFrameId;

    return () => {
      cancelAnimationFrame(animationFrameId);
      lastTimeRef.current = 0;
    };
  }, [isPaused, callbacks]);

  return { fps };
}

