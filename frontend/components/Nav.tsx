import { usePathname, useRouter } from 'expo-router';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useText } from '@/lib/store';
import { radius, SIDE_WIDTH, useTheme } from '@/lib/theme';
import { Icon, type IconName } from './Icon';
import { T, Tap } from './ui';

export const TABS = [
  { name: 'index', path: '/', icon: 'today', en: 'Today', hi: 'आज' },
  { name: 'explore', path: '/explore', icon: 'explore', en: 'Explore', hi: 'खोजें' },
  { name: 'prayers', path: '/prayers', icon: 'prayers', en: 'Prayers', hi: 'प्रार्थना' },
  { name: 'ask', path: '/ask', icon: 'ask', en: 'Ask', hi: 'पूछें' },
  { name: 'me', path: '/me', icon: 'me', en: 'My Space', hi: 'मेरा स्थान' },
] as const satisfies readonly { name: string; path: string; icon: IconName; en: string; hi: string }[];

export function BottomBar({ current, onSelect }: { current: string; onSelect: (name: string) => void }) {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const { t } = useText();
  return (
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', backgroundColor: c.bar, borderTopWidth: 1, borderTopColor: c.line, paddingBottom: Math.max(insets.bottom - 6, 6), paddingTop: 6 }}>
      {TABS.map((tab) => {
        const on = tab.name === current;
        return (
          <Tap key={tab.name} role="tab" selected={on} label={t(tab.en, tab.hi)} onPress={() => onSelect(tab.name)} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3, minHeight: 52 }}>
            <Icon name={tab.icon} size={23} color={on ? c.accent : c.soft} />
            <T v="strong" size={12} color={on ? c.accent : c.soft} numberOfLines={1} maxFontSizeMultiplier={1.15}>
              {t(tab.en, tab.hi)}
            </T>
          </Tap>
        );
      })}
    </View>
  );
}

/** Side navigation for tablets in landscape and desktop. It stays in place on every page. */
export function SideNav() {
  const c = useTheme();
  const router = useRouter();
  const path = usePathname();
  const { t } = useText();
  const item = (label: string, target: '/' | '/explore' | '/prayers' | '/ask' | '/me' | '/search' | '/settings', on: boolean) => (
    <Tap key={target} role="link" selected={on} label={label} onPress={() => router.navigate(target)} style={{ paddingHorizontal: 14, minHeight: 46, justifyContent: 'center', borderRadius: radius.s, backgroundColor: on ? c.highlight : 'transparent' }}>
      <T v="label" color={on ? c.accent : c.ink}>
        {label}
      </T>
    </Tap>
  );
  return (
    <View role="navigation" style={{ width: SIDE_WIDTH, backgroundColor: c.bar, borderRightWidth: 1, borderRightColor: c.line, paddingVertical: 28, paddingHorizontal: 16, gap: 4 }}>
      <T v="heading" size={24} weight={700} style={{ paddingHorizontal: 14, marginBottom: 20 }}>
        {t('Punyakatha', 'पुण्यकथा')}
      </T>
      {TABS.map((tab) => item(t(tab.en, tab.hi), tab.path, path === tab.path))}
      <View style={{ flex: 1 }} />
      {item(t('Search', 'खोज'), '/search', path === '/search')}
      {item(t('Settings', 'सेटिंग्स'), '/settings', path === '/settings')}
    </View>
  );
}
