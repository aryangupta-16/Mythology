import { useDeferredValue, useMemo, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { RoundButton, Card, Row, Rows, Screen, Section, T, Tap } from '@/components/ui';
import { festivals } from '@/lib/content';
import { dayKey, daysUntil, formatDay, inDays, monthName, weekday } from '@/lib/dates';
import { getPanchang, sacredDays, tithiNumber } from '@/lib/panchang';
import { useText } from '@/lib/store';
import { radius, useTheme } from '@/lib/theme';

export default function Calendar() {
  const today = useMemo(() => new Date(), []);
  const [month, setMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [picked, setPicked] = useState(today);
  const { t, p, lang } = useText();
  const c = useTheme();
  // The sky calculation takes a moment on older phones, so the month name moves first.
  const shown = useDeferredValue(month);

  const days = useMemo(() => {
    const n = new Date(shown.getFullYear(), shown.getMonth() + 1, 0).getDate();
    const sacred = new Map(sacredDays(shown, n).map((s) => [dayKey(s.date), s]));
    return Array.from({ length: n }, (_, i) => {
      const date = new Date(shown.getFullYear(), shown.getMonth(), i + 1);
      const key = dayKey(date);
      return { date, key, tithi: tithiNumber(date), sacred: sacred.get(key), festivals: festivals.filter((f) => f.dates.includes(key)) };
    });
  }, [shown]);

  const p1 = getPanchang(picked);
  const events = days.flatMap((d) => [
    ...d.festivals.map((f) => ({ key: f.id, title: p(f.title), date: d.date, href: `/festival/${f.id}` as const, image: f.image })),
    ...(d.sacred ? [{ key: d.key, title: p(d.sacred.title), date: d.date, href: d.sacred.kind === 'ekadashi' ? ('/guide/ekadashi-vrat' as const) : undefined, image: undefined }] : []),
  ]);
  const move = (by: number) => {
    const next = new Date(month.getFullYear(), month.getMonth() + by, 1);
    setMonth(next);
    setPicked(next.getMonth() === today.getMonth() && next.getFullYear() === today.getFullYear() ? today : next);
  };

  return (
    <Screen back reading title={t('Calendar', 'पंचांग')}>
      <Card style={{ gap: 14, padding: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <RoundButton icon="back" label={t('Previous month', 'पिछला महीना')} onPress={() => move(-1)} />
          <T v="heading">{`${monthName(month.getMonth(), lang)} ${month.getFullYear()}`}</T>
          <RoundButton icon="next" label={t('Next month', 'अगला महीना')} onPress={() => move(1)} />
        </View>
        {month !== shown ? (
          <ActivityIndicator color={c.accent} style={{ height: 320 }} />
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {[0, 1, 2, 3, 4, 5, 6].map((d) => (
              <View key={d} style={{ width: `${100 / 7}%`, paddingBottom: 6 }}>
                <T v="small" size={13} color={c.soft} center>
                  {lang === 'hi' ? weekday(new Date(2026, 1, 1 + d), 'hi').replace('वार', '') : weekday(new Date(2026, 1, 1 + d), 'en').slice(0, 3)}
                </T>
              </View>
            ))}
            {Array.from({ length: shown.getDay() }, (_, i) => (
              <View key={`x${i}`} style={{ width: `${100 / 7}%` }} />
            ))}
            {days.map((d) => {
              const on = d.key === dayKey(picked);
              const mark = d.festivals.length || d.sacred;
              return (
                <View key={d.key} style={{ width: `${100 / 7}%`, padding: 2 }}>
                  <Tap
                    selected={on}
                    label={[formatDay(d.date, lang), ...d.festivals.map((f) => p(f.title)), d.sacred ? p(d.sacred.title) : ''].filter(Boolean).join(', ')}
                    onPress={() => setPicked(d.date)}
                    style={{ minHeight: 50, borderRadius: radius.s, alignItems: 'center', justifyContent: 'center', gap: 3, backgroundColor: on ? c.pill : d.festivals.length ? c.highlight : 'transparent', borderWidth: d.key === dayKey(today) ? 1.5 : 0, borderColor: c.accent }}
                  >
                    <T v="label" color={on ? c.onPill : c.ink} maxFontSizeMultiplier={1.1}>
                      {d.date.getDate()}
                    </T>
                    <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: mark ? (on ? c.onPill : c.accent) : 'transparent' }} />
                  </Tap>
                </View>
              );
            })}
          </View>
        )}
      </Card>

      <Card style={{ gap: 12 }}>
        <View style={{ gap: 2 }}>
          <T v="strong" color={c.accent}>
            {formatDay(picked, lang)}
          </T>
          <T v="title" size={24}>
            {p(p1.full)}
          </T>
        </View>
        <View style={{ flexDirection: 'row', gap: 32 }}>
          {[
            [t('Sunrise', 'सूर्योदय'), t(`${p1.sunrise} am`, `प्रातः ${p1.sunrise}`)],
            [t('Sunset', 'सूर्यास्त'), t(`${p1.sunset} pm`, `सायं ${p1.sunset}`)],
          ].map(([k, v]) => (
            <View key={k}>
              <T v="small" color={c.soft}>
                {k}
              </T>
              <T v="label">{v}</T>
            </View>
          ))}
        </View>
      </Card>

      {events.length ? (
        <Section title={t('This month', 'इस महीने')}>
          <Rows>
            {events.map((e, i) => {
              const left = daysUntil(dayKey(e.date), today);
              return (
                <Row
                  key={e.key}
                  first={i === 0}
                  image={e.image}
                  title={e.title}
                  note={formatDay(e.date, lang)}
                  href={e.href}
                  onPress={e.href ? undefined : () => setPicked(e.date)}
                  end={
                    left >= 0 ? (
                      <T v="strong" color={c.accent}>
                        {inDays(left, lang)}
                      </T>
                    ) : (
                      <View />
                    )
                  }
                />
              );
            })}
          </Rows>
        </Section>
      ) : null}
      <T v="small" color={c.soft}>
        {t(
          'Tithi at sunrise in New Delhi, with North Indian month names. Fasts and festivals can fall on a different day in your city or tradition, so please confirm with your family priest or temple.',
          'तिथि नई दिल्ली के सूर्योदय के अनुसार और मास उत्तर भारतीय गणना से हैं। आपके नगर या परंपरा में व्रत-पर्व का दिन अलग हो सकता है, इसलिए अपने पुरोहित या मंदिर से पुष्टि कर लें।',
        )}
      </T>
    </Screen>
  );
}
