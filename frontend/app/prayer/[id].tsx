import { useKeepAwake } from 'expo-keep-awake';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { NotFound } from '@/components/NotFound';
import { Button, HeroScreen, RoundButton, SaveButton, T, Tap, Toggle } from '@/components/ui';
import { getPrayer, type Prayer } from '@/lib/content';
import { shareText } from '@/lib/share';
import { useHindiVoice, useReader } from '@/lib/speech';
import { useApp, useText } from '@/lib/store';
import { radius, useTheme } from '@/lib/theme';
import { toRoman } from '@/lib/translit';

export default function PrayerPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const prayer = getPrayer(id);
  return prayer ? <PrayerView key={prayer.id} prayer={prayer} /> : <NotFound />;
}

const KINDS = { chalisa: ['Chalisa', 'चालीसा'], aarti: ['Aarti', 'आरती'], mantra: ['Mantra', 'मंत्र'], stotra: ['Shloka', 'श्लोक'] } as const;

function PrayerView({ prayer }: { prayer: Prayer }) {
  useKeepAwake(); // The screen should not go dark in the middle of an aarti.
  const { t, p, lang } = useText();
  const { state, update } = useApp();
  const c = useTheme();
  const [meaning, setMeaning] = useState(true);
  const [roman, setRoman] = useState(false);
  const voice = useHindiVoice();
  const reader = useReader(prayer.verses.map((v) => ({ text: v.text.join(' '), lang: 'hi' })), { rate: 0.78 });
  const mantra = prayer.kind === 'mantra';
  const size = (mantra ? 26 : 20) + state.textSize * 3;

  return (
    <HeroScreen
      reading
      image={prayer.image}
      above={p(KINDS[prayer.kind])}
      title={p(prayer.title)}
      note={p(prayer.summary)}
      actions={
        <>
          <RoundButton icon="share" label={t('Share', 'साझा करें')} onPress={() => void shareText(`${p(prayer.title)}\n\n${prayer.verses.map((v) => v.text.join('\n')).join('\n\n')}`, lang)} />
          <SaveButton kind="prayer" id={prayer.id} />
        </>
      }
      buttons={
        <>
          <Button icon={reader.playing ? 'pause' : 'play'} label={reader.playing ? t('Pause', 'रोकें') : t('Listen', 'सुनें')} onPress={() => (reader.playing ? reader.pause() : void reader.play())} />
          {mantra ? <Button kind="light" label={t('Start japa', 'जप शुरू करें')} href="/japa" onPress={() => update((s) => ({ japa: { ...s.japa, mantra: prayer.id } }))} /> : null}
          {prayer.verses.length > 3 ? <Button kind="light" label={t('Sing along', 'साथ गाएँ')} href={`/sing/${prayer.id}`} onPress={reader.pause} /> : null}
        </>
      }
    >
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <Toggle label={t('Meaning', 'अर्थ')} on={meaning} onPress={() => setMeaning(!meaning)} />
        <Toggle label={t('English letters', 'अंग्रेज़ी अक्षर')} on={roman} onPress={() => setRoman(!roman)} />
      </View>
      {voice ? null : (
        <T v="small" color={c.soft}>
          {t('Your phone does not have a Hindi voice yet. Add one in the phone’s text-to-speech settings to listen.', 'आपके फ़ोन में अभी हिंदी आवाज़ नहीं है। सुनने के लिए फ़ोन की टेक्स्ट-टू-स्पीच सेटिंग में हिंदी जोड़ें।')}
        </T>
      )}
      <View style={{ gap: 6, marginHorizontal: -14 }}>
        {prayer.verses.map((v, i) => (
          <Tap
            key={i}
            label={`${v.text.join(' ')}. ${t('Listen from here', 'यहाँ से सुनें')}`}
            onPress={() => void reader.play(i)}
            style={{ paddingHorizontal: 14, paddingVertical: 12, borderRadius: radius.m, gap: 6, backgroundColor: reader.index === i ? c.highlight : 'transparent' }}
          >
            <View>
              {v.text.map((line, n) => (
                <T key={n} v="heading" size={roman ? size - 1 : size}>
                  {roman ? toRoman(line, prayer.lang) : line}
                </T>
              ))}
            </View>
            {meaning ? (
              <T size={15 + state.textSize * 2} color={c.soft}>
                {p(v.meaning)}
              </T>
            ) : null}
          </Tap>
        ))}
      </View>
    </HeroScreen>
  );
}
