import { View } from 'react-native';
import type { Pair } from '@/lib/content';
import { useText } from '@/lib/store';
import { useTheme } from '@/lib/theme';
import { Card, T } from './ui';

export function Steps({ title, items, numbered }: { title: string; items: Pair[]; numbered?: boolean }) {
  const { p } = useText();
  const c = useTheme();
  return (
    <Card style={{ gap: 14 }}>
      <T v="heading" accessibilityRole="header">
        {title}
      </T>
      {items.map((x, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: 14 }}>
          {numbered ? (
            <T v="label" color={c.accent} style={{ width: 20 }}>
              {i + 1}
            </T>
          ) : (
            <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: c.accent, marginTop: 10 }} />
          )}
          <T style={{ flex: 1 }}>{p(x)}</T>
        </View>
      ))}
    </Card>
  );
}
