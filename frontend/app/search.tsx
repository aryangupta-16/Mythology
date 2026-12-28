import { useDeferredValue, useMemo, useState } from 'react';
import { TextInput, View } from 'react-native';
import type { Href } from 'expo-router';
import { Icon } from '@/components/Icon';
import { Button, Empty, Row, Rows, Screen, T, Tap } from '@/components/ui';
import { search, type Hit } from '@/lib/search';
import { useText } from '@/lib/store';
import { radius, useTheme } from '@/lib/theme';

const KIND: Record<Hit['kind'], [string, string]> = {
  deity: ['Deity', 'देवता'],
  story: ['Story', 'कथा'],
  prayer: ['Prayer', 'प्रार्थना'],
  festival: ['Festival', 'पर्व'],
  temple: ['Temple', 'मंदिर'],
  guide: ['Guide', 'मार्गदर्शिका'],
  gita: ['Gita', 'गीता'],
  verse: ['Verse', 'श्लोक'],
};
const IDEAS: [string, string][] = [['Hanuman', 'हनुमान'], ['Ekadashi', 'एकादशी'], ['Diwali', 'दीपावली'], ['Jyotirlinga', 'ज्योतिर्लिंग'], ['Karna', 'कर्ण'], ['Aarti', 'आरती'], ['Kashi', 'काशी']];

export default function Search() {
  const [q, setQ] = useState('');
  const query = useDeferredValue(q);
  const hits = useMemo(() => search(query), [query]);
  const { t, p } = useText();
  const c = useTheme();
  return (
    <Screen back reading>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, borderRadius: radius.pill, backgroundColor: c.solid, borderWidth: 1, borderColor: c.line }}>
        <Icon name="search" size={20} color={c.soft} />
        <TextInput
          value={q}
          onChangeText={setQ}
          autoFocus
          autoCorrect={false}
          returnKeyType="search"
          accessibilityLabel={t('Search', 'खोज')}
          placeholder={t('Try Shiva, Diwali or लक्ष्मी', 'शिव, दीपावली या Kashi लिखें')}
          placeholderTextColor={c.soft}
          style={{ flex: 1, minHeight: 54, fontSize: 17, color: c.ink, fontFamily: /[\u0900-\u097f]/.test(q || t('', 'अ')) ? 'AnekDevanagari_400Regular' : 'Outfit_400Regular', outlineStyle: 'none' } as object}
        />
        {q ? (
          <Tap label={t('Clear', 'हटाएँ')} onPress={() => setQ('')} style={{ padding: 10, marginRight: -10 }}>
            <Icon name="close" size={18} color={c.soft} />
          </Tap>
        ) : null}
      </View>
      {hits.length ? (
        <Rows>
          {hits.map((h, i) => (
            <Row
              key={`${h.kind}${h.id}`}
              first={i === 0}
              image={h.image}
              round={h.kind === 'deity'}
              title={p(h.title)}
              note={p(h.note)}
              href={`/${h.kind}/${h.id}` as Href}
              end={
                <T v="small" size={13} color={c.soft}>
                  {p(KIND[h.kind])}
                </T>
              }
            />
          ))}
        </Rows>
      ) : query.trim() ? (
        <Empty
          title={t('Nothing found', 'कुछ नहीं मिला')}
          note={t('Try a shorter word or another spelling, or ask the question instead.', 'छोटा शब्द या दूसरी वर्तनी आज़माएँ, या सीधे प्रश्न पूछें।')}
          action={<Button label={t('Ask this question', 'यह प्रश्न पूछें')} href={{ pathname: '/ask', params: { q: query.trim() } }} />}
        />
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {IDEAS.map((x) => (
            <Tap key={x[0]} label={p(x)} onPress={() => setQ(p(x))} style={{ minHeight: 44, paddingHorizontal: 18, justifyContent: 'center', borderRadius: radius.pill, backgroundColor: c.card, borderWidth: 1, borderColor: c.line }}>
              <T v="strong">{p(x)}</T>
            </Tap>
          ))}
        </View>
      )}
    </Screen>
  );
}
