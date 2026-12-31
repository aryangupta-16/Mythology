import { useLocalSearchParams } from 'expo-router';
import { Linking, Platform, View } from 'react-native';
import { More } from '@/components/More';
import { NotFound } from '@/components/NotFound';
import { Button, Card, HeroScreen, Paragraphs, Poster, SaveButton, Section, Shelf, T } from '@/components/ui';
import { getTemple, temples, type Temple } from '@/lib/content';
import { useApp, useText } from '@/lib/store';
import { useTheme } from '@/lib/theme';

export default function TemplePage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const temple = getTemple(id);
  return temple ? <TempleView key={temple.id} temple={temple} /> : <NotFound />;
}

const distance = (a: Temple, b: Temple) => {
  const rad = Math.PI / 180;
  const x = (b.lon - a.lon) * rad * Math.cos(((a.lat + b.lat) / 2) * rad);
  return Math.round(Math.hypot(x, (b.lat - a.lat) * rad) * 6371);
};

function openMap(temple: Temple) {
  const name = encodeURIComponent(`${temple.title[0]}, ${temple.place[0]}`);
  const web = `https://www.google.com/maps/search/?api=1&query=${name}`;
  const url = Platform.OS === 'android' ? `geo:${temple.lat},${temple.lon}?q=${name}` : web;
  void Linking.openURL(url).catch(() => Linking.openURL(web).catch(() => {}));
}

function TempleView({ temple }: { temple: Temple }) {
  const { t, p, lang } = useText();
  const { state } = useApp();
  const c = useTheme();
  const near = temples
    .filter((x) => x.id !== temple.id)
    .map((x) => ({ x, km: distance(temple, x) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, 5);
  const visit = [
    [t('Best time', 'उत्तम समय'), p(temple.season)],
    [t('Getting there', 'कैसे पहुँचें'), p(temple.reach)],
  ] as const;
  return (
    <HeroScreen reading image={temple.image} above={p(temple.place)} title={p(temple.title)} note={p(temple.summary)} actions={<SaveButton kind="temple" id={temple.id} />} buttons={<Button label={t('Open in Maps', 'मानचित्र में देखें')} onPress={() => openMap(temple)} />}>
      <Paragraphs items={temple.body[lang === 'hi' ? 1 : 0]} size={state.textSize} />
      <More
        parts={[
          [t('The legend', 'पौराणिक कथा'), temple.more.legend],
          [t('History and architecture', 'इतिहास और वास्तुकला'), temple.more.history],
          [t('Worship and festivals', 'पूजा और उत्सव'), temple.more.worship],
        ]}
        facts={temple.facts}
      />
      <Card style={{ gap: 16 }}>
        <T v="heading">{t('Plan your visit', 'यात्रा की तैयारी')}</T>
        {visit.map(([k, v]) => (
          <View key={k} style={{ gap: 2 }}>
            <T v="strong" color={c.accent}>
              {k}
            </T>
            <T>{v}</T>
          </View>
        ))}
        <T v="small" color={c.soft}>
          {t('Darshan timings and entry rules change. Please check the temple’s official website before you travel.', 'दर्शन का समय और नियम बदलते रहते हैं। यात्रा से पहले मंदिर की आधिकारिक वेबसाइट अवश्य देखें।')}
        </T>
      </Card>
      <Section title={t('Nearest temples', 'निकट के मंदिर')}>
        <Shelf>{near.map(({ x, km }) => <Poster key={x.id} image={x.image} title={p(x.title)} note={t(`about ${km} km`, `लगभग ${km} किमी`)} href={`/temple/${x.id}`} width={170} height={170} size={15} />)}</Shelf>
      </Section>
    </HeroScreen>
  );
}
