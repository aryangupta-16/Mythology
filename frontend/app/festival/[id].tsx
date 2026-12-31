import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { Petals } from '@/components/motion';
import { NotFound } from '@/components/NotFound';
import { Steps } from '@/components/Steps';
import { Button, HeroScreen, Paragraphs, Row, Rows, SaveButton, Section, T } from '@/components/ui';
import { getDeity, getFestival, getPrayer, getStory, type Festival } from '@/lib/content';
import { dayKey, daysUntil, formatDay, inDays, parseDay } from '@/lib/dates';
import { shareText } from '@/lib/share';
import { useApp, useText } from '@/lib/store';
import { useTheme } from '@/lib/theme';

export default function FestivalPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const festival = getFestival(id);
  return festival ? <FestivalView key={festival.id} festival={festival} /> : <NotFound />;
}

function FestivalView({ festival }: { festival: Festival }) {
  const { t, p, lang } = useText();
  const { state } = useApp();
  const c = useTheme();
  const date = festival.dates.find((d) => d >= dayKey());
  const days = date ? daysUntil(date) : undefined;
  const songs = festival.prayers.map((x) => getPrayer(x)!);
  const tales = festival.stories.map((x) => getStory(x)!);
  const deity = getDeity(festival.deities[0]);
  const list = festival.items.map((x) => `• ${p(x)}`).join('\n');
  return (
    <HeroScreen
      reading
      image={festival.image}
      above={date ? `${formatDay(parseDay(date), lang)} ${date.slice(0, 4)}` : undefined}
      title={p(festival.title)}
      note={p(festival.summary)}
      actions={<SaveButton kind="festival" id={festival.id} />}
      buttons={
        <>
          {festival.greeting ? <Button icon="share" label={t('Send a greeting', 'शुभकामना भेजें')} href={`/greet/${festival.id}`} /> : null}
          {days === undefined ? null : (
            <T v="heading" color="#FFD2A6">
              {inDays(days, lang)}
            </T>
          )}
        </>
      }
      overlay={days === 0 && festival.greeting ? (height) => <Petals height={height} /> : undefined}
    >
      <Paragraphs items={festival.body[lang === 'hi' ? 1 : 0]} size={state.textSize} />
      <Steps title={t('How to observe', 'कैसे मनाएँ')} items={festival.observe} />
      {festival.items.length ? (
        <View style={{ gap: 12, alignItems: 'flex-start' }}>
          <View style={{ alignSelf: 'stretch' }}>
            <Steps title={t('Keep these ready', 'पूजा सामग्री')} items={festival.items} />
          </View>
          <Button kind="quiet" icon="share" label={t('Send this list', 'यह सूची भेजें')} onPress={() => void shareText(`${p(festival.title)}: ${t('things to keep ready', 'पूजा सामग्री')}\n\n${list}`, lang)} />
        </View>
      ) : null}
      {songs.length || tales.length ? (
        <Section title={t('Read and sing', 'पढ़ें और गाएँ')}>
          <Rows>
            {[...tales.map((x) => ({ x, href: `/story/${x.id}` as const })), ...songs.map((x) => ({ x, href: `/prayer/${x.id}` as const }))].map(({ x, href }, i) => (
              <Row key={x.id} first={i === 0} image={x.image} title={p(x.title)} note={p(x.summary)} href={href} />
            ))}
          </Rows>
        </Section>
      ) : null}
      {festival.id === 'gita-jayanti' ? <Button label={t('Read the Gita, chapter by chapter', 'गीता पढ़ें, अध्याय दर अध्याय')} href="/gita" /> : null}
      {deity ? <Button kind="quiet" label={t(`About ${deity.title[0]}`, `${deity.title[1]} का परिचय`)} href={`/deity/${deity.id}`} /> : null}
      <T v="small" color={c.soft}>
        {t('Dates follow New Delhi. The day can differ by region and tradition, so please check with your family or temple.', 'तिथियाँ नई दिल्ली के अनुसार हैं। क्षेत्र और परंपरा से दिन बदल सकता है, इसलिए अपने परिवार या मंदिर से पुष्टि कर लें।')}
      </T>
    </HeroScreen>
  );
}
