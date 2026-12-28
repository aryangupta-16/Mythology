import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { NotFound } from '@/components/NotFound';
import { Button, Screen, T } from '@/components/ui';
import { VerseCard } from '@/components/VerseCard';
import { getVerse, gita } from '@/lib/content';
import { useApp, useText } from '@/lib/store';
import { useTheme } from '@/lib/theme';

export default function ChapterPage() {
  const { n } = useLocalSearchParams<{ n: string }>();
  const chapter = gita.find((x) => String(x.n) === n);
  const { t, p } = useText();
  const { state } = useApp();
  const c = useTheme();
  if (!chapter) return <NotFound />;
  return (
    <Screen back reading>
      <View style={{ gap: 6 }}>
        <T v="strong" color={c.accent}>
          {t(`Bhagavad Gita, chapter ${chapter.n} of ${gita.length}`, `भगवद्गीता, अध्याय ${chapter.n} / ${gita.length}`)}
        </T>
        <T v="display" accessibilityRole="header">
          {p(chapter.title)}
        </T>
      </View>
      <T size={17 + state.textSize * 2.5}>{p(chapter.body)}</T>
      <VerseCard key={chapter.verse} verse={getVerse(chapter.verse)!} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {chapter.n < gita.length ? <Button label={t('Next chapter', 'अगला अध्याय')} href={`/gita/${chapter.n + 1}`} /> : null}
        <Button kind="quiet" label={t('Ask about this chapter', 'इस अध्याय पर पूछें')} href={{ pathname: '/ask', params: { q: t(`What does chapter ${chapter.n} of the Gita teach?`, `गीता का अध्याय ${chapter.n} क्या सिखाता है?`) } }} />
      </View>
    </Screen>
  );
}
