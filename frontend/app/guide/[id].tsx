import { useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { NotFound } from '@/components/NotFound';
import { Steps } from '@/components/Steps';
import { Button, HeroScreen, Paragraphs, Row, Rows, SaveButton, Section } from '@/components/ui';
import { getGuide, getStory, guides, type Guide } from '@/lib/content';
import { formatDay } from '@/lib/dates';
import { sacredDays } from '@/lib/panchang';
import { useApp, useText } from '@/lib/store';

export default function GuidePage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const guide = getGuide(id);
  return guide ? <GuideView key={guide.id} guide={guide} /> : <NotFound />;
}

function GuideView({ guide }: { guide: Guide }) {
  const { t, p, lang } = useText();
  const { state } = useApp();
  const more = guides.filter((g) => g.kind === guide.kind && g.id !== guide.id).slice(0, 4);
  return (
    <HeroScreen reading image={guide.image} title={p(guide.title)} note={p(guide.summary)} actions={<SaveButton kind="guide" id={guide.id} />}>
      <Paragraphs items={guide.body[lang === 'hi' ? 1 : 0]} size={state.textSize} />
      {guide.steps.length ? <Steps numbered title={t('Step by step', 'क्रम से')} items={guide.steps} /> : null}
      {guide.id === 'ekadashi-vrat' ? <NextEkadashis /> : null}
      {guide.id === 'japa-mala' ? <Button label={t('Open the japa counter', 'जप काउंटर खोलें')} href="/japa" /> : null}
      {guide.kind === 'idea' ? <Button kind="quiet" label={t('Ask a question about this', 'इस पर प्रश्न पूछें')} href={{ pathname: '/ask', params: { q: t(`Explain ${guide.title[0]} with an example from daily life`, `${guide.title[1]} को दैनिक जीवन के उदाहरण से समझाइए`) } }} /> : null}
      <Section title={t('Read next', 'आगे पढ़ें')}>
        <Rows>{more.map((g, i) => <Row key={g.id} first={i === 0} image={g.image} title={p(g.title)} note={p(g.summary)} href={`/guide/${g.id}`} />)}</Rows>
      </Section>
    </HeroScreen>
  );
}

function NextEkadashis() {
  const { t, p, lang } = useText();
  const next = useMemo(() => sacredDays(new Date(), 45).filter((d) => d.kind === 'ekadashi').slice(0, 3), []);
  const story = getStory('vrat-ekadashi')!;
  return (
    <Section title={t('Coming up', 'आने वाली एकादशी')} href="/calendar" more={t('Calendar', 'पंचांग')}>
      <Rows>
        {next.map((d, i) => (
          <Row key={d.date.getTime()} first={i === 0} title={p(d.title)} note={formatDay(d.date, lang)} href="/calendar" />
        ))}
        <Row image={story.image} title={p(story.title)} note={t('The story of this fast', 'इस व्रत की कथा')} href={`/story/${story.id}`} />
      </Rows>
    </Section>
  );
}
