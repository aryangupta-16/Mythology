import { AnekDevanagari_400Regular } from '@expo-google-fonts/anek-devanagari/400Regular';
import { AnekDevanagari_600SemiBold } from '@expo-google-fonts/anek-devanagari/600SemiBold';
import { AnekDevanagari_700Bold } from '@expo-google-fonts/anek-devanagari/700Bold';
import { Outfit_400Regular } from '@expo-google-fonts/outfit/400Regular';
import { Outfit_600SemiBold } from '@expo-google-fonts/outfit/600SemiBold';
import { Outfit_700Bold } from '@expo-google-fonts/outfit/700Bold';
import { useFonts } from 'expo-font';
import * as Notifications from 'expo-notifications';
import { router, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { SideNav } from '@/components/Nav';
import { Onboarding } from '@/components/Onboarding';
import { syncReminders } from '@/lib/reminders';
import { AppProvider, useApp } from '@/lib/store';
import { useLayout, useTheme } from '@/lib/theme';

void SplashScreen.preventAutoHideAsync();

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
  });
}

/** Opens the verse or festival a tapped notification is about. */
function useNotificationLinks(ready: boolean) {
  useEffect(() => {
    if (!ready || Platform.OS === 'web') return;
    const open = (n?: Notifications.Notification) => {
      const url = n?.request.content.data?.url;
      if (typeof url === 'string' && /^\/(verse|festival)\/[\w-]+$/.test(url)) router.push(url as '/');
    };
    open(Notifications.getLastNotificationResponse()?.notification);
    Notifications.clearLastNotificationResponse();
    const sub = Notifications.addNotificationResponseReceivedListener((r) => open(r.notification));
    return () => sub.remove();
  }, [ready]);
}

function Shell() {
  const { state, ready } = useApp();
  const { wide } = useLayout();
  const c = useTheme();
  const [fontsLoaded, fontError] = useFonts({
    Outfit_400Regular,
    Outfit_600SemiBold,
    Outfit_700Bold,
    AnekDevanagari_400Regular,
    AnekDevanagari_600SemiBold,
    AnekDevanagari_700Bold,
  });
  const loaded = ready && (fontsLoaded || !!fontError);
  const { lang, remind, onboarded } = state;

  useEffect(() => {
    if (loaded) SplashScreen.hide();
  }, [loaded]);

  // The plan covers the next few weeks, so it is refreshed each time the app opens.
  useEffect(() => {
    if (loaded && onboarded) void syncReminders({ lang, remind });
  }, [loaded, onboarded, lang, remind]);

  useNotificationLinks(loaded && onboarded);

  if (!loaded) return null;
  if (!onboarded) {
    return (
      <>
        <StatusBar style="light" />
        <Onboarding />
      </>
    );
  }
  return (
    <View style={{ flex: 1, flexDirection: 'row', backgroundColor: c.ground }}>
      <StatusBar style={c.dark ? 'light' : 'dark'} />
      {wide ? <SideNav /> : null}
      <View style={{ flex: 1 }}>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.ground } }} />
      </View>
    </View>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <ErrorBoundary>
          <Shell />
        </ErrorBoundary>
      </AppProvider>
    </SafeAreaProvider>
  );
}
