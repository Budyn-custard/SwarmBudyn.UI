/**
 * Sound manager - handles audio playback
 * Uses expo-av for sound effects and background music
 */

import { Audio } from 'expo-av';

class SoundManager {
  private sounds: Map<string, Audio.Sound> = new Map();
  private bgMusic: Audio.Sound | null = null;
  private enabled: boolean = true;

  async init() {
    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        playsInSilentModeIOS: true,
        staysActiveInBackground: true,
        shouldDuckAndroid: true,
      });
    } catch (error) {
      console.warn('Audio init failed:', error);
    }
  }

  async loadSound(key: string, source: any) {
    try {
      const { sound } = await Audio.Sound.createAsync(source);
      this.sounds.set(key, sound);
      return sound;
    } catch (error) {
      console.warn(`Failed to load sound: ${key}`, error);
      return null;
    }
  }

  async playSound(key: string, volume: number = 1.0) {
    if (!this.enabled) return;

    const sound = this.sounds.get(key);
    if (sound) {
      try {
        await sound.setPositionAsync(0);
        await sound.setVolumeAsync(volume);
        await sound.playAsync();
      } catch (error) {
        console.warn(`Failed to play sound: ${key}`, error);
      }
    }
  }

  async playBackgroundMusic(source: any, volume: number = 0.5) {
    if (!this.enabled) return;

    try {
      if (this.bgMusic) {
        await this.bgMusic.stopAsync();
        await this.bgMusic.unloadAsync();
      }

      const { sound } = await Audio.Sound.createAsync(source, {
        isLooping: true,
        volume,
      });

      this.bgMusic = sound;
      await sound.playAsync();
    } catch (error) {
      console.warn('Failed to play background music:', error);
    }
  }

  async stopBackgroundMusic() {
    if (this.bgMusic) {
      try {
        await this.bgMusic.stopAsync();
        await this.bgMusic.unloadAsync();
        this.bgMusic = null;
      } catch (error) {
        console.warn('Failed to stop background music:', error);
      }
    }
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
    if (!enabled && this.bgMusic) {
      this.stopBackgroundMusic();
    }
  }

  async cleanup() {
    // Unload all sounds
    for (const [key, sound] of this.sounds) {
      try {
        await sound.unloadAsync();
      } catch (error) {
        console.warn(`Failed to unload sound: ${key}`, error);
      }
    }
    this.sounds.clear();

    // Stop background music
    await this.stopBackgroundMusic();
  }
}

export const soundManager = new SoundManager();

// Sound effects (to be implemented with actual audio files)
export const SFX = {
  SHOOT: 'shoot',
  HIT: 'hit',
  ENEMY_DEATH: 'enemy_death',
  PICKUP: 'pickup',
  LEVEL_UP: 'level_up',
  PLAYER_HURT: 'player_hurt',
  GAME_OVER: 'game_over',
};

