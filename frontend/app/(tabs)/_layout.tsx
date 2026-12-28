import { Tabs } from 'expo-router';
import { BottomBar, TABS } from '@/components/Nav';
import { useText } from '@/lib/store';
import { useLayout } from '@/lib/theme';

export default function TabLayout() {
  const { wide } = useLayout();
  const { t } = useText();
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={({ state, navigation }) =>
        wide ? null : (
          <BottomBar
            current={state.routes[state.index]!.name}
            onSelect={(name) => {
              const route = state.routes.find((r) => r.name === name)!;
              const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (!event.defaultPrevented) navigation.navigate(name);
            }}
          />
        )
      }
    >
      {TABS.map((tab) => (
        <Tabs.Screen key={tab.name} name={tab.name} options={{ title: t(tab.en, tab.hi) }} />
      ))}
    </Tabs>
  );
}
