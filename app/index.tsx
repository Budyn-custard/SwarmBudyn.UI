import { StyleSheet, Text, View, TouchableOpacity, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { getDailySeed, getRandomSeed } from '../game/constants/config';

const { width, height } = Dimensions.get('window');

export default function MainMenu() {
  const router = useRouter();

  const startGame = (seed?: string) => {
    const gameSeed = seed || getRandomSeed();
    router.push({
      pathname: '/game',
      params: { seed: gameSeed },
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>SwarmBudyn</Text>
        <Text style={styles.subtitle}>A fast-paced 2D roguelite</Text>

        <View style={styles.menu}>
          <TouchableOpacity
            style={styles.button}
            onPress={() => startGame()}
          >
            <Text style={styles.buttonText}>New Run</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.buttonSecondary]}
            onPress={() => startGame(getDailySeed())}
          >
            <Text style={styles.buttonText}>Daily Challenge</Text>
            <Text style={styles.buttonSubtext}>{getDailySeed()}</Text>
          </TouchableOpacity>

          <View style={styles.info}>
            <Text style={styles.infoText}>
              🎮 Drag to move • Auto-fire • Survive the swarm
            </Text>
            <Text style={styles.infoText}>
              💾 100% offline • No ads • Privacy-first
            </Text>
          </View>
        </View>

        <Text style={styles.footer}>v1.0.0 • budynio.com/swarmbudyn</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    color: '#aaa',
    marginBottom: 60,
    textAlign: 'center',
  },
  menu: {
    width: '100%',
    maxWidth: 400,
    gap: 16,
  },
  button: {
    backgroundColor: '#4CAF50',
    paddingVertical: 20,
    paddingHorizontal: 32,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  buttonSecondary: {
    backgroundColor: '#00BCD4',
  },
  buttonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  buttonSubtext: {
    fontSize: 12,
    color: '#fff',
    opacity: 0.8,
    marginTop: 4,
  },
  info: {
    marginTop: 40,
    gap: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
  },
  footer: {
    position: 'absolute',
    bottom: 20,
    fontSize: 12,
    color: '#555',
  },
});

