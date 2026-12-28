import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp, useText, type Lang } from '@/lib/store';
import { radius } from '@/lib/theme';
import { Button, Photo, T, Tap } from './ui';

const LANGS: { key: Lang; name: string; note: string }[] = [
  { key: 'hi', name: 'हिंदी', note: 'कथाएँ और अर्थ हिंदी में' },
  { key: 'en', name: 'English', note: 'Stories and meanings in English' },
];

/** One screen, one choice: which language to read in. */
export function Onboarding() {
  const { state, update } = useApp();
  const { t } = useText();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: '#1E0A26' }}>
      <Photo name="boats" style={StyleSheet.absoluteFill} priority />
      <LinearGradient colors={['rgba(30,10,38,0.35)', 'rgba(30,10,38,0.30)', 'rgba(30,10,38,0.96)']} locations={[0, 0.35, 0.8]} style={StyleSheet.absoluteFill} />
      <View style={{ flex: 1, justifyContent: 'flex-end', width: '100%', maxWidth: 520, alignSelf: 'center', padding: 24, paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24, gap: 24 }}>
        <View style={{ gap: 8 }}>
          <T v="display" size={44} color="#FFFFFF" accessibilityRole="header">
            {t('Punyakatha', 'पुण्यकथा')}
          </T>
          <T size={18} color="rgba(255,255,255,0.92)">
            {t('Stories, prayers and festivals of Sanatan Dharma, a few quiet minutes each day.', 'सनातन धर्म की कथाएँ, प्रार्थनाएँ और पर्व, प्रतिदिन कुछ शांत मिनट।')}
          </T>
        </View>
        <View style={{ gap: 10 }}>
          {LANGS.map((l) => {
            const on = state.lang === l.key;
            return (
              <Tap key={l.key} role="radio" checked={on} label={l.name} onPress={() => update(() => ({ lang: l.key }))} style={[styles.choice, on && { backgroundColor: 'rgba(255,255,255,0.20)', borderColor: '#FFFFFF' }]}>
                <T v="heading" color="#FFFFFF">
                  {l.name}
                </T>
                <T v="small" color="rgba(255,255,255,0.86)">
                  {l.note}
                </T>
              </Tap>
            );
          })}
        </View>
        <Button wide label={t('Begin', 'आरंभ करें')} onPress={() => update(() => ({ onboarded: true }))} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  choice: { borderRadius: radius.m, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.32)', backgroundColor: 'rgba(30,10,38,0.45)', paddingVertical: 14, paddingHorizontal: 18, gap: 2 },
});
