import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { Rise } from '@/components/motion';
import { NotFound } from '@/components/NotFound';
import { Button, Row, Rows, Screen, Section, T } from '@/components/ui';
import { VerseCard } from '@/components/VerseCard';
import { getPrayer, getStory } from '@/lib/content';
import { MOODS, versesFor } from '@/lib/moods';
import { useText } from '@/lib/store';
import { useTheme } from '@/lib/theme';

export default function FeelPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, p } = useText();
  const c = useTheme();
  const mood = MOODS.find((m) => m.id === id);
  if (!mood) return <NotFound />;
  const [first, ...rest] = versesFor(mood.id);
  const story = getStory(mood.story)!;
  const prayer = getPrayer(mood.prayer)!;
  return (
    <Screen back reading>
      <Rise style={{ gap: 6 }}>
        <T v="display" accessibilityRole="header">
          {p(mood.title)}
        </T>
        <T size={18} color={c.soft}>
          {p(mood.line)}
        </T>
      </Rise>
      <Rise order={1}>
        <VerseCard verse={first!} />
      </Rise>
      <Section title={t('A story and a prayer', 'एक कथा और एक प्रार्थना')}>
        <Rows>
          <Row first image={story.image} title={p(story.title)} note={p(story.summary)} href={`/story/${story.id}`} />
          <Row image={prayer.image} title={p(prayer.title)} note={p(prayer.summary)} href={`/prayer/${prayer.id}`} />
        </Rows>
      </Section>
      <Section title={t('More words for this', 'इसी भाव के और श्लोक')}>
        <Rows>{rest.slice(0, 6).map((v, i) => <Row key={v.id} first={i === 0} title={p(v.meaning)} note={p(v.ref)} href={`/verse/${v.id}`} />)}</Rows>
      </Section>
      {mood.id === 'grief' ? (
        <View style={{ gap: 4 }}>
          <T v="label">{t('If it feels too heavy', 'यदि मन बहुत भारी हो')}</T>
          <T color={c.soft}>
            {t('Please talk to someone you trust, or call Tele-MANAS on 14416. It is free, open day and night, and answers in many Indian languages.', 'किसी अपने से बात करें, या टेली-मानस को 14416 पर फ़ोन करें। यह निःशुल्क है, दिन-रात खुला है और कई भारतीय भाषाओं में उत्तर देता है।')}
          </T>
        </View>
      ) : null}
      <Button kind="quiet" label={t('Talk it over in Ask', 'पूछें में बात करें')} href="/ask" />
    </Screen>
  );
}
