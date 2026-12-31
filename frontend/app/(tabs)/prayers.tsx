import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { View } from 'react-native';
import { Grid, Poster, Ring, Row, Rows, Screen, Section, T, Tabs, Tap } from '@/components/ui';
import { getPrayer, getSeries, getStory, prayerOfDay, prayers, VRAT } from '@/lib/content';
import { weekday } from '@/lib/dates';
import { countToday, MALA, useApp, useText } from '@/lib/store';
import { gradients, radius, useTheme } from '@/lib/theme';

export default function Prayers() {
  const { t, p, lang } = useText();
  const { state } = useApp();
  const c = useTheme();
  const [tab, setTab] = useState<'aarti' | 'katha' | 'mantra' | 'stotra'>('aarti');
  const today = prayerOfDay();
  const list =
    tab === 'katha'
      ? getSeries(VRAT)!.stories.map((id) => ({ ...getStory(id)!, href: `/story/${id}` as const }))
      : prayers.filter((x) => (tab === 'aarti' ? x.kind === 'aarti' || x.kind === 'chalisa' : x.kind === tab)).map((x) => ({ ...x, href: `/prayer/${x.id}` as const }));
  const mantra = getPrayer(state.japa.mantra)!;
  const count = countToday(state);
  return (
    <Screen title={t('Prayers', 'प्रार्थना')}>
      <Grid min={300}>
        {[
          <Poster key="t" image={today.image} title={p(today.title)} note={t(`For ${weekday(new Date(), lang)}`, `${weekday(new Date(), lang)} के लिए`)} href={`/prayer/${today.id}`} height={200} size={24} />,
          <Tap key="j" href="/japa" label={t(`Japa counter, ${count} today`, `जप काउंटर, आज ${count}`)} style={{ borderRadius: radius.m, overflow: 'hidden' }}>
            <LinearGradient colors={gradients.brand} start={{ x: 1, y: 0 }} end={{ x: 0, y: 1 }} style={{ height: 200, padding: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 14 }}>
              <View style={{ flex: 1, gap: 4 }}>
                <T v="strong" color="rgba(255,255,255,0.92)">
                  {t('Japa', 'जप')}
                </T>
                <T v="title" size={24} color="#FFFFFF">
                  {mantra.title[1]}
                </T>
                <T v="small" color="rgba(255,255,255,0.92)">
                  {t('Count your mala here', 'यहाँ माला गिनें')}
                </T>
              </View>
              <Ring value={(count % MALA) / MALA || (count ? 1 : 0)} size={104} stroke={10} track="rgba(255,255,255,0.25)">
                <T v="title" color="#FFFFFF">
                  {count}
                </T>
              </Ring>
            </LinearGradient>
          </Tap>,
        ]}
      </Grid>
      <View style={{ gap: 16 }}>
        <Tabs
          value={tab}
          onChange={setTab}
          items={[
            { key: 'aarti', label: t('Aarti and Chalisa', 'आरती और चालीसा') },
            { key: 'katha', label: t('Vrat Katha', 'व्रत कथा') },
            { key: 'mantra', label: t('Mantras', 'मंत्र') },
            { key: 'stotra', label: t('Shlokas', 'श्लोक') },
          ]}
        />
        <Rows>{list.map((x, i) => <Row key={x.id} first={i === 0} image={x.image} title={p(x.title)} note={p(x.summary)} href={x.href} />)}</Rows>
      </View>
      <Section title={t('How to pray at home', 'घर पर पूजा कैसे करें')}>
        <Grid min={156}>
          {[
            <Poster key="a" image="diya" title={t('A simple puja', 'सरल पूजा')} href="/guide/home-puja" height={150} />,
            <Poster key="b" image="river" title={t('Using a japa mala', 'जप माला का उपयोग')} href="/guide/japa-mala" height={150} />,
          ]}
        </Grid>
      </Section>
      <T v="small" color={c.soft}>
        {t('Prayers are read aloud in your phone’s own Hindi voice.', 'प्रार्थनाएँ आपके फ़ोन की हिंदी आवाज़ में सुनाई जाती हैं।')}
      </T>
    </Screen>
  );
}
