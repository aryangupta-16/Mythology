import type { Href } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Button, Card, Empty, Ring, Row, Rows, Screen, Section, T, Tabs } from '@/components/ui';
import { getDeity, getFestival, getGuide, getPrayer, getStory, getTemple, getVerse, stories, type Pair } from '@/lib/content';
import { dayKey, weekday } from '@/lib/dates';
import type { ImageKey } from '@/lib/images';
import { streak, useApp, useText, type SavedKind } from '@/lib/store';
import { useLayout, useTheme } from '@/lib/theme';

type Item = { key: string; kind: SavedKind; href: Href; title: Pair; note: Pair; image?: ImageKey };
const lookups: Record<Exclude<SavedKind, 'verse'>, (id: string) => { title: Pair; summary: Pair; image: ImageKey } | undefined> = {
  story: getStory, prayer: getPrayer, deity: getDeity, temple: getTemple, festival: getFestival, guide: getGuide,
};

function resolve(key: string): Item | null {
  const cut = key.indexOf(':');
  const kind = key.slice(0, cut) as SavedKind;
  const id = key.slice(cut + 1);
  const href = `/${kind}/${id}` as Href;
  if (kind === 'verse') {
    const v = getVerse(id);
    return v ? { key, kind, href, title: v.ref, note: v.meaning } : null;
  }
  const x = lookups[kind]?.(id);
  return x ? { key, kind, href, title: x.title, note: x.summary, image: x.image } : null;
}

export default function MySpace() {
  const { t, p, lang } = useText();
  const { state } = useApp();
  const { tablet } = useLayout();
  const c = useTheme();
  const [tab, setTab] = useState<'all' | 'story' | 'verse' | 'prayer' | 'other'>('all');
  const saved = state.saved.map(resolve).filter((x) => x !== null);
  const shown = saved.filter((x) => tab === 'all' || (tab === 'other' ? !['story', 'verse', 'prayer'].includes(x.kind) : x.kind === tab));
  const days = streak(state.days);
  const finished = stories.filter((s) => state.progress[s.id] === 1).length;
  const japa = Object.values(state.japa.totals).reduce((a, b) => a + b, 0);
  const now = new Date();
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6 + i);
    return { d, n: Object.values(state.days[dayKey(d)] ?? {}).filter(Boolean).length };
  });
  return (
    <Screen title={t('My Space', 'मेरा स्थान')}>
      <View style={{ flexDirection: tablet ? 'row' : 'column', gap: 20 }}>
        <Card style={[{ gap: 20 }, tablet && { flex: 1.3 }] as object}>
          <View>
            <T v="title">{days ? t(`${days} ${days === 1 ? 'day' : 'days'} in a row`, `लगातार ${days} दिन`) : t('Begin today', 'आज से शुरू करें')}</T>
            <T color={c.soft}>{days ? t('Any one practice keeps the day.', 'कोई एक साधना भी दिन को पूरा रखती है।') : t('Light a diya or hear one verse to start.', 'एक दीप जलाएँ या एक श्लोक सुनें।')}</T>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            {week.map(({ d, n }) => (
              <View key={dayKey(d)} style={{ alignItems: 'center', gap: 6 }} accessible accessibilityLabel={`${weekday(d, lang)}, ${t(`${n} of 4`, `4 में से ${n}`)}`}>
                <Ring value={n / 4} size={36} stroke={5} track={c.fill} />
                <T v="small" size={13} color={dayKey(d) === dayKey(now) ? c.accent : c.soft}>
                  {lang === 'hi' ? weekday(d, 'hi').replace('वार', '') : weekday(d, 'en').slice(0, 3)}
                </T>
              </View>
            ))}
          </View>
        </Card>
        <Card style={[{ flexDirection: tablet ? 'column' : 'row', justifyContent: 'space-around', gap: 16 }, tablet && { flex: 1 }] as object}>
          {[
            [finished, t('stories read', 'कथाएँ पढ़ीं')],
            [japa, t('japa in all', 'कुल जप')],
          ].map(([n, label]) => (
            <View key={label}>
              <T v="title">{n}</T>
              <T color={c.soft}>{label}</T>
            </View>
          ))}
        </Card>
      </View>

      <Section title={t('Saved', 'सहेजा हुआ')}>
        {saved.length ? (
          <>
            <Tabs
              value={tab}
              onChange={setTab}
              items={[
                { key: 'all', label: t('All', 'सभी') },
                { key: 'story', label: t('Stories', 'कथाएँ') },
                { key: 'verse', label: t('Verses', 'श्लोक') },
                { key: 'prayer', label: t('Prayers', 'प्रार्थना') },
                { key: 'other', label: t('More', 'अन्य') },
              ]}
            />
            {shown.length ? (
              <Rows>{shown.map((x, i) => <Row key={x.key} first={i === 0} image={x.image} title={p(x.title)} note={p(x.note)} href={x.href} />)}</Rows>
            ) : (
              <T color={c.soft}>{t('Nothing saved here yet.', 'यहाँ अभी कुछ सहेजा नहीं गया।')}</T>
            )}
          </>
        ) : (
          <Empty title={t('Keep what moves you', 'जो मन को छू जाए, सहेज लें')} note={t('Press the bookmark on any story, verse or prayer and it will wait for you here.', 'किसी भी कथा, श्लोक या प्रार्थना पर बुकमार्क दबाएँ, वह यहाँ मिल जाएगा।')} action={<Button label={t('Find a story', 'कथा खोजें')} href="/explore" />} />
        )}
      </Section>

      <Rows>
        <Row first title={t('Past questions', 'पुराने प्रश्न')} note={state.chats.length ? t(`${state.chats.length} on this phone`, `इस फ़ोन पर ${state.chats.length}`) : undefined} href="/chats" />
        <Row title={t('Calendar', 'पंचांग')} href="/calendar" />
        <Row title={t('Settings', 'सेटिंग्स')} note={t('Language, theme, text size, reminders', 'भाषा, थीम, अक्षर आकार, स्मरण')} href="/settings" />
      </Rows>
    </Screen>
  );
}
