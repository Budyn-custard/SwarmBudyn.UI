/**
 * Upgrade Modal - shown when player levels up
 */

import { StyleSheet, Text, View, TouchableOpacity, Modal } from 'react-native';
import { UpgradeOption } from '../types';

interface UpgradeModalProps {
  visible: boolean;
  options: UpgradeOption[];
  onSelect: (option: UpgradeOption) => void;
}

export function UpgradeModal({ visible, options, onSelect }: UpgradeModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <Text style={styles.title}>Level Up!</Text>
          <Text style={styles.subtitle}>Choose an upgrade</Text>

          <View style={styles.options}>
            {options.map((option) => (
              <TouchableOpacity
                key={option.id}
                style={styles.option}
                onPress={() => onSelect(option)}
              >
                <Text style={styles.optionIcon}>{option.icon}</Text>
                <View style={styles.optionContent}>
                  <Text style={styles.optionName}>{option.name}</Text>
                  <Text style={styles.optionDescription}>{option.description}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  container: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 500,
    borderWidth: 2,
    borderColor: '#4CAF50',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#4CAF50',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#aaa',
    textAlign: 'center',
    marginBottom: 24,
  },
  options: {
    gap: 12,
  },
  option: {
    flexDirection: 'row',
    backgroundColor: '#2a2a2a',
    borderRadius: 12,
    padding: 16,
    gap: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#444',
  },
  optionIcon: {
    fontSize: 32,
  },
  optionContent: {
    flex: 1,
    gap: 4,
  },
  optionName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  optionDescription: {
    fontSize: 14,
    color: '#aaa',
  },
});

