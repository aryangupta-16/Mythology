import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { NotFound } from '@/components/NotFound';
import { Bar, Button, HeroScreen, Photo, Row, Rows, T, Tabs, Tap } from '@/components/ui';
import { getDeity, getSeries, getStory, minutes, prayers, temples, type Series } from '@/lib/content';
import { useApp, useText } from '@/lib/store';
import { radius, useTheme } from '@/lib/theme';

export default function SeriesPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const item = getSeries(id);
  return item ? <SeriesView key={item.id} item={item} /> : <NotFound />;
}

function SeriesView({ item }: { item: Series }) {
  const { t, p } = useText();
  const { state } = useApp();
  const c = useTheme();
  const [tab, setTab] = useState<'parts' | 'prayers' | 'temples'>('parts');
  const list = item.stories.map((id) => getStory(id)!);
  const nextIndex = Math.max(0, list.findIndex((s) => (state.progress[s.id] ?? 0) < 1));
  const next = list[nextIndex]!;
  const started = list.some((s) => state.progress[s.id]);

  // The deities who appear most in this series decide which prayers and temples belong with it.
  const counts = new Map<string, number>();
  for (const d of list.flatMap((s) => s.deities)) counts.set(d, (counts.get(d) ?? 0) + 1);
  const main = [...counts].filter(([, n]) => n >= Math.max(2, list.length / 3)).map(([d]) => d).filter((d) => getDeity(d));
  const songs = prayers.filter((x) => x.deity && main.includes(x.deity));
  const places = temples.filter((x) => x.deities.some((d) => main.includes(d)));

  return (
    <HeroScreen
      image={item.image}
      title={p(item.title)}
      note={p(item.summary)}
      buttons={<Button icon="play" label={started ? t(`Continue part ${nextIndex + 1}`, `भाग ${nextIndex + 1} जारी रखें`) : t('Start part 1', 'भाग 1 शुरू करें')} href={`/story/${next.id}`} />}
    >
      <Tabs
        value={tab}
        onChange={setTab}
        items={[
          { key: 'parts', label: t('Parts', 'भाग') },
          ...(songs.length ? [{ key: 'prayers' as const, label: t('Prayers', 'प्रार्थना') }] : []),
          ...(places.length ? [{ key: 'temples' as const, label: t('Temples', 'मंदिर') }] : []),
        ]}
      />
      {tab === 'parts' ? (
        <View style={{ gap: 6 }}>
          {list.map((s, i) => {
            const f = state.progress[s.id] ?? 0;
            const current = i === nextIndex && started;
            return (
              <Tap
                key={s.id}
                href={`/story/${s.id}`}
                label={`${i + 1}. ${p(s.title)}`}
                style={{ flexDirection: 'row', gap: 16, alignItems: 'center', padding: 10, marginHorizontal: -10, borderRadius: radius.m, backgroundColor: current ? c.card : 'transparent' }}
              >
                <View style={{ width: 116, height: 76, borderRadius: 14, overflow: 'hidden' }}>
                  <Photo name={s.image} style={{ flex: 1 }} />
                  {f > 0 ? <Bar value={f} style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }} /> : null}
                </View>
                <View style={{ flex: 1, gap: 3 }}>
                  <T v="label">{`${i + 1}. ${p(s.title)}`}</T>
                  <T v="small" color={c.soft}>
                    {f === 1 ? t('Finished', 'पूर्ण') : t(`${minutes(s)} min`, `${minutes(s)} मिनट`)}
                  </T>
                </View>
              </Tap>
            );
          })}
        </View>
      ) : tab === 'prayers' ? (
        <Rows>{songs.map((x, i) => <Row key={x.id} first={i === 0} image={x.image} title={p(x.title)} note={p(x.summary)} href={`/prayer/${x.id}`} />)}</Rows>
      ) : (
        <Rows>{places.map((x, i) => <Row key={x.id} first={i === 0} image={x.image} title={p(x.title)} note={p(x.place)} href={`/temple/${x.id}`} />)}</Rows>
      )}
    </HeroScreen>
  );
}
