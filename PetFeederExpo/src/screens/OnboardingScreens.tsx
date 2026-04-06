import React, { useState, useEffect } from 'react';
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
  withTiming,
  withSpring,
  withDelay,
} from 'react-native-reanimated';
import { MaterialIcons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

interface OnboardingScreensProps {
  onNavigate: (screen: string) => void;
}

const slides = [
  {
    icon: 'schedule',
    title: 'Feed Smarter',
    description: 'Automate feeding schedules and never miss a meal. Set custom portions and times for your pets.',
    color: '#5C6BC0',
  },
  {
    icon: 'videocam',
    title: 'Stay Connected',
    description: 'Watch your pets eat with live video feed. Dispense food remotely with just a tap.',
    color: '#FFB74D',
  },
  {
    icon: 'trending-up',
    title: 'Track Nutrition',
    description: 'Monitor feeding patterns and track your pet\'s health with detailed analytics and history.',
    color: '#81C784',
  },
];

export default function OnboardingScreens({ onNavigate }: OnboardingScreensProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  
  // Animation values
  const slideOpacity = useSharedValue(1);
  const slideX = useSharedValue(0);
  const iconScale = useSharedValue(0);
  const contentOpacity = useSharedValue(0);
  const contentY = useSharedValue(20);

  useEffect(() => {
    // Initial animations
    iconScale.value = withDelay(200, withSpring(1, { duration: 600 }));
    contentOpacity.value = withDelay(400, withTiming(1, { duration: 600 }));
    contentY.value = withDelay(400, withTiming(0, { duration: 600 }));
  }, []);

  useEffect(() => {
    // Animate when slide changes
    iconScale.value = withSpring(1, { duration: 400 });
    contentOpacity.value = withTiming(1, { duration: 300 });
    contentY.value = withTiming(0, { duration: 300 });
  }, [currentSlide]);

  const slideAnimatedStyle = useAnimatedStyle(() => ({
    opacity: slideOpacity.value,
    transform: [{ translateX: slideX.value }],
  }));

  const iconAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: iconScale.value }],
  }));

  const contentAnimatedStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.value,
    transform: [{ translateY: contentY.value }],
  }));

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      // Animate out
      slideOpacity.value = withTiming(0, { duration: 200 });
      slideX.value = withTiming(50, { duration: 200 });
      iconScale.value = withTiming(0, { duration: 200 });
      contentOpacity.value = withTiming(0, { duration: 200 });
      
      setTimeout(() => {
        setCurrentSlide(currentSlide + 1);
        // Animate in
        slideX.value = -50;
        slideOpacity.value = withTiming(1, { duration: 300 });
        slideX.value = withTiming(0, { duration: 300 });
      }, 200);
    } else {
      onNavigate('login');
    }
  };

  const handleSkip = () => {
    onNavigate('login');
  };

  const handleDotPress = (index: number) => {
    if (index !== currentSlide) {
      // Animate transition
      slideOpacity.value = withTiming(0, { duration: 200 });
      iconScale.value = withTiming(0, { duration: 200 });
      contentOpacity.value = withTiming(0, { duration: 200 });
      
      setTimeout(() => {
        setCurrentSlide(index);
        slideOpacity.value = withTiming(1, { duration: 300 });
      }, 200);
    }
  };

  return (
    <View style={styles.container}>
      {/* Skip button */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleSkip} style={styles.skipButton}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      </View>

      {/* Slides */}
      <View style={styles.slideContainer}>
        <Animated.View style={[styles.slide, slideAnimatedStyle]}>
          {/* Animated Icon */}
          <Animated.View
            style={[
              styles.iconContainer,
              { backgroundColor: slides[currentSlide].color },
              iconAnimatedStyle,
            ]}>
            <MaterialIcons
              name={slides[currentSlide].icon as any}
              size={64}
              color="#FFFFFF"
            />
          </Animated.View>

          {/* Animated Content */}
          <Animated.View style={[styles.textContent, contentAnimatedStyle]}>
            <Text style={styles.title}>{slides[currentSlide].title}</Text>
            <Text style={styles.description}>
              {slides[currentSlide].description}
            </Text>
          </Animated.View>
        </Animated.View>
      </View>

      {/* Animated Pagination dots */}
      <View style={styles.pagination}>
        {slides.map((_, index) => (
          <TouchableOpacity
            key={index}
            onPress={() => handleDotPress(index)}
            style={styles.dotContainer}>
            <Animated.View
              style={[
                styles.dot,
                index === currentSlide ? 
                  [styles.activeDot, { backgroundColor: slides[currentSlide].color }] : 
                  styles.inactiveDot,
              ]}
            />
          </TouchableOpacity>
        ))}
      </View>

      {/* Continue button */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, { backgroundColor: slides[currentSlide].color }]}
          onPress={handleNext}
          activeOpacity={0.8}>
          <Text style={styles.buttonText}>
            {currentSlide < slides.length - 1 ? 'Continue' : 'Get Started'}
          </Text>
          <MaterialIcons 
            name="chevron-right" 
            size={20} 
            color="#FFFFFF" 
            style={styles.buttonIcon}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 20,
  },
  skipButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  skipText: {
    fontSize: 16,
    color: '#666',
  },
  slideContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  slide: {
    alignItems: 'center',
    width: '100%',
  },
  iconContainer: {
    width: 128,
    height: 128,
    borderRadius: 64,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  textContent: {
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: 300,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 32,
  },
  dotContainer: {
    paddingHorizontal: 6,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  activeDot: {
    width: 32,
  },
  inactiveDot: {
    width: 8,
    backgroundColor: '#E0E0E0',
  },
  buttonContainer: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  buttonIcon: {
    marginLeft: 8,
  },
});