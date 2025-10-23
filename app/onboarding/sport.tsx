import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';

const { width } = Dimensions.get('window');

const OPTIONS = [
  { key: 'Cricket', icon: '🏏' },
  { key: 'Football', icon: '⚽' },
  { key: 'Hockey', icon: '🏑' },
  { key: 'Badminton', icon: '🏸' },
  { key: 'Tennis', icon: '🎾' },
  { key: 'Volleyball', icon: '🏐' },
  { key: 'Athletics', icon: '🏃‍♂️' },
  { key: 'Kabaddi', icon: '🤼' },
];

export default function SportSelect() {
  const [selected, setSelected] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const onContinue = async () => {
    if (!selected) return;
    try {
      setSaving(true);
      const pending = await AsyncStorage.getItem('pendingProfile');
      const profile = pending ? JSON.parse(pending) : {};
      const finalProfile = { ...profile, sport: selected };
      await AsyncStorage.setItem('userProfile', JSON.stringify(finalProfile));
      await AsyncStorage.setItem('onboarded', 'true');
      await AsyncStorage.setItem('authToken', 'demo');
      await AsyncStorage.removeItem('pendingProfile');
      await AsyncStorage.removeItem('pendingSignup');
      router.replace('/' as any);
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#08140f', '#0b1d16', '#0e261c']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFillObject} />

      <View style={styles.wrapper}>
        <Text style={styles.title}>Choose Your Sport, Own the Field</Text>

        <View style={styles.grid}>
          {OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.key}
              style={[styles.card, selected === opt.key && styles.cardSelected]}
              onPress={() => setSelected(opt.key)}
            >
              <Text style={styles.cardText}>{opt.icon} {opt.key}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={[styles.cta, !selected && { opacity: 0.5 }]}
          disabled={!selected || saving}
          onPress={onContinue}
        >
          <LinearGradient colors={['#00FF88', '#00C27A']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.ctaBg}>
            <Text style={styles.ctaText}>{saving ? 'Saving…' : 'Continue →'}</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  wrapper: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20, gap: 20 },
  title: { color: '#E9FDF3', fontSize: 18, fontWeight: '800', textAlign: 'center' },
  grid: { width: width - 40, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 },
  card: { width: (width - 64) / 2, paddingVertical: 14, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(0,255,136,0.25)', backgroundColor: 'rgba(14,38,28,0.5)', alignItems: 'center' },
  cardSelected: { borderColor: '#00FF88', backgroundColor: 'rgba(0,255,136,0.18)' },
  cardText: { color: '#E9FDF3', fontWeight: '700' },
  cta: { borderRadius: 12, overflow: 'hidden', marginTop: 10 },
  ctaBg: { paddingVertical: 14, paddingHorizontal: 28, borderRadius: 12 },
  ctaText: { color: '#0b1d16', fontWeight: '900', letterSpacing: 1 },
});
