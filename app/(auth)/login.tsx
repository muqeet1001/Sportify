import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const onLogin = async () => {
    try {
      setLoading(true);
      // TODO: Integrate real auth; for now, store a dummy token
      await AsyncStorage.setItem('authToken', 'demo');
      await AsyncStorage.removeItem('authSkipped');
      router.replace('/');
    } finally {
      setLoading(false);
    }
  };

  const onSkip = async () => {
    await AsyncStorage.setItem('authSkipped', 'true');
    router.replace('/');
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#08140f', '#0b1d16', '#0e261c']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFillObject}
      />

      <View style={styles.header}>
        <Text style={styles.title}>Welcome Back</Text>
        <Text style={styles.subtitle}>Sign in to continue your training</Text>
      </View>

      <View style={styles.card}>
        <TextInput
          placeholder="Email"
          placeholderTextColor="#7A8A84"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          style={styles.input}
        />
        <TextInput
          placeholder="Password"
          placeholderTextColor="#7A8A84"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          style={styles.input}
        />

        <TouchableOpacity style={styles.primaryBtn} onPress={onLogin} disabled={loading}>
          <LinearGradient
            colors={['#00FF88', '#00C27A']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.primaryBtnBg}
          >
            <Text style={styles.primaryBtnText}>{loading ? 'Signing in…' : 'Sign In'}</Text>
          </LinearGradient>
        </TouchableOpacity>

<TouchableOpacity style={styles.secondaryBtn} onPress={() => router.push('/signup' as any)}>
          <Text style={styles.secondaryBtnText}>Create Account</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={onSkip}>
          <Text style={styles.skipText}>Skip for now</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { alignItems: 'center', marginBottom: 24 },
  title: { fontSize: 28, fontWeight: '800', color: '#E9FDF3', letterSpacing: 1 },
  subtitle: { fontSize: 14, color: '#93A69F', marginTop: 6 },
  card: {
    width: width - 40,
    backgroundColor: 'rgba(14, 38, 28, 0.6)',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 136, 0.15)'
  },
  input: {
    backgroundColor: 'rgba(0,0,0,0.3)',
    color: '#E9FDF3',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    marginBottom: 12,
  },
  primaryBtn: { marginTop: 8, borderRadius: 12, overflow: 'hidden' },
  primaryBtnBg: { alignItems: 'center', paddingVertical: 14, borderRadius: 12 },
  primaryBtnText: { color: '#0b1d16', fontWeight: '800', letterSpacing: 1 },
  secondaryBtn: {
    marginTop: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 136, 0.3)',
    paddingVertical: 12,
    alignItems: 'center',
  },
  secondaryBtnText: { color: '#9EF6CB', fontWeight: '700' },
  skipText: { color: '#7A8A84', textAlign: 'center', marginTop: 14 },
});