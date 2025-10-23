import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function AppHeader({ title }: { title: string }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top }]}> 
      <View style={styles.side}>
        <TouchableOpacity accessibilityRole="button" onPress={() => {}} style={styles.iconBtn}>
          <Ionicons name="menu" size={22} color="#EDEFF2" />
        </TouchableOpacity>
      </View>

      <Text style={styles.title} numberOfLines={1}>{title}</Text>

      <View style={[styles.side, { justifyContent: 'flex-end' }]}>
        <TouchableOpacity accessibilityRole="button" onPress={() => {}} style={styles.iconBtn}>
          <Ionicons name="search" size={20} color="#EDEFF2" />
        </TouchableOpacity>
        <TouchableOpacity accessibilityRole="button" onPress={() => {}} style={styles.iconBtn}>
          <Ionicons name="notifications-outline" size={22} color="#EDEFF2" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    minHeight: 56,
    backgroundColor: '#0A0A0E',
    borderBottomColor: 'rgba(255,255,255,0.08)',
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  side: { width: 72, flexDirection: 'row', alignItems: 'center' },
  iconBtn: { padding: 6, marginHorizontal: 2 },
  title: { color: '#EDEFF2', fontWeight: '800', fontSize: 18, textAlign: 'center', flexShrink: 1 },
});
