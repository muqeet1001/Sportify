import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withSequence,
  withRepeat,
  withDelay,
  Easing,
} from 'react-native-reanimated';

const { width, height } = Dimensions.get('window');

// Floating geometric shapes component
const FloatingShape = ({ delay, duration, size, color, startX, startY, endX, endY }: any) => {
  const translateX = useSharedValue(startX);
  const translateY = useSharedValue(startY);
  const opacity = useSharedValue(0);
  const rotate = useSharedValue(0);

  useEffect(() => {
    opacity.value = withDelay(
      delay,
      withSequence(
        withTiming(0.6, { duration: 1000 }),
        withTiming(0, { duration: 1000 })
      )
    );

    translateX.value = withDelay(
      delay,
      withTiming(endX, { duration: duration, easing: Easing.bezier(0.4, 0, 0.2, 1) })
    );

    translateY.value = withDelay(
      delay,
      withTiming(endY, { duration: duration, easing: Easing.bezier(0.4, 0, 0.2, 1) })
    );

    rotate.value = withDelay(
      delay,
      withTiming(360, { duration: duration, easing: Easing.linear })
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { rotate: `${rotate.value}deg` },
    ],
  }));

  return (
    <Animated.View
      style={[
        styles.floatingShape,
        {
          width: size,
          height: size,
          backgroundColor: color,
        },
        animatedStyle,
      ]}
    />
  );
};

interface ProSplashScreenProps {
  onComplete?: () => void;
}

export default function ProSplashScreen({ onComplete }: ProSplashScreenProps = {}) {
  // Animation values
  const logoScale = useSharedValue(0);
  const logoOpacity = useSharedValue(0);
  const titleOpacity = useSharedValue(0);
  const titleTranslateY = useSharedValue(30);
  const progressWidth = useSharedValue(0);
  const lightStreakX = useSharedValue(-width);
  const splashOpacity = useSharedValue(1);
  const pulseScale = useSharedValue(1);

  useEffect(() => {
    // Logo entrance with spring animation
    logoScale.value = withDelay(
      300,
      withSpring(1, {
        damping: 15,
        stiffness: 100,
      })
    );

    logoOpacity.value = withDelay(
      300,
      withTiming(1, { duration: 800, easing: Easing.out(Easing.quad) })
    );

    // Title entrance
    titleOpacity.value = withDelay(
      800,
      withTiming(1, { duration: 800, easing: Easing.out(Easing.quad) })
    );

    titleTranslateY.value = withDelay(
      800,
      withSpring(0, { damping: 12, stiffness: 120 })
    );

    // Light streak animation
    lightStreakX.value = withDelay(
      1200,
      withSequence(
        withTiming(width + 200, { duration: 1500, easing: Easing.out(Easing.quad) }),
        withDelay(500, withTiming(-width, { duration: 0 })),
        withTiming(width + 200, { duration: 1500, easing: Easing.out(Easing.quad) })
      )
    );

    // Progress bar animation (longer to align with 6-7s splash)
    progressWidth.value = withDelay(
      1000,
      withTiming(width - 80, {
        duration: 4500,
        easing: Easing.bezier(0.4, 0, 0.2, 1),
      })
    );

    // Subtle pulse effect
    pulseScale.value = withDelay(
      1500,
      withRepeat(
        withSequence(
          withTiming(1.02, { duration: 1500, easing: Easing.inOut(Easing.sin) }),
          withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.sin) })
        ),
        -1
      )
    );

    // Fade out after ~6 seconds
    setTimeout(() => {
      splashOpacity.value = withTiming(0, { duration: 900, easing: Easing.out(Easing.quad) });
    }, 6000);

    // Complete callback after fade (~6.9s)
    if (onComplete) {
      setTimeout(() => {
        onComplete();
      }, 6900);
    }
  }, [onComplete]);

  const logoAnimatedStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [
      { scale: logoScale.value * pulseScale.value },
    ],
  }));

  const titleAnimatedStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
    transform: [{ translateY: titleTranslateY.value }],
  }));

  const lightStreakAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: lightStreakX.value }],
  }));

  const progressAnimatedStyle = useAnimatedStyle(() => ({
    width: progressWidth.value,
  }));

  const containerAnimatedStyle = useAnimatedStyle(() => ({
    opacity: splashOpacity.value,
  }));

  return (
    <Animated.View style={[styles.container, containerAnimatedStyle]}>
      {/* Dark gradient background */}
      <LinearGradient
        colors={['#08140f', '#0b1d16', '#0e261c']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Subtle vignette overlay */}
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.35)']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Floating geometric shapes */}
      <FloatingShape
        delay={600}
        duration={3000}
        size={8}
        color="#00FF88"
        startX={-20}
        startY={height * 0.2}
        endX={width + 20}
        endY={height * 0.25}
      />
      <FloatingShape
        delay={900}
        duration={3500}
        size={6}
        color="#00C27A"
        startX={width + 20}
        startY={height * 0.7}
        endX={-20}
        endY={height * 0.65}
      />
      <FloatingShape
        delay={1200}
        duration={4000}
        size={10}
        color="#1AFFB8"
        startX={-30}
        startY={height * 0.5}
        endX={width + 30}
        endY={height * 0.45}
      />

      {/* Light streak effect */}
      <Animated.View style={[styles.lightStreak, lightStreakAnimatedStyle]}>
        <LinearGradient
          colors={['transparent', 'rgba(0, 255, 136, 0.35)', 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.lightStreakGradient}
        />
      </Animated.View>

      {/* Main content */}
      <View style={styles.content}>
        {/* Logo section */}
        <View style={styles.logoSection}>
          <Animated.View style={[styles.logoContainer, logoAnimatedStyle]}>
            <View style={styles.logoIcon}>
              <Ionicons name="football-outline" size={42} color="#E6F0FF" />
            </View>
            <View style={styles.logoRing} />
          </Animated.View>
        </View>

        {/* Title section */}
        <Animated.View style={[styles.titleSection, titleAnimatedStyle]}>
          <Text style={styles.appName}>SPORTIFY</Text>
          <Text style={styles.appTagline}>Performance & Precision</Text>
        </Animated.View>

        {/* Progress section */}
        <View style={styles.progressSection}>
          <Text style={styles.loadingText}>Loading...</Text>
          <View style={styles.progressContainer}>
            <Animated.View style={[styles.progressBar, progressAnimatedStyle]}>
              <LinearGradient
                colors={['#00FF88', '#00C27A']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.progressGradient}
              />
            </Animated.View>
          </View>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  floatingShape: {
    position: 'absolute',
    borderRadius: 2,
  },
  lightStreak: {
    position: 'absolute',
    top: 0,
    left: -200,
    width: 200,
    height: '100%',
    transform: [{ skewX: '-20deg' }],
  },
  lightStreakGradient: {
    flex: 1,
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: 60,
  },
  logoContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoIcon: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: 'rgba(8, 14, 24, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#00FF88',
    shadowColor: '#00FF88',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.45,
    shadowRadius: 18,
    elevation: 18,
  },
  logoRing: {
    position: 'absolute',
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 1.5,
    borderColor: 'rgba(0, 255, 136, 0.25)',
    borderStyle: 'dashed',
  },
  titleSection: {
    alignItems: 'center',
    marginBottom: 80,
  },
  appName: {
    fontSize: 32,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: 4,
    marginBottom: 8,
    textShadowColor: 'rgba(255, 255, 255, 0.1)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  appTagline: {
    fontSize: 14,
    color: '#888888',
    fontWeight: '400',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  progressSection: {
    alignItems: 'center',
    width: '100%',
  },
  loadingText: {
    fontSize: 12,
    color: '#666666',
    fontWeight: '500',
    letterSpacing: 1,
    marginBottom: 16,
    textTransform: 'uppercase',
  },
  progressContainer: {
    width: width - 80,
    height: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 1,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 1,
  },
  progressGradient: {
    flex: 1,
  },
});