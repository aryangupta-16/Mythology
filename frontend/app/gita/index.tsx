import { HeroScreen, Row, Rows, Button } from '@/components/ui';
import { gita } from '@/lib/content';
import { useText } from '@/lib/store';

export default function GitaPage() {
  const { t, p } = useText();
  return (
    <HeroScreen image="s-gita" title={t('Bhagavad Gita', 'भगवद्गीता')} note={t('Eighteen chapters, each in plain words with one verse to remember', 'अठारह अध्याय, सरल शब्दों में, हर एक के साथ एक श्लोक')} buttons={<Button label={t('Begin with chapter 1', 'अध्याय 1 से शुरू करें')} href="/gita/1" />}>
      <Rows>{gita.map((c, i) => <Row key={c.n} first={i === 0} title={`${c.n}. ${p(c.title)}`} href={`/gita/${c.n}`} />)}</Rows>
    </HeroScreen>
  );
}
