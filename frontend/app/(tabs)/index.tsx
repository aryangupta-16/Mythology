import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AppState, StyleSheet, View } from 'react-native';
import { Icon } from '@/components/Icon';
import { Flame, Petals, Rise } from '@/components/motion';
import { ReminderOffer } from '@/components/ReminderOffer';
import { Button, Card, Grid, Photo, HeroScreen, Poster, Ring, Row, RoundButton, Section, Shelf, T, Tap } from '@/components/ui';
import { VerseCard } from '@/components/VerseCard';
import { deities, deityOfDay, festivalOfDay, getPrayer, getSeries, getStory, minutes, prayerOfDay, series, storyOfDay, temples, upcoming, verseOfDay } from '@/lib/content';
import { dayKey, formatDay, weekday } from '@/lib/dates';
import { MOODS } from '@/lib/moods';
import { getPanchang, sacredDays } from '@/lib/panchang';
import { countToday, useApp, useMarkDone, useText, type Task } from '@/lib/store';
import { gradients, radius, useLayout, useTheme } from '@/lib/theme';

/** Today's date, refreshed when the app comes back to the front after midnight. */
function useToday() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const check = () => setNow((old) => (dayKey(old) === dayKey() ? old : new Date()));
    const sub = AppState.addEventListener('change', check);
    const timer = setInterval(check, 60_000);
    return () => {
      sub.remove();
      clearInterval(timer);
    };
  }, []);
  return now;
}

export default function Today() {
  const now = useToday();
  const { t, p, lang } = useText();
  const { state } = useApp();
  const { tablet } = useLayout();
  const router = useRouter();
  const c = useTheme();
  const festival = festivalOfDay(now);
  const story = storyOfDay(now);
  const part = getSeries(story.series)!;
  const tithi = p(getPanchang(now).full);
  const sacred = useMemo(() => sacredDays(now, 1)[0], [now]);
  // "Kartik Amavasya" is already the tithi line, so it only needs its colour.
  const same = !!sacred && p(sacred.title) === tithi;
  const verse = verseOfDay(now);
  const day = formatDay(now, lang);
  const reading = state.recent.flatMap((id) => {
    const s = getStory(id);
    const f = state.progress[id] ?? 0;
    return s && f > 0.03 && f < 1 ? [{ s, f }] : [];
  });

  return (
    <HeroScreen
      tab
      image={(festival ?? story).image}
      above={
        festival
          ? t('Today', 'आज का पर्व')
          : t(`${part.title[0]}, part ${part.stories.indexOf(story.id) + 1} of ${part.stories.length}`, `${part.title[1]}, भाग ${part.stories.indexOf(story.id) + 1} / ${part.stories.length}`)
      }
      title={p((festival ?? story).title)}
      note={p((festival ?? story).summary)}
      overlay={festival?.greeting ? (height) => <Petals height={height} /> : undefined}
      buttons={festival ? (
        <>
          <Button label={t('See the day', 'पर्व देखें')} href={`/festival/${festival.id}`} />
          {festival.greeting ? <Button kind="light" icon="share" label={t('Send a greeting', 'शुभकामना भेजें')} href={`/greet/${festival.id}`} /> : null}
        </>
      ) : (
        <>
          <Button label={t('Read the story', 'कथा पढ़ें')} href={`/story/${story.id}`} />
          <T v="strong" color="rgba(255,255,255,0.9)">
            {t(`${minutes(story)} min`, `${minutes(story)} मिनट`)}
          </T>
        </>
      )}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Tap href="/calendar" label={`${day}. ${tithi}. ${t('Open calendar', 'पंचांग खोलें')}`} style={{ flex: 1, gap: 2 }}>
          <T v="heading">{day}</T>
          <T v={same ? 'strong' : 'small'} size={15} color={same ? c.accent : c.soft}>
            {tithi}
          </T>
          {sacred && !same ? (
            <T v="strong" color={c.accent}>
              {t(`Today is ${sacred.title[0]}`, `आज ${sacred.title[1]} है`)}
            </T>
          ) : null}
        </Tap>
        <RoundButton icon="search" label={t('Search', 'खोज')} onPress={() => router.push('/search')} />
      </View>

      <ReminderOffer now={now} />

      {reading.length ? (
        <Section title={t('Continue', 'जारी रखें')}>
          <Shelf>
            {reading.slice(0, 6).map(({ s, f }) => (
              <Poster key={s.id} image={s.image} title={p(s.title)} href={`/story/${s.id}`} width={150} height={180} size={15} progress={f} />
            ))}
          </Shelf>
        </Section>
      ) : null}

      <View style={tablet ? { flexDirection: 'row', gap: 20, alignItems: 'flex-start' } : { gap: 28 }}>
        <View style={tablet && { flex: 1.1 }}>
          <VerseCard verse={verse} />
        </View>
        <View style={tablet && { flex: 1 }}>
          <Practice now={now} />
        </View>
      </View>

      <Section title={t('How are you feeling?', 'आज मन कैसा है?')}>
        <Shelf>
          {MOODS.map((m) => (
            <Tap key={m.id} href={`/feel/${m.id}`} label={p(m.title)} style={{ minHeight: 48, paddingHorizontal: 20, justifyContent: 'center', borderRadius: radius.pill, borderWidth: 1, borderColor: c.line, backgroundColor: c.card }}>
              <T v="label">{p(m.title)}</T>
            </Tap>
          ))}
        </Shelf>
      </Section>

      <Darshan now={now} />

      <Tiles now={now} />

      <Section title={t('Stories in parts', 'कड़ियों में कथाएँ')} href="/explore" more={t('See all', 'सभी देखें')}>
        <Shelf>
          {series.map((s) => (
            <Poster key={s.id} image={s.image} title={p(s.title)} note={t(`${s.stories.length} parts`, `${s.stories.length} भाग`)} href={`/series/${s.id}`} width={tablet ? 200 : 158} height={tablet ? 250 : 210} />
          ))}
        </Shelf>
      </Section>
    </HeroScreen>
  );
}

/** The deities, with today's first. */
function Darshan({ now }: { now: Date }) {
  const { t, p } = useText();
  const c = useTheme();
  const today = deityOfDay(now);
  return (
    <Section title={t('Deities', 'देव दर्शन')} href="/explore?tab=deities" more={t('See all', 'सभी देखें')}>
      <Shelf>
        {[today, ...deities.filter((d) => d.id !== today.id)].map((d) => (
          <Tap key={d.id} href={`/deity/${d.id}`} label={d === today ? t(`${d.title[0]}, worshipped today`, `${d.title[1]}, आज का दिन`) : p(d.title)} style={{ alignItems: 'center', gap: 6, width: 96 }}>
            <LinearGradient colors={d === today ? ['#FFB46B', ...gradients.brand] : [c.line, c.line]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ padding: 3, borderRadius: 48 }}>
              <View style={{ padding: 2, borderRadius: 46, backgroundColor: c.solid }}>
                <Photo name={d.image} style={{ width: 82, height: 82, borderRadius: 41 }} />
              </View>
            </LinearGradient>
            <T v="strong" center numberOfLines={1}>
              {p(d.title)}
            </T>
            {d === today ? (
              <T v="small" size={13} color={c.accent} center>
                {t(`${weekday(now, 'en')}`, weekday(now, 'hi'))}
              </T>
            ) : null}
          </Tap>
        ))}
      </Shelf>
    </Section>
  );
}

function Practice({ now }: { now: Date }) {
  const { t, p } = useText();
  const { state } = useApp();
  const c = useTheme();
  const mark = useMarkDone();
  const done = state.days[dayKey(now)] ?? {};
  const verse = verseOfDay(now);
  const story = storyOfDay(now);
  const mantra = getPrayer(state.japa.mantra)!;
  const tasks: { key: Task; title: string; note: string; href: `/verse/${string}` | '/japa' | `/story/${string}` | '/guide/lighting-a-diya' }[] = [
    { key: 'diya', title: t('Light a diya', 'दीप जलाएँ'), note: t('Morning or evening', 'सुबह या संध्या'), href: '/guide/lighting-a-diya' },
    { key: 'verse', title: t('Hear one verse', 'एक श्लोक सुनें'), note: p(verse.ref), href: `/verse/${verse.id}` },
    { key: 'japa', title: t('One mala of japa', 'एक माला जप'), note: p(mantra.title), href: '/japa' },
    { key: 'story', title: t('Read a story', 'एक कथा पढ़ें'), note: p(story.title), href: `/story/${story.id}` },
  ];
  const n = tasks.filter((x) => done[x.key]).length;
  // Petals fall when the last practice is ticked, not each time the page is opened on a finished day.
  const before = useRef(n);
  const [finished, setFinished] = useState(false);
  useEffect(() => {
    if (n !== before.current) setFinished(n === tasks.length);
    before.current = n;
  }, [n, tasks.length]);
  return (
    <Card style={{ paddingVertical: 14, overflow: 'hidden' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
        <View>
          <T v="heading" accessibilityRole="header">
            {t("Today's practice", 'आज की साधना')}
          </T>
          <T v="small" color={c.soft}>
            {n === tasks.length ? t('All done for today', 'आज की साधना पूर्ण') : t(`${n} of ${tasks.length} done`, `${tasks.length} में से ${n} पूर्ण`)}
          </T>
        </View>
        <Ring value={n / tasks.length} size={46} stroke={6} track={c.fill} />
      </View>
      {tasks.map((x) => (
        <Row
          key={x.key}
          title={x.title}
          note={x.note}
          href={x.href}
          end={
            <Tap
              role="checkbox"
              checked={!!done[x.key]}
              label={t(`${x.title}, mark as done`, `${x.title}, पूर्ण चिह्नित करें`)}
              onPress={() => mark(x.key, !done[x.key])}
              style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center', marginRight: -8 }}
            >
              <View style={[styles.check, { borderColor: c.soft }, done[x.key] && { borderWidth: 0 }]}>
                {done[x.key] && x.key === 'diya' ? (
                  <Rise style={styles.checkFill}>
                    <Flame size={19} />
                  </Rise>
                ) : done[x.key] ? (
                  <LinearGradient colors={gradients.dawn} style={styles.checkFill}>
                    <Icon name="check" size={17} color="#2E1640" />
                  </LinearGradient>
                ) : null}
              </View>
            </Tap>
          }
        />
      ))}
      {finished ? <Petals height={330} /> : null}
    </Card>
  );
}

function Tiles({ now }: { now: Date }) {
  const { t, p, lang } = useText();
  const { state } = useApp();
  const c = useTheme();
  const next = upcoming(now)[0];
  const prayer = prayerOfDay(now);
  const mantra = getPrayer(state.japa.mantra)!;
  const count = countToday(state, state.japa.mantra, now);
  return (
    <Grid min={156}>
      {[
        next ? (
          <Tap key="f" href={`/festival/${next.festival.id}`} label={t(`${next.festival.title[0]}, ${next.days} days away`, `${next.festival.title[1]}, ${next.days} दिन बाद`)} style={[styles.tile, { backgroundColor: c.card, borderColor: c.line, borderWidth: 1 }]}>
            <T v="display" size={next.days ? 44 : 30} color={c.accent}>
              {next.days || t('Today', 'आज')}
            </T>
            <T v="label">{next.days ? (lang === 'hi' ? `दिन में ${next.festival.title[1]}` : `${next.days === 1 ? 'day' : 'days'} to ${next.festival.title[0]}`) : p(next.festival.title)}</T>
          </Tap>
        ) : null,
        <Tap key="j" href="/japa" label={t(`Japa, ${mantra.title[0]}, ${count} today`, `जप, ${mantra.title[1]}, आज ${count}`)} style={{ borderRadius: radius.l, overflow: 'hidden' }}>
          <LinearGradient colors={gradients.brand} start={{ x: 1, y: 0 }} end={{ x: 0, y: 1 }} style={styles.tile}>
            <T v="heading" size={22} color="#FFFFFF">
              {mantra.title[1]}
            </T>
            <T v="label" color="#FFFFFF">
              {count ? t(`${count} today`, `आज ${count}`) : t('Begin japa', 'जप शुरू करें')}
            </T>
          </LinearGradient>
        </Tap>,
        <Poster key="p" image={prayer.image} title={p(prayer.title)} note={t("Today's prayer", 'आज की प्रार्थना')} href={`/prayer/${prayer.id}`} height={168} />,
        <Poster key="t" image="templedusk" title={t('Temples of India', 'भारत के मंदिर')} note={t(`${temples.length} sacred places`, `${temples.length} पावन धाम`)} href="/explore?tab=temples" height={168} />,
      ].filter((x) => x !== null)}
    </Grid>
  );
}

const styles = StyleSheet.create({
  tile: { height: 168, borderRadius: radius.l, padding: 18, justifyContent: 'space-between' },
  check: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, overflow: 'hidden' },
  checkFill: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
});
