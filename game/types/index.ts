/**
 * Shared types for SwarmBudyn
 */

export interface GameState {
  isPaused: boolean;
  gameOver: boolean;
  score: number;
  level: number;
  experience: number;
  experienceToNextLevel: number;
  time: number;
  seed: string;
  playerHealth: number;
  playerMaxHealth: number;
  enemiesKilled: number;
}

export interface UpgradeOption {
  id: string;
  name: string;
  description: string;
  icon: string;
  onSelect: () => void;
}

export interface RunSummary {
  seed: string;
  duration: number;
  score: number;
  level: number;
  enemiesKilled: number;
  damageDealt: number;
  damageTaken: number;
  upgrades: string[];
  timestamp: number;
}

export interface MetaProgression {
  totalRuns: number;
  bestScore: number;
  totalKills: number;
  unlocks: string[];
}

export interface Controls {
  moveX: number;
  moveY: number;
}

