import { View } from 'react-native';
import { Card, Paragraphs, T } from '@/components/ui';
import type { Pair } from '@/lib/content';
import { useApp, useText } from '@/lib/store';
import { useTheme } from '@/lib/theme';

/** The longer reading on a god or temple: a few titled parts, then short facts. */
export function More({ parts, facts }: { parts: [title: string, body: Pair][]; facts: Pair[] }) {
  const { t, p } = useText();
  const { state } = useApp();
  const c = useTheme();
  return (
    <>
      {parts.map(([title, body]) => (
        <View key={title} style={{ gap: 8 }}>
          <T v="heading" accessibilityRole="header">
            {title}
          </T>
          <Paragraphs items={[p(body)]} size={state.textSize} />
        </View>
      ))}
      <Card style={{ gap: 14 }}>
        <T v="heading">{t('Good to know', 'जानने योग्य बातें')}</T>
        {facts.map((f) => (
          <View key={f[0]} style={{ flexDirection: 'row', gap: 12 }}>
            <View style={{ width: 7, height: 7, borderRadius: 4, marginTop: 9, backgroundColor: c.accent }} />
            <T style={{ flex: 1 }}>{p(f)}</T>
          </View>
        ))}
      </Card>
    </>
  );
}
