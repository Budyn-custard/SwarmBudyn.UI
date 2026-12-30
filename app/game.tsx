/**
 * Main game screen - Skia canvas + game loop
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Dimensions } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Canvas, Circle, Rect, Group } from '@shopify/react-native-skia';
import { createGameWorld, createPlayer, GameWorld } from '../game/ecs/world';
import { GameState, Controls, UpgradeOption } from '../game/types';
import { GAME_CONFIG } from '../game/constants/config';
import { useGameLoop } from '../game/loop/useGameLoop';
import { movementSystem } from '../game/ecs/systems/movement';
import { spawnSystem } from '../game/ecs/systems/spawns';
import { weaponSystem } from '../game/ecs/systems/weapons';
import { collisionSystem } from '../game/ecs/systems/collisions';
import { xpSystem } from '../game/ecs/systems/xp';
import { cleanupSystem } from '../game/ecs/systems/cleanup';
import { aiSystem } from '../game/ecs/systems/ai';
import { prepareRenderData, RenderData } from '../game/ecs/systems/render';
import { HUD } from '../game/ui/HUD';
import { UpgradeModal } from '../game/ui/UpgradeModal';
import { VirtualJoystick } from '../game/controls/VirtualJoystick';
import { Position, Velocity, Health, WeaponCooldown, Speed } from '../game/ecs/components';
import { saveRunSummary, updateMetaProgression } from '../game/saves/storage';
import { RunSummary } from '../game/types';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function GameScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const seed = Array.isArray(params.seed) ? params.seed[0] : params.seed || 'default';

  // Game world
  const worldRef = useRef<GameWorld | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  // Game state for UI
  const [gameState, setGameState] = useState<GameState>({
    isPaused: false,
    gameOver: false,
    score: 0,
    level: 1,
    experience: 0,
    experienceToNextLevel: GAME_CONFIG.LEVEL_UP_BASE_XP,
    time: 0,
    seed,
    playerHealth: GAME_CONFIG.PLAYER_MAX_HEALTH,
    playerMaxHealth: GAME_CONFIG.PLAYER_MAX_HEALTH,
    enemiesKilled: 0,
  });

  // Render data
  const [renderData, setRenderData] = useState<RenderData>({ entities: [], healthBars: [] });

  // Controls
  const controlsRef = useRef<Controls>({ moveX: 0, moveY: 0 });

  // Initialize game world
  useEffect(() => {
    const world = createGameWorld(seed);
    createPlayer(world);
    worldRef.current = world;
  }, [seed]);

  // Game update
  const handleUpdate = useCallback((dt: number) => {
    const world = worldRef.current;
    if (!world || gameOver) return;

    // Update time
    world.time += dt;

    // Apply player input
    const player = world.player;
    if (player !== -1) {
      const controls = controlsRef.current;
      const speed = Speed.value[player];
      Velocity.vx[player] = controls.moveX * speed;
      Velocity.vy[player] = controls.moveY * speed;
    }

    // Run all systems
    aiSystem(world, dt);
    movementSystem(world, dt);
    spawnSystem(world, dt);
    weaponSystem(world, dt);
    xpSystem(world, dt);
    collisionSystem(world, dt);
    cleanupSystem(world, dt);

    // Check for level up
    if (world.pendingLevelUp) {
      world.pendingLevelUp = false;
      setIsPaused(true);
      setShowUpgradeModal(true);
    }

    // Check for game over
    if (player !== -1 && Health.current[player] <= 0) {
      setGameOver(true);
      setIsPaused(true);
      handleGameOver(world);
    }

    // Update UI state
    setGameState({
      isPaused,
      gameOver,
      score: world.score,
      level: world.level,
      experience: world.experience,
      experienceToNextLevel: world.experienceToNextLevel,
      time: world.time,
      seed: world.seed,
      playerHealth: player !== -1 ? Health.current[player] : 0,
      playerMaxHealth: GAME_CONFIG.PLAYER_MAX_HEALTH,
      enemiesKilled: world.enemiesKilled,
    });

    // Update render data
    setRenderData(prepareRenderData(world));
  }, [isPaused, gameOver]);

  // Game loop
  const { fps } = useGameLoop({ onUpdate: handleUpdate }, isPaused);

  // Handle game over
  const handleGameOver = useCallback((world: GameWorld) => {
    const summary: RunSummary = {
      seed: world.seed,
      duration: world.time,
      score: world.score,
      level: world.level,
      enemiesKilled: world.enemiesKilled,
      damageDealt: world.damageDealt,
      damageTaken: world.damageTaken,
      upgrades: [],
      timestamp: Date.now(),
    };

    saveRunSummary(summary);
    updateMetaProgression(summary);
  }, []);

  // Handle movement
  const handleMove = useCallback((controls: Controls) => {
    controlsRef.current = controls;
  }, []);

  // Handle upgrade selection
  const handleUpgradeSelect = useCallback((option: UpgradeOption) => {
    option.onSelect();
    setShowUpgradeModal(false);
    setIsPaused(false);
  }, []);

  // Upgrade options
  const upgradeOptions: UpgradeOption[] = useMemo(() => {
    const world = worldRef.current;
    if (!world) return [];

    return [
      {
        id: 'health',
        name: 'Max Health +20',
        description: 'Increase maximum health',
        icon: '❤️',
        onSelect: () => {
          const player = world.player;
          if (player !== -1) {
            Health.max[player] += 20;
            Health.current[player] = Health.max[player];
          }
        },
      },
      {
        id: 'fire_rate',
        name: 'Fire Rate +25%',
        description: 'Shoot faster',
        icon: '⚡',
        onSelect: () => {
          const player = world.player;
          if (player !== -1) {
            WeaponCooldown.max[player] *= 0.75;
          }
        },
      },
      {
        id: 'speed',
        name: 'Movement Speed +20%',
        description: 'Move faster',
        icon: '🏃',
        onSelect: () => {
          const player = world.player;
          if (player !== -1) {
            Speed.value[player] *= 1.2;
          }
        },
      },
    ];
  }, []);

  return (
    <View style={styles.container}>
      {/* Skia Canvas */}
      <Canvas style={styles.canvas}>
        {/* Background */}
        <Rect
          x={0}
          y={0}
          width={SCREEN_WIDTH}
          height={SCREEN_HEIGHT}
          color={GAME_CONFIG.COLOR.BACKGROUND}
        />

        {/* Entities */}
        <Group>
          {renderData.entities.map((entity, i) => (
            <Circle
              key={i}
              cx={entity.x}
              cy={entity.y}
              r={entity.radius}
              color={`rgb(${entity.r}, ${entity.g}, ${entity.b})`}
            />
          ))}
        </Group>

        {/* Health bars */}
        <Group>
          {renderData.healthBars.map((bar, i) => {
            const barWidth = bar.radius * 2;
            const barHeight = 4;
            const barX = bar.x - bar.radius;
            const barY = bar.y - bar.radius - 8;

            return (
              <Group key={i}>
                {/* Background */}
                <Rect
                  x={barX}
                  y={barY}
                  width={barWidth}
                  height={barHeight}
                  color={GAME_CONFIG.COLOR.HEALTH_BAR_BG}
                />
                {/* Fill */}
                <Rect
                  x={barX}
                  y={barY}
                  width={barWidth * bar.healthPercent}
                  height={barHeight}
                  color={GAME_CONFIG.COLOR.HEALTH_BAR}
                />
              </Group>
            );
          })}
        </Group>
      </Canvas>

      {/* HUD */}
      <HUD gameState={gameState} />

      {/* Controls */}
      {!gameOver && !showUpgradeModal && <VirtualJoystick onMove={handleMove} />}

      {/* Upgrade Modal */}
      <UpgradeModal
        visible={showUpgradeModal}
        options={upgradeOptions}
        onSelect={handleUpgradeSelect}
      />

      {/* Game Over */}
      {gameOver && (
        <View style={styles.gameOverOverlay}>
          <View style={styles.gameOverContainer}>
            <Text style={styles.gameOverTitle}>Game Over</Text>
            <View style={styles.gameOverStats}>
              <Text style={styles.gameOverStat}>Time: {Math.floor(gameState.time)}s</Text>
              <Text style={styles.gameOverStat}>Score: {gameState.score}</Text>
              <Text style={styles.gameOverStat}>Level: {gameState.level}</Text>
              <Text style={styles.gameOverStat}>Kills: {gameState.enemiesKilled}</Text>
            </View>
            <TouchableOpacity style={styles.button} onPress={() => router.back()}>
              <Text style={styles.buttonText}>Back to Menu</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Pause button */}
      {!gameOver && (
        <TouchableOpacity
          style={styles.pauseButton}
          onPress={() => setIsPaused(!isPaused)}
        >
          <Text style={styles.pauseText}>{isPaused ? '▶️' : '⏸️'}</Text>
        </TouchableOpacity>
      )}

      {/* FPS Counter (dev) */}
      <View style={styles.fpsCounter}>
        <Text style={styles.fpsText}>{fps} FPS</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  canvas: {
    flex: 1,
  },
  pauseButton: {
    position: 'absolute',
    top: 20,
    right: 80,
    padding: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 8,
  },
  pauseText: {
    fontSize: 20,
  },
  fpsCounter: {
    position: 'absolute',
    bottom: 100,
    right: 20,
    padding: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 4,
  },
  fpsText: {
    fontSize: 12,
    color: '#0f0',
    fontFamily: 'monospace',
  },
  gameOverOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  gameOverContainer: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    gap: 24,
    borderWidth: 2,
    borderColor: '#F44336',
  },
  gameOverTitle: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#F44336',
  },
  gameOverStats: {
    gap: 8,
    alignItems: 'center',
  },
  gameOverStat: {
    fontSize: 18,
    color: '#fff',
  },
  button: {
    backgroundColor: '#4CAF50',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
});

