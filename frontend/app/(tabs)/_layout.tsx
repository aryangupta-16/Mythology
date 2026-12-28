import { Tabs, useRouter } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';
import AppIcon from '@/components/icons';
import { colors } from '@/constants/theme';

export default function TabsLayout() {
  const router = useRouter();
  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSubtle,
        tabBarStyle: {
          backgroundColor: colors.surfaceRaised,
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: colors.border,
          elevation: 0,
          shadowOpacity: 0.4,
          shadowOffset: { width: 0, height: -6 },
          shadowRadius: 20,
          paddingTop: 8,
        },
        tabBarLabelStyle: { fontWeight: '600', fontSize: 12, marginTop: 2 },
        headerStyle: { backgroundColor: colors.background },
        headerTitleStyle: { color: colors.text, fontWeight: '700' },
        headerShadowVisible: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Browse',
          tabBarIcon: ({ color, focused }) => (
            <AppIcon name="compass" size={24} color={String(color)} strokeWidth={focused ? 2.0 : 1.6} />
          ),
          headerRight: () => (
            <Pressable
              onPress={() => router.push('/settings')}
              style={{ paddingRight: 16 }}
              accessibilityRole="button"
              accessibilityLabel="Settings"
              hitSlop={8}
            >
              <AppIcon name="settings" size={22} color={colors.primary} />
            </Pressable>
          ),
        }}
      />
      <Tabs.Screen
        name="search"
        options={{
          title: 'Search',
          tabBarIcon: ({ color, focused }) => (
            <AppIcon name="search" size={24} color={String(color)} strokeWidth={focused ? 2.0 : 1.6} />
          ),
        }}
      />
      <Tabs.Screen
        name="chat"
        options={{
          title: 'Chat',
          tabBarIcon: ({ color, focused }) => (
            <AppIcon name="chat" size={24} color={String(color)} strokeWidth={focused ? 2.0 : 1.6} />
          ),
          headerRight: () => (
            <Pressable
              onPress={() => router.push('/chat/history')}
              style={{ paddingRight: 16 }}
              accessibilityRole="button"
              accessibilityLabel="Past chats"
              hitSlop={8}
            >
              <AppIcon name="clock" size={22} color={colors.primary} />
            </Pressable>
          ),
        }}
      />
      <Tabs.Screen
        name="saved"
        options={{
          title: 'Saved',
          tabBarIcon: ({ color, focused }) => (
            <AppIcon name="bookmark" size={24} color={String(color)} strokeWidth={focused ? 2.0 : 1.6} />
          ),
        }}
      />
    </Tabs>
  );
}
