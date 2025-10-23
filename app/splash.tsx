import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withSequence,
  withRepeat,
  withDelay,
  interpolate,
  Extrapolate,
  runOnJS,
  Easing,
} from 'react-native-reanimated';
import { Svg, Circle, Path, Defs, RadialGradient, Stop } from 'react-native-svg';

const { width, height } = Dimensions.get('window');

// Particle component for floating elements
const FloatingParticle = ({ delay, duration, startX, startY, endX, endY, emoji }: any) => {
  const translateX = useSharedValue(startX);
  const translateY = useSharedValue(startY);
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0);

  useEffect(() => {
    opacity.value = withDelay(
      delay,
      withSequence(
        withTiming(1, { duration: 500 }),
        withTiming(0, { duration: 500 })
      )
    );

    scale.value = withDelay(
      delay,
      withSequence(
        withSpring(1, { damping: 8, stiffness: 200 }),
        withTiming(1.2, { duration: 500 })
      )
    );

    translateX.value = withDelay(
      delay,
      withTiming(endX, { duration: duration, easing: Easing.quad })
    );

    translateY.value = withDelay(
      delay,
      withTiming(endY, { duration: duration, easing: Easing.cubic })
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

  return (
    <Animated.View style={[styles.particle, animatedStyle]}>
      <Text style={styles.particleEmoji}>{emoji}</Text>
    </Animated.View>
  );
};

interface SplashScreenProps {
  onComplete?: () => void;
}

export default function SplashScreen({ onComplete }: SplashScreenProps = {}) {
  // Reanimated shared values
  const logoScale = useSharedValue(0);
  const logoRotation = useSharedValue(0);
  const logoOpacity = useSharedValue(0);
  const titleOpacity = useSharedValue(0);
  const titleTranslateY = useSharedValue(50);
  const taglineOpacity = useSharedValue(0);
  const taglineScale = useSharedValue(0.8);
  const progressWidth = useSharedValue(0);
  const backgroundScale = useSharedValue(1);
  const energyPulse = useSharedValue(1);
  const lightningOpacity = useSharedValue(0);
  const lightningRotation = useSharedValue(0);
  const orbScale = useSharedValue(0);
  const waveAnimation = useSharedValue(0);
  const splashOpacity = useSharedValue(1);

  useEffect(() => {
    // Epic entrance sequence
    // 1. Background dramatic entrance
    backgroundScale.value = withTiming(1.1, {
      duration: 1000,
      easing: Easing.quad,
    });

    // 2. Logo epic entrance with explosion effect
    logoScale.value = withDelay(
      300,
      withSequence(
        withSpring(1.3, { damping: 8, stiffness: 150 }),
        withSpring(1, { damping: 10, stiffness: 100 })
      )
    );

    logoOpacity.value = withDelay(
      300,
      withTiming(1, { duration: 800, easing: Easing.exp })
    );

    logoRotation.value = withDelay(
      300,
      withSequence(
        withTiming(360, { duration: 1200, easing: Easing.back(1.5) }),
        withRepeat(
          withTiming(720, { duration: 4000, easing: Easing.linear }),
          -1
        )
      )
    );

    // 3. Orb/energy field around logo
    orbScale.value = withDelay(
      600,
      withSpring(1, { damping: 6, stiffness: 80 })
    );

    // 4. Title with cinematic entrance
    titleOpacity.value = withDelay(
      800,
      withTiming(1, { duration: 1000, easing: Easing.cubic })
    );

    titleTranslateY.value = withDelay(
      800,
      withSpring(0, { damping: 12, stiffness: 100 })
    );

    // 5. Tagline with elegant fade
    taglineOpacity.value = withDelay(
      1200,
      withTiming(1, { duration: 800, easing: Easing.sin })
    );

    taglineScale.value = withDelay(
      1200,
      withSpring(1, { damping: 8, stiffness: 120 })
    );

    // 6. Lightning/energy pulse
    lightningOpacity.value = withDelay(
      1500,
      withSequence(
        withTiming(1, { duration: 300 }),
        withRepeat(
          withSequence(
            withTiming(0.7, { duration: 800 }),
            withTiming(1, { duration: 800 })
          ),
          -1
        )
      )
    );

    lightningRotation.value = withDelay(
      1500,
      withRepeat(
        withTiming(15, {
          duration: 1000,
          easing: Easing.sin,
        }),
        -1,
        true
      )
    );

    // 7. Progress bar with satisfying animation
    progressWidth.value = withDelay(
      1800,
      withTiming(width - 80, {
        duration: 2500,
        easing: Easing.exp,
      })
    );

    // 8. Continuous energy pulse
    energyPulse.value = withDelay(
      1000,
      withRepeat(
        withSequence(
          withTiming(1.05, { duration: 1500, easing: Easing.sin }),
          withTiming(1, { duration: 1500, easing: Easing.sin })
        ),
        -1
      )
    );

    // 9. Wave animation for background
    waveAnimation.value = withRepeat(
      withTiming(1, { duration: 3000, easing: Easing.linear }),
      -1
    );

    // 10. Fade out the splash screen after 6 seconds
    setTimeout(() => {
      splashOpacity.value = withTiming(0, { duration: 1000, easing: Easing.cubic });
    }, 6000);

    // 11. Trigger completion callback after main animations
    if (onComplete) {
      setTimeout(() => {
        onComplete();
      }, 6500); // Complete after fade out
    }
  }, [onComplete]);

  // Animated styles using Reanimated
  const logoAnimatedStyle = useAnimatedStyle(() => {
    const rotation = interpolate(logoRotation.value, [0, 360], [0, 360]);
    return {
      opacity: logoOpacity.value,
      transform: [
        { scale: logoScale.value * energyPulse.value },
        { rotate: `${rotation}deg` }
      ],
    };
  });

  const orbAnimatedStyle = useAnimatedStyle(() => ({
    opacity: orbScale.value * 0.3,
    transform: [{ scale: orbScale.value }],
  }));

  const titleAnimatedStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
    transform: [
      { translateY: titleTranslateY.value },
      { scale: energyPulse.value }
    ],
  }));

  const taglineAnimatedStyle = useAnimatedStyle(() => ({
    opacity: taglineOpacity.value,
    transform: [{ scale: taglineScale.value }],
  }));

  const lightningAnimatedStyle = useAnimatedStyle(() => {
    const rotation = interpolate(lightningRotation.value, [-15, 15], [-15, 15]);
    return {
      opacity: lightningOpacity.value,
      transform: [
        { rotate: `${rotation}deg` },
        { scale: energyPulse.value }
      ],
    };
  });

  const progressAnimatedStyle = useAnimatedStyle(() => ({
    width: progressWidth.value,
  }));

  const backgroundAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: backgroundScale.value }],
  }));

  const containerAnimatedStyle = useAnimatedStyle(() => ({
    opacity: splashOpacity.value,
  }));

  return (
    <Animated.View style={[styles.container, containerAnimatedStyle]}>
      {/* Animated Background */}
      <Animated.View style={[StyleSheet.absoluteFillObject, backgroundAnimatedStyle]}>
        <LinearGradient
          colors={['#000814', '#001D3D', '#003566', '#0077B6']}
          style={StyleSheet.absoluteFillObject}
        />
        {/* Background Orbs */}
        <View style={styles.backgroundOrbs}>
          <Animated.View style={[styles.orb1, orbAnimatedStyle]} />
          <Animated.View style={[styles.orb2, orbAnimatedStyle]} />
          <Animated.View style={[styles.orb3, orbAnimatedStyle]} />
        </View>
      </Animated.View>

      {/* Floating Particles */}
      <FloatingParticle
        delay={500}
        duration={2000}
        startX={-50}
        startY={height * 0.2}
        endX={width + 50}
        endY={height * 0.15}
        emoji="⚡"
      />
      <FloatingParticle
        delay={800}
        duration={2500}
        startX={width + 50}
        startY={height * 0.7}
        endX={-50}
        endY={height * 0.65}
        emoji="🔥"
      />
      <FloatingParticle
        delay={1200}
        duration={3000}
        startX={-30}
        startY={height * 0.5}
        endX={width + 30}
        endY={height * 0.45}
        emoji="💫"
      />
      <FloatingParticle
        delay={1600}
        duration={2200}
        startX={width / 2}
        startY={-50}
        endX={width / 2 + 100}
        endY={height + 50}
        emoji="⭐"
      />

      {/* Main Content */}
      <View style={styles.content}>
        {/* Energy Orb behind logo */}
        <Animated.View style={[styles.energyOrb, orbAnimatedStyle]}>
          <Svg width={200} height={200} style={styles.energySvg}>
            <Defs>
              <RadialGradient id="energyGradient" cx="50%" cy="50%">
                <Stop offset="0%" stopColor="#00FF88" stopOpacity="0.8" />
                <Stop offset="50%" stopColor="#0099FF" stopOpacity="0.4" />
                <Stop offset="100%" stopColor="#FF0080" stopOpacity="0.1" />
              </RadialGradient>
            </Defs>
            <Circle cx={100} cy={100} r={80} fill="url(#energyGradient)" />
          </Svg>
        </Animated.View>

        {/* Logo Container */}
        <View style={styles.logoContainer}>
          <Animated.View style={[styles.logoIcon, logoAnimatedStyle]}>
            <Text style={styles.logoEmoji}>🏆</Text>
          </Animated.View>
        </View>

        {/* Title */}
        <Animated.View style={titleAnimatedStyle}>
          <Text style={styles.appName}>SPORTS CHAMPION</Text>
          <Text style={styles.appTitle}>SPORTIFY</Text>
        </Animated.View>

        {/* Tagline */}
        <Animated.Text style={[styles.tagline, taglineAnimatedStyle]}>
          UNLEASH YOUR POTENTIAL
        </Animated.Text>

        {/* Lightning Energy */}
        <Animated.View style={[styles.lightningContainer, lightningAnimatedStyle]}>
          <Text style={styles.lightningEmoji}>⚡</Text>
          <Text style={styles.energyText}>CHARGING POWER</Text>
        </Animated.View>

        {/* Epic Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBarContainer}>
            <Animated.View style={[styles.progressBar, progressAnimatedStyle]}>
              <LinearGradient
                colors={['#00FF88', '#0099FF', '#FF0080']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.progressGradient}
              />
              {/* Progress glow effect */}
              <View style={styles.progressGlow} />
            </Animated.View>
          </View>
          <Text style={styles.loadingText}>INITIALIZING GREATNESS...</Text>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000814',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    zIndex: 2,
  },
  // Background Effects
  backgroundOrbs: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  orb1: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: '#00FF88',
    opacity: 0.1,
    top: height * 0.1,
    left: -50,
  },
  orb2: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: '#0099FF',
    opacity: 0.08,
    bottom: height * 0.2,
    right: -70,
  },
  orb3: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#FF0080',
    opacity: 0.05,
    top: height * 0.6,
    left: width * 0.1,
  },
  // Particle Effects
  particle: {
    position: 'absolute',
    zIndex: 1,
  },
  particleEmoji: {
    fontSize: 24,
    textShadowColor: '#FFFFFF',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  // Logo & Energy
  energyOrb: {
    position: 'absolute',
    top: -40,
    zIndex: 0,
  },
  energySvg: {
    position: 'absolute',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
    zIndex: 1,
  },
  logoIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(0, 255, 136, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#00FF88',
    shadowColor: '#00FF88',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 20,
    elevation: 20,
  },
  logoEmoji: {
    fontSize: 60,
    textShadowColor: '#FFD700',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  // Text Styles
  appName: {
    fontSize: 18,
    color: '#00FF88',
    fontWeight: '700',
    letterSpacing: 4,
    marginBottom: 8,
    textShadowColor: 'rgba(0, 255, 136, 0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  appTitle: {
    fontSize: 48,
    color: '#FFFFFF',
    fontWeight: '900',
    letterSpacing: 6,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 255, 136, 0.6)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 15,
  },
  tagline: {
    fontSize: 22,
    color: '#0099FF',
    fontWeight: '600',
    letterSpacing: 3,
    textAlign: 'center',
    marginTop: 20,
    marginBottom: 80,
    textShadowColor: 'rgba(0, 153, 255, 0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  // Lightning Energy
  lightningContainer: {
    alignItems: 'center',
    marginBottom: 60,
  },
  lightningEmoji: {
    fontSize: 40,
    marginBottom: 10,
    textShadowColor: '#FFFF00',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 15,
  },
  energyText: {
    fontSize: 16,
    color: '#FFFF00',
    fontWeight: '700',
    letterSpacing: 2,
    textShadowColor: 'rgba(255, 255, 0, 0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  // Epic Progress Bar
  progressContainer: {
    alignItems: 'center',
    width: '100%',
  },
  progressBarContainer: {
    width: width - 60,
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 136, 0.3)',
    shadowColor: '#00FF88',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 15,
    elevation: 15,
  },
  progressBar: {
    height: '100%',
    borderRadius: 4,
    position: 'relative',
  },
  progressGradient: {
    flex: 1,
    borderRadius: 4,
  },
  progressGlow: {
    position: 'absolute',
    top: -2,
    left: -2,
    right: -2,
    bottom: -2,
    borderRadius: 6,
    backgroundColor: 'rgba(0, 255, 136, 0.3)',
    shadowColor: '#00FF88',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 10,
  },
  loadingText: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '600',
    letterSpacing: 1,
    textShadowColor: 'rgba(255, 255, 255, 0.3)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 5,
  },
});
