import { useKeepAwake } from 'expo-keep-awake';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '@/components/Icon';
import { Flame } from '@/components/motion';
import { NotFound } from '@/components/NotFound';
import { LightStatusBar, Photo, T, Tap, TopBar } from '@/components/ui';
import { getPrayer, type Prayer } from '@/lib/content';
import { useHindiVoice, useReader } from '@/lib/speech';
import { useApp, useText } from '@/lib/store';
import { gradients, radius, useLayout } from '@/lib/theme';
import { toRoman } from '@/lib/translit';

export default function SingPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const prayer = getPrayer(id);
  return prayer ? <Sing key={prayer.id} prayer={prayer} /> : <NotFound />;
}

const SPEEDS: { rate: number; label: [string, string] }[] = [
  { rate: 0.62, label: ['Slow', 'धीमी'] },
  { rate: 0.78, label: ['Medium', 'मध्यम'] },
  { rate: 0.95, label: ['Fast', 'तेज़'] },
];

/** One prayer in large letters with nothing else on the screen, for singing along with folded hands. */
function Sing({ prayer }: { prayer: Prayer }) {
  useKeepAwake();
  const { t, p } = useText();
  const { state } = useApp();
  const { gutter, height } = useLayout();
  const insets = useSafeAreaInsets();
  const [speed, setSpeed] = useState(1);
  const [repeat, setRepeat] = useState(false);
  const [roman, setRoman] = useState(false);
  const voice = useHindiVoice();
  const reader = useReader(prayer.verses.map((v) => ({ text: v.text.join(' '), lang: 'hi' })), { rate: SPEEDS[speed]!.rate, repeat });
  const scroller = useRef<ScrollView>(null);
  const places = useRef<number[]>([]);
  const size = 25 + state.textSize * 4;

  // The verse being sung stays in the upper part of the screen.
  useEffect(() => {
    const y = places.current[reader.index];
    if (y !== undefined) scroller.current?.scrollTo({ y: Math.max(0, y - height * 0.24), animated: true });
  }, [height, reader.index]);

  const chip = (label: string, on: boolean, press: () => void) => (
    <Tap role="switch" checked={on} label={label} onPress={press} style={[styles.chip, on && { backgroundColor: 'rgba(255,255,255,0.24)', borderColor: '#FFFFFF' }]}>
      <T v="strong" color="#FFFFFF">
        {label}
      </T>
    </Tap>
  );

  return (
    <View style={{ flex: 1, backgroundColor: '#1C1238' }}>
      <LightStatusBar />
      <Photo name={prayer.image} style={[StyleSheet.absoluteFill, { opacity: 0.32 }]} />
      <LinearGradient colors={['rgba(28,18,56,0.74)', 'rgba(52,22,74,0.76)', 'rgba(20,12,44,0.98)']} style={StyleSheet.absoluteFill} />
      <ScrollView
        ref={scroller}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: insets.top + 76, paddingBottom: 48, paddingHorizontal: gutter, gap: 26, width: '100%', maxWidth: 720, alignSelf: 'center' }}
      >
        <View style={{ alignItems: 'center', gap: 10 }}>
          <Flame size={34} />
          <T v="heading" color="#FFD2A6" center accessibilityRole="header">
            {p(prayer.title)}
          </T>
        </View>
        {prayer.verses.map((v, i) => (
          <View key={i} onLayout={(e) => void (places.current[i] = e.nativeEvent.layout.y)}>
            <Tap label={`${v.text.join(' ')}. ${t('Sing from here', 'यहाँ से गाएँ')}`} onPress={() => void reader.play(i)} style={{ opacity: reader.playing && reader.index !== i ? 0.45 : 1 }}>
              {v.text.map((line, n) => (
                <T key={n} v="heading" size={roman ? size - 3 : size} color="#FFFFFF" center>
                  {roman ? toRoman(line, prayer.lang) : line}
                </T>
              ))}
            </Tap>
          </View>
        ))}
      </ScrollView>
      <View style={{ paddingHorizontal: gutter, paddingTop: 14, paddingBottom: insets.bottom + 14, gap: 12, alignItems: 'center', backgroundColor: 'rgba(20,12,44,0.92)' }}>
        {voice ? null : (
          <T v="small" color="rgba(255,255,255,0.86)" center>
            {t('To listen, add a Hindi voice in your phone’s text-to-speech settings.', 'सुनने के लिए फ़ोन की टेक्स्ट-टू-स्पीच सेटिंग में हिंदी आवाज़ जोड़ें।')}
          </T>
        )}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 }}>
          {chip(`${t('Speed', 'गति')}: ${p(SPEEDS[speed]!.label)}`, false, () => {
            setSpeed((speed + 1) % SPEEDS.length);
          })}
          {chip(t('Repeat', 'दोहराएँ'), repeat, () => setRepeat(!repeat))}
          {chip(t('English letters', 'अंग्रेज़ी अक्षर'), roman, () => setRoman(!roman))}
        </View>
        <Tap label={reader.playing ? t('Pause', 'रोकें') : t('Listen', 'सुनें')} onPress={() => (reader.playing ? reader.pause() : void reader.play())} style={{ borderRadius: 34, overflow: 'hidden' }}>
          <LinearGradient colors={gradients.dawn} style={{ width: 68, height: 68, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name={reader.playing ? 'pause' : 'play'} size={30} color="#2E1640" />
          </LinearGradient>
        </Tap>
      </View>
      <TopBar onImage />
    </View>
  );
}

const styles = StyleSheet.create({
  chip: { minHeight: 44, paddingHorizontal: 16, justifyContent: 'center', borderRadius: radius.pill, borderWidth: 1, borderColor: 'rgba(255,255,255,0.34)' },
});
