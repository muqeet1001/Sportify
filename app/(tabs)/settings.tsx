import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export default function SettingsScreen() {
  return (
    <LinearGradient colors={['#08140f', '#0b1d16', '#0e261c']} style={styles.container}>
      <View style={styles.center}><Text style={styles.text}>Settings</Text></View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  text: { color: '#E9FDF3', fontSize: 20, fontWeight: '800' },
});
