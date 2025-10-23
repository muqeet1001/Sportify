import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Animated,
  Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

export default function SimpleSplashScreen() {
  // React Native Animated values
  const logoScale = useRef(new Animated.Value(0)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const progressWidth = useRef(new Animated.Value(0)).current;
  const logoRotation = useRef(new Animated.Value(0)).current;
  const pulseValue = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    console.log('SimpleSplashScreen mounted - starting EPIC animations!');
    
    // Start epic animation sequence
    const logoSequence = Animated.parallel([
      // Logo scale entrance
      Animated.spring(logoScale, {
        toValue: 1,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
      // Logo opacity fade in
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 800,
        easing: Easing.quad,
        useNativeDriver: true,
      }),
    ]);

    // Logo rotation (continuous)
    const rotationLoop = Animated.loop(
      Animated.timing(logoRotation, {
        toValue: 1,
        duration: 3000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );

    // Pulsing effect
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseValue, {
          toValue: 1.1,
          duration: 1000,
          easing: Easing.sin,
          useNativeDriver: true,
        }),
        Animated.timing(pulseValue, {
          toValue: 1,
          duration: 1000,
          easing: Easing.sin,
          useNativeDriver: true,
        }),
      ])
    );

    // Title entrance (delayed)
    const titleAnimation = Animated.timing(titleOpacity, {
      toValue: 1,
      duration: 800,
      delay: 800,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    });

    // Progress bar (delayed)
    const progressAnimation = Animated.timing(progressWidth, {
      toValue: width - 80,
      duration: 2500,
      delay: 1500,
      easing: Easing.out(Easing.exp),
      useNativeDriver: false,
    });

    // Start all animations
    logoSequence.start();
    setTimeout(() => rotationLoop.start(), 500);
    setTimeout(() => pulseLoop.start(), 1000);
    titleAnimation.start();
    progressAnimation.start();
  }, []);

  const logoRotationInterpolate = logoRotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#000814', '#001D3D', '#003566', '#0077B6']}
        style={StyleSheet.absoluteFillObject}
      />
      
      <View style={styles.content}>
        {/* Epic Logo with Animations */}
        <Animated.View 
          style={[
            styles.logoContainer, 
            {
              opacity: logoOpacity,
              transform: [
                { scale: logoScale },
                { scale: pulseValue },
                { rotate: logoRotationInterpolate }
              ]
            }
          ]}
        >
          <View style={styles.logoIcon}>
            <Text style={styles.logoEmoji}>🏆</Text>
          </View>
        </Animated.View>

        {/* Title with Fade Animation */}
        <Animated.View style={{ opacity: titleOpacity }}>
          <Text style={styles.appName}>SPORTS CHAMPION</Text>
          <Text style={styles.appTitle}>SPORTIFY</Text>
          <Text style={styles.tagline}>UNLEASH YOUR POTENTIAL</Text>
        </Animated.View>

        {/* Epic Progress Bar */}
        <View style={styles.progressContainer}>
          <Text style={styles.loadingText}>INITIALIZING GREATNESS...</Text>
          <View style={styles.progressBarContainer}>
            <Animated.View 
              style={[
                styles.progressBar, 
                { width: progressWidth }
              ]}
            >
              <LinearGradient
                colors={['#00FF88', '#0099FF', '#FF0080']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.progressGradient}
              />
            </Animated.View>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoIcon: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(0, 255, 136, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#00FF88',
    shadowColor: '#00FF88',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 20,
    elevation: 20,
  },
  logoEmoji: {
    fontSize: 70,
    textShadowColor: '#FFD700',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  appName: {
    fontSize: 18,
    color: '#00FF88',
    fontWeight: '700',
    letterSpacing: 4,
    textAlign: 'center',
    marginBottom: 8,
    textShadowColor: 'rgba(0, 255, 136, 0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  appTitle: {
    fontSize: 52,
    color: '#FFFFFF',
    fontWeight: '900',
    letterSpacing: 8,
    textAlign: 'center',
    marginBottom: 16,
    textShadowColor: 'rgba(0, 255, 136, 0.6)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 15,
  },
  tagline: {
    fontSize: 24,
    color: '#0099FF',
    fontWeight: '600',
    letterSpacing: 3,
    textAlign: 'center',
    marginBottom: 80,
    fontStyle: 'italic',
    textShadowColor: 'rgba(0, 153, 255, 0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  progressContainer: {
    alignItems: 'center',
    width: '100%',
  },
  progressBarContainer: {
    width: width - 60,
    height: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 5,
    overflow: 'hidden',
    marginTop: 20,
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
    borderRadius: 5,
  },
  progressGradient: {
    flex: 1,
    borderRadius: 5,
  },
  loadingText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '700',
    letterSpacing: 2,
    textAlign: 'center',
    textShadowColor: 'rgba(255, 255, 255, 0.3)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 5,
  },
});