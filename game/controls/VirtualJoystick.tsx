/**
 * Virtual Joystick - drag-based movement control
 */

import { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { Controls } from '../types';

interface VirtualJoystickProps {
  onMove: (controls: Controls) => void;
}

export function VirtualJoystick({ onMove }: VirtualJoystickProps) {
  const panGesture = Gesture.Pan()
    .onUpdate((e) => {
      // Normalize movement based on drag distance
      const maxDrag = 100;
      const moveX = Math.max(-1, Math.min(1, e.translationX / maxDrag));
      const moveY = Math.max(-1, Math.min(1, e.translationY / maxDrag));
      
      onMove({ moveX, moveY });
    })
    .onEnd(() => {
      // Stop movement when released
      onMove({ moveX: 0, moveY: 0 });
    });

  return (
    <GestureDetector gesture={panGesture}>
      <View style={styles.container} />
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
});

