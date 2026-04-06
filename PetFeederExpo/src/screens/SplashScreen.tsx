import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withRepeat,
  withSequence,
  withDelay,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

interface SplashScreenProps {
  onNavigate: (screen: string) => void;
}

export default function SplashScreen({ onNavigate }: SplashScreenProps) {
  // Animation values
  const logoScale = useSharedValue(0);
  const logoRotation = useSharedValue(-180);
  const titleOpacity = useSharedValue(0);
  const titleY = useSharedValue(20);
  const buttonOpacity = useSharedValue(0);
  const buttonScale = useSharedValue(0.8);
  const foodY = useSharedValue(-50);
  const waveY = useSharedValue(100);

  useEffect(() => {
    // Logo entrance animation
    logoScale.value = withSpring(1, { duration: 800 });
    logoRotation.value = withSpring(0, { duration: 800 });

    // Title animation with delay
    titleOpacity.value = withDelay(500, withTiming(1, { duration: 600 }));
    titleY.value = withDelay(500, withTiming(0, { duration: 600 }));

    // Button animation with delay
    buttonOpacity.value = withDelay(1000, withTiming(1, { duration: 500 }));
    buttonScale.value = withDelay(1000, withSpring(1, { duration: 600 }));

    // Food dropping animation (continuous)
    foodY.value = withDelay(1500, 
      withRepeat(
        withSequence(
          withTiming(100, { duration: 2000 }),
          withTiming(-50, { duration: 0 })
        ),
        -1,
        false
      )
    );

    // Wave animation
    waveY.value = withDelay(800, withTiming(0, { duration: 600 }));
  }, []);

  const logoAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: logoScale.value },
      { rotate: `${logoRotation.value}deg` },
    ],
  }));

  const titleAnimatedStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
    transform: [{ translateY: titleY.value }],
  }));

  const buttonAnimatedStyle = useAnimatedStyle(() => ({
    opacity: buttonOpacity.value,
    transform: [{ scale: buttonScale.value }],
  }));

  const foodAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: foodY.value }],
  }));

  const waveAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: waveY.value }],
  }));

  const handleGetStarted = () => {
    onNavigate('onboarding');
  };

  return (
    <LinearGradient
      colors={['#5C6BC0', '#7986CB']}
      style={styles.container}>
      
      {/* Animated Paw print background pattern */}
      <View style={styles.backgroundPattern}>
        {Array.from({ length: 20 }).map((_, i) => (
          <Animated.Text
            key={i}
            style={[
              styles.pawPrint,
              {
                left: Math.random() * width,
                top: Math.random() * height,
                transform: [{ rotate: `${Math.random() * 360}deg` }],
              },
            ]}>
            🐾
          </Animated.Text>
        ))}
      </View>

      {/* Animated Logo */}
      <View style={styles.logoContainer}>
        <Animated.View style={[styles.logoBackground, logoAnimatedStyle]}>
          <Text style={styles.logoEmoji}>🍽️</Text>
        </Animated.View>
      </View>

      {/* Animated Food dropping */}
      <Animated.Text style={[styles.foodEmoji, foodAnimatedStyle]}>
        🦴
      </Animated.Text>

      {/* Animated Content */}
      <Animated.View style={[styles.content, titleAnimatedStyle]}>
        <Text style={styles.title}>Feed Smarter</Text>
        <Text style={styles.subtitle}>
          Automate and monitor your pet's meals with smart technology
        </Text>
      </Animated.View>

      {/* Animated Get Started Button */}
      <Animated.View style={[styles.buttonContainer, buttonAnimatedStyle]}>
        <TouchableOpacity 
          style={styles.button} 
          onPress={handleGetStarted}
          activeOpacity={0.8}>
          <Text style={styles.buttonText}>Get Started</Text>
        </TouchableOpacity>
      </Animated.View>

      {/* Animated Bottom wave decoration */}
      <Animated.View style={[styles.bottomWave, waveAnimatedStyle]} />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  backgroundPattern: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    opacity: 0.1,
  },
  pawPrint: {
    position: 'absolute',
    fontSize: 32,
    color: '#FFFFFF',
  },
  logoContainer: {
    marginBottom: 32,
  },
  logoBackground: {
    width: 120,
    height: 120,
    backgroundColor: '#FFFFFF',
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  logoEmoji: {
    fontSize: 56,
  },
  foodEmoji: {
    position: 'absolute',
    fontSize: 32,
    top: '30%',
    left: '50%',
  },
  content: {
    alignItems: 'center',
    marginBottom: 64,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 16,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: 280,
  },
  buttonContainer: {
    width: '100%',
  },
  button: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 25,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  buttonText: {
    color: '#5C6BC0',
    fontSize: 18,
    fontWeight: 'bold',
  },
  bottomWave: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 128,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderTopLeftRadius: 48,
    borderTopRightRadius: 48,
  },
});