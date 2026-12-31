import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { More } from '@/components/More';
import { NotFound } from '@/components/NotFound';
import { Button, Card, Paragraphs, Photo, Row, Rows, SaveButton, Screen, T, Tabs, Tap } from '@/components/ui';
import { festivals, getDeity, getPrayer, minutes, prayers, stories, temples, type Deity } from '@/lib/content';
import { weekday } from '@/lib/dates';
import { useApp, useText } from '@/lib/store';
import { gradients, radius, useLayout, useTheme } from '@/lib/theme';

export default function DeityPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const deity = getDeity(id);
  return deity ? <DeityView key={deity.id} deity={deity} /> : <NotFound />;
}

function DeityView({ deity }: { deity: Deity }) {
  const { t, p, lang } = useText();
  const { state } = useApp();
  const { tablet } = useLayout();
  const c = useTheme();
  const [tab, setTab] = useState<'about' | 'stories' | 'prayers' | 'temples' | 'festivals'>('about');
  const mantra = getPrayer(deity.prayer);
  const has = {
    stories: stories.filter((s) => s.deities.includes(deity.id)),
    prayers: prayers.filter((x) => x.deity === deity.id || x.id === deity.prayer),
    temples: temples.filter((x) => x.deities.includes(deity.id)),
    festivals: festivals.filter((x) => x.deities.includes(deity.id)),
  };
  const size = tablet ? 232 : 196;
  // A weekday date with the right day number, only to read its name.
  const days = deity.days.map((d) => weekday(new Date(2026, 1, 1 + d), lang)).join(t(' and ', ' और '));

  return (
    <Screen back reading actions={<SaveButton kind="deity" id={deity.id} />}>
      <View style={{ alignItems: 'center', gap: 14, marginTop: -40 }}>
        <LinearGradient colors={['#FF9A62', ...gradients.brand]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ padding: 4, borderRadius: size }}>
          <View style={{ padding: 4, borderRadius: size, backgroundColor: c.solid }}>
            <Photo name={deity.image} style={{ width: size, height: size, borderRadius: size / 2 }} priority />
          </View>
        </LinearGradient>
        <View style={{ alignItems: 'center', gap: 4 }}>
          <T v="display" size={38} accessibilityRole="header">
            {p(deity.title)}
          </T>
          <T center color={c.soft} style={{ maxWidth: 460 }}>
            {p(deity.summary)}
          </T>
          {days ? (
            <T v="strong" color={c.accent} style={{ marginTop: 4 }}>
              {t(`Worshipped especially on ${days}`, `${days} को विशेष पूजा`)}
            </T>
          ) : null}
        </View>
      </View>

      <Tabs
        value={tab}
        onChange={setTab}
        items={[
          { key: 'about', label: t('About', 'परिचय') },
          ...(has.stories.length ? [{ key: 'stories' as const, label: t('Stories', 'कथाएँ') }] : []),
          ...(has.prayers.length ? [{ key: 'prayers' as const, label: t('Prayers', 'प्रार्थना') }] : []),
          ...(has.temples.length ? [{ key: 'temples' as const, label: t('Temples', 'मंदिर') }] : []),
          ...(has.festivals.length ? [{ key: 'festivals' as const, label: t('Festivals', 'पर्व') }] : []),
        ]}
      />

      {tab === 'about' ? (
        <View style={{ gap: 24 }}>
          {mantra ? (
            <Tap href={`/prayer/${mantra.id}`} label={p(mantra.title)} style={{ borderRadius: radius.l, overflow: 'hidden' }}>
              <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ padding: 20, gap: 4 }}>
                <T v="heading" size={22} color="#FFFFFF">
                  {mantra.title[1]}
                </T>
                <T v="small" color="rgba(255,255,255,0.94)">
                  {p(mantra.summary)}
                </T>
              </LinearGradient>
            </Tap>
          ) : null}
          <Paragraphs items={deity.body[lang === 'hi' ? 1 : 0]} size={state.textSize} />
          <Card style={{ gap: 16 }}>
            <T v="heading">{t('What the symbols mean', 'प्रतीकों का अर्थ')}</T>
            {deity.symbols.map((s) => (
              <View key={s.name[0]} style={{ gap: 2 }}>
                <T v="label">{p(s.name)}</T>
                <T color={c.soft}>{p(s.meaning)}</T>
              </View>
            ))}
          </Card>
          <More
            parts={[
              [t('Origin and family', 'उत्पत्ति और परिवार'), deity.more.family],
              [t('Names and forms', 'नाम और रूप'), deity.more.forms],
              [t('Worship at home', 'घर पर पूजा'), deity.more.worship],
            ]}
            facts={deity.facts}
          />
          <Button kind="quiet" label={t(`Ask about ${deity.title[0]}`, `${deity.title[1]} के बारे में पूछें`)} href={{ pathname: '/ask', params: { q: t(`Who is ${deity.title[0]} and how is ${deity.title[0]} worshipped?`, `${deity.title[1]} कौन हैं और उनकी पूजा कैसे होती है?`) } }} />
        </View>
      ) : (
        <Rows>
          {tab === 'stories'
            ? has.stories.map((x, i) => <Row key={x.id} first={i === 0} image={x.image} title={p(x.title)} note={t(`${minutes(x)} min. ${x.summary[0]}`, `${minutes(x)} मिनट। ${x.summary[1]}`)} href={`/story/${x.id}`} />)
            : tab === 'prayers'
              ? has.prayers.map((x, i) => <Row key={x.id} first={i === 0} image={x.image} title={p(x.title)} note={p(x.summary)} href={`/prayer/${x.id}`} />)
              : tab === 'temples'
                ? has.temples.map((x, i) => <Row key={x.id} first={i === 0} image={x.image} title={p(x.title)} note={p(x.place)} href={`/temple/${x.id}`} />)
                : has.festivals.map((x, i) => <Row key={x.id} first={i === 0} image={x.image} title={p(x.title)} note={p(x.summary)} href={`/festival/${x.id}`} />)}
        </Rows>
      )}
    </Screen>
  );
}


