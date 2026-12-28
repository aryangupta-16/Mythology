import { useLocalSearchParams } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { useRef } from 'react';
import { Platform, Share, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { captureRef } from 'react-native-view-shot';
import { NotFound } from '@/components/NotFound';
import { Button, Photo, SaveButton, Screen, Section, Shelf, T, Tap } from '@/components/ui';
import { useVerseReader, verseLines } from '@/components/VerseCard';
import { getVerse, verses, type Verse } from '@/lib/content';
import { useText } from '@/lib/store';
import { toRoman } from '@/lib/translit';
import { radius, useTheme } from '@/lib/theme';

export default function VersePage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const verse = getVerse(id);
  return verse ? <VerseView key={verse.id} verse={verse} /> : <NotFound />;
}

const BACKDROPS = ['boats', 'templedusk', 'ghats', 'river', 'bokeh'] as const;

function VerseView({ verse }: { verse: Verse }) {
  const { t, p } = useText();
  const c = useTheme();
  const card = useRef<View>(null);
  const { playing, toggle } = useVerseReader(verse);
  const backdrop = BACKDROPS[verses.indexOf(verse) % BACKDROPS.length]!;
  const related = verses.filter((v) => v.id !== verse.id && v.mood === verse.mood).slice(0, 6);

  const share = async () => {
    const message = `${verse.text}\n\n${p(verse.meaning)}\n${p(verse.ref)}\n\n${t('From Punyakatha', 'पुण्यकथा से')}`;
    try {
      if (Platform.OS !== 'web' && (await Sharing.isAvailableAsync())) {
        const uri = await captureRef(card, { format: 'png', quality: 1 });
        await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: p(verse.ref) });
        return;
      }
    } catch {
      // Fall through to sharing as text.
    }
    await Share.share({ message }).catch(() => {});
  };

  return (
    <Screen back reading actions={<SaveButton kind="verse" id={verse.id} />}>
      <View ref={card} collapsable={false} style={{ borderRadius: radius.l, overflow: 'hidden', minHeight: 420, justifyContent: 'flex-end' }}>
        <Photo name={backdrop} style={StyleSheet.absoluteFill} priority />
        <LinearGradient colors={['rgba(30,10,38,0.30)', 'rgba(30,10,38,0.55)', 'rgba(30,10,38,0.94)']} locations={[0, 0.4, 1]} style={StyleSheet.absoluteFill} />
        <View style={{ padding: 26, gap: 16 }}>
          <View>
            {verseLines(verse.text).map((line, i) => (
              <T key={i} v="title" size={25} color="#FFFFFF" accessibilityRole={i ? undefined : 'header'}>
                {line}
              </T>
            ))}
          </View>
          <T size={17} color="#FFFFFF">
            {p(verse.meaning)}
          </T>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
            <T v="strong" color="#FFD2A6" style={{ flexShrink: 1 }}>
              {p(verse.ref)}
            </T>
            <T v="strong" color="rgba(255,255,255,0.86)">
              {t('Punyakatha', 'पुण्यकथा')}
            </T>
          </View>
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
        <Button icon={playing ? 'pause' : 'play'} label={playing ? t('Stop', 'रोकें') : t('Listen', 'सुनें')} onPress={toggle} />
        <Button kind="quiet" icon="share" label={t('Share as a card', 'कार्ड साझा करें')} onPress={() => void share()} />
        <Button kind="quiet" label={t('Ask about it', 'इस पर पूछें')} href={{ pathname: '/ask', params: { q: t(`Explain ${verse.ref[0]} in simple words`, `${verse.ref[1]} को सरल शब्दों में समझाइए`) } }} />
      </View>
      <View style={{ gap: 4 }}>
        <T v="strong" color={c.accent}>
          {t('In English letters', 'अंग्रेज़ी अक्षरों में')}
        </T>
        <T color={c.soft}>{toRoman(verse.text, verse.id === 'parhit' ? 'hi' : 'sa')}</T>
      </View>
      {related.length ? (
        <Section title={t('More like this', 'ऐसे और श्लोक')}>
          <Shelf>
            {related.map((v) => (
              <Tap key={v.id} href={`/verse/${v.id}`} label={p(v.ref)} style={{ width: 240, padding: 18, gap: 8, borderRadius: radius.m, backgroundColor: c.card, borderWidth: 1, borderColor: c.line }}>
                <T v="strong" color={c.accent}>
                  {p(v.ref)}
                </T>
                <T numberOfLines={4}>{p(v.meaning)}</T>
              </Tap>
            ))}
          </Shelf>
        </Section>
      ) : null}
    </Screen>
  );
}
