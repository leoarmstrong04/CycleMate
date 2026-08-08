import { Tabs } from 'expo-router';
import React from 'react';

import { HapticTab } from '@/components/haptic-tab';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        headerShown: false,
        tabBarButton: HapticTab,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="house.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="Maps"
        options={{
          title: 'Maps',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="map.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="Profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="person.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="RecordRide"
        options={{
          title: 'Record Ride',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="bicycle" color={color} />,
        }}
      />
      <Tabs.Screen
        name="NearbySpots"
        options={{
          title: 'Nearby Spots',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="mappin.and.ellipse.circle" color={color} />,
        }}
      />
      <Tabs.Screen
        name="RideSummary"
        options={{
          title: 'Ride Summary',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="chart.line.text.clipboard.fill" color={color} />,
        }}
      />
    </Tabs>
  );
}
