import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, LayoutChangeEvent } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';

const LABELS: Record<string, string> = { index: 'Home', nutrition: 'Food', train: 'Train', community: 'Community' };
const ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  index: 'home',
  nutrition: 'leaf',
  train: 'barbell',
  community: 'people',
};

export default function CustomTabBar({ state, navigation }: BottomTabBarProps) {
  const allowed = ['index', 'nutrition', 'train', 'community'] as const;
  const routes = state.routes.filter((r) => (allowed as readonly string[]).includes(r.name));
  const [barWidth, setBarWidth] = useState(0);
  const tabWidth = routes.length > 0 && barWidth ? barWidth / routes.length : 0;
  const x = useSharedValue(state.index);

  useEffect(() => {
    x.value = withTiming(state.index, { duration: 260 });
  }, [state.index, x]);

  const onLayoutBar = (e: LayoutChangeEvent) => {
    setBarWidth(e.nativeEvent.layout.width);
  };

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: tabWidth * x.value }],
    width: tabWidth - 10,
  }));

  const onPress = (index: number) => {
    const route = routes[index];
    const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
    if (!event.defaultPrevented) navigation.navigate(route.name as never);
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.shadow} />
      <View style={styles.bar} onLayout={onLayoutBar}>
        {tabWidth > 0 && (
          <Animated.View style={[styles.indicator, indicatorStyle]} />
        )}
        {routes.map((route, i) => {
          const focused = state.routes[state.index]?.name === route.name;
          return (
            <TouchableOpacity key={route.key} onPress={() => onPress(i)} style={styles.tab} activeOpacity={0.9}>
              <Ionicons name={ICONS[route.name] || 'ellipse'} size={18} color={focused ? '#08140f' : '#9CA3AF'} />
              <Text style={[styles.label, focused && styles.labelFocused]} numberOfLines={1}>
                {LABELS[route.name] || route.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { backgroundColor: 'transparent' },
  shadow: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 6,
    height: 24,
    borderRadius: 24,
    backgroundColor: '#00E5A8',
    opacity: 0.12,
    filter: 'blur(16px)' as any,
  },
  bar: {
    flexDirection: 'row',
    marginHorizontal: 12,
    marginBottom: 8,
    backgroundColor: '#0E1720',
    borderColor: 'rgba(255,255,255,0.08)',
    borderWidth: StyleSheet.hairlineWidth,
    padding: 8,
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 16,
  },
  indicator: {
    position: 'absolute',
    top: 6,
    bottom: 6,
    left: 5,
    backgroundColor: '#00E5A8',
    borderRadius: 12,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  label: { color: '#9CA3AF', fontWeight: '800', fontSize: 11 },
  labelFocused: { color: '#08140f' },
});
