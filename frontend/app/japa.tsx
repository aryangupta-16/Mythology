import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, LightStatusBar, Photo, Ring, T, Tap, TopBar } from '@/components/ui';
import { getPrayer, prayers } from '@/lib/content';
import { dayKey } from '@/lib/dates';
import { useApp, useMarkDone, useText } from '@/lib/store';
import { radius, useLayout } from '@/lib/theme';

const MALA = 108;
const choices = prayers.filter((p) => p.kind === 'mantra' && p.id !== 'gayatri-mantra' && p.id !== 'mahamrityunjaya').concat(prayers.filter((p) => p.id === 'gayatri-mantra' || p.id === 'mahamrityunjaya'));

/** Counts for today. The day rolls over by itself, the total for each mantra is kept. */
export default function Japa() {
  useKeepAwake();
  const { state, update } = useApp();
  const { t, p } = useText();
  const { height, gutter } = useLayout();
  const insets = useSafeAreaInsets();
  const mark = useMarkDone();
  const [choosing, setChoosing] = useState(false);
  const mantra = getPrayer(state.japa.mantra)!;
  const count = state.japa.day === dayKey() ? state.japa.count : 0;
  const malas = Math.floor(count / MALA);
  const inMala = count % MALA;
  const total = state.japa.totals[mantra.id] ?? 0;
  const size = Math.min(300, height * 0.36);

  const tap = () => {
    const next = count + 1;
    update((s) => ({
      japa: { ...s.japa, day: dayKey(), count: next, totals: { ...s.japa.totals, [mantra.id]: total + 1 } },
    }));
    const full = next % MALA === 0;
    if (Platform.OS !== 'web') void (full ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success) : Haptics.selectionAsync());
    if (full) mark('japa');
  };
  const undo = () => update((s) => (count ? { japa: { ...s.japa, count: count - 1, totals: { ...s.japa.totals, [mantra.id]: Math.max(0, total - 1) } } } : {}));

  return (
    <View style={{ flex: 1, backgroundColor: '#1C1238' }}>
      <LightStatusBar />
      <Photo name={mantra.image} style={[StyleSheet.absoluteFill, { opacity: 0.34 }]} />
      <LinearGradient colors={['rgba(28,18,56,0.72)', 'rgba(52,22,74,0.70)', 'rgba(20,12,44,0.98)']} style={StyleSheet.absoluteFill} />
      <ScrollView contentContainerStyle={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: 26, paddingTop: insets.top + 72, paddingBottom: insets.bottom + 28, paddingHorizontal: gutter }}>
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
        <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
          <Button kind="light" label={choosing ? t('Close', 'बंद करें') : t('Change mantra', 'मंत्र बदलें')} onPress={() => setChoosing(!choosing)} />
          <Tap label={t('Undo one', 'एक घटाएँ')} onPress={undo} disabled={!count} style={styles.undo}>
            <T v="label" color="#FFFFFF">
              {t('Undo one', 'एक घटाएँ')}
            </T>
          </Tap>
        </View>
        {choosing ? (
          <View style={{ width: '100%', maxWidth: 520, gap: 8 }}>
            {choices.map((m) => (
              <Tap
                key={m.id}
                role="radio"
                checked={m.id === mantra.id}
                label={m.title[1]}
                onPress={() => {
                  // Today's count belongs to one mantra, so a new choice starts from zero.
                  if (m.id !== mantra.id) update((s) => ({ japa: { ...s.japa, mantra: m.id, count: 0 } }));
                  setChoosing(false);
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
      <TopBar onImage />
    </View>
  );
}

const styles = StyleSheet.create({
  undo: { minHeight: 48, paddingHorizontal: 22, justifyContent: 'center', borderRadius: radius.pill, borderWidth: 1, borderColor: 'rgba(255,255,255,0.4)' },
});
