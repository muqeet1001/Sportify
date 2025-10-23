import { Tabs } from 'expo-router';
import React from 'react';
import CustomTabBar from '@/components/navigation/CustomTabBar';
import AppHeader from '@/components/navigation/AppHeader';

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: true,
        header: ({ options, route }) => (
          <AppHeader title={(options.title as string) ?? route.name} />
        ),
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Cricket Hub' }} />
      <Tabs.Screen name="nutrition" options={{ title: 'Food' }} />
      <Tabs.Screen name="train" options={{ title: 'Train' }} />
      <Tabs.Screen name="community" options={{ title: 'Community' }} />
    </Tabs>
  );
}
