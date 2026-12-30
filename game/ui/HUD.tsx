/**
 * HUD component - displays health, XP, stats during gameplay
 */

import { StyleSheet, Text, View } from 'react-native';
import { GameState } from '../types';
import { GAME_CONFIG } from '../constants/config';

interface HUDProps {
  gameState: GameState;
}

export function HUD({ gameState }: HUDProps) {
  const healthPercent = (gameState.playerHealth / gameState.playerMaxHealth) * 100;
  const xpPercent = (gameState.experience / gameState.experienceToNextLevel) * 100;

  return (
    <View style={styles.container}>
      {/* Top left - Stats */}
      <View style={styles.topLeft}>
        <Text style={styles.levelText}>Level {gameState.level}</Text>
        <Text style={styles.statText}>Time: {formatTime(gameState.time)}</Text>
        <Text style={styles.statText}>Score: {gameState.score}</Text>
        <Text style={styles.statText}>Kills: {gameState.enemiesKilled}</Text>
      </View>

      {/* Top right - Seed info */}
      <View style={styles.topRight}>
        <Text style={styles.seedText}>Seed: {gameState.seed}</Text>
      </View>

      {/* Bottom - Health and XP bars */}
      <View style={styles.bottom}>
        {/* Health Bar */}
        <View style={styles.barContainer}>
          <Text style={styles.barLabel}>Health</Text>
          <View style={styles.barBackground}>
            <View
              style={[
                styles.barFill,
                {
                  width: `${healthPercent}%`,
                  backgroundColor: GAME_CONFIG.COLOR.HEALTH_BAR,
                },
              ]}
            />
          </View>
          <Text style={styles.barText}>
            {Math.ceil(gameState.playerHealth)} / {gameState.playerMaxHealth}
          </Text>
        </View>

        {/* XP Bar */}
        <View style={styles.barContainer}>
          <Text style={styles.barLabel}>Experience</Text>
          <View style={styles.barBackground}>
            <View
              style={[
                styles.barFill,
                {
                  width: `${xpPercent}%`,
                  backgroundColor: GAME_CONFIG.COLOR.XP_BAR,
                },
              ]}
            />
          </View>
          <Text style={styles.barText}>
            {gameState.experience} / {gameState.experienceToNextLevel}
          </Text>
        </View>
      </View>
    </View>
  );
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'box-none',
  },
  topLeft: {
    position: 'absolute',
    top: GAME_CONFIG.HUD_PADDING,
    left: GAME_CONFIG.HUD_PADDING,
    gap: 4,
  },
  topRight: {
    position: 'absolute',
    top: GAME_CONFIG.HUD_PADDING,
    right: GAME_CONFIG.HUD_PADDING,
  },
  bottom: {
    position: 'absolute',
    bottom: GAME_CONFIG.HUD_PADDING,
    left: GAME_CONFIG.HUD_PADDING,
    right: GAME_CONFIG.HUD_PADDING,
    gap: 12,
  },
  levelText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: GAME_CONFIG.COLOR.UI_TEXT,
    textShadowColor: '#000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  statText: {
    fontSize: 14,
    color: GAME_CONFIG.COLOR.UI_TEXT,
    textShadowColor: '#000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  seedText: {
    fontSize: 12,
    color: '#888',
    textShadowColor: '#000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  barContainer: {
    gap: 4,
  },
  barLabel: {
    fontSize: 12,
    color: GAME_CONFIG.COLOR.UI_TEXT,
    textShadowColor: '#000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  barBackground: {
    width: GAME_CONFIG.HEALTH_BAR_WIDTH,
    height: GAME_CONFIG.HEALTH_BAR_HEIGHT,
    backgroundColor: GAME_CONFIG.COLOR.HEALTH_BAR_BG,
    borderRadius: 4,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 4,
  },
  barText: {
    fontSize: 11,
    color: GAME_CONFIG.COLOR.UI_TEXT,
    textShadowColor: '#000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
});

