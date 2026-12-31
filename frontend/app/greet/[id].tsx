import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { Petals } from '@/components/motion';
import { NotFound } from '@/components/NotFound';
import { Button, Photo, Screen, T, Tabs } from '@/components/ui';
import { getFestival, type Festival } from '@/lib/content';
import { shareCard } from '@/lib/share';
import { useText, type Lang } from '@/lib/store';
import { radius, useTheme } from '@/lib/theme';

export default function GreetPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const festival = getFestival(id);
  return festival?.greeting ? <Greet key={festival.id} festival={festival} words={festival.greeting} /> : <NotFound />;
}

/** A festival card with the sender's name, ready for WhatsApp. */
function Greet({ festival, words }: { festival: Festival; words: readonly [string, string] }) {
  const { t, lang } = useText();
  const c = useTheme();
  const card = useRef<View>(null);
  const [cardLang, setCardLang] = useState<Lang>(lang);
  const [name, setName] = useState('');
  const i = cardLang === 'hi' ? 1 : 0;
  const wish = [`Warm wishes on ${festival.title[0]}`, `${festival.title[1]} की हार्दिक शुभकामनाएँ`][i]!;
  const from = name.trim();
  return (
    <Screen back reading title={t('Send a greeting', 'शुभकामना भेजें')}>
      <View style={{ width: '100%', maxWidth: 440, alignSelf: 'center' }}>
        <View ref={card} collapsable={false} style={{ borderRadius: radius.l, overflow: 'hidden', aspectRatio: 4 / 5, justifyContent: 'flex-end', backgroundColor: '#3A1D4F' }}>
          <Photo name={festival.image} style={StyleSheet.absoluteFill} priority />
          <LinearGradient colors={['rgba(30,10,38,0.10)', 'rgba(30,10,38,0.30)', 'rgba(30,10,38,0.94)']} locations={[0, 0.42, 0.9]} style={StyleSheet.absoluteFill} />
          <View style={{ padding: 26, gap: 10 }}>
            <T v="display" size={31} color="#FFFFFF">
              {wish}
            </T>
            <T size={18} color="#FFFFFF">
              {words[i]!}
            </T>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12, marginTop: 6 }}>
              <T v="label" color="#FFD2A6" style={{ flexShrink: 1 }}>
                {from}
              </T>
              <T v="strong" color="rgba(255,255,255,0.86)">
                {cardLang === 'hi' ? 'पुण्यकथा' : 'Punyakatha'}
              </T>
            </View>
          </View>
        </View>
        <Petals height={420} />
      </View>
      <Tabs value={cardLang} onChange={setCardLang} items={[{ key: 'hi', label: 'हिंदी' }, { key: 'en', label: 'English' }]} />
      <TextInput
        value={name}
        onChangeText={setName}
        maxLength={40}
        accessibilityLabel={t('Your name on the card', 'कार्ड पर आपका नाम')}
        placeholder={t('Your name, if you like', 'आपका नाम, यदि चाहें')}
        placeholderTextColor={c.soft}
        style={{ minHeight: 54, paddingHorizontal: 18, borderRadius: radius.m, borderWidth: 1, borderColor: c.line, backgroundColor: c.solid, color: c.ink, fontSize: 17, fontFamily: /[\u0900-\u097f]/.test(name || t('', 'अ')) ? 'AnekDevanagari_400Regular' : 'Outfit_400Regular' }}
      />
      <Button wide icon="share" label={t('Share the card', 'कार्ड साझा करें')} onPress={() => void shareCard(card, wish, [wish, words[i], from].filter(Boolean).join('\n\n'), cardLang)} />
      <T v="small" color={c.soft}>
        {t('Your name is used only on this card and is not saved.', 'आपका नाम केवल इस कार्ड पर आता है और सहेजा नहीं जाता।')}
      </T>
    </Screen>
  );
}
