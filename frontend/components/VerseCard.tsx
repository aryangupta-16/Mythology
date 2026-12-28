import { View } from 'react-native';
import type { Verse } from '@/lib/content';
import { useReader } from '@/lib/speech';
import { useMarkDone, useText } from '@/lib/store';
import { useTheme } from '@/lib/theme';
import { Button, Card, SaveButton, T, Tap } from './ui';

/** Breaks a shloka at its danda so each half sits on its own line. */
export const verseLines = (text: string) => text.match(/[^।॥]+[।॥]*/g)?.map((x) => x.trim()) ?? [text];

/** Reads the verse in its own language, then the meaning in the reader's. */
export function useVerseReader(verse: Verse) {
  const { p, lang } = useText();
  const done = useMarkDone();
  const reader = useReader([{ text: verse.text, lang: 'hi' }, { text: p(verse.meaning), lang }], { rate: 0.8 });
  return {
    playing: reader.playing,
    toggle: () => {
      if (reader.playing) return reader.pause();
      reader.restart();
      void reader.play(0);
      done('verse');
    },
  };
}

export function VerseCard({ verse }: { verse: Verse }) {
  const { t, p } = useText();
  const c = useTheme();
  const { playing, toggle } = useVerseReader(verse);
  return (
    <Card style={{ gap: 18, boxShadow: c.shadow }}>
      <Tap href={`/verse/${verse.id}`} label={`${p(verse.ref)}. ${p(verse.meaning)}`} style={{ gap: 12 }}>
        <T v="strong" color={c.accent}>
          {p(verse.ref)}
        </T>
        <View>
          {verseLines(verse.text).map((line, i) => (
            <T key={i} v="heading" size={22}>
              {line}
            </T>
          ))}
        </View>
        <T color={c.soft}>{p(verse.meaning)}</T>
      </Tap>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Button icon={playing ? 'pause' : 'play'} label={playing ? t('Stop', 'रोकें') : t('Listen', 'सुनें')} onPress={toggle} />
        <SaveButton kind="verse" id={verse.id} />
      </View>
    </Card>
  );
}
