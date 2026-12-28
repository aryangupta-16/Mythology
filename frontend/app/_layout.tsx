import { useEffect, useState } from 'react';
import { ApolloProvider } from '@apollo/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  PlayfairDisplay_400Regular,
  PlayfairDisplay_400Regular_Italic,
  PlayfairDisplay_500Medium,
  PlayfairDisplay_600SemiBold,
  PlayfairDisplay_700Bold,
  useFonts,
} from '@expo-google-fonts/playfair-display';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { colors } from '@/constants/theme';
import { apolloClient } from '@/graphql/client';
import AppErrorBoundary from '@/components/AppErrorBoundary';

const ONBOARDED_KEY = 'scripture.companion/onboarded';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, refetchOnWindowFocus: false },
  },
});

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    PlayfairDisplay_400Regular,
    PlayfairDisplay_400Regular_Italic,
    PlayfairDisplay_500Medium,
    PlayfairDisplay_600SemiBold,
    PlayfairDisplay_700Bold,
  });
  const [onboarded, setOnboarded] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      let done = false;
      try {
        done = (await AsyncStorage.getItem(ONBOARDED_KEY)) === '1';
      } catch {
        // assume fresh install
      }
      if (!cancelled) setOnboarded(done);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if ((!fontsLoaded && !fontError) || onboarded === null) {
    return null;
  }

  return (
    <ApolloProvider client={apolloClient}>
      <QueryClientProvider client={queryClient}>
        <SafeAreaProvider>
          <AppErrorBoundary>
            <StatusBar style="light" />
            <Stack
              screenOptions={{ headerShown: false }}
              initialRouteName={onboarded ? '(tabs)' : 'onboarding'}
            >
              <Stack.Screen name="onboarding" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen
              name="node/[slug]"
              options={{
                headerShown: true,
                title: '',
                headerStyle: { backgroundColor: colors.background },
                headerTintColor: colors.primary,
                headerShadowVisible: false,
              }}
            />
            <Stack.Screen
              name="story/[slug]"
              options={{
                headerShown: true,
                title: '',
                headerStyle: { backgroundColor: colors.background },
                headerTintColor: colors.primary,
                headerShadowVisible: false,
              }}
            />
            <Stack.Screen name="browse/[type]" options={{ headerShown: true, title: '', headerShadowVisible: false }} />
            <Stack.Screen
              name="chat/history"
              options={{
                presentation: 'modal',
                headerShown: true,
                title: '',
                headerStyle: { backgroundColor: colors.background },
                headerShadowVisible: false,
              }}
            />
            <Stack.Screen
              name="settings"
              options={{
                presentation: 'modal',
                headerShown: true,
                title: 'Settings',
                headerStyle: { backgroundColor: colors.background },
                headerTintColor: colors.primary,
                headerShadowVisible: false,
              }}
            />
          </Stack>
          </AppErrorBoundary>
        </SafeAreaProvider>
      </QueryClientProvider>
    </ApolloProvider>
  );
}