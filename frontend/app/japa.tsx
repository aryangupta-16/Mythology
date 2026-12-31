import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Petals, Ripple } from '@/components/motion';
import { Bar, Button, LightStatusBar, Photo, Ring, T, Tap, TopBar } from '@/components/ui';
import { getPrayer, prayers } from '@/lib/content';
import { countJapa, countToday, MALA, setGoal, useApp, useMarkDone, useText, type Goal } from '@/lib/store';
import { radius, useLayout } from '@/lib/theme';

const choices = prayers.filter((p) => p.kind === 'mantra' && p.id !== 'gayatri-mantra' && p.id !== 'mahamrityunjaya').concat(prayers.filter((p) => p.id === 'gayatri-mantra' || p.id === 'mahamrityunjaya'));

/** Counts for today. The day rolls over by itself, and each mantra keeps its own count and total. */
export default function Japa() {
  useKeepAwake();
  const { state, update } = useApp();
  const { t, p } = useText();
  const { height, gutter } = useLayout();
  const insets = useSafeAreaInsets();
  const mark = useMarkDone();
  const [open, setOpen] = useState<'mantra' | 'goal' | null>(null);
  // Counts malas finished while this screen is open, so petals fall for each one.
  const [finished, setFinished] = useState(0);
  const mantra = getPrayer(state.japa.mantra)!;
  const count = countToday(state);
  const malas = Math.floor(count / MALA);
  const inMala = count % MALA;
  const total = state.japa.totals[mantra.id] ?? 0;
  const size = Math.min(300, height * 0.36);

  const tap = () => {
    update((s) => ({ japa: countJapa(s.japa, 1) }));
    const full = (count + 1) % MALA === 0;
    if (Platform.OS !== 'web') void (full ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success) : Haptics.selectionAsync());
    if (full) {
      mark('japa');
      setFinished(finished + 1);
    }
  };
  const undo = () => update((s) => ({ japa: countJapa(s.japa, -1) }));

  return (
    <View style={{ flex: 1, backgroundColor: '#1C1238' }}>
      <LightStatusBar />
      <Photo name={mantra.image} style={[StyleSheet.absoluteFill, { opacity: 0.34 }]} />
      <LinearGradient colors={['rgba(28,18,56,0.72)', 'rgba(52,22,74,0.70)', 'rgba(20,12,44,0.98)']} style={StyleSheet.absoluteFill} />
      <ScrollView contentContainerStyle={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: 26, paddingTop: insets.top + 72, paddingBottom: insets.bottom + 28, paddingHorizontal: gutter }}>
        <View style={{ alignItems: 'center', justifyContent: 'center' }}>
          <Ripple beat={count} size={size} />
          <Pressable
            onPress={tap}
            accessibilityRole="button"
            accessibilityLabel={t(`Count one. ${count} so far today`, `एक जप गिनें। आज अब तक ${count}`)}
            style={({ pressed }) => [{ borderRadius: size }, pressed && { transform: [{ scale: 0.975 }] }]}
          >
            <Ring value={inMala / MALA || (count ? 1 : 0)} size={size} stroke={16} track="rgba(255,255,255,0.14)">
              <T v="display" size={76} color="#FFFFFF" maxFontSizeMultiplier={1}>
                {inMala || (count ? MALA : 0)}
              </T>
              <T v="label" color="rgba(255,255,255,0.86)">
                {t(`of ${MALA}`, `/ ${MALA}`)}
              </T>
            </Ring>
          </Pressable>
        </View>
        <View style={{ alignItems: 'center', gap: 8, maxWidth: 560 }}>
          {mantra.verses[0]!.text.map((line, i) => (
            <T key={i} v="title" size={mantra.verses[0]!.text.length > 1 ? 21 : 28} color="#FFFFFF" center>
              {line}
            </T>
          ))}
          <T center color="rgba(255,255,255,0.86)">
            {count ? p(mantra.verses[0]!.meaning) : t('Tap the circle for each repetition', 'हर जप पर गोले को छुएँ')}
          </T>
        </View>
        <View style={{ flexDirection: 'row', gap: 36 }}>
          {[
            [malas, t('malas today', 'आज की माला')],
            [total, t('in all', 'कुल जप')],
          ].map(([n, label]) => (
            <View key={label} style={{ alignItems: 'center' }}>
              <T v="heading" size={24} color="#FFFFFF">
                {n}
              </T>
              <T v="small" color="rgba(255,255,255,0.8)">
                {label}
              </T>
            </View>
          ))}
        </View>
        {state.japa.goal ? <GoalLine goal={state.japa.goal} /> : null}
        <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
          <Button kind="light" label={open === 'mantra' ? t('Close', 'बंद करें') : t('Change mantra', 'मंत्र बदलें')} onPress={() => setOpen(open === 'mantra' ? null : 'mantra')} />
          <Tap label={open === 'goal' ? t('Close', 'बंद करें') : state.japa.goal ? t('Change goal', 'संकल्प बदलें') : t('Set a goal', 'संकल्प लें')} onPress={() => setOpen(open === 'goal' ? null : 'goal')} style={styles.undo}>
            <T v="label" color="#FFFFFF">
              {open === 'goal' ? t('Close', 'बंद करें') : state.japa.goal ? t('Change goal', 'संकल्प बदलें') : t('Set a goal', 'संकल्प लें')}
            </T>
          </Tap>
          <Tap label={t('Undo one', 'एक घटाएँ')} onPress={undo} disabled={!count} style={styles.undo}>
            <T v="label" color="#FFFFFF">
              {t('Undo one', 'एक घटाएँ')}
            </T>
          </Tap>
        </View>
        {open === 'goal' ? (
          <GoalPicker
            goal={state.japa.goal}
            onPick={(goal) => {
              update((s) => ({ japa: setGoal(s.japa, goal) }));
              setOpen(null);
            }}
          />
        ) : null}
        {open === 'mantra' ? (
          <View style={{ width: '100%', maxWidth: 520, gap: 8 }}>
            {choices.map((m) => (
              <Tap
                key={m.id}
                role="radio"
                checked={m.id === mantra.id}
                label={m.title[1]}
                onPress={() => {
                  update((s) => ({ japa: { ...s.japa, mantra: m.id } }));
                  setOpen(null);
                }}
                style={{ padding: 16, borderRadius: radius.m, backgroundColor: m.id === mantra.id ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.09)' }}
              >
                <T v="label" color="#FFFFFF">
                  {m.title[1]}
                </T>
                <T v="small" color="rgba(255,255,255,0.8)">
                  {t(m.title[0], m.summary[1])}
                </T>
              </Tap>
            ))}
          </View>
        ) : null}
      </ScrollView>
      {finished ? <Petals key={finished} height={height} /> : null}
      <TopBar onImage />
    </View>
  );
}

function GoalLine({ goal }: { goal: Goal }) {
  const { t } = useText();
  const done = Math.min(goal.met.length, goal.days);
  const malas = goal.malas === 1 ? t('1 mala', '1 माला') : t(`${goal.malas} malas`, `${goal.malas} माला`);
  return (
    <View style={{ width: '100%', maxWidth: 340, gap: 8 }}>
      <Bar value={done / goal.days} style={{ borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.16)' }} />
      <T v="strong" color="#FFFFFF" center>
        {done === goal.days ? t(`Your ${goal.days} days are complete`, `आपके ${goal.days} दिन पूर्ण हुए`) : t(`${malas} a day, ${done} of ${goal.days} days done`, `प्रतिदिन ${malas}, ${goal.days} में से ${done} दिन पूर्ण`)}
      </T>
    </View>
  );
}

/** How many malas a day, and for how many days. A missed day does not undo the ones already kept. */
function GoalPicker({ goal, onPick }: { goal: Goal | null; onPick: (goal: Goal | null) => void }) {
  const { t } = useText();
  const [malas, setMalas] = useState(goal?.malas ?? 1);
  const [days, setDays] = useState(goal?.days ?? 21);
  const choice = (title: string, values: number[], value: number, set: (n: number) => void) => (
    <View style={{ gap: 10 }}>
      <T v="label" color="#FFFFFF">
        {title}
      </T>
      <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 8 }}>
        {values.map((n) => (
          <Tap key={n} role="radio" checked={n === value} label={`${title}: ${n}`} onPress={() => set(n)} style={{ flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radius.s, backgroundColor: n === value ? '#FFFFFF' : 'rgba(255,255,255,0.12)' }}>
            <T v="label" color={n === value ? '#2E1640' : '#FFFFFF'}>
              {String(n)}
            </T>
          </Tap>
        ))}
      </View>
    </View>
  );
  return (
    <View style={{ width: '100%', maxWidth: 520, gap: 20, padding: 20, borderRadius: radius.m, backgroundColor: 'rgba(255,255,255,0.09)' }}>
      {choice(t('Malas each day', 'प्रतिदिन माला'), [1, 3, 5, 11], malas, setMalas)}
      {choice(t('For how many days', 'कितने दिन'), [11, 21, 40, 108], days, setDays)}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        <Button label={t('Begin', 'आरंभ करें')} onPress={() => onPick({ malas, days, met: [] })} />
        {goal ? <Button kind="light" label={t('Remove goal', 'संकल्प हटाएँ')} onPress={() => onPick(null)} /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  undo: { minHeight: 48, paddingHorizontal: 22, justifyContent: 'center', borderRadius: radius.pill, borderWidth: 1, borderColor: 'rgba(255,255,255,0.4)' },
});
