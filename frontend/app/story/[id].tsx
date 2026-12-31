import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { NotFound } from '@/components/NotFound';
import { Bar, Button, Card, HeroScreen, RoundButton, Row, SaveButton, Section, T, Tap } from '@/components/ui';
import { getDeity, getSeries, getStory, minutes, type Story } from '@/lib/content';
import { shareText } from '@/lib/share';
import { useReader } from '@/lib/speech';
import { useApp, useMarkDone, useText, type Lang } from '@/lib/store';
import { radius, useTheme } from '@/lib/theme';

export default function StoryPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const story = getStory(id);
  return story ? <Reader key={story.id} story={story} /> : <NotFound />;
}

function Reader({ story }: { story: Story }) {
  const { state, update } = useApp();
  const { t, p, lang: appLang } = useText();
  const c = useTheme();
  const mark = useMarkDone();
  const [lang, setLang] = useState<Lang>(appLang);
  const i = lang === 'hi' ? 1 : 0;
  const text = story.body[i];
  const group = getSeries(story.series)!;
  const part = group.stories.indexOf(story.id);
  const source = story.source ?? group.source;
  const next = getStory(group.stories[part + 1]);
  const best = useRef(state.progress[story.id] ?? 0);

  const reach = useCallback(
    (f: number) => {
      const value = f > 0.92 ? 1 : f;
      if (value <= best.current + 0.04 && !(value === 1 && best.current < 1)) return;
      best.current = value;
      update((s) => ({ progress: { ...s.progress, [story.id]: value } }));
      if (value === 1) mark('story');
    },
    [mark, story.id, update],
  );

  useEffect(() => {
    update((s) => ({ recent: [story.id, ...s.recent.filter((x) => x !== story.id)].slice(0, 20) }));
  }, [story.id, update]);

  const reader = useReader(
    [...text, story.lesson[i]].map((x) => ({ text: x, lang })),
    { onEnd: () => reach(1) },
  );
  useEffect(() => {
    if (reader.index > 0) reach(reader.index / (text.length + 1));
  }, [reader.index, reach, text.length]);

  return (
    <HeroScreen
      reading
      image={story.image}
      above={t(`${group.title[0]}, part ${part + 1} of ${group.stories.length}`, `${group.title[1]}, भाग ${part + 1} / ${group.stories.length}`)}
      title={story.title[i]}
      note={story.summary[i]}
      onScrollFraction={reach}
      actions={
        <>
          <RoundButton icon="share" label={t('Share', 'साझा करें')} onPress={() => void shareText(`${story.title[i]}\n\n${story.summary[i]}`, lang)} />
          <SaveButton kind="story" id={story.id} />
        </>
      }
      buttons={
        <>
          <Button icon={reader.playing ? 'pause' : 'play'} label={reader.playing ? t('Pause', 'रोकें') : t('Listen', 'सुनें')} onPress={() => (reader.playing ? reader.pause() : void reader.play())} />
          <Button
            kind="light"
            label={lang === 'hi' ? 'Read in English' : 'हिंदी में पढ़ें'}
            onPress={() => {
              reader.pause();
              reader.restart();
              setLang(lang === 'hi' ? 'en' : 'hi');
            }}
          />
          <T v="strong" color="rgba(255,255,255,0.9)">
            {t(`${minutes(story)} min`, `${minutes(story)} मिनट`)}
          </T>
        </>
      }
    >
      <View style={{ gap: 4, marginHorizontal: -12 }}>
        {text.map((para, n) => (
          <View key={n} style={{ paddingHorizontal: 12, paddingVertical: 7, borderRadius: radius.s, backgroundColor: reader.index === n ? c.highlight : 'transparent' }}>
            <T size={17 + state.textSize * 2.5}>{para}</T>
          </View>
        ))}
      </View>

      <Card style={{ gap: 6, backgroundColor: c.highlight }}>
        <T v="strong" color={c.accent}>
          {lang === 'hi' ? 'मन में रखें' : 'To keep with you'}
        </T>
        <T v="heading" weight={600}>
          {story.lesson[i]}
        </T>
      </Card>

      <View style={{ gap: 8 }}>
        <Bar value={(part + 1) / group.stories.length} style={{ borderRadius: 2 }} />
        <T v="small" color={c.soft}>
          {t(`Source: ${source[0]}. Retold in simple words.`, `स्रोत: ${source[1]}। सरल शब्दों में पुनर्कथन।`)}
        </T>
      </View>

      {next ? (
        <Section title={t('Next part', 'अगला भाग')}>
          <Card style={{ paddingVertical: 4 }}>
            <Row first image={next.image} title={p(next.title)} note={p(next.summary)} href={`/story/${next.id}`} />
          </Card>
        </Section>
      ) : null}

      {story.deities.length ? (
        <Section title={t('In this story', 'इस कथा में')}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {story.deities.map((d) => {
              const deity = getDeity(d)!;
              return (
                <Tap key={d} href={`/deity/${d}`} label={p(deity.title)} style={{ paddingHorizontal: 18, minHeight: 44, justifyContent: 'center', borderRadius: radius.pill, borderWidth: 1, borderColor: c.line, backgroundColor: c.card }}>
                  <T v="strong">{p(deity.title)}</T>
                </Tap>
              );
            })}
          </View>
        </Section>
      ) : null}
      <Button kind="quiet" label={t('Ask about this story', 'इस कथा के बारे में पूछें')} href={{ pathname: '/ask', params: { q: t(`Tell me more about "${story.title[0]}"`, `"${story.title[1]}" के बारे में और बताइए`) } }} />
    </HeroScreen>
  );
}
