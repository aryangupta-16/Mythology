import { useLocalSearchParams } from 'expo-router';
import { NotFound } from '@/components/NotFound';
import { Steps } from '@/components/Steps';
import { Button, HeroScreen, Paragraphs, Row, Rows, SaveButton, Section, T } from '@/components/ui';
import { getDeity, getFestival, prayers, stories, type Festival } from '@/lib/content';
import { dayKey, daysUntil, formatDay, inDays, parseDay } from '@/lib/dates';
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
  const lead = festival.deities[0];
  const songs = prayers.filter((x) => x.deity === lead && x.kind !== 'mantra').slice(0, 2);
  const tales = stories.filter((x) => lead && x.deities.includes(lead)).slice(0, 3);
  const deity = getDeity(lead);
  return (
    <HeroScreen
      reading
      image={festival.image}
      above={date ? `${formatDay(parseDay(date), lang)} ${date.slice(0, 4)}` : undefined}
      title={p(festival.title)}
      note={p(festival.summary)}
      actions={<SaveButton kind="festival" id={festival.id} />}
      buttons={
        date ? (
          <T v="heading" color="#FFD2A6">
            {inDays(daysUntil(date), lang)}
          </T>
        ) : null
      }
    >
      <Paragraphs items={festival.body[lang === 'hi' ? 1 : 0]} size={state.textSize} />
      <Steps title={t('How to observe', 'कैसे मनाएँ')} items={festival.observe} />
      {songs.length || tales.length ? (
        <Section title={t('Read and sing', 'पढ़ें और गाएँ')}>
          <Rows>
            {[...songs.map((x) => ({ x, href: `/prayer/${x.id}` as const })), ...tales.map((x) => ({ x, href: `/story/${x.id}` as const }))].map(({ x, href }, i) => (
              <Row key={x.id} first={i === 0} image={x.image} title={p(x.title)} note={p(x.summary)} href={href} />
            ))}
          </Rows>
        </Section>
      ) : null}
      {deity ? <Button kind="quiet" label={t(`About ${deity.title[0]}`, `${deity.title[1]} का परिचय`)} href={`/deity/${deity.id}`} /> : null}
      <T v="small" color={c.soft}>
        {t('Dates follow New Delhi. The day can differ by region and tradition, so please check with your family or temple.', 'तिथियाँ नई दिल्ली के अनुसार हैं। क्षेत्र और परंपरा से दिन बदल सकता है, इसलिए अपने परिवार या मंदिर से पुष्टि कर लें।')}
      </T>
    </HeroScreen>
  );
}
