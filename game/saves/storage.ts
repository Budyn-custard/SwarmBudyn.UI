/**
 * Storage utilities using AsyncStorage (Expo-compatible)
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { MetaProgression, RunSummary } from '../types';

// Keys
const KEYS = {
  META_PROGRESSION: 'meta_progression',
  LAST_RUN: 'last_run',
  RUN_HISTORY: 'run_history',
  SETTINGS: 'settings',
};

// Meta progression
export async function getMetaProgression(): Promise<MetaProgression> {
  try {
    const data = await AsyncStorage.getItem(KEYS.META_PROGRESSION);
    if (data) {
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error loading meta progression:', error);
  }
  return {
    totalRuns: 0,
    bestScore: 0,
    totalKills: 0,
    unlocks: [],
  };
}

export async function saveMetaProgression(meta: MetaProgression): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.META_PROGRESSION, JSON.stringify(meta));
  } catch (error) {
    console.error('Error saving meta progression:', error);
  }
}

export async function updateMetaProgression(runSummary: RunSummary): Promise<void> {
  const meta = await getMetaProgression();
  meta.totalRuns++;
  meta.totalKills += runSummary.enemiesKilled;
  if (runSummary.score > meta.bestScore) {
    meta.bestScore = runSummary.score;
  }
  await saveMetaProgression(meta);
}

// Run history
export async function saveRunSummary(summary: RunSummary): Promise<void> {
  try {
    const history = await getRunHistory();
    history.unshift(summary);
    // Keep only last 50 runs
    if (history.length > 50) {
      history.pop();
    }
    await AsyncStorage.setItem(KEYS.RUN_HISTORY, JSON.stringify(history));
    await AsyncStorage.setItem(KEYS.LAST_RUN, JSON.stringify(summary));
  } catch (error) {
    console.error('Error saving run summary:', error);
  }
}

export async function getRunHistory(): Promise<RunSummary[]> {
  try {
    const data = await AsyncStorage.getItem(KEYS.RUN_HISTORY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error loading run history:', error);
    return [];
  }
}

export async function getLastRun(): Promise<RunSummary | null> {
  try {
    const data = await AsyncStorage.getItem(KEYS.LAST_RUN);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Error loading last run:', error);
    return null;
  }
}

// Settings
export async function getSetting<T>(key: string, defaultValue: T): Promise<T> {
  try {
    const data = await AsyncStorage.getItem(`${KEYS.SETTINGS}.${key}`);
    return data ? JSON.parse(data) : defaultValue;
  } catch (error) {
    console.error('Error loading setting:', error);
    return defaultValue;
  }
}

export async function setSetting<T>(key: string, value: T): Promise<void> {
  try {
    await AsyncStorage.setItem(`${KEYS.SETTINGS}.${key}`, JSON.stringify(value));
  } catch (error) {
    console.error('Error saving setting:', error);
  }
}

