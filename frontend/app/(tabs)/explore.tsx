import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Icon } from '@/components/Icon';
import { Card, Grid, Photo, Poster, Row, Rows, Screen, Section, T, Tabs, Tap } from '@/components/ui';
import { deities, gita, guides, series, temples, upcoming } from '@/lib/content';
import { formatDay, inDays, parseDay } from '@/lib/dates';
import { useApp, useText } from '@/lib/store';
import { radius, useLayout, useTheme } from '@/lib/theme';

const KEYS = ['stories', 'deities', 'festivals', 'temples', 'learn'] as const;
type Key = (typeof KEYS)[number];

export default function Explore() {
  const { tab } = useLocalSearchParams<{ tab?: string }>();
  const router = useRouter();
  const value: Key = KEYS.find((k) => k === tab) ?? 'stories';
  const { t } = useText();
  const c = useTheme();
  return (
    <Screen title={t('Explore', 'खोजें')}>
      <Tap href="/search" label={t('Search', 'खोज')} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52, paddingHorizontal: 18, borderRadius: radius.pill, backgroundColor: c.card, borderWidth: 1, borderColor: c.line, marginTop: -8 }}>
        <Icon name="search" size={20} color={c.soft} />
        <T color={c.soft}>{t('Search a story, deity or temple', 'कथा, देवता या मंदिर खोजें')}</T>
      </Tap>
      <Tabs
        value={value}
        onChange={(k) => router.setParams({ tab: k })}
        items={[
          { key: 'stories', label: t('Stories', 'कथाएँ') },
          { key: 'deities', label: t('Deities', 'देवता') },
          { key: 'festivals', label: t('Festivals', 'पर्व') },
          { key: 'temples', label: t('Temples', 'मंदिर') },
          { key: 'learn', label: t('Learn', 'जानें') },
        ]}
      />
      {value === 'stories' ? <Stories /> : value === 'deities' ? <Deities /> : value === 'festivals' ? <Festivals /> : value === 'temples' ? <Temples /> : <Learn />}
    </Screen>
  );
}

function Stories() {
  const { t, p } = useText();
  const { state } = useApp();
  const { tablet } = useLayout();
  const [first, second, ...rest] = series;
  const note = (s: (typeof series)[number]) => {
    const read = s.stories.filter((id) => state.progress[id] === 1).length;
    return read ? t(`${read} of ${s.stories.length} read`, `${s.stories.length} में से ${read} पढ़े`) : t(`${s.stories.length} parts`, `${s.stories.length} भाग`);
  };
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: tablet ? 'row' : 'column', gap: 12 }}>
        {[first!, second!].map((s) => (
          <View key={s.id} style={tablet && { flex: 1 }}>
            <Poster image={s.image} title={p(s.title)} note={note(s)} href={`/series/${s.id}`} height={230} size={24} />
          </View>
        ))}
      </View>
      <Grid min={156}>{rest.map((s) => <Poster key={s.id} image={s.image} title={p(s.title)} note={note(s)} href={`/series/${s.id}`} height={200} />)}</Grid>
    </View>
  );
}

function Deities() {
  const { p } = useText();
  return (
    <Grid min={100} gap={14}>
      {deities.map((d) => (
        <Tap key={d.id} href={`/deity/${d.id}`} label={p(d.title)} style={{ alignItems: 'center', gap: 8, paddingBottom: 8 }}>
          <Photo name={d.image} style={{ width: 96, height: 96, borderRadius: 48 }} />
          <T v="label" center>
            {p(d.title)}
          </T>
        </Tap>
      ))}
    </Grid>
  );
}

function Festivals() {
  const { t, p, lang } = useText();
  const c = useTheme();
  const list = upcoming();
  const [next, ...later] = list;
  return (
    <View style={{ gap: 24 }}>
      {next ? <Poster image={next.festival.image} title={p(next.festival.title)} note={`${formatDay(parseDay(next.date), lang)}, ${inDays(next.days, lang)}`} href={`/festival/${next.festival.id}`} height={220} size={24} /> : null}
      <Section title={t('Coming up', 'आने वाले पर्व')} href="/calendar" more={t('Calendar', 'पंचांग')}>
        <Rows>
          {later.map((x, i) => (
            <Row
              key={x.festival.id}
              first={i === 0}
              image={x.festival.image}
              title={p(x.festival.title)}
              note={`${formatDay(parseDay(x.date), lang)} ${x.date.slice(0, 4)}`}
              href={`/festival/${x.festival.id}`}
              end={
                <T v="strong" color={c.accent}>
                  {t(`${x.days} days`, `${x.days} दिन`)}
                </T>
              }
            />
          ))}
        </Rows>
      </Section>
    </View>
  );
}

const GROUPS = [
  ['all', 'All', 'सभी'],
  ['jyotirlinga', '12 Jyotirlingas', '12 ज्योतिर्लिंग'],
  ['chardham', 'Char Dham', 'चार धाम'],
  ['krishna', 'Krishna', 'कृष्ण'],
  ['vishnu', 'Vishnu', 'विष्णु'],
  ['devi', 'Devi', 'देवी'],
  ['south', 'South India', 'दक्षिण भारत'],
  ['heritage', 'Heritage', 'धरोहर'],
] as const;

function Temples() {
  const { t, p } = useText();
  const [group, setGroup] = useState<(typeof GROUPS)[number][0]>('all');
  const list = group === 'all' ? temples : temples.filter((x) => x.groups.includes(group));
  return (
    <View style={{ gap: 20 }}>
      <Tabs value={group} onChange={setGroup} items={GROUPS.map(([key, en, hi]) => ({ key, label: t(en, hi) }))} />
      <Grid min={156}>{list.map((x) => <Poster key={x.id} image={x.image} title={p(x.title)} note={p(x.place)} href={`/temple/${x.id}`} height={190} size={16} />)}</Grid>
    </View>
  );
}

function Learn() {
  const { t, p } = useText();
  const { tablet } = useLayout();
  const ideas = guides.filter((g) => g.kind === 'idea');
  const practices = guides.filter((g) => g.kind === 'practice');
  return (
    <View style={{ gap: 28 }}>
      <Poster image="s-gita" title={t('The Gita, chapter by chapter', 'गीता, अध्याय दर अध्याय')} note={t(`${gita.length} chapters in plain words`, `सरल शब्दों में ${gita.length} अध्याय`)} href="/gita" height={210} size={24} />
      <View style={{ flexDirection: tablet ? 'row' : 'column', gap: 28, alignItems: 'stretch' }}>
        <View style={tablet && { flex: 1 }}>
          <Section title={t('How to', 'कैसे करें')}>
            <Rows>{practices.map((g, i) => <Row key={g.id} first={i === 0} image={g.image} title={p(g.title)} note={p(g.summary)} href={`/guide/${g.id}`} />)}</Rows>
          </Section>
        </View>
        <View style={tablet && { flex: 1 }}>
          <Section title={t('Ideas to live by', 'जीवन के विचार')}>
            <Card style={{ paddingVertical: 4 }}>{ideas.map((g, i) => <Row key={g.id} first={i === 0} title={p(g.title)} note={p(g.summary)} href={`/guide/${g.id}`} />)}</Card>
          </Section>
        </View>
      </View>
    </View>
  );
}
